# Ten-recipe pilot

This local macOS worker produces review drafts only. It never writes to Dropbox, changes the published catalog, enumerates a share, processes the books directory, or calls a model service. It runs separately from Next.js.

## What happens on a run

1. Validate the entire private selection before fetching anything. Accept up to ten distinct source folders and IDs, one standalone JPG, DOCX or PDF per folder. Require a direct child of a folder in the approved preview map. The source links come from a manually selected set in the viewer.
2. Reuse the private local file or read a selected address with one retry, a 5 MB cap and a format check. A refresh re-reads the same selected files to compare content hashes. It does not test Dropbox revision metadata or discover new files.
3. Use Word paragraphs, PDF text or local macOS Vision OCR. Preserve page evidence and reuse it by content hash. Stop at five PDF pages. The parser proposes a single first-page or first-section draft and keeps other sections out of that draft. Multi-page continuations, image-only Word documents, tables and alternative recipe layouts need human checks.
4. Keep the original byline separate from the family default, credit, nicknames, categories and source location. Apply reviewed fields only to the matching source revision. Keep unreviewed drafts flagged. If an input fails, leave the previous draft set intact.
5. Generate a local comparison report with embedded page images or extracted Word paragraphs. Inspect the flags before considering an import. The report contains private content even though it has no shared-folder link.

## Local setup

Use Python 3.12, Poppler with pdftoppm on PATH, curl, Swift and macOS Vision. Install the pinned Python libraries from [requirements.txt](requirements.txt). From the project root, create the private working directory and build the OCR helper.

```sh
mkdir -p .private/pilot
chmod 700 .private/pilot
swiftc worker/recognize.swift -o .private/pilot/recognize
python3 -m unittest discover -s worker
```

The configured Mac already has private inputs. Other checkouts deliberately have none. Keep these files in the ignored directory.

| Input | Purpose |
| --- | --- |
| `.private/category-preview.json` | Approved labels and source folders, including optional subcategories |
| `.private/pilot/selection.json` | List of assigned IDs, original folder names, filenames, viewer dates and individual file URLs |
| `.private/pilot/settings.json` | Family default author under `defaultAuthor` |
| `.private/pilot/annotations.json` | Optional revision-specific field corrections, credits, category suggestions, nicknames, flags and notes keyed by ID |

Run `python3 worker/pilot.py` to use the local cache, fetching only missing selected files. Use `python3 worker/pilot.py --refresh` to recheck the same selection. An exclusive lock prevents overlapping runs. Inspect `.private/pilot/drafts.json`, `runs.jsonl` and `review.html`. The local development server also shows the report at [/pilot](http://127.0.0.1:3000/pilot). The report route returns 404 in production.

## Limits before scaling up

The first pilot included human verification and corrections. It tested a bounded selection, not a general-purpose unattended import. Build reliable viewer-only inventory and source identity tracking before expanding beyond that set. Preserve corrections through revision review and provide section identifiers for every recipe in multi-recipe documents. Check extracted amounts, units and step order against originals, and measure review time before scheduling new imports.
