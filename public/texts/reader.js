"use strict";
const {meta,rows}=JSON.parse(document.getElementById("data").textContent);
const el=id=>document.getElementById(id);
const rowsEl=el("rows");
const viewSwitch=document.createElement("div");
viewSwitch.className="reader-view-switch";
viewSwitch.setAttribute("role","group");
viewSwitch.setAttribute("aria-label","Reader view mode");
const readingButton=document.createElement("button");
readingButton.type="button";
readingButton.className="is-selected";
readingButton.setAttribute("aria-pressed","true");
readingButton.textContent="Reading view";
const animatedButton=document.createElement("button");
animatedButton.type="button";
animatedButton.setAttribute("aria-pressed","false");
animatedButton.textContent="Animated view";
viewSwitch.append(readingButton,animatedButton);
const animatedStage=document.createElement("section");
animatedStage.className="reader-animated-stage";
animatedStage.hidden=true;
animatedStage.setAttribute("aria-label","Animated scripture view");
animatedStage.innerHTML='<span class="reader-animated-icon" aria-hidden="true">▶</span><h2>Animated view</h2><p>This scripture reader is ready for future animated scene data. The source text remains available in Reading view.</p>';
const firstControl=document.querySelector(".controls");
if(firstControl){ firstControl.before(viewSwitch); firstControl.before(animatedStage); }
function setReaderView(mode){
  const animated=mode==="animated";
  rowsEl.hidden=animated;
  animatedStage.hidden=!animated;
  readingButton.classList.toggle("is-selected",!animated);
  animatedButton.classList.toggle("is-selected",animated);
  readingButton.setAttribute("aria-pressed",String(!animated));
  animatedButton.setAttribute("aria-pressed",String(animated));
}
readingButton.onclick=()=>setReaderView("read");
animatedButton.onclick=()=>setReaderView("animated");
const columns=meta.fields;
const iast=columns.indexOf("Sanskrit_IAST"), deva=columns.indexOf("Sanskrit_Devanagari");
const sectionCols=columns.map((key,i)=>({key,i})).filter(({key})=>!["Verse","Subverse","Sanskrit_IAST","Sanskrit_Devanagari"].includes(key));
const section=row=>sectionCols.filter(c=>row[c.i]).map(c=>c.key+" "+row[c.i].replace(/\.0$/,"")).join(" · ") || "Unlabelled";
const sections=rows.map(section);
el("chapter").add(new Option("All chapters",""));
for(const name of new Set(sections)) el("chapter").add(new Option(name,name));
el("edition").textContent=rows.length.toLocaleString()+" source records · GRETIL / dataspoof · revision b923557";
el("source").href=meta.url;
let page=0, matches=[], searchTimer;
const pageSize=12;
function node(tag,text,lang) {
  const n=document.createElement(tag);n.textContent=text;if(lang)n.lang=lang;return n;
}
function draw() {
  const start=page*pageSize;
  el("rows").replaceChildren();
  for(const index of matches.slice(start,start+pageSize)) {
    const row=rows[index],article=document.createElement("article");
    const verse=columns.indexOf("Verse"),sub=columns.indexOf("Subverse");
    article.append(node("h2",sections[index]+(row[verse]?" · Verse "+row[verse]:"")+(sub>=0&&row[sub]?" · Part "+row[sub]:"")));
    const script=el("script").value;
    for(const [col,lang,hidden] of [[deva,"sa","IAST"],[iast,"sa-Latn","Devanagari"]]) {
      if(script===hidden || !row[col]) continue;
      const paragraph=node("p",row[col],lang);
      if(row[col].length>2800) {
        const details=document.createElement("details");details.append(node("summary",row[col].slice(0,150)+"… · Read full source record"),paragraph);article.append(details);
      } else article.append(paragraph);
    }
    article.append(node("small","CSV record "+(index+2)+" including header"));el("rows").append(article);
  }
  el("count").textContent=matches.length ? (start+1)+"–"+Math.min(start+pageSize,matches.length)+" of "+matches.length.toLocaleString()+" matching records" : "No matching records.";
  keepPlace(); el("prev").disabled=page===0;el("next").disabled=start+pageSize>=matches.length;
}
function filter() {
  const q=el("query").value.trim().normalize().toLowerCase(),ch=el("chapter").value;
  matches=[];page=0;
  rows.forEach((r,i)=>{if((!ch||sections[i]===ch)&&(!q||[r[iast],r[deva]].some(t=>t.normalize().toLowerCase().includes(q)))) matches.push(i);});draw();
}
el("query").oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(filter,120);};
el("chapter").onchange=filter;el("script").onchange=draw;
for(const [id,step] of [["prev",-1],["next",1]]) el(id).onclick=()=>{page+=step;draw();el("count").scrollIntoView();};


const libraryLink=document.querySelector('a[href*="#granth"]');
if(libraryLink) libraryLink.href="/granth";
function keepPlace() {
  const hash=new URLSearchParams({chapter:el("chapter").value,page:String(page),q:el("query").value,script:el("script").value});
  try {localStorage.setItem("kathayatra.last-reading.v1",JSON.stringify({title:meta.title,detail:el("chapter").value || "Sanskrit source edition",href:location.pathname+"#"+hash}));} catch {}
}
const place=new URLSearchParams(location.hash.slice(1));
if([...el("chapter").options].some(o=>o.value===place.get("chapter"))) el("chapter").value=place.get("chapter");
el("query").value=place.get("q") || "";
if([...el("script").options].some(o=>o.value===place.get("script"))) el("script").value=place.get("script");
filter();
page=Math.min(Math.max(0,Number.parseInt(place.get("page"),10)||0),Math.max(0,Math.ceil(matches.length/pageSize)-1));
draw();
