#!/usr/bin/env python3
"""Checks for build_spec_pack.py. No catalog is needed: every page here is made up.

    python3 scripts/help-kb/test_build_spec_pack.py
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import build_spec_pack as b  # noqa: E402

FILL = "Notes for this cabinet. " * 20  # enough text for a page to be kept


def page(title: str, label: str, body: str = FILL) -> str:
    return f"{title}\n{body}\n{' ' * 60}{label}\n"


def run(pages, line="eclipse"):
    entries, skipped, indexed = b.build(line, "9.9.9", list(enumerate(pages, 1)), {}, [], False)
    return {e["id"]: e for e in entries}, skipped, indexed


class IndexRows(unittest.TestCase):
    def test_one_column_label_ranged_right(self):
        self.assertEqual(b.index_rows("1/4” Bar Back                                  Q49\nSink Base Cabinet                              I6"),
                         [("1/4” Bar Back", "Q49"), ("Sink Base Cabinet", "I6")])

    def test_two_columns_with_dot_leaders(self):
        row = "Policies & Procedures..........................B1                    Base Moulding.................N2"
        self.assertEqual(b.index_rows(row), [("Policies & Procedures", "B1"), ("Base Moulding", "N2")])

    def test_three_columns_label_straight_after_the_name(self):
        row = "Index                                   Corbel 4 M15                         Notes P1–P4"
        self.assertEqual(b.index_rows(row), [("Corbel 4", "M15"), ("Notes", "P1")])

    def test_a_list_of_pages_records_the_first(self):
        self.assertEqual(b.index_rows("93” Tall Cabinetry C14, C15"), [("93” Tall Cabinetry", "C14")])

    def test_a_price_row_is_not_an_index_row(self):
        self.assertEqual(b.index_rows("SW18--(12)   752   791   829   881"), [])
        self.assertEqual(b.index_rows("Charge Per Door      $0      $44      $88      $150"), [])


class PageKinds(unittest.TestCase):
    def test_table_of_contents_heading_letter_spaced_or_not(self):
        self.assertTrue(b.is_index_page("  Table of Contents\nItem   Page\n"))
        self.assertTrue(b.is_index_page(b.tidy(b.unspace("          TA B L E O F C O N T E N T S\nResources....A1"))))

    def test_continuation_page_is_recognised_by_its_rows(self):
        rows = "\n".join(f"Wall Cabinet {i} Specifications                      E{i}" for i in range(1, 31))
        self.assertTrue(b.is_index_page(rows + "\n                    Table of Contents\n"))

    def test_a_cabinet_page_is_not_an_index(self):
        self.assertFalse(b.is_index_page(page("Sink Base Cabinet", "I6")))

    def test_change_log_is_not_an_index_and_has_no_label(self):
        log = "Change Log (Continued)\nVersion  New  Item Description  Page\n" + "\n".join(f"9.{i}.0   Added Range Hood {i}     G{i}" for i in range(1, 31))
        self.assertTrue(b.is_change_log(log))
        got, _, indexed = run([log, page("Range Hood 30", "G30")])
        self.assertIn("spec-eclipse-pdf1", got)  # kept, named by its PDF page, not by the "G30" its last row ends in
        self.assertIn("spec-eclipse-g30", got)
        self.assertNotIn("spec-eclipse-g30-pdf2", got)
        self.assertEqual(indexed, 0)  # its rows are not index rows

    def test_last_short_change_log_page_is_kept(self):
        got, _, _ = run(["Change Log (Continued)\nVersion  New  Item Description  Page\n9.9.9   Removed two trend paint colors and added three   D16\n"])
        self.assertIn("spec-eclipse-pdf1", got)

    def test_a_cover_with_a_change_log_button_is_not_a_change_log(self):
        self.assertFalse(b.is_change_log("PRICING & SPECIFICATIONS\nCATALOG NO. 9.9.9\nMenu      Change Log\n"))

    def test_control_characters_are_dropped(self):
        self.assertEqual(b.tidy("Pediment 1\x08   F2"), "Pediment 1  F2")

    def test_navigation_help_is_skipped(self):
        got, skipped, _ = run(["Navigating the Interactive Catalog\n" + FILL * 4 + "\n N avigation H el p      INTERACTIVE CATALOG 9.9.9\n"])
        self.assertEqual((got, skipped), ({}, 1))


class Ids(unittest.TestCase):
    def test_unlabelled_page_never_takes_a_section_p_id(self):
        # PDF page 2 has no label; the book also has a page labelled P2.
        got, _, _ = run([page("Cover", "A1"), "Limited Warranty\n" + FILL * 4, page("Vanity Tall Custom", "P2")])
        self.assertEqual(sorted(got), ["spec-eclipse-a1", "spec-eclipse-p2", "spec-eclipse-pdf2"])
        self.assertIn("page P2", got["spec-eclipse-p2"]["t"])
        self.assertIn("PDF page 2", got["spec-eclipse-pdf2"]["t"])

    def test_a_label_over_two_pdf_pages_keeps_both(self):
        got, _, _ = run([page("Columns", "S9"), page("Columns (Continued)", "S9")])
        self.assertEqual(sorted(got), ["spec-eclipse-s9", "spec-eclipse-s9-pdf2"])

    def test_index_entries_are_built_from_contents_pages(self):
        toc = "  Table of Contents\nItem   Page\n" + "\n".join(f"Base Cabinet {i}                       I{i}" for i in range(1, 21))
        got, _, indexed = run([toc, page("Base Cabinet 1", "I1")])
        self.assertEqual(indexed, 20)
        self.assertIn("Base Cabinet 7: page I7", got["spec-eclipse-index-1"]["x"])

    def test_every_id_is_one_the_help_desk_accepts(self):
        import re
        got, _, _ = run([page("Cover", "A1"), "Limited Warranty\n" + FILL * 4, page("Columns", "S9"), page("Columns", "S9")])
        for entry_id in got:
            self.assertRegex(entry_id, re.compile(r"^[a-z0-9][a-z0-9-]{0,80}$"))


if __name__ == "__main__":
    unittest.main()
