"""Read-only, bounded pilot. No discovery, paid calls, or publication."""
import argparse
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.parse import unquote, urlsplit, parse_qs, urlencode
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1] / ".private"
PILOT = ROOT / "pilot"
LIMIT = 10
MAX_BYTES = 5 * 1024 * 1024
TYPES = {".jpg": b"\xff\xd8", ".pdf": b"%PDF-", ".docx": b"PK\x03\x04"}


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(path, value):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False, mode="w", encoding="utf8") as f:
        json.dump(value, f, ensure_ascii=False, indent=2)
    os.replace(f.name, path)


def validate(items, groups):
    if not 1 <= len(items) <= LIMIT:
        raise ValueError("Expected one to ten selected files")
    seen, ids = set(), set()
    for item in items:
        folder, name, key = item["folder"], item["name"], item["id"]
        u = urlsplit(item["url"])
        parts = unquote(u.path).split("/")
        if (u.scheme != "https" or u.netloc != "www.dropbox.com" or len(parts) != 7
                or parts[1:3] != ["scl", "fo"] or parts[-2:] != [folder, name]
                or folder not in groups or folder.casefold() == "1-recipe books"
                or Path(name).suffix.lower() not in TYPES or re.search(r'[\x00-\x1f"\\]', item["url"])
                or folder.casefold() in seen or not re.fullmatch(r"pilot-[0-9]{2}", key)
                or key in ids):
            raise ValueError("Invalid pilot source, duplicate ID or repeated folder")
        seen.add(folder.casefold())
        ids.add(key)


def download(address, ext):
    u = urlsplit(address)
    args = parse_qs(u.query)
    args["dl"] = ["1"]
    link = u._replace(query=urlencode(args, doseq=True), fragment="").geturl()
    # Keep the shared URL out of process arguments, exception text and logs.
    for _ in range(2):
        result = subprocess.run(
            ["curl", "-q", "-fsSL", "--proto", "=https", "--max-redirs", "5",
             "--max-time", "30", "--max-filesize", str(MAX_BYTES), "-K", "-"],
            input=('url = "' + link + '"\n').encode(), capture_output=True)
        if result.returncode == 0 and result.stdout.startswith(TYPES[ext]):
            return result.stdout
    raise ValueError("File unavailable or unexpected format")


def acquire(item, refresh):
    ext = Path(item["name"]).suffix.lower()
    path = PILOT / (item["id"] + ext)
    meta = path.with_suffix(".source.json")
    if meta.exists() and read(meta)["identity"] != [item["folder"], item["name"]]:
        raise ValueError("Do not reuse an assigned source ID")
    if refresh or not meta.exists():
        data = download(item["url"], ext)
        revision = hashlib.sha256(data).hexdigest()
        target = PILOT / (revision + ext)
        if not target.exists() or hashlib.sha256(target.read_bytes()).hexdigest() != revision:
            with tempfile.NamedTemporaryFile(dir=PILOT, delete=False) as f:
                f.write(data)
            os.replace(f.name, target)
        save(meta, {"identity": [item["folder"], item["name"]], "revision": revision})
    revision = read(meta)["revision"]
    source = PILOT / (revision + ext)
    if hashlib.sha256(source.read_bytes()).hexdigest() != revision:
        raise ValueError("Cached source changed")
    return source


def ocr(path):
    try:
        result = subprocess.run([PILOT / "recognize", path], capture_output=True,
                                timeout=90, text=True)
        return result.stdout.strip() if result.returncode == 0 else ""
    except (OSError, subprocess.TimeoutExpired):
        return ""


def extract(path):
    """Return evidence by page or document, never interpreted quantities."""
    if path.suffix == ".docx":
        from docx import Document
        with ZipFile(path) as archive:
            if sum(a.file_size for a in archive.infolist()) > 40*1024*1024:
                raise ValueError("Oversize document")
        doc = Document(path)
        return [{"page": 1, "method": "Word paragraphs",
                 "text": "\n".join(p.text for p in doc.paragraphs),
                 "tables": len(doc.tables), "images": len(doc.inline_shapes)}]
    if path.suffix == ".jpg":
        return [{"page": 1, "method":"Local OCR", "text": ocr(path)}]
    from pypdf import PdfReader
    pdf = PdfReader(path)
    if len(pdf.pages) > 5:
        raise ValueError("Outside the pilot page limit")
    pages = []
    for n, pg in enumerate(pdf.pages, 1):
        text = pg.extract_text()
        prefix = path.with_name(path.stem + "-p" + str(n))
        subprocess.run(["pdftoppm", "-f", str(n), "-l", str(n), "-singlefile",
                        "-scale-to", "1650", "-png", path, prefix], check=True,
                       capture_output=True, timeout=30)
        image = prefix.with_suffix(".png")
        method = "PDF text"
        if len(text.strip()) < 40:
            method = "Local OCR"
            text = ocr(image)
        pages.append({"page": n, "method": method, "text": text})
    return pages


def evidence(path):
    target = path.with_suffix(".evidence.json")
    if target.exists():
        return read(target), True
    pages = extract(path)
    save(target, pages)
    return pages, False


def split_card(text):
    """Conservative first pass. Only the first recipe section can form a draft."""
    first = re.split(r"(?m)^\s*#2\b", text, maxsplit=1)
    lines = [s.strip() if s.strip().startswith("F O R ") else " ".join(s.split())
             for s in first[0].splitlines() if s.strip() and not s.startswith("http")]
    headings = [s.lower().replace(" ", "").strip(":") for s in lines]
    start = next((i for i, h in enumerate(headings) if h == "ingredients"), None)
    stop = next((i for i,h in enumerate(headings)
                 if h in ("directions","instructions","method","preparation")), None)
    title = lines[0] if lines else ""
    byline = next((re.sub(r"^(author:|by )\s*", "", v, flags=re.I)
                   for v in lines if re.match(r"^(?:author:|by )", v, re.I)), "")
    if start is None:
        start = next((i-1 for i,v in enumerate(lines[1:],1)
                      if re.match(r"^(?:[•▪]|[0-9¼½¾⅓⅔])",v)),len(lines))
    if stop is None:
        stop = next((i for i,v in enumerate(lines) if i>start and re.match(
            r"^(?:preheat|in a |in an |place |beat |mix |heat |whisk |combine |pour |blend |stir )",v,re.I)), len(lines))
        after = stop
    else:
        after = stop + 1
    ingredients, groups = [], {}
    for line in lines[start+1:stop]:
        if line.startswith("F O R "):
            groups[str(len(ingredients))] = " ".join(s.replace(" ","") for s in line.split("  "))
            continue
        ingredients.append(line.lstrip("•▪ \t"))
    if len(ingredients)==1 and len(first)>1:
        ingredients = re.split(r",\s*(?=\d)",ingredients[0])
    steps, numbered = [], False
    for line in lines[after:]:
        if re.match(r"^(?:chef.s notes|save to recipe|this delicious recipe|makes \d|\*store|nutrition facts|you might also)",line,re.I):
            break
        marker = re.match(r"^(?:\d+|\x00)[.)]\s+",line)
        if marker:
            numbered = True
            steps.append(line[marker.end():])
        elif numbered and steps:
            steps[-1] += " " + line
        else:
            steps.append(line)
    return dict(title=title, printedAuthor=byline or None, ingredients=ingredients,
                ingredientGroups=groups, steps=steps, multiple=len(first)>1)


def stage(item, groups, pages, revision, patch, default_author):
    # Editorial suggestions are attached to a specific revision, never blindly
    # carried over to a later version of the source.
    if patch and patch["revision"] != revision:
        patch = {}
    raw = split_card(pages[0]["text"])
    edits = patch.get("fields", {})
    card = {**raw, **{k:v for k,v in edits.items() if k in raw and k!="multiple"}}
    author = card["printedAuthor"]
    category, sub = groups[item["folder"]]
    flags = list(patch.get("flags", []))
    if not card["title"] or not card["ingredients"]:
        flags.append("Check the title and ingredient list against the source.")
    if not card["steps"]:
        flags.append("No preparation steps found. Leave them blank until confirmed.")
    if card["multiple"]:
        flags.append("Multiple recipes detected. Only the first section is staged.")
    instructions = " ".join(card["steps"])
    if re.search(r"\b\d{3} degrees\b(?!\s*[FC]\b)", instructions,re.I):
        flags.append("Oven temperature has no explicit °F or °C. Confirm the unit.")
    if re.search(r"0 hours 0 minutes",pages[0]["text"]) and re.search(r"[1-9]\d* minutes",instructions):
        flags.append("The source lists zero minutes, but the directions specify cooking time.")
    if not patch.get("checked") and pages[0]["method"] == "Local OCR":
        flags.append("Check OCR against the page, including wrapped lines and units.")
    if not patch.get("checked"):
        flags.append("Verify the transcription and quantities against the original.")
    if any("\x00" in s for s in card["ingredients"]+card["steps"]):
        flags.append("A character was unreadable. Verify the original.")
    return {
        **card, "id":item["id"], "source": {"filename":item["name"], "folder":item["folder"],
        "modifiedDate":item["date"], "revision":revision, "method":pages[0]["method"],
        "location":patch.get("location","Page 1" if item["name"].lower().endswith(".pdf") else
                             "Document" if item["name"].lower().endswith(".docx") else "Photo")},
        "author":author or default_author, "authorBasis":"printed" if author else "family default",
        "credit":patch.get("credit",""), "nicknames":patch.get("nicknames",[]),
        "categories":list(dict.fromkeys([x for x in [category,sub,*patch.get("additionalCategories",[])] if x])),
        "flags":flags,"notes":patch.get("notes",[]),"details":patch.get("details",""),
        "checked":bool(patch.get("checked")), "status":"needs review" if flags else "draft",
        "adjustedFields":list(edits)
    }


def run(refresh=False):
    selected = read(PILOT/"selection.json")
    groups = {}
    for entry in read(ROOT/"category-preview.json"):
        for i, folder in enumerate(entry["folders"]):
            groups[folder] = (entry["label"],entry["subtitles"][i] if entry.get("subtitles") else None)
    validate(selected, groups)
    default_author = read(PILOT/"settings.json")["defaultAuthor"].strip()
    if not default_author:
        raise ValueError("Set a family default author")
    notes = PILOT/"annotations.json"
    annotations = read(notes) if notes.exists() else {}
    previous = PILOT/"drafts.json"
    old = {c["id"]: c for c in read(previous)} if previous.exists() else {}
    stats = dict(selected=len(selected), added=0, changed=0, unchanged=0, extracted=0,
                 reused=0, flagged=0, published=0, model_calls=0, failed=[])
    cards = []
    for item in selected:
        key = item["id"]
        try:
            path = acquire(item,refresh)
            pages, cached = evidence(path)
            stats["reused" if cached else "extracted"] += 1
            card = stage(item,groups,pages,path.stem,annotations.get(key,{}),default_author)
            stats["added" if key not in old else "unchanged" if card == old[key] else "changed"] += 1
            stats["flagged"] += bool(card["flags"])
            cards.append(card)
        except Exception as err:
            stats["failed"].append([key,type(err).__name__])
    if not stats["failed"] and (stats["added"] or stats["changed"] or len(old)!=len(cards)):
        save(previous,cards)
    if not stats["failed"]:
        from report import report
        report(PILOT, cards)
    from datetime import datetime, timezone
    stats["time"] = datetime.now(timezone.utc).isoformat()
    with (PILOT/"runs.jsonl").open("a") as log:
        log.write(json.dumps(stats)+"\n")
    print(json.dumps(stats))
    return stats


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh",action="store_true",help="Recheck only the selected files, never the whole folder")
    os.umask(0o077)
    with (PILOT/"run.lock").open("a") as lock:
        fcntl.flock(lock,fcntl.LOCK_EX | fcntl.LOCK_NB)
        sys.exit(bool(run(parser.parse_args().refresh)["failed"]))
