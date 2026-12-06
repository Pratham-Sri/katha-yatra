"""Run the built page in local headless Edge. Uses an isolated temporary profile."""
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = root / "KathaYatra.swiftpm/Resources/KathaYatra.html"
edge = Path(os.environ["ProgramFiles(x86)"]) / "Microsoft/Edge/Application/msedge.exe"
checks = """
(async () => {
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const go = async route => {
    const changed = new Promise(resolve => window.addEventListener("hashchange",resolve,{once:true}));
    location.hash = route; await changed;
  };
  const click = (action, value) => {
    const buttons = [...document.querySelectorAll('button')];
    buttons.find(b=>b.dataset.action===action && (value===undefined || b.dataset.value===String(value))).click();
  };
  for (const l of lessons) {
    await go("story/"+l.id);
    assert(app.textContent.includes(l.scenes.at(-1)[1]), "English ending");
    const art = app.querySelector("figure img");
    if (!art.complete) await new Promise(resolve => { art.onload = resolve; art.onerror = resolve; });
    assert(art.naturalWidth > 0 && art.alt, "Offline illustration");
    click("bookmark");
    for(const lang of ["hi","mr","ne","en"]){
      const selector=document.getElementById("story-language");selector.value=lang;
      selector.dispatchEvent(new Event("change",{bubbles:true}));
      assert(app.textContent.includes(storyScenes(l).at(-1)[1]) && app.querySelector("article section").lang===lang, "Language ending");
    }
    await go("verse/"+l.id); assert(app.textContent.includes(sampleFor(l)?.sanskrit || l.meaning),"Source");
    await go("quiz/"+l.id);
    for(const q of l.quiz) {
      click("answer",(q[4]+1)%3); assert(app.textContent.includes("Try again"),"Retry");
      click("answer",q[4]); click("next");
    }
    assert(app.textContent.includes("Lesson complete"),"Quiz completion");
  }
  await go("explore/Vishnu"); assert(app.querySelectorAll(".card").length===lessons.filter(l=>l.characters.includes("Vishnu")).length,"Character connections");
  await go("journey"); assert(!app.querySelector("[data-action=interest]") && !app.textContent.includes("₹"), "Journal");
  const stored=JSON.parse(localStorage.getItem(storageKey));
  assert(stored.saved.length===lessons.length && stored.completed.length===lessons.length,"Stored journey");
  assert(document.documentElement.scrollWidth<=innerWidth,"Mobile overflow");
  await go("library"); const search=document.getElementById("library-query");search.value="ketaki";updateResults();
  assert(document.getElementById("library-results").textContent.includes("flower"),"Search");
  search.value="no-such-item-99999";updateResults();
  assert(document.getElementById("library-results").textContent.includes("No matching"),"Search miss");
  await go("compare");click("attribute","seven");assert(app.textContent.includes("Look again"),"Comparison retry");
  click("attribute","narada");assert(app.textContent.includes("Correct."),"Comparison evidence");
  await go("guide/ring");click("save-guide");await go("journey");
  assert(app.textContent.includes("Saved reference pages") && readingStreak()>=1,"Reading journal");
  click("export");const code=JSON.parse(document.getElementById("journal-code").value);
  assert(code.history.includes("guide/ring"),"Portable history");click("import");
  assert(app.textContent.includes("Journal merged"),"Import");
  await go("explore/Uttama");assert(app.textContent.includes("half-brother"),"Family profile");
  await go("story/pillar");click("quote");
  assert(document.querySelector("#quote-preview img").src.startsWith("data:image/png"),"Picture card");
  await go("learn");assert(app.textContent.includes("Hanuman’s errand"),"Guided paths");
  await go("gallery");assert(app.querySelectorAll(".imagecard").length===20,"Illustration gallery");
  await go("painting/19");assert(app.querySelector(".plate").src.startsWith("data:image/jpeg"),"Embedded plate");
  await go("ask");assert(answerQuestion("Kaliya river").includes("Serpent") || answerQuestion("Kaliya river").includes("Kaliya"),"Cited answers");
  await go("granth");assert(app.querySelectorAll('a[href^="texts/"][href$=".html"]').length===17 && app.querySelector('a[href="texts/shiva/index.html"]'),"Sanskrit volumes and complete Shiva reader");
  assert(wilson.flat().length===126 && epics.length===24,"English book coverage");
  await go("epic/ramayana-1~0");
  for(let i=0;i<100&&!app.querySelector(".classic-text");i++) await new Promise(r=>setTimeout(r,10));
  assert(app.querySelector(".classic-text")?.textContent.length>200,"Offline canto");
  await go("epic/ramayana-1~1");
  assert(state.epicPlaces.ramayana.index===1,"Resume at canto");
  await go("epic/mahabharata-18~1");
  for(let i=0;i<100&&!app.querySelector(".classic-text");i++) await new Promise(r=>setTimeout(r,10));
  assert(app.querySelector(".classic-text")?.textContent.length>100,"Offline Mahabharata");
  document.title="PASS-LEARNING-FLOW";
})().catch(error=>document.title="FAIL-"+error.message);
"""
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp:
    folder = Path(temp)
    (folder/"texts").mkdir()
    for file in ("ramayana-1.js","mahabharata-18.js"):
        shutil.copyfile(page.parent/"texts"/file,folder/"texts"/file)
    test_page = folder / "verify.html"
    test_page.write_text(page.read_text(encoding="utf-8").replace("</body>", "<script>" + checks + "</script></body>"), encoding="utf-8")
    run = subprocess.run([str(edge), "--headless=new", "--disable-gpu", "--no-first-run",
                          "--disable-extensions", "--window-size=390,844", "--virtual-time-budget=18000",
                          "--user-data-dir=" + str(folder / "profile"), "--dump-dom", test_page.as_uri()],
                         capture_output=True, timeout=80)
    if b"<title>PASS-LEARNING-FLOW</title>" not in run.stdout:
        import re
        title = re.search(b"<title>(.*?)</title>", run.stdout)
        raise SystemExit(title.group(1) if title else run.stderr[-1200:])
    print("PASS: story, Hindi, sources, retries, completion, bookmarks, character links, illustrations and storage.")


