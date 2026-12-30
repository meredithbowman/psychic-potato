import { request as httpsRequest, type RequestOptions } from "node:https";
import type { IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { localBooks } from "@/lib/books";

const privacy = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

// Keep source addresses server-side, including redirects. Pass through only
// byte ranges, never the browser's cookies, authorization or request headers.
async function openSource(url: URL, options: RequestOptions, hops = 0): Promise<IncomingMessage> {
  if (hops > 5 || url.protocol !== "https:" || url.port || url.username || url.password ||
      !(url.hostname === "www.dropbox.com" || url.hostname.endsWith(".dropboxusercontent.com"))) {
    throw new Error("Invalid book destination");
  }
  const stream = await new Promise<IncomingMessage>((resolve, reject) => {
    const outgoing = httpsRequest(url, options, resolve);
    outgoing.setTimeout(25000, () => outgoing.destroy(new Error("Book timed out")));
    outgoing.on("error", reject);
    outgoing.end();
  });
  if (stream.headers.location && [301,302,303,307,308].includes(stream.statusCode ?? 0)) {
    stream.destroy();
    return openSource(new URL(stream.headers.location, url), options, hops + 1);
  }
  return stream;
}

async function serve(req: Request, ctx: RouteContext<"/books/[id]">) {
  const { id } = await ctx.params;
  const book = (await localBooks()).find(item => item.id === id);
  if (!book) return new Response("Book unavailable.", { status: 404, headers: privacy });
  const range = req.headers.get("range");
  if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) {
    return new Response(null, { status: 416, headers: privacy });
  }
  try {
    const stream = await openSource(new URL(book.url), {
      method: req.method, headers: range ? { Range: range } : {}, signal: req.signal
    });
    const status = stream.statusCode ?? 502;
    if (![200,206].includes(status) || (req.method !== "HEAD" &&
        !/^application\/(pdf|binary|octet-stream)\b/i.test(stream.headers["content-type"] ?? ""))) {
      stream.destroy();
      return new Response("This PDF is unavailable. Return to Recipe Books and try again later.",
        { status: status === 416 ? 416 : 502, headers: privacy });
    }
    const headers = new Headers({
      ...privacy, "Content-Type": "application/pdf", "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline; filename*=UTF-8''" + encodeURIComponent(book.title + ".pdf"),
    });
    for (const name of ["accept-ranges","content-length","content-range"]) {
      const value = stream.headers[name];
      if (typeof value === "string") headers.set(name, value);
    }
    if (req.method === "HEAD") stream.resume();
    return new Response(req.method === "HEAD" ? null : Readable.toWeb(stream) as ReadableStream,
      { status, headers });
  } catch {
    return new Response("Unable to open this book. Try again later.", {status:502, headers:privacy});
  }
}

export { serve as GET, serve as HEAD };
