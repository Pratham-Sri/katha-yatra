"""Capture the precise source records used by the illustrated expansion."""
import csv
import hashlib
import json
import re
import sys
from pathlib import Path

from import_library import ROOT, SOURCE

BHAGAVATA = {"matsya":(8,24,44), "vamana":(8,22,2), "gajendra":(8,3,32),
             "govardhana":(10,25,19), "kaliya":(10,16,60)}
VISHNU = {"earth":(4,26), "churning":(9,87)}

def passages(folder):
    csv.field_size_limit(32 * 1024 * 1024)
    output = []
    for prefix in ("Bhagavatam", "Vishnupurana"):
        path = next(folder.glob(prefix + "_*.csv"))
        checksum = hashlib.sha256(path.read_bytes()).hexdigest()
        with path.open(encoding="utf-8-sig", newline="") as stream:
            for n, row in enumerate(csv.DictReader(stream),2):
                texts = [row["Sanskrit_IAST"],row["Sanskrit_Devanagari"]]
                if prefix == "Bhagavatam":
                    for key, ref in BHAGAVATA.items():
                        if tuple(row[k] for k in ("Skandha","Chapter","Verse")) == tuple(map(str,ref)):
                            output.append((key,n,texts,path.name,checksum))
                else:
                    for key,(chapter,verse) in VISHNU.items():
                        pair=[]
                        for text, marker in zip(texts,("ViP_","विप्_")):
                            bounds=[f"1,{chapter}.{v}" for v in (verse-1,verse)]
                            if marker.startswith("व"):
                                bounds=[s.translate(str.maketrans("0123456789","०१२३४५६७८९")) for s in bounds]
                            match=re.search(re.escape(marker+bounds[0]) + r"\s+([^_]+?)\s+" + re.escape(marker+bounds[1])+r"(?!\d)",text)
                            if match:
                                pair.append(match[1].strip())
                        if len(pair)==2: output.append((key,n,pair,path.name,checksum))
    if sorted(r[0] for r in output)!=sorted([*BHAGAVATA,*VISHNU]):
        raise ValueError("Missing or repeated source anchor")
    return [dict(id=k,record=n,iast=txt[0],sanskrit=txt[1],url=SOURCE+name,sha256=sha) for k,n,txt,name,sha in output]

if __name__ == "__main__":
    out=passages(Path(sys.argv[1]))
    (ROOT/"content/story-passages.json").write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding="utf8")

