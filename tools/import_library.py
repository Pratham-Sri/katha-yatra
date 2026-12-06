"""Package every row of the 16 pinned research CSVs for offline, per-volume reading."""
import csv
import hashlib
import html
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "KathaYatra.swiftpm/Resources"
SOURCE = "https://huggingface.co/datasets/dataspoof/Puranas-dataset/blob/b923557/"
TITLES = {
    "Agnipurana": "Agni Purana", "Bhagavatam": "Bhagavata Purana",
    "Brahmandapurana": "Brahmanda Purana", "Brahmapurana": "Brahma Purana",
    "Devigita": "Devi Gita", "Garudapurana": "Garuda Purana", "Kurmapurana": "Kurma Purana",
    "Markandeyapurana": "Markandeya Purana", "Matsyapurana": "Matsya Purana",
    "Naradapurana": "Narada Purana", "Narasimhapurana": "Narasimha Purana",
    "Sivapurana": "Shiva Purana", "Skandapurana": "Skanda Purana · Reva Khanda",
    "Vamanapurana": "Vamana Purana · Saromahatmya", "Vayupurana": "Vayu Purana · Reva Khanda",
    "Vishnupurana": "Vishnu Purana",
}

def package(directory):
    csv.field_size_limit(32 * 1024 * 1024)
    target = RES / "texts"
    target.mkdir(exist_ok=True)
    template = (ROOT / "ui/volume.html").read_text(encoding="utf8")
    files = {p.name.split("_")[0]: p for p in directory.glob("*.csv")}
    if set(files) != set(TITLES):
        raise ValueError("Expected all sixteen repository files from revision b923557")
    catalogue = []
    for key, title in TITLES.items():
        path = files[key]
        with path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.reader(stream)
            fields = next(reader)
            rows = list(reader)
        if not rows or any(len(row) != len(fields) for row in rows):
            raise ValueError(f"Inconsistent CSV columns in {path}")
        meta = dict(id=key.lower(), title=title, rows=len(rows), fields=fields,
                    filename=path.name, url=SOURCE+path.name,
                    sha256=hashlib.sha256(path.read_bytes()).hexdigest())
        payload = json.dumps(dict(meta=meta, rows=rows), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
        (target / (meta["id"] + ".html")).write_text(template.replace("/*TITLE*/",html.escape(title)).replace("/*DATA*/",payload),encoding="utf8")
        catalogue.append(meta)
    (ROOT / "content/volumes.json").write_text(json.dumps(catalogue,ensure_ascii=False,indent=2),encoding="utf8")
    print(f"Packaged {sum(v['rows'] for v in catalogue):,} source records from {len(catalogue)} files.")

if __name__ == "__main__":
    package(Path(sys.argv[1]))

