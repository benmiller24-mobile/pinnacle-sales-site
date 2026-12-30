#!/usr/bin/env python3
"""Turn a W.W. Wood interactive catalog (spec book) into a private reading pack for the
Dealer Hub help desk.

    python3 scripts/help-kb/build_spec_pack.py --line eclipse --version 8.8.1 \
        --pdf eclipse_catalog_v881_interactive.pdf --out help-kb-private/spec-eclipse.json

    # or, from the text Google Drive returns for a PDF (used when the PDF is too big to download):
    python3 scripts/help-kb/build_spec_pack.py --line shiloh --version 34.2.0 \
        --drive-markdown shiloh.md --out help-kb-private/spec-shiloh.json

One entry is written per catalog page, plus index entries that say which page each item is
on. Entries have the same shape as the hub's own reading list (src/pages/dealer-hub/help-kb.json.ts).

THE OUTPUT IS PRIVATE. Spec books are dealer-only and this repository is public, so packs
are written to help-kb-private/ (ignored by git) and loaded into Netlify with
scripts/dealer-hub-help-kb.mjs. Never commit a pack.

Needs `pdftotext` (poppler) for --pdf. No Python packages.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

LINES = {"shiloh": "Shiloh", "eclipse": "Eclipse", "aspect": "Aspect"}
PORTAL = "https://my.wwinc.com/"  # where dealers open the interactive spec books
MIN_PAGE_CHARS = 350  # shorter pages are covers and navigation tiles
MIN_UNLABELLED_CHARS = 1200  # a page with no page label is kept only when it has real text
MIN_CHANGE_LOG_CHARS = 80  # the last page of a change log is short and holds the newest changes
MAX_PAGE_CHARS = 9000
INDEX_CHUNK_CHARS = 3500
LABEL = re.compile(r"^[A-Z]{1,2}\d{1,3}$")


def tidy(text: str) -> str:
    text = text.replace("\u00a0", " ").replace("\r", "")
    text = re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", "", text)  # stray control characters from the PDF
    text = re.sub(r"[ \t]{2,}", "  ", text)  # keep a column gap, drop the padding
    text = re.sub(r" +\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def unspace(text: str) -> str:
    """Catalog headings are letter-spaced ("S i n k  B a s e"). Close them up when a line is mostly single letters."""
    out = []
    for line in text.split("\n"):
        tokens = line.split(" ")
        singles = sum(1 for t in tokens if len(t) == 1)
        if len(tokens) >= 6 and singles / len(tokens) > 0.7:
            line = re.sub(r"(?<=\S) (?=\S)", "", re.sub(r" {2,}", "\u0000", line)).replace("\u0000", " ")
        out.append(line)
    return "\n".join(out)


# ---------------------------------------------------------------------------
# Reading the two kinds of input into [(pdf_page_number, text)]
# ---------------------------------------------------------------------------

def pages_from_pdf(pdf: Path):
    raw = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], check=True, capture_output=True).stdout.decode("utf-8", "replace")
    return [(i + 1, page) for i, page in enumerate(raw.split("\f"))]


PAGE_MARK = re.compile(r"\|\s*\[\*\*Page (\d+)\*\*\]\(\)\s*\|")


def pages_from_drive_markdown(path: Path):
    text = path.read_text(encoding="utf-8")
    parts = PAGE_MARK.split(text)
    pages = []
    for i in range(1, len(parts) - 1, 2):
        body = parts[i + 1]
        body = re.sub(r"\n\|\s*\|\n\|\s*:-:\s*\|\n?$", "\n", body)  # the next marker's table header
        pages.append((int(parts[i]), body))
    return pages


LINK = re.compile(r"\[([^\]]*)\]\(#(\d+)\)")


def toc_from_markdown(pages):
    """The interactive index lists each item twice: its name, then its page label, both linked to the PDF page."""
    by_page, items = {}, []
    for _, body in pages:
        links = LINK.findall(body)
        for (name, target), (label, target2) in zip(links, links[1:]):
            label = label.strip().strip("*")
            if target == target2 and LABEL.match(label) and not LABEL.match(name.strip()):
                by_page.setdefault(int(target), label)
                items.append((re.sub(r"\\", "", name).strip(), label))
    return by_page, items


def strip_markdown(body: str) -> str:
    body = LINK.sub(lambda m: m.group(1), body)
    body = re.sub(r"\[([^\]]*)\]\(\)", r"\1", body)
    body = re.sub(r"\\([\\`*_{}\[\]()#+\-.!|>~])", r"\1", body)
    body = re.sub(r"\*{1,3}([^*\n]+)\*{1,3}", r"\1", body)
    body = re.sub(r"^\|\s*(:?-+:?\s*\|\s*)+$", "", body, flags=re.M)  # table rule rows
    body = re.sub(r"^-{3,}$", "", body, flags=re.M)
    return body


def label_from_footer(text: str):
    """pdftotext keeps the page label ("C18") at the start of the last line of a real catalog page."""
    lines = [l.strip() for l in text.strip().split("\n") if l.strip()]
    for line in reversed(lines[-3:]):
        tokens = line.split()
        for token in (tokens[:1] + tokens[-1:]):  # left-hand pages lead with it, right-hand pages end with it
            if LABEL.match(token):
                return token
    return None


def title_of(text: str, fallback: str) -> str:
    for line in text.split("\n"):
        line = line.strip(" -–|#*")
        if 4 <= len(line) <= 90 and re.search(r"[A-Za-z]{3}", line) and "INTERACTIVE CATALOG" not in line.upper().replace(" ", "").replace("INTERACTIVECATALOG", "INTERACTIVE CATALOG"):
            return re.sub(r"\s{2,}", " ", line)
    return fallback


# The label may be a list or a range ("C14, C15", "P1–P4"): the first page is the one recorded.
INDEX_ROW = re.compile(r"^(.{3,90}?)[ .]*[ .]([A-Z]{1,2}\d{1,3})(?:\s*[,–-]\s*[A-Z]{0,2}\d{1,3})*$")
LABEL_LIST = re.compile(r"^[A-Z]{1,2}\d{1,3}(?:\s*[,–-]\s*[A-Z]{0,2}\d{1,3})*$")
MIN_INDEX_ROWS = 15  # a page is an index when it has at least this many "Item … C18" rows
MIN_INDEX_SHARE = 0.5  # … and they are at least this share of its lines


def index_rows(text: str):
    """Every "Item ..... C18" pair on a page.

    Index pages come in three layouts: one column with the label ranged right (Shiloh, Eclipse
    table of contents), two columns with dot leaders (Aspect table of contents), and three
    columns with the label straight after the name (Aspect index). Splitting each line on its
    column gaps and reading a label off the end of each cell covers all three.
    """
    rows = []
    for line in text.split("\n"):
        cells = []
        for part in re.split(r"\s{2,}", line.strip()):
            # A label ranged right sits in its own column: put it back on the end of its item.
            if cells and LABEL_LIST.match(part) and not INDEX_ROW.match(cells[-1]):
                cells[-1] = f"{cells[-1]} {part}"
            elif part:
                cells.append(part)
        for cell in cells:
            m = INDEX_ROW.match(cell)
            if not m:
                continue
            name = re.sub(r"[ .]+$", "", m.group(1)).strip()
            if len(name) >= 3 and re.search(r"[A-Za-z]{3}", name) and not LABEL.match(name):
                rows.append((name, m.group(2)))
    return rows


def is_index_page(text: str) -> bool:
    """A table of contents, section index or index page: read for its rows, never kept as a page.

    Only the first page of a table of contents carries the heading at the top. Continuation
    pages are recognised by what they are made of: mostly "Item … C18" rows.
    """
    head = text[:400].lower()
    squeezed = re.sub(r"\s+", "", head)
    if "table of contents" in head or "tableofcontents" in squeezed or "section index" in head or "quick navigation" in head:
        return True
    lines = [l for l in text.split("\n") if l.strip()]
    rows = index_rows(text)
    return len(rows) >= MIN_INDEX_ROWS and len(rows) >= MIN_INDEX_SHARE * len(lines)


def is_change_log(text: str) -> bool:
    """The book's own list of what each version added, removed or repriced.

    Its rows end in the page each change is on, so it reads like an index and its last row
    reads like a page label. It is neither: it is kept as a page, named by its PDF page.
    """
    first = next((l for l in text.split("\n") if l.strip()), "")
    return re.sub(r"\s+", "", first).lower().startswith("changelog")


def is_navigation_help(text: str) -> bool:
    """The interactive catalog's own "how to use this PDF" pages. Nothing a dealer would ask about."""
    probe = re.sub(r"\s+", "", text[:300] + text[-300:]).lower()
    return "navigationhelp" in probe or "navigatingtheinteractivecatalog" in probe


# ---------------------------------------------------------------------------

def build(line: str, version: str, pages, toc_by_page, toc_items, from_markdown: bool):
    name = LINES[line]
    book = f"{name} spec book {version}"
    entries, seen, skipped = [], set(), 0

    for number, raw in pages:
        body = strip_markdown(raw) if from_markdown else raw
        text = tidy(unspace(body))
        if from_markdown:  # Drive puts a blank line between every fragment of a page
            text = re.sub(r"\n{2,}", "\n", text)
            text = re.sub(r"\n•\n", "\n• ", text)
        change_log = is_change_log(text)
        if not change_log and is_index_page(text):
            if not from_markdown:  # index pages in a PDF: harvest "Item ..... C18" rows
                toc_items.extend(index_rows(text))
            skipped += 1
            continue
        if len(text) < (MIN_CHANGE_LOG_CHARS if change_log else MIN_PAGE_CHARS):
            skipped += 1
            continue
        label = None if change_log else toc_by_page.get(number) or label_from_footer(text)
        if is_navigation_help(text) or (not label and not change_log and len(text) < MIN_UNLABELLED_CHARS):
            skipped += 1
            continue
        # An unlabelled page is named by its PDF page number. "pdf12", never "p12": the books
        # have a section P, and its page P12 must keep the id spec-<line>-p12.
        ref = label or f"pdf{number}"
        entry_id = f"spec-{line}-{ref.lower()}"
        if entry_id in seen:  # a label that runs over two PDF pages
            entry_id = f"{entry_id}-pdf{number}"
        seen.add(entry_id)
        where = f"page {label}" if label else f"PDF page {number}"
        if len(text) > MAX_PAGE_CHARS:
            text = text[:MAX_PAGE_CHARS] + " …"
        entries.append({
            "id": entry_id,
            "k": "Spec book",
            "t": f"{book}, {where}: {title_of(text, name)}",
            "u": PORTAL,
            "l": [line],
            "x": text,
        })

    # Index: which page each item is on, in alphabetical chunks.
    unique = sorted({(n, l) for n, l in toc_items if n and not LABEL.match(n)}, key=lambda p: p[0].lower())
    chunk, size, part = [], 0, 1
    def flush():
        nonlocal chunk, size, part
        if not chunk:
            return
        entries.append({
            "id": f"spec-{line}-index-{part}",
            "k": "Spec book",
            "t": f"{book}, index of items ({chunk[0].split(':')[0][:24]} to {chunk[-1].split(':')[0][:24]})",
            "u": PORTAL,
            "l": [line],
            "x": f"Where each item is in the {book}. Item: page.\n" + "\n".join(chunk),
        })
        chunk, size, part = [], 0, part + 1
    for item, label in unique:
        row = f"{item}: page {label}"
        if size + len(row) > INDEX_CHUNK_CHARS:
            flush()
        chunk.append(row)
        size += len(row) + 1
    flush()

    return entries, skipped, len(unique)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--line", required=True, choices=sorted(LINES))
    ap.add_argument("--version", required=True, help="catalog number as printed on the cover, e.g. 8.8.1")
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--pdf", type=Path)
    src.add_argument("--drive-markdown", type=Path)
    ap.add_argument("--total-pages", type=int, help="pages in the full catalog, when the input holds only part of it")
    ap.add_argument("--out", required=True, type=Path)
    args = ap.parse_args()

    if args.pdf:
        pages = pages_from_pdf(args.pdf)
        toc_by_page, toc_items = {}, []
    else:
        pages = pages_from_drive_markdown(args.drive_markdown)
        toc_by_page, toc_items = toc_from_markdown(pages)

    entries, skipped, indexed = build(args.line, args.version, pages, toc_by_page, toc_items, bool(args.drive_markdown))
    last = max((n for n, _ in pages), default=0)
    total = args.total_pages or last
    pack = {
        "pack": f"spec-{args.line}",
        "kind": "spec",
        "line": args.line,
        "title": f"{LINES[args.line]} spec book {args.version}",
        "version": args.version,
        "pagesRead": last,
        "pagesInBook": total,
        "complete": last >= total,
        "entries": entries,
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(pack, ensure_ascii=False), encoding="utf-8")
    chars = sum(len(e["x"]) for e in entries)
    print(f"{pack['title']}: {len(entries)} entries, {chars:,} characters, {indexed} indexed items, "
          f"{skipped} pages skipped, pages 1-{last} of {total}{'' if pack['complete'] else '  ** INCOMPLETE **'}", file=sys.stderr)


if __name__ == "__main__":
    main()
