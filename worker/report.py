"""Generate an offline review from staged records. No private links are included."""
import base64
import json
import os
from pathlib import Path
import re
import tempfile


def report(directory, cards):
    entries = []
    for card in cards:
        source = card["source"]
        revision = source["revision"]
        ext = Path(source["filename"]).suffix.lower()
        if ext == ".docx":
            data = json.loads((directory / (revision+".evidence.json")).read_text())
            entry = {"evidence":re.split(r"(?m)^\s*#2\b", data[0]["text"], maxsplit=1)[0]}
        else:
            mime, suffix = ("image/jpeg", ".jpg") if ext==".jpg" else ("image/png","-p1.png")
            encoded = base64.b64encode((directory / (revision+suffix)).read_bytes()).decode()
            entry = {"image":f"data:{mime};base64,{encoded}"}
        entries.append({**card, **entry})
    payload = json.dumps(entries, ensure_ascii=False).replace("<", "\\u003c")
    template = Path(__file__).with_name("review.html").read_text()
    with tempfile.NamedTemporaryFile(dir=directory, delete=False, mode="w", encoding="utf8") as f:
        f.write(template.replace("__PILOT_DATA__", payload))
    os.replace(f.name, directory/"review.html")
