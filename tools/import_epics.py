"""Import book texts and chapter boundaries. Never execute scripts from source archives."""
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "KathaYatra.swiftpm/Resources/texts"
REV = "3b6591bd1d6e3b10998eb2f7e859e5edb75445d9"
def save(book_id, title, sections, source, credit, catalog):
    assert all(body.strip() for _,body in sections)
    array = json.dumps(sections,ensure_ascii=False,separators=(",",":"))
    (DEST/(book_id+".js")).write_text("receiveEpic("+json.dumps(book_id)+","+array+");",encoding="utf8")
    catalog.append(dict(id=book_id,title=title,sections=len(sections),url=source,credit=credit))

def main(directory):
    catalog=[]
    source=(directory/"katha-ramayan.txt").read_text(encoding="utf-8-sig")
    marks=list(re.finditer(r"(?m)^Canto ([IVXLC]+)\..*$",source))
    assert len(marks)>400
    groups=[]
    last=source.index("\nAPPENDIX.",marks[-1].end())
    for i,m in enumerate(marks):
        if m[1]=="I": groups.append([])
        stop=marks[i+1].start() if i+1<len(marks) else last
        groups[-1].append([m[0].strip(),source[m.end():stop].strip()])
    assert len(groups)==6
    credit="Ralph T. H. Griffith, 1870–1874 · Project Gutenberg ebook 24869"
    for i,group in enumerate(groups,1):
        save(f"ramayana-{i}",f"Ramayana · Book {i}",group,"https://www.gutenberg.org/ebooks/24869",credit,catalog)
    # Keep the entire source, including appendix, production credits and electronic edition terms.
    (DEST/"griffith-edition.txt").write_text(source,encoding="utf8")
    with zipfile.ZipFile(directory/"katha-maha.zip") as archive:
        prefix="mbh-"+REV+"/"
        for i in range(1,19):
            text=archive.read(prefix+f"txt/maha{i:02}.txt").decode("utf8").replace("\r\n","\n")
            pattern = r"(?m)^(\d+)\s*$" if i in (8,9,10,11,16,17,18) else r"(?im)^SECTION ([IVXLCDM]+)\b[^\n]*"
            marks=list(re.finditer(pattern,text))
            assert marks
            parts=[["Edition introduction",text[:marks[0].start()].strip()]]
            for j,m in enumerate(marks):
                stop=marks[j+1].start() if j+1<len(marks) else len(text)
                body=text[m.end():stop].strip()
                if body: parts.append(["Section "+m[1],body])
            save(f"mahabharata-{i}",f"Mahabharata · Book {i}",parts,
                 "https://github.com/aasi-archive/mbh/blob/"+REV+f"/txt/maha{i:02}.txt",
                 "Kisari Mohan Ganguli, 1883–1896 · Sacred Texts / AASI transcription",catalog)
    (ROOT/"content/epics.json").write_text(json.dumps(catalog,indent=2),encoding="utf8")
    print([(c["id"],c["sections"]) for c in catalog])

if __name__=="__main__": main(Path(sys.argv[1]))

