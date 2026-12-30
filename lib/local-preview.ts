import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { headers } from "next/headers";

// This local-only preview must stay disabled in production until both the
// catalog and its document routes enforce invited-user authorization.
export async function allowsLocalPreview() {
  const request = await headers();
  return process.env.NODE_ENV === "development" &&
      /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(request.get("host") ?? "") &&
      request.get("sec-fetch-site") !== "cross-site";
}

export async function localPreview(file: "recipe-books" | "category-preview"): Promise<unknown[]> {
  if (!await allowsLocalPreview()) return [];
  try {
    const data: unknown = JSON.parse(await readFile(
      join(/* turbopackIgnore: true */ process.cwd(), ".private", file + ".json"), "utf8"
    ));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
