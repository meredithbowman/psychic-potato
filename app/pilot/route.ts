import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { allowsLocalPreview } from "@/lib/local-preview";

// A read-only comparison report. Keep it out of the published recipe catalog.
export async function GET() {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; sandbox allow-scripts",
  };
  if (await allowsLocalPreview()) {
    try {
      const report = await readFile(
        join(/* turbopackIgnore: true */ process.cwd(), ".private", "pilot", "review.html"), "utf8"
      );
      return new Response(report, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
    } catch { /* A fresh checkout has no private report. */ }
  }
  return new Response("Pilot report unavailable.", { status: 404, headers });
}
