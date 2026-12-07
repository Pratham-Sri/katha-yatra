import { readFile } from "node:fs/promises";
import path from "node:path";
import Reader from "../Reader";
import { epics } from "../data";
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

export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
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
