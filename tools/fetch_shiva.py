"""Cache revision-pinned Sanskrit Wikisource chapter pages for the illustrated Shiva reader."""
from pathlib import Path
from collections import Counter
import concurrent.futures
import json
import re
import sys
import time
import requests

API = "https://sa.wikisource.org/w/api.php"
CACHE = Path(sys.argv[1])
CACHE.mkdir(exist_ok=True, parents=True)

def query(**fields):
    for attempt in range(5):
        try:
            response = requests.get(API, params=dict(action="query", format="json", **fields),
                                    headers={"User-Agent":"KathaYatra/1.0 (offline Sanskrit text edition; source research)"}, timeout=65)
            if response.status_code == 429:
                time.sleep(int(response.headers.get("Retry-After", "35")))
            response.raise_for_status()
            return response.json()
        except (ValueError, requests.RequestException):
            if attempt == 4: raise
            time.sleep(2**attempt)

def fetch(ids):
    dest = CACHE / (str(ids[0])+".json")
    if dest.exists(): dest = CACHE / ("chapters-"+str(ids[0])+".json")
    result = query(pageids="|".join(map(str,ids)), prop="revisions",rvprop="ids|content",rvslots="main")
    pages=list(result["query"]["pages"].values())
    if len(pages)!=len(ids): raise ValueError("Incomplete API response")
    dest.write_text(json.dumps(pages,ensure_ascii=False),encoding="utf8")

if __name__ == "__main__":
    entries=[]
    continuation={}
    while True:
        data=query(list="allpages",apprefix="शिवपुराणम्/",aplimit=500,**continuation)
        entries.extend(data["query"]["allpages"])
        continuation=data.get("continue")
        if not continuation: break
    (CACHE/"catalog.json").write_text(json.dumps(entries,ensure_ascii=False),encoding="utf8")
    known = {x["pageid"] for f in CACHE.glob("*.json") if f.name != "catalog.json"
             for x in json.loads(f.read_text(encoding="utf8"))}
    ids=[e["pageid"] for e in entries if e["pageid"] not in known and "/संहिता" in e["title"]
         and re.search(r"/अध्यायः [०-९]{2}$",e["title"])]
    print("Fetching",len(ids),"remaining chapters",flush=True)
    for n in range(0,len(ids),40):
        fetch(ids[n:n+40])
        time.sleep(3)
