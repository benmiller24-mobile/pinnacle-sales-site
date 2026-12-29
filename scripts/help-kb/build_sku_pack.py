#!/usr/bin/env python3
"""Turn a catalog code list (shiloh.catalog.json / eclipse.catalog.json) into a private
reading pack that says which catalog codes exist and, where known, which page they are on.

    python3 scripts/help-kb/build_sku_pack.py --line eclipse --version 8.8 \
        --json eclipse.catalog.json --out help-kb-private/sku-eclipse.json

Prices are deliberately left out. These lists were compiled from the catalogs, not issued
by the factory, so the help desk may use them to confirm that a code exists and where to
look, and nothing more. A price is only ever quoted from a spec book page.

THE OUTPUT IS PRIVATE: see build_spec_pack.py.
"""
import argparse
import json
import re
import sys
from pathlib import Path

LINES = {"shiloh": "Shiloh", "eclipse": "Eclipse", "aspect": "Aspect"}
PORTAL = "https://my.wwinc.com/"
CHUNK = 2600
PAGE = re.compile(r"^[A-Z]{1,2}\d{1,3}$")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--line", required=True, choices=sorted(LINES))
    ap.add_argument("--version", required=True)
    ap.add_argument("--json", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    args = ap.parse_args()

    name = LINES[args.line]
    book = f"{name} spec book {args.version}"
    rows = [r for r in json.loads(args.json.read_text(encoding="utf-8")) if r.get("line") == args.line and r.get("sku")]
    groups = {}
    for r in rows:
        ref = r.get("sourceRef", "")
        key = ("page", ref) if PAGE.match(ref) else ("kind", r.get("category") or "other")
        groups.setdefault(key, set()).add(str(r["sku"]).strip())

    entries = []
    for (how, key), codes in sorted(groups.items()):
        codes = sorted(codes)
        parts, cur, size = [], [], 0
        for c in codes:
            if size + len(c) + 2 > CHUNK and cur:
                parts.append(cur)
                cur, size = [], 0
            cur.append(c)
            size += len(c) + 2
        if cur:
            parts.append(cur)
        for i, part in enumerate(parts, 1):
            suffix = f"-{i}" if len(parts) > 1 else ""
            if how == "page":
                title = f"{book}, catalog codes on page {key}" + (f" (part {i})" if len(parts) > 1 else "")
                lead = f"These {name} catalog codes are listed on page {key} of the {book}. Open that page for sizes, notes and list prices."
            else:
                title = f"{book}, {key} catalog codes {part[0]} to {part[-1]}"
                lead = f"These are {name} {key} catalog codes in the {book}. The page is not recorded here: use the spec book index to find it."
            entries.append({
                "id": f"sku-{args.line}-{re.sub(r'[^a-z0-9]+', '-', key.lower())}{suffix}",
                "k": "Spec book",
                "t": title,
                "u": PORTAL,
                "l": [args.line],
                "x": lead + "\n" + ", ".join(part),
            })

    pack = {"pack": f"sku-{args.line}", "kind": "codes", "line": args.line, "title": f"{book} catalog codes", "version": args.version, "complete": True, "entries": entries}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(pack, ensure_ascii=False), encoding="utf-8")
    print(f"{pack['title']}: {len(rows)} codes in {len(entries)} entries", file=sys.stderr)


if __name__ == "__main__":
    main()
