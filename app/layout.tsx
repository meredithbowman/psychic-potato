import type { Metadata, Viewport } from "next";
import { Navigation } from "./navigation";
import "./styles.css";

export const metadata: Metadata = {
  title: { default: "Family Recipes", template: "%s · Family Recipes" },
  robots: {index: false, follow: false},
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <Navigation />
    <main>{children}</main>
  </body></html>;
}
