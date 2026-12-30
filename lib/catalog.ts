import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";

const samples = [
  { id: "chicken", slug: "lemon-roast-chicken", category: "Main Dishes", aliases: ["Sunday chicken"],
    folder: "Family Dinners", modified: "2026-06-14T15:23:00Z" },
  { id: "pie", slug: "moms-key-lime-pie", category: "Desserts", aliases: ["Birthday pie"],
    folder: "Mom’s Recipe Cards", modified: "2026-06-11T16:00:00Z" },
  { id: "pancakes", slug: "buttermilk-pancakes", category: "Breakfast", aliases: ["Weekend pancakes"],
    folder: "1-RECIPES", modified: "2026-06-08T09:12:00Z" },
  { id: "salad", slug: "summer-caprese-salad", category: "Salads & Sides", aliases: ["Tomato salad"],
    folder: "Summer Cookouts", modified: "2026-05-30T10:00:00Z" },
  { id: "cookies", slug: "chocolate-chip-cookies", category: "Desserts", aliases: ["Grandma’s cookies"],
    folder: "Grandma’s Handwritten Recipes", modified: null },
];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

const catalog = samples.map(({folder, modified, ...recipe}) => {
  const filename = recipe.id + ".txt";
  const original = readFileSync(join(process.cwd(), "fixtures", filename), "utf8");
  const [header, items, instructions] = original.trim().split(/\r?\n\r?\n/);
  const [title, yieldAndTime] = header.split(/\r?\n/);
  const summary = {
    ...recipe, title, folder, modified,
    date: modified ? dateFormat.format(new Date(modified)) : "Date unavailable",
    photo: "/photos/" + recipe.id + ".jpg",
  };
  return {
    summary, yieldAndTime, original, filename,
    ingredients: items.split(/\r?\n/).slice(1),
    steps: instructions.split(/\r?\n/).slice(1),
  };
});

export type Recipe = typeof catalog[number]["summary"];
export const recipes = catalog.map(r => r.summary).sort((a, b) =>
  (b.modified ?? "").localeCompare(a.modified ?? "") || a.id.localeCompare(b.id)
);

export const categories = [...new Set(recipes.map(r => r.category))].sort().map(name => ({
  name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  count: recipes.filter(r => r.category === name).length,
}));
export type Category = typeof categories[number];

export function getRecipe(slug: string) {
  return catalog.find(r => r.summary.slug === slug) ?? notFound();
}
