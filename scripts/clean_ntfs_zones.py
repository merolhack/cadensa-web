#!/usr/bin/env python3
"""
Elimina archivos residuales de NTFS (*:Zone.Identifier) en el repositorio
usando Python puro (compatible con 3.8+) sin depender de `find` inline.
"""

import argparse
import os
import sys
from pathlib import Path
from typing import List, Optional


EXCLUDED_DIRS = {".git", "node_modules", "vendor", ".metrics"}
ZONE_SUFFIX = ":Zone.Identifier"


def find_zone_files(root: Path) -> List[Path]:
    matches: List[Path] = []
    for current_dir, dirnames, filenames in os.walk(str(root), topdown=True):
        dirnames[:] = [d for d in dirnames if d not in EXCLUDED_DIRS]
        for filename in filenames:
            if filename.endswith(ZONE_SUFFIX):
                matches.append(Path(current_dir) / filename)
    return sorted(matches)


def parse_args(argv: Optional[List[str]] = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Limpia archivos *:Zone.Identifier excluyendo .git, node_modules, vendor y .metrics."
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Lista los archivos detectados sin eliminarlos.",
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=Path(__file__).resolve().parent.parent,
        help="Directorio raíz del repositorio a escanear.",
    )
    return parser.parse_args(argv)


def main(argv: Optional[List[str]] = None) -> int:
    args = parse_args(argv)
    root = args.root.resolve()
    if not root.exists() or not root.is_dir():
        print("Error: directorio raíz inválido: {}".format(root), file=sys.stderr)
        return 1

    targets = find_zone_files(root)
    if not targets:
        print(
            "Limpieza NTFS ({}): 0 archivos `*{}` encontrados (excluidos: {}).".format(
                "dry-run" if args.dry_run else "ejecución",
                ZONE_SUFFIX,
                ", ".join(sorted(EXCLUDED_DIRS)),
            )
        )
        return 0

    removed = 0
    errors = 0
    for path in targets:
        if args.dry_run:
            print("[dry-run] {}".format(path))
        else:
            try:
                os.remove(str(path))
                removed += 1
                print("[eliminado] {}".format(path))
            except OSError as exc:
                errors += 1
                print("[error] {}: {}".format(path, exc), file=sys.stderr)

    if args.dry_run:
        print("Resumen dry-run: {} archivos detectados, 0 eliminados.".format(len(targets)))
    else:
        print(
            "Resumen limpieza NTFS: {} detectados, {} eliminados, {} errores.".format(
                len(targets), removed, errors
            )
        )

    return 1 if errors > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
