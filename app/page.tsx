import { categories, recipes } from "@/lib/catalog";
import CatalogView from "./catalog-view";

export default async function Home({searchParams}: PageProps<"/">) {
  const {q} = await searchParams;
  const initialQuery = typeof q === "string" ? q : "";
  return <CatalogView key={initialQuery} recipes={recipes} categories={categories} initialQuery={initialQuery}/>;
}
