import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getRecipe } from "@/lib/catalog";

export const metadata = { title: "Sample original" };
export default async function Original({params, searchParams}: PageProps<"/recipes/[id]/original">) {
  const {summary, original, filename} = getRecipe((await params).id);
  return <article className="wrap original">
    <Link className="back" href={{pathname: "/recipes/" + summary.slug, query: await searchParams}}>
      <ArrowLeft size={18}/>{summary.title}
    </Link>
    <h1>Sample original</h1>
    <p>{summary.folder} / {filename}</p>
    <pre>{original}</pre>
  </article>;
}
