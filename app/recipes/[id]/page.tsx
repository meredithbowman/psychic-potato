import Link from "next/link";
import { ArrowLeft, FileText, FolderClosed } from "lucide-react";
import { Favorite } from "@/app/favorite";
import { categories, getRecipe } from "@/lib/catalog";

type Props = PageProps<"/recipes/[id]">;
export async function generateMetadata({params}: Props) {
  return {title: getRecipe((await params).id).summary.title};
}
export default async function RecipePage({params, searchParams}: Props) {
  const {summary: recipe, ingredients, steps, yieldAndTime} = getRecipe((await params).id);
  const query = await searchParams;
  const {category, q, from} = query;
  const group = categories.find(c => c.slug === category);
  const current = categories.find(c => c.name === recipe.category)!;
  const [url, label] = group ? ["/categories/" + group.slug, group.name] :
    from === "favorites" ? ["/favorites", "Favorites"] :
    typeof q === "string" && q ? ["/?q=" + encodeURIComponent(q), "Search results"] : ["/", "All recipes"];
  return <article className="wrap detail">
    <Link href={url} className="back"><ArrowLeft size={18}/>{label}</Link>
    <div className="recipeIntro">
      <img src={recipe.photo} alt="" width={300} height={225}/>
      <div>
        <div className="kicker"><span className="sample">Sample recipe</span>
          <Link href={"/categories/" + current.slug}>{recipe.category}</Link></div>
        <h1>{recipe.title}</h1>
        <p>{yieldAndTime}</p>
        <div className="actions">
          <Favorite recipe={recipe} label/>
          <Link className="action" href={{pathname: "/recipes/" + recipe.slug + "/original", query}}><FileText size={19}/>Open original</Link>
        </div>
        <div className="source"><FolderClosed size={17} aria-hidden/><span>{recipe.folder} · {recipe.date}</span></div>
      </div>
    </div>
    <div className="method">
      <section><h2>Ingredients</h2>
        <ul>{ingredients.map((item,i) => <li key={i}>{item}</li>)}</ul>
      </section>
      <section><h2>Directions</h2>
        <ol>{steps.map((step,i) => <li key={i}>{step}</li>)}</ol>
      </section>
    </div>
  </article>;
}
