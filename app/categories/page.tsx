import Link from "next/link";
import { ArrowLeft, BookOpen, ChevronDown, FolderClosed } from "lucide-react";
import { localPreview } from "@/lib/local-preview";
import styles from "./directory.module.css";

type Group = {label: string; folders: string[]; subtitles?: string[]};
export const metadata = {title: "Family categories"};

export default async function Directory() {
  const data = await localPreview("category-preview");
  const groups = data.filter((item): item is Group => {
    if (!item || typeof item !== "object") return false;
    const group = item as Partial<Group>;
    return typeof group.label === "string" && Array.isArray(group.folders) &&
      group.folders.every(folder => typeof folder === "string") &&
      (!group.subtitles || (Array.isArray(group.subtitles) &&
        group.subtitles.every(title => typeof title === "string")));
  });
  return <article className={"wrap " + styles.directory}>
    <Link href="/" className="back"><ArrowLeft size={18}/>All recipes</Link>
    <h1>Browse by category</h1>
    {groups.length ? <>
      <p>{groups.length} family categories · Folder preview</p>
      <p>Tap a category to see its source folders. Recipes are still awaiting review.</p>
      <div className={styles.groups}>
        {groups.map(group => <details key={group.label}>
          <summary>
            <FolderClosed size={20} aria-hidden/>
            {group.label}
            <ChevronDown size={20} aria-hidden/>
          </summary>
          <div>{group.folders.map((folder,i) => <p key={folder}>
            {group.subtitles?.[i] && <strong>{group.subtitles[i]}</strong>}
            <span>{folder}</span>
          </p>)}</div>
        </details>)}
      </div>
    </> : <p>Family folders are unavailable in this preview.</p>}
    <Link className="action" href="/books" prefetch={false}><BookOpen size={20}/>Recipe Books</Link>
  </article>;
}
