"""Recreate the two private research excerpts from the pinned local CSVs."""
import csv
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "KathaYatra.swiftpm" / "Resources"
BASE = "https://huggingface.co/datasets/dataspoof/Puranas-dataset/blob/b923557/"

def between(text, start, end):
    if text.count(start) != 1 or text.count(end) != 1:
        raise ValueError("Check embedded verse markers against the pinned edition")
    return text.split(start)[1].split(end)[0].strip()

def extract(folder, name, scripture, verse):
    source = folder / name
    with source.open(encoding="utf-8-sig", newline="") as stream:
        for line, row in enumerate(csv.DictReader(stream), 2):
            if scripture == "Shiva":
                if (row["Book"], row["Chapter"], row["Verse"]) != ("1", "7", "16"):
                    continue
                latin, devanagari = row["Sanskrit_IAST"], row["Sanskrit_Devanagari"]
            else:
                if "ViP_1,12.92 " not in row["Sanskrit_IAST"]:
                    continue
                latin = between(row["Sanskrit_IAST"], "ViP_1,12.91 ", " ViP_1,12.92")
                devanagari = between(row["Sanskrit_Devanagari"], "विप्_१,१२.९१ ", " विप्_१,१२.९२")
            return dict(id=scripture.lower(), reference=verse, iast=latin, sanskrit=devanagari,
                        url=BASE + name, record=line, sha256=hashlib.sha256(source.read_bytes()).hexdigest())
    raise ValueError(f"Missing passage in {name}")

if __name__ == "__main__":
    folder = Path(sys.argv[1])
    samples = [
        extract(folder, "Sivapurana_books_1_7_cleaned_with_devanagari.csv", "Shiva", "Vidyeśvara Saṃhitā 1.7.16"),
        extract(folder, "Vishnupurana_cleaned_with_devanagari.csv", "Vishnu", "Viṣṇu Purāṇa 1.12.92"),
    ]
    DATA.mkdir(parents=True, exist_ok=True)
    (DATA / "samples.json").write_text(json.dumps(samples, ensure_ascii=False, indent=2), encoding="utf-8")

