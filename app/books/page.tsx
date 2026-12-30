import Link from "next/link";
import { ArrowLeft, BookOpen, ExternalLink, FileText } from "lucide-react";
import { localBooks } from "@/lib/books";
import styles from "./books.module.css";

export const metadata = { title: "Recipe Books" };

export default async function BooksPage() {
  const books = await localBooks();
  const sections = [...new Set(books.map(book => book.section))];
  return <article className={"wrap " + styles.library}>
    <Link href="/" className="back"><ArrowLeft size={18}/>All recipes</Link>
    <header className={styles.header}>
      <BookOpen aria-hidden size={36}/>
      <h1>Recipe Books</h1>
      <p>{books.length ? `${books.length} PDFs · Books open in a new tab.` :
        "No PDF links are available in this preview."}</p>
    </header>
    {sections.map(section => <section key={section}>
      <h2>{section === "Recipe Books" ? "General collection" : section}</h2>
      <ul>
        {books.filter(book => book.section === section).map(({ id, title }) =>
          <li key={id}>
            <a href={"/books/" + id} target="_blank" rel="noopener noreferrer">
              <FileText aria-hidden size={23}/><span>{title}</span>
              <small>PDF</small><ExternalLink aria-hidden size={17}/>
            </a>
          </li>
        )}
      </ul>
    </section>)}
  </article>;
}
