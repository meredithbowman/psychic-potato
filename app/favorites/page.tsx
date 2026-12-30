import { categories, recipes } from "@/lib/catalog";
import CatalogView from "../catalog-view";

export const metadata = { title: "Favorites" };
export default function Favorites() {
  return <CatalogView recipes={recipes} categories={categories} favorites/>;
}
