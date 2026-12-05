#!/usr/bin/env python3
"""Compilador Hybrid-Static para JW Code Formatter (compatible con raíz / y Workers Builds).

1. Ejecuta scripts/build_static_pages.py compilando deterministamente en la raíz /:
   index.html (CSP sincronizada), _headers, /tips/<slug>/index.html, sitemap.xml y robots.txt.
2. Refleja los mismos entregables públicos de la raíz / en dist-public/ (ignorado en Git)
   para compatibilidad con pipelines que aún lean --assets=dist-public, sin ocultar niveles
   comercialmente ni omitir /tips/ o sitemap.xml.
"""
from __future__ import annotations

import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist-public"
sys.path.insert(0, str(ROOT / "scripts"))

import build_static_pages  # noqa: E402

PUBLIC_FILES = (
    "index.html",
    "_headers",
    "features.runtime.json",
    "sitemap.xml",
    "robots.txt",
)
PUBLIC_DIRS = (
    "assets",
    "config",
    "content",
    "tips",
)


def mirror_root_to_dist(root: Path = ROOT, dist_dir: Path = DIST_DIR) -> None:
    if dist_dir.exists():
        shutil.rmtree(dist_dir)
    dist_dir.mkdir(parents=True, exist_ok=True)
    for rel in PUBLIC_FILES:
        src = root / rel
        if src.is_file():
            shutil.copy2(src, dist_dir / rel)
    for txt_file in root.glob("*.txt"):
        if re.fullmatch(r"[a-f0-9]{32}\.txt", txt_file.name):
            shutil.copy2(txt_file, dist_dir / txt_file.name)
    for rel in PUBLIC_DIRS:
        src = root / rel
        if src.is_dir():
            shutil.copytree(
                src,
                dist_dir / rel,
                ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".DS_Store"),
            )


def main() -> int:
    rc = build_static_pages.build_all(ROOT)
    if rc != 0:
        return rc
    mirror_root_to_dist(ROOT, DIST_DIR)
    print(f"build_public OK: raíz / sincronizada y reflejada en {DIST_DIR.name}/.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
