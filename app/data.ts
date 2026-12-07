import anthology from "../content/story-anthology.json";
import baseLessons from "../content/lessons.json";
import storyPack from "../content/story-pack.json";
import regionalBase from "../content/regional-stories.json";
import regionalPack from "../content/story-pack-regional.json";
import guides from "../content/guides.json";
import illustrations from "../content/illustrations.json";
import passages from "../content/story-passages.json";
import volumes from "../content/volumes.json";
import wilson from "../content/wilson-pages.json";
import epics from "../content/epics.json";
import samples from "../content/samples.json";

export type Lesson = Record<string, any> & {
  id: string;
  title: string;
  book: string;
  hook: string;
  scenes: [string, string][];
  characters: string[];
};

const regional = { ...regionalBase, ...regionalPack } as any;
const lessons: Lesson[] = ([...(baseLessons as any[]), ...(storyPack as any[])] as Lesson[]).map((lesson) => ({
  ...lesson,
  regional: regional[lesson.id] || {},
  art: lesson.art,
})) as Lesson[];

for (const illustration of illustrations as any[]) {
  const owner = lessons.find((lesson) => lesson.id === illustration.owner);
  if (!owner) continue;
  const art = { ...illustration, file: illustration.file };
  if (illustration.after === 0 || !owner.art?.file) owner.art = art;
  else owner.extraArt = [...(owner.extraArt || []), art];
}

export { epics, guides, illustrations, lessons, passages, samples, volumes, wilson };

export function imagePath(file?: string) {
  return file ? `/art/${file}` : "/art/pillar.jpg";
}

export function lessonById(id?: string) {
  return lessons.find((lesson) => lesson.id === id);
}

export function guideById(id?: string) {
  return (guides as any[]).find((guide) => guide.id === id);
}

export type AnthologyStory = {
  id:string; title:string; book:string; hook:string; edition:string; reference:string; href:string;
  range?:number[]; body?:string; painting?:string; alt?:string;
};
export const anthologyStories:AnthologyStory[] = anthology;
export const storyCatalogue = [
  ...lessons.map(l=>({id:l.id,title:l.title,book:l.book,hook:l.hook,art:l.art?.file,format:"Illustrated story"})),
  ...anthologyStories.map(s=>({id:s.id,title:s.title,book:s.book,hook:s.hook,
    art:s.painting || (s.book==="Ramayana"?"ring.jpg":s.book==="Shiva Purana"?"pillar.jpg":"churning.jpg"),format:s.range?"English verse episode":"Short retelling"})),
];
export const storyOrigins=[...new Set(storyCatalogue.map(story=>story.book))];
