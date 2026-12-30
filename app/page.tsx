import { categories, recipes } from "@/lib/catalog";
import { localPreview } from "@/lib/local-preview";
import CatalogView from "./catalog-view";

export default async function Home({searchParams}: PageProps<"/">) {
  const {q} = await searchParams;
  const initialQuery = typeof q === "string" ? q : "";
  const folderCount = (await localPreview("category-preview")).length;
  return <CatalogView key={initialQuery} recipes={recipes} categories={categories}
    initialQuery={initialQuery} folderCount={folderCount}/>;
}
