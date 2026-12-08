import { readFile } from "node:fs/promises";
import path from "node:path";
import Reader from "../Reader";
import titles from "../../content/gita-titles.json";
import { originId, collectionSize, storyCollection, storyOrigins, anthologyStories, storyCatalogue, lessonById, guideById, epics } from "../data";
import { notFound } from "next/navigation";

const texts = path.join(process.cwd(), "public", "texts");
async function chapterIndex() {
  const html = await readFile(path.join(texts, "shiva", "index.html"), "utf8");
  return Array.from(html.matchAll(/<section class="shelf" data-name="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)).flatMap(section =>
    Array.from(section[2].matchAll(/<details><summary>([^<]+)<\/summary>([\s\S]*?)<\/details>/g)).flatMap(part =>
      Array.from(part[2].matchAll(/<li><a href="(book-[\d-]+ch-\d+\.html)">([^<]+)<\/a>/g), match => ({
        href: "/texts/shiva/" + match[1], title: match[2].replaceAll("&amp;", "&").replaceAll("&#x27;", "'"),
        detail: "Shiva Purana · " + section[1] + (part[1].startsWith("Chapters") ? "" : " · " + part[1].split(" · ")[0]),
      }))));
}

type RouteProps = {params:Promise<{slug?:string[]}>};
export async function generateMetadata({params}:RouteProps){
  const {slug=[]}=await params;
  const [kind,id]=slug;
  let title="KathaYatra · Scripture library";
  let description="Find a scripture, start an illustrated story, or continue reading on this device.";
  if(kind==="gita"){
    const chapter=titles[Number(id)-1];
    title=chapter ? "Bhagavad Gita, Chapter "+id+" · "+chapter : "Bhagavad Gita · All 18 chapters";
    description="Read Edwin Arnold’s English verse translation of the Bhagavad Gita"+(chapter?", chapter "+id+": "+chapter: ", with chapter navigation")+".";
  } else if(kind==="story" && storyCatalogue.some(s=>s.id===id)){
    const story=storyCatalogue.find(s=>s.id===id)!; title=story.title+" · "+story.book; description=story.hook;
  } else if(kind==="learn" && id){
    const book=storyOrigins.find(name=>originId(name)===id);
    if(book) title=book+" stories"+(slug[2]?" · Page "+slug[2]:"")+" · KathaYatra";
  } else if(kind==="guide" && guideById(id)){
    const guide=guideById(id); title=guide.title+" · Reading guide"; description=guide.body.slice(0,160);
  } else if(kind==="epics" && id){
    const book=epics.find(item=>item.id===id); if(book) title=book.title+" · Section "+(slug[2]||1);
  } else if(kind) {
    const labels:Record<string,string>={granth:"Scriptures and editions",learn:"Illustrated stories",library:"Reading guides",gallery:"Painting gallery",epics:"Read the epics",journey:"My reading journey",explore:"Character index"};
    if(labels[kind]) title=labels[kind]+" · KathaYatra";
  }
  return {title,description,openGraph:{title,description,type:"website"}};
}

export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  if(slug[0]==="learn" && slug[1]){
    const book=storyOrigins.find(name=>originId(name)===slug[1]);
    const page=Number(slug[2] || 1);
    if(!book || slug.length>3 || (slug[2] && (!/^[1-9]\d*$/.test(slug[2]) || page>Math.ceil(storyCollection(book).length/collectionSize)))) notFound();
  }
  if(slug[0]==="story"){
    const story=anthologyStories.find(item=>item.id===slug[1]);
    if(slug.length!==2 || (!story && !lessonById(slug[1]))) notFound();
    if(story){
      let cantos:[string,string][]=[];
      if(story.place){
        const body=await readFile(path.join(process.cwd(),"content","folktales",story.id+".txt"),"utf8");
        return <Reader episode={{story:{...story,body}, cantos}}/>;
      }
      if(story.range){
        const [book,first,last]=story.range;
        const raw=await readFile(path.join(texts,"ramayana-"+book+".js"),"utf8");
        cantos=JSON.parse(raw.slice(raw.indexOf(",")+1,raw.lastIndexOf(")"))).slice(first-1,last);
      }
      return <Reader episode={{story,cantos}}/>;
    }
  }
  if(slug[0]==="gita"){
    if(slug.length===1) return <Reader gita={{n:0,text:""}}/>;
    const n=Number(slug[1]);
    if(slug.length!==2 || String(n)!==slug[1] || !titles[n-1]) notFound();
    const text=await readFile(path.join(process.cwd(),"content","gita",n+".txt"),"utf8");
    return <Reader gita={{n,text}}/>;
  }
  if (slug[0] === "epics" && slug[1]) {
    const book = epics.find(item => item.id === slug[1]);
    if (!book || slug.length > 3) notFound();
    const source = await readFile(path.join(texts, book.id + ".js"), "utf8");
    const parts: [string,string][] = JSON.parse(source.slice(source.indexOf(",")+1, source.lastIndexOf(")")));
    const n = Number(slug[2] ?? 1);
    if (!Number.isInteger(n) || !parts[n-1]) notFound();
    return <Reader epic={{book, n, titles: parts.map(row => row[0]), text: parts[n-1][1]}} />;
  }
  return <Reader chapters={!slug.length || slug[0] === "granth" ? await chapterIndex() : []} />;
}
