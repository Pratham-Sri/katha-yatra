"""Build the offline seven-samhita reader from Wikisource revisions and the English contents."""
import html
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "KathaYatra.swiftpm/Resources/texts/shiva"
NAMES = ["Vidyeshvara", "Rudra", "Shatarudra", "Kotirudra", "Uma", "Kailasa", "Vayaviya"]
PARTS = {"2.1":"Srishti", "2.2":"Sati", "2.3":"Parvati", "2.4":"Kumara", "2.5":"Yuddha",
         "7.1":"Purva · first part", "7.2":"Uttara · second part"}
EXPECTED = {"1":25, "2.1":20, "2.2":43, "2.3":55, "2.4":20, "2.5":59, "3":42,
            "4":43, "5":51, "6":23, "7.1":35, "7.2":41}
ART = [("pillar","A pillar of light rises between Brahma and Vishnu."),
       ("ganesha","Ganesha in an illustrated scene from the Shiva household."),
       ("nandi","Nandi faces a distant Himalayan shrine."),
       ("shrine","Bilva leaves and lamps surround a Shiva linga."),
       ("uma","Uma meditates beneath a flowering tree."),
       ("kailash","Shiva sits beneath a cedar facing Mount Kailash."),
       ("wind","A sage teaches among windblown Himalayan cedars.")]
HOME = '<a href="../../KathaYatra.html#granth">KathaYatra · Scripture library</a>'
FOOT = ('Sanskrit transcription by Sanskrit Wikisource contributors, reformatted for reading. '
        '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. '
        'English chapter guide and translation links follow J. L. Shastri’s edition at '
        '<a href="https://www.wisdomlib.org/hinduism/book/shiva-purana-english">Wisdom Library</a>.')
esc = html.escape

def page(title, body, chapter=""):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title)} · KathaYatra</title><link rel="stylesheet" href="style.css"><script defer src="reader.js"></script></head><body data-chapter="{chapter}"><header>{HOME}</header><main>{body}</main><footer>{FOOT}</footer></body></html>'''

def clean(wiki):
    # Retain invocations and colophons outside poem blocks. Remove site templates,
    # editorial footnotes and file links. Verse line breaks survive the conversion.
    wiki=re.sub(r"\{\{.*?\}\}|<!--.*?-->|<ref\b[^>]*>.*?</ref>|\[\[File:.*?\]\]", "",wiki,flags=re.S|re.I)
    wiki=re.sub(r"\[\[([^\[\]]+)\]\]", lambda m:m[1].split("|")[-1],wiki)
    wiki=re.sub(r"<br\s*/?>","\n",wiki,flags=re.I)
    wiki=re.sub(r"<[^>]*>|'{2,5}","",wiki)
    return re.sub(r"\n[ \t]*\n(?:[ \t]*\n)+","\n\n",html.unescape(wiki)).strip()

def english(path):
    chapters={}
    group=None
    prelude=[]
    for url,raw in re.findall(r'<a\b[^>]*href="([^"]+/doc\d+\.html)"[^>]*>(.*?)</a>',path.read_text(encoding="utf8"),re.S):
        label=html.unescape(re.sub("<[^>]+>","",raw)).strip()
        section=re.match(r"Section (\d+(?:\.\d+)?) -",label)
        if section: group=section[1]
        ch=re.fullmatch(r"Chapter (\d+) - (.+)",label)
        if ch:
            entry=(ch[2],"https://www.wisdomlib.org"+url)
            if group: chapters[(group,int(ch[1]))]=entry
            else: prelude.append(entry)
    return chapters,prelude

def load(cache):
    chapters={}
    for f in cache.glob("*.json"):
        if f.name=="catalog.json": continue
        for item in json.loads(f.read_text(encoding="utf8")):
            title=item["title"]
            m=re.search(r"/संहिता (\d).*?/अध्यायः (\d{2})$",title)
            if not m: continue
            group=str(int(m[1]))
            if group=="2": group+="."+str(int(re.search(r"/खण्डः (\d)",title)[1]))
            if group=="7": group+=".1" if "/पूर्व " in title else ".2"
            rev=item["revisions"][0]
            body=clean(rev["slots"]["main"]["*"])
            if len(body)<250 or not re.search(r"[०-९]",body): raise ValueError(title)
            chapters[group,int(m[2])]=(body,rev["revid"],item["pageid"])
    return chapters

def picture(book,css):
    name,alt=ART[book-1]
    return f'<figure><img loading="lazy" class="{css}" src="{name}.jpg" alt="{esc(alt)}"><figcaption>AI illustration · {esc(alt)}</figcaption></figure>'

def build(cache,toc):
    chapters=load(cache)
    labels,prelude=english(toc)
    keys=[(g,n) for g,count in EXPECTED.items() for n in range(1,count+1)]
    assert set(chapters)==set(labels)==set(keys), (set(keys)-set(chapters),set(keys)-set(labels))
    files=[f"book-{g.replace('.','-')}-ch-{n}.html" for g,n in keys]
    shelves=defaultdict(list)
    parts=defaultdict(list)
    for i,key in enumerate(keys):
        group,n=key
        book=int(group[0])
        title,url=labels[key]
        verses,revision,article=chapters[key]
        location=NAMES[book-1]+" Samhita"+(" · "+PARTS[group] if group in PARTS else "")
        nav='<nav aria-label="Chapter navigation">'+" ".join(f'<a class="button" href="{files[j]}">{word} chapter</a>' for j,word in ((i-1,"Previous"),(i+1,"Next")) if 0<=j<len(files))+'</nav>'
        body=f'<a href="index.html#s{book}">← Shiva Purana contents</a><p class="meta">{location} · Chapter {n}</p><h1>{esc(title)}</h1><p><a href="{url}">Read English translation online ↗</a></p>{nav}'
        if n==1: body+=picture(book,"chapter-art")
        body+=f'<article aria-label="Sanskrit chapter"><div lang="sa" class="scripture">{esc(verses)}</div></article>{nav}<p class="meta"><a href="https://sa.wikisource.org/w/index.php?oldid={revision}">Sanskrit source revision</a> · <a href="https://sa.wikisource.org/w/index.php?curid={article}&amp;action=history">Contributors and history</a></p>'
        (DEST/files[i]).write_text(page(title,body,files[i]),encoding="utf8")
        parts[group].append(f'<li><a href="{files[i]}">Chapter {n} · {esc(title)}</a></li>')
    for group,items in parts.items():
        book=int(group[0])
        name=PARTS.get(group,"Chapters")
        shelves[book].append(f'<details><summary>{name} · {len(items)} chapters</summary><ol>{"".join(items)}</ol></details>')
    contents=''.join(f'<section class="shelf" data-name="{name} Samhita" id="s{b}"><small>Samhita {b}</small><h2>{name} Samhita</h2>{picture(b,"chapter-art")}{"".join(shelves[b])}</section>' for b,name in enumerate(NAMES,1))
    quick=' '.join(f'<a href="#s{i}">{name}</a>' for i,name in enumerate(NAMES,1))
    intro=f'<img class="hero" src="kailash.jpg" alt="Shiva in meditation beneath Mount Kailash"><p class="meta" lang="sa">श्रीशिवमहापुराणम्</p><h1>Shiva Purana</h1><p>Seven samhitas · {len(keys)} chapters · Sanskrit available offline</p><p><a class="button" href="{files[0]}">Begin at chapter one</a> <a id="resume" hidden></a></p><nav class="quick" aria-label="Jump to a samhita">{quick}</nav><p><label>Find a chapter by title, number or samhita<input type="search" id="filter" placeholder="Try Parvati or column of fire"></label><output id="result" aria-live="polite"></output></p>'
    appendix='<details><summary>Prefatory Mahatmya · seven English readings online</summary><ol>'+''.join(f'<li><a href="{url}">{esc(name)}</a></li>' for name,url in prelude)+'</ol></details>'
    (DEST/"index.html").write_text(page("Shiva Purana",intro+contents+appendix),encoding="utf8")
    print(f"Verified and built {len(keys)} chapters across {len(shelves)} samhitas.")

if __name__=="__main__":
    build(Path(sys.argv[1]),Path(sys.argv[2]))
