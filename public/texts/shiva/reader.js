"use strict";
const storage = "kathayatra.shiva.chapter.v1";
const chapter = document.body.dataset.chapter;
const resume = document.getElementById("resume");
try {
  if (chapter) {
    localStorage.setItem(storage, chapter);
    localStorage.setItem("kathayatra.last-reading.v1", JSON.stringify({title:document.querySelector("h1").textContent,
      detail:document.querySelector("main .meta").textContent, href:location.pathname}));
  }
  else {
    const saved = localStorage.getItem(storage);
    const item = [...document.querySelectorAll("li a")].find(a => a.getAttribute("href") === saved);
    if (item) {
      resume.href = saved;
      resume.textContent = "Continue reading · " + item.textContent;
      resume.hidden = false;
    }
  }
} catch {}
const search = document.getElementById("filter");
if (search) {
  const blocks = [...document.querySelectorAll(".shelf")];
  const normalize = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  search.addEventListener("input", () => {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const block of blocks) {
      let visible = 0;
      for (const part of block.querySelectorAll("details")) {
        let count = 0;
        for (const item of part.querySelectorAll("li")) {
          const label = normalize([block.dataset.name, part.querySelector("summary").textContent, item.textContent].join(" "));
          item.hidden = !terms.every(word => label.includes(word));
          if (!item.hidden) count++;
        }
        part.hidden = count === 0;
        part.open = terms.length > 0 && count > 0;
        visible += count;
      }
      block.hidden = visible === 0;
      matches += visible;
    }
    document.getElementById("result").textContent = terms.length ? matches + " matching chapters" : "";
  });
}

const homeLink=document.querySelector("header a");
if(homeLink) homeLink.href="/granth";
