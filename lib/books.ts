import { localPreview } from "./local-preview";

type Book = { id: string; title: string; section: string; url: string };

export async function localBooks(): Promise<Book[]> {
  const data = await localPreview("recipe-books");
  return data.filter((entry): entry is Book => {
    if (!entry || typeof entry !== "object") return false;
    const item = entry as Partial<Book>;
    return typeof item.id === "string" && /^[0-9a-f]{20}$/.test(item.id) &&
      typeof item.section === "string" && typeof item.title === "string" &&
      typeof item.url === "string" && /^https:\/\/www\.dropbox\.com\/scl\/fo\/[^?#]+\.pdf\?/i.test(item.url);
  });
}
