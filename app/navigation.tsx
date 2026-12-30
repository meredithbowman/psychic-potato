"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Heart, House } from "lucide-react";

export function Navigation() {
  const path = usePathname();
  return <header className="masthead">
    <nav className="wrap" aria-label="Main">
      <Link className="brand" href="/">
        <img src="/book.svg" alt="" width="50" height="48" />
        Family Recipes
      </Link>
      <Link className="navItem home" href="/" aria-current={path === "/" ? "page" : undefined}>
        <House aria-hidden size={20} />Home
      </Link>
      <Link className="navItem" href="/books" aria-label="Recipe Books" prefetch={false}
        aria-current={path === "/books" ? "page" : undefined}>
        <BookOpen aria-hidden size={21}/><span><span className="bookPrefix">Recipe </span>Books</span>
      </Link>
      <Link className="navItem" href="/favorites" aria-current={path === "/favorites" ? "page" : undefined}>
        <Heart aria-hidden size={21}/>Favorites
      </Link>
    </nav>
  </header>;
}
