# Family Recipes

A local Next.js prototype for a family cookbook. It contains five fictional sample recipes across four categories. No Dropbox access, shared links, accounts, uploads, model calls, syncing, or deployment are configured.

## Open on this Mac

Open [Family Recipes](http://127.0.0.1:3000) while the local server is running. To restart it, double-click **Start Recipes.command** in Finder or use this command in the project folder.

```sh
./Start\ Recipes.command
```

Leave Terminal open. Press Control+C in that window to stop the server. If port 3000 is in use, use the local address printed by Next.js. This server only listens on the Mac's loopback interface. The address won't open the Mac's site on a phone.

## Try the sample cookbook

- Search for “Sunday chicken” to open Lemon Roast Chicken. Try “desserts” to find two recipes.
- Use **Favorite** on any recipe. Saved recipes persist in this browser on this device. Clearing the site's data also clears favorites.
- **Open original** displays the source text from a local fixture. Each fixture supplies both its original text and the ingredients and directions on the recipe page.
- Use the back link or browser Back to return to a list.

[Phone preview](previews/phone.png) · [Desktop preview](previews/desktop.png)

## Development

Tested with Node 24 and pnpm 11. On another computer with those tools, run `pnpm install --frozen-lockfile` and `pnpm dev`. Install the browsers once with `pnpm exec playwright install chromium webkit`. Run `pnpm build`, `pnpm typecheck`, and `pnpm test`. Playwright reuses the local server or starts one automatically.

The five cards live in `fixtures/`. The catalog adapter in `lib/catalog.ts` keeps IDs, aliases, parent folders, and source timestamps separate from categories. Timestamps are UTC and the stable recipe ID breaks ties. The category list is derived from the catalog. New categories without custom artwork use a cooking pot icon.

## Checks and limits

Playwright ran on macOS in Chromium and WebKit with desktop and touch-enabled viewport emulation. The tests cover 360, 375, 390 and 412 CSS pixels, landscape, enlarged text, all five records, date order, category links, browser Back, nickname search, original text and favorites after a reload. The table hides the optional thumbnail and inline heart on narrow screens to leave room for the three data columns. The recipe page always includes the favorite action.

| Physical device | Pending checks |
| --- | --- |
| iPhone with Safari | On-screen keyboard, expanding toolbar, safe areas, text size, back gesture and rotation. Test home-screen launch during the PWA phase. |
| Android phone with Chrome | On-screen keyboard, changing viewport, system Back, text size and rotation. Test installation and launch during the PWA phase. |

Before adding an importer, verify a viewer-only Dropbox connection can list the designated shared folder and read one sample file. Keep its URL and credentials server-side. Private recipe data and original documents require authorization for the two invited accounts before deployment.

## Local sample photo credits

The app serves these [Unsplash](https://unsplash.com/license) photos from the local public/photos directory.

- Chicken by [Anto Meneghini](https://unsplash.com/photos/roasted-chicken-with-herbs-and-vegetables-in-a-pan-mlQ2_HrjccU)
- Key lime pie by [Léo Roza](https://unsplash.com/photos/a-slice-of-key-lime-pie-on-a-plate-E-0CDgMWq1s)
- Pancakes by [Jaqueline Pelzer](https://unsplash.com/photos/pancakes-with-berries-on-white-ceramic-plate-MytHEJlzdcM)
- Caprese salad by [Brelyn Bashrum](https://unsplash.com/photos/caprese-salad-with-fresh-tomatoes-mozzarella-and-basil-vJ-qtXoD-V8)
- Chocolate chip cookies by [Jennifer Pallian](https://unsplash.com/photos/close-up-photo-of-baked-cookies-OfdDiqx8Cz8)
