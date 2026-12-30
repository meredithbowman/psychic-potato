"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, FolderClosed, Heart, History, Search, X } from "lucide-react";
import type { Recipe, Category } from "@/lib/catalog";
import { Favorite, useFavorites } from "./favorite";
import { CategoryArt } from "./category-art";

function normalize(value: string) {
  return value.toLocaleLowerCase("en-US").replace(/[’']/g, "").trim();
}

type ViewProps = {
  recipes: Recipe[];
  categories: Category[];
  initialQuery?: string;
  folderCount?: number;
  category?: Category;
  favorites?: boolean;
};

export default function CatalogView({recipes, categories, initialQuery = "", category, favorites, folderCount = 0}: ViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLHeadingElement>(null);
  const saved = useFavorites();
  const term = normalize(query);
  const home = !favorites && !category;
  const filtered = recipes.filter(recipe => {
    if (favorites && !saved.has(recipe.id)) return false;
    if (category && recipe.category !== category.name) return false;
    return !term || [recipe.title, recipe.category, ...recipe.aliases].some(s => normalize(s).includes(term));
  });
  const heading = favorites ? "Favorites" : category?.name ?? (term ? "Search results" : "Recently updated");
  const returnQuery = category ? "?category=" + category.slug : favorites ? "?from=favorites" :
    query ? "?q=" + encodeURIComponent(query) : "";
  function search(value: string) {
    setQuery(value);
    window.history.replaceState(null, "", value ? "/?q=" + encodeURIComponent(value) : "/");
  }
  const Title = home ? "h2" : "h1";
  return <>
    {home && <section className="hero" aria-label="Find a recipe">
      <div className="scenery" aria-hidden="true">
        <div className="sun"/><div className="sea"/><div className="leftBeach"/><div className="rightBeach"/>
      </div>
      <h1>What’s cooking<span>?</span><svg aria-hidden="true" viewBox="0 0 34 34">
        <path d="M4 15 9 3M13 20l13-10M17 29l13-1" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round"/>
      </svg></h1>
      <form role="search" onSubmit={event => {
        event.preventDefault();
        input.current?.blur();
        results.current?.focus({preventScroll:true});
        results.current?.scrollIntoView({block:"nearest"});
      }}>
        <Search aria-hidden className="searchIcon" size={23} />
        <input type="search" ref={input} aria-label="Search by recipe name, nickname, or category"
          value={query} onChange={event => search(event.target.value)} autoComplete="off"
          placeholder="Search by name, nickname, or category" />
        {!query && <span className="phoneHint" aria-hidden>Name, nickname, or category</span>}
        {query && <button type="button" className="clear" aria-label="Clear search" onClick={() => {
          search(""); input.current?.focus();
        }}><X aria-hidden size={21}/></button>}
        <button className="submit" type="submit" aria-label="Show results"><ArrowRight aria-hidden size={24}/></button>
      </form>
    </section>}
    <div className="wrap">
      {!home && <Link href="/" className="back"><ArrowLeft size={18}/>All recipes</Link>}
      <div className={"catalog" + (home ? " landing" : "")}>
        <section className="list">
          <div className="heading">
            <Title ref={results} tabIndex={-1}>
              {favorites ? <Heart aria-hidden/> : home && (term ? <Search aria-hidden/> : <History aria-hidden/>)}
              {heading}
            </Title>
            <span className="sample" aria-live="polite">{filtered.length} sample {filtered.length === 1 ? "recipe" : "recipes"}</span>
          </div>
          {filtered.length ? <div className="tableBox"><table aria-label={heading}>
            <thead><tr>
              <th scope="col">Recipe</th><th scope="col">Dropbox folder</th><th scope="col">Last updated</th>
              <th scope="col" className="favoriteColumn"><span className="sr">Favorite</span></th>
            </tr></thead>
            <tbody>{filtered.map(recipe =>
              <tr key={recipe.id}>
                <th scope="row"><Link href={"/recipes/" + recipe.slug + returnQuery}>
                  <img src={recipe.photo} height={56} width={72} alt="" />
                  <span>{recipe.title}</span>
                </Link></th>
                <td><span className="folder"><FolderClosed aria-hidden size={17}/>{recipe.folder}</span></td>
                <td>{recipe.modified ? <time dateTime={recipe.modified}>{recipe.date}</time> : recipe.date}</td>
                <td className="favoriteColumn"><Favorite recipe={recipe}/></td>
              </tr>)}</tbody>
          </table></div> : <div className="empty">
            {favorites ? <><Heart size={32} aria-hidden/><h2>No favorites yet</h2>
              <p>Tap the heart on a recipe to save it on this device.</p>
              <Link className="action" href="/">Browse recipes</Link></>
              : <><h2>No recipes found</h2><p>Try a different name, nickname, or category.</p>
                <button className="action" onClick={() => {search("");input.current?.focus();}}>Show all recipes</button></>}
          </div>}
        </section>
        <aside aria-label="Recipe categories">
          <h2>Browse by category</h2>
          {folderCount > 0 && <Link href="/categories" prefetch={false} className="familyDirectory">
            <FolderClosed size={20} aria-hidden/>View all {folderCount} family categories<ChevronRight size={20} aria-hidden/>
          </Link>}
          <div className="categories">
            {categories.map(item => <Link key={item.slug} href={"/categories/" + item.slug}
              aria-current={item.slug === category?.slug ? "page" : undefined}>
              <CategoryArt slug={item.slug} />
              <span>{item.name}<small>{item.count} {item.count === 1 ? "recipe" : "recipes"}</small></span>
              <ChevronRight size={22} aria-hidden />
            </Link>)}
          </div>
        </aside>
      </div>
    </div>
  </>;
}
