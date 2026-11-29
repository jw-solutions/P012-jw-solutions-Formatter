#!/usr/bin/env python3
"""Compilador público gratuito y validador de aislamiento para P012-jw-solutions-Formatter.

Uso:
    python scripts/build_public.py         # construye dist-public/ solo con tier "free" (0 fugas pay/commercial)
    python scripts/build_public.py --dev   # genera features.runtime.json en raíz con features activas de desarrollo
"""
from __future__ import annotations

import argparse
import hashlib
import json
import logging
import re
import shutil
import sys
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MATRIX_PATH = ROOT / "config" / "features-matrix.json"
RUNTIME_REL = Path("features.runtime.json")
DIST_DIR = ROOT / "dist-public"
VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img",
    "input", "link", "meta", "source", "track", "wbr",
}

logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s][P012][%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
LOGGER = logging.getLogger("p012.build")


class CommercialStripper(HTMLParser):
    """Elimina del HTML todo elemento marcado con data-cf-commercial conservando el resto intacto."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=False)
        self.out: list[str] = []
        self.depth = 0

    def _emit(self, raw: str) -> None:
        if not self.depth:
            self.out.append(raw)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        raw = self.get_starttag_text() or ""
        if self.depth:
            if tag not in VOID_TAGS:
                self.depth += 1
        elif any(name == "data-cf-commercial" for name, _ in attrs):
            if tag not in VOID_TAGS:
                self.depth = 1
        else:
            self.out.append(raw)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if not self.depth and not any(name == "data-cf-commercial" for name, _ in attrs):
            self.out.append(self.get_starttag_text() or "")

    def handle_endtag(self, tag: str) -> None:
        if self.depth:
            self.depth -= 1
        else:
            self.out.append(f"</{tag}>")

    def handle_data(self, data: str) -> None:
        self._emit(data)

    def handle_entityref(self, name: str) -> None:
        self._emit(f"&{name};")

    def handle_charref(self, name: str) -> None:
        self._emit(f"&#{name};")

    def handle_comment(self, data: str) -> None:
        self._emit(f"<!--{data}-->")

    def handle_decl(self, decl: str) -> None:
        self._emit(f"<!{decl}>")


def strip_commercial_html(html: str) -> str:
    parser = CommercialStripper()
    parser.feed(html)
    parser.close()
    return "".join(parser.out)


def load_matrix(matrix_path: Path = MATRIX_PATH) -> dict:
    return json.loads(matrix_path.read_text(encoding="utf-8"))


def build_runtime_doc(features: list[dict], mode: str) -> dict:
    return {
        "version": 1,
        "project": "P012-jw-solutions-Formatter",
        "mode": mode,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "features": [
            {"id": f["id"], "tier": f["tier"], "active": True}
            for f in features
        ],
    }


def write_dev_runtime(matrix: dict, root: Path = ROOT) -> Path:
    ready = [f for f in matrix["features"] if f.get("status") == "ready"]
    dst = root / RUNTIME_REL
    dst.write_text(json.dumps(build_runtime_doc(ready, "dev-full"), indent=2) + "\n", encoding="utf-8")
    LOGGER.info("Generado %s en modo dev (%d funciones activas).", RUNTIME_REL, len(ready))
    return dst


def audit_dist_security(dist_dir: Path, pay_files: set[str]) -> list[str]:
    problems: list[str] = []
    for rel in sorted(pay_files):
        if (dist_dir / rel).exists():
            problems.append(f"Archivo de tier pay presente en dist-public: {rel}")

    for html_file in sorted(dist_dir.rglob("*.html")):
        content = html_file.read_text(encoding="utf-8")
        rel_name = html_file.relative_to(dist_dir).as_posix()
        if "data-cf-commercial" in content:
            problems.append(f"Elemento data-cf-commercial presente en {rel_name}")
        if re.search(r"\sstyle\s*=", content, re.IGNORECASE):
            problems.append(f"Atributo style inline detectado en {rel_name}")
        if re.search(r"segubot|p014", content, re.IGNORECASE):
            problems.append(f"Referencia prohibida a P014/SeguBot detectada en {rel_name}")

    for js_file in sorted(dist_dir.rglob("*.js")):
        content = js_file.read_text(encoding="utf-8")
        rel_name = js_file.relative_to(dist_dir).as_posix()
        if ".innerHTML" in content or "outerHTML" in content:
            problems.append(f"Uso inseguro de innerHTML/outerHTML en {rel_name}")
        if "style.cssText" in content:
            problems.append(f"Uso de style.cssText inline en {rel_name}")
        if re.search(r"segubot|p014", content, re.IGNORECASE):
            problems.append(f"Referencia prohibida a P014/SeguBot en {rel_name}")

    runtime_path = dist_dir / RUNTIME_REL
    runtime_data = json.loads(runtime_path.read_text(encoding="utf-8"))
    if any(f.get("tier") != "free" for f in runtime_data.get("features", [])):
        problems.append("features.runtime.json contiene funciones no free")

    return problems


def build_public(matrix: dict, root: Path = ROOT, dist_dir: Path = DIST_DIR) -> int:
    free = [f for f in matrix["features"] if f["tier"] == "free" and f.get("status") == "ready"]
    pay_files = {p for f in matrix["features"] if f["tier"] == "pay" for p in f.get("files", [])}
    to_copy = list(matrix["shared_files"]) + [p for f in free for p in f.get("files", [])]

    missing = [p for p in to_copy if not (root / p).is_file()]
    if missing:
        LOGGER.error("Archivos free/compartidos inexistentes: %s", ", ".join(missing))
        return 1

    leaked = pay_files.intersection(to_copy)
    if leaked:
        LOGGER.error("Archivos pay listados como free/compartidos: %s", ", ".join(sorted(leaked)))
        return 1

    if dist_dir.exists():
        for child in dist_dir.iterdir():
            if child.is_dir():
                shutil.rmtree(child)
            else:
                child.unlink()
    else:
        dist_dir.mkdir(parents=True, exist_ok=True)

    manifest: dict[str, str] = {}
    for rel in sorted(set(to_copy)):
        src, dst = root / rel, dist_dir / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if rel.endswith(".html"):
            cleaned = strip_commercial_html(src.read_text(encoding="utf-8"))
            dst.write_text(cleaned, encoding="utf-8")
        else:
            shutil.copyfile(src, dst)
        manifest[rel] = hashlib.sha256(dst.read_bytes()).hexdigest()

    runtime_path = dist_dir / RUNTIME_REL
    runtime_path.write_text(json.dumps(build_runtime_doc(free, "public-free"), indent=2) + "\n", encoding="utf-8")
    manifest[RUNTIME_REL.as_posix()] = hashlib.sha256(runtime_path.read_bytes()).hexdigest()
    (dist_dir / "BUILD_MANIFEST.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    problems = audit_dist_security(dist_dir, pay_files)
    if problems:
        for item in problems:
            LOGGER.error("Fallo de auditoría: %s", item)
        return 1

    LOGGER.info(
        "Compilación pública OK en %s: %d archivos, %d funciones free, 0 fugas pay/commercial.",
        dist_dir.name,
        len(manifest),
        len(free),
    )
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dev", action="store_true", help="genera features.runtime.json en raíz para desarrollo")
    args = ap.parse_args()
    matrix = load_matrix()
    if args.dev:
        write_dev_runtime(matrix)
        return 0
    return build_public(matrix)


if __name__ == "__main__":
    sys.exit(main())
