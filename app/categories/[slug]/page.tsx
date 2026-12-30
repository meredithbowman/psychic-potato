import { notFound } from "next/navigation";
import { categories, recipes } from "@/lib/catalog";
import CatalogView from "@/app/catalog-view";

async function selected({params}: PageProps<"/categories/[slug]">) {
  const {slug} = await params;
  return categories.find(c => c.slug === slug) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/categories/[slug]">) {
  return {title: (await selected(props)).name};
}

export default async function CategoryPage(props: PageProps<"/categories/[slug]">) {
  return <CatalogView recipes={recipes} categories={categories} category={await selected(props)} />;
}
