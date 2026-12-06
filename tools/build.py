"""Validate the learning pack and compile a portable offline page for both runtimes."""
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
resources = root / "KathaYatra.swiftpm" / "Resources"
lessons = json.loads((root / "content/lessons.json").read_text(encoding="utf-8"))
samples = json.loads((resources / "samples.json").read_text(encoding="utf-8"))
def content(filename):
    return json.loads((root / "content" / filename).read_text(encoding="utf8"))
lessons.extend(content("story-pack.json"))
samples.extend(content("story-passages.json"))
volumes = content("volumes.json")
wilson = content("wilson-pages.json")
sample_ids = {s["id"] for s in samples}
assert len({s["id"] for s in samples}) == len(samples)
assert len({s["id"] for s in lessons}) == len(lessons)
regional = json.loads((root / "content/regional-stories.json").read_text(encoding="utf-8"))
regional.update(content("story-pack-regional.json"))
for lesson in lessons:
    lesson["regional"] = regional.get(lesson["id"], {})
    assert all(len(scenes) == len(lesson["scenes"]) for scenes in lesson["regional"].values())
    assert lesson["source"] in sample_ids or lesson.get("chapterUrl","").startswith("https://")
    assert len(lesson["characters"]) == len(lesson["connections"])
    assert lesson["scenes"] and lesson["quiz"]
    assert len(lesson["scenes"]) == len(lesson["scenesHi"])
    if art := lesson.get("art"):
        assert 0 <= art["after"] < len(lesson["scenes"])
        image = (root / "content/art" / art["file"]).read_bytes()
        art["src"] = "data:image/jpeg;base64," + base64.b64encode(image).decode("ascii")
    for question in lesson["quiz"]:
        assert len(question) == 6 and question[4] in range(3)
guides = json.loads((root / "content/guides.json").read_text(encoding="utf-8"))
assert len({g["id"] for g in guides}) == len(guides)
assert all(g["url"].startswith("https://") and (not g["lesson"] or g["lesson"] in {l["id"] for l in lessons}) for g in guides)
for art in content("illustrations.json"):
    owner=next(x for x in lessons+guides if x["id"]==art["owner"])
    art["src"]="data:image/jpeg;base64,"+base64.b64encode((root/"content/art"/art["file"]).read_bytes()).decode("ascii")
    if owner in lessons:
        assert 0<=art["after"]<len(owner["scenes"])
        owner.setdefault("extraArt",[]).append(art)
    else:
        owner["art"]=art
epics=content("epics.json")
data = json.dumps(dict(lessons=lessons, samples=samples, guides=guides, volumes=volumes, wilson=wilson, epics=epics), ensure_ascii=False).replace("<", "\\u003c")
def read(name):
    return (root / "ui" / name).read_text(encoding="utf-8")
html = read("page.html").replace("/*STYLE*/", read("library.css")).replace("/*APP*/", read("app.js").replace("/*DISCOVERY*/", read("discovery.js")+"\n"+read("reading.js"))).replace("/*DATA*/", data)
(resources / "KathaYatra.html").write_text(html, encoding="utf-8")

