import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import pilot


class PilotTests(unittest.TestCase):
    def setUp(self):
        self.item = {"name":"card.pdf", "id":"pilot-01", "folder":"Breakfast", "date":"May 1, 2025"}
        self.groups = {"Breakfast": ("Breakfast", None)}
        self.pages = [{"method":"PDF text", "text": "Pear toast\nIngredients\n1 pear\nDirections\n1. Slice.\n2. Serve."}]

    def draft(self, **fields):
        return pilot.stage(self.item, self.groups, self.pages, "rev", fields, "Default")

    def test_separate_names_and_multiple_categories(self):
        c = self.draft(revision="rev", nicknames=["Weekend"], additionalCategories=["Breakfast","Snacks"])
        self.assertEqual(c["author"], "Default")
        self.assertIsNone(c["printedAuthor"])
        self.assertEqual(c["nicknames"], ["Weekend"])
        self.assertEqual(c["categories"], ["Breakfast","Snacks"])
        self.pages[0]["text"] = self.pages[0]["text"].replace("Ingredients", "Author: Person\nIngredients")
        self.assertEqual(self.draft()["author"],"Person")

    def test_changed_revision_invalidates_old_corrections(self):
        c = self.draft(revision="old", checked=True, fields={"title":"Stale"})
        self.assertEqual(c["title"],"Pear toast")
        self.assertFalse(c["checked"])
        self.assertTrue(c["flags"])

    def test_preserves_quantities_and_numbered_lines(self):
        self.pages[0]["text"] = "Toast\nIngredients\n• 1 ½ cups flour\nDirections\n1. Heat to\n350°F.\n2. Bake."
        c = self.draft()
        self.assertEqual(c["ingredients"], ["1 ½ cups flour"])
        self.assertEqual(c["steps"], ["Heat to 350°F.", "Bake."])

    def test_multiple_recipes_remain_separate(self):
        self.pages[0]["text"]="Cake\n#1 First\n1 egg, 1 cup milk\nBeat well.\n#2 Second\n2 eggs"
        c = self.draft(revision="rev", checked=True)
        self.assertEqual(c["ingredients"], ["1 egg","1 cup milk"])
        self.assertEqual(c["steps"], ["Beat well."])
        self.assertTrue(c["flags"])

    def test_missing_directions_not_invented(self):
        self.pages[0]["text"]="Dressing\nIngredients\n1 lemon"
        c=self.draft(revision="rev",checked=True)
        self.assertEqual(c["steps"],[])
        self.assertEqual(c["status"],"needs review")

    def test_time_and_temperature(self):
        self.pages[0]["text"]="Bread\nTotal time: 0 hours 0 minutes\nIngredients\n1 loaf\nDirections\nBake at 350 degrees for 25 minutes."
        self.assertEqual(len(self.draft(revision="rev",checked=True)["flags"]),2)

    def test_no_collection_or_duplicate_folders(self):
        item={**self.item,"url":"https://www.dropbox.com/scl/fo/example/example/Breakfast/card.pdf"}
        pilot.validate([item],self.groups)
        for items in ([item]*11, [item,{**item,"id":"pilot-02"}], [{**item,"folder":"1-RECIPE BOOKS"}],
                      [{**item,"name":"other.pdf"}], []):
            with self.assertRaises(ValueError):
                pilot.validate(items,self.groups)

    def test_cached_page_read_only_once(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(pilot,"extract",return_value=self.pages) as extract:
            path=Path(tmp)/"revision.pdf"
            self.assertFalse(pilot.evidence(path)[1])
            self.assertTrue(pilot.evidence(path)[1])
            extract.assert_called_once()

    def test_one_retry_and_reject_non_pdf_response(self):
        with patch("pilot.subprocess.run") as curl:
            curl.return_value.returncode=0
            curl.return_value.stdout=b"not a PDF"
            with self.assertRaises(ValueError):
                pilot.download("https://example.invalid/card.pdf",".pdf")
            self.assertEqual(curl.call_count,2)


if __name__ == "__main__":
    unittest.main()
