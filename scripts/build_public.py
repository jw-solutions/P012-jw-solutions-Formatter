#!/usr/bin/env python3
"""Wrapper de compatibilidad para despliegue Hybrid-Static de JW Code Formatter.

Delega la compilación determinista a scripts/build_static_pages.py sin ocultar niveles
comercialmente (catálogo transparente Freemium -> Pro según Guía Maestra v2.0).
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import build_static_pages  # noqa: E402


def main() -> int:
    return build_static_pages.build_all(ROOT)


if __name__ == "__main__":
    sys.exit(main())
