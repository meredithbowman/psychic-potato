# Family Recipe Cookbook

**Phase 2 · Read-only preview** — Find a sample recipe by name, nickname or category, save it on this device, and read it while cooking. Preview family categories and open individual PDF books on the configured Mac. The working title in the app is **Family Recipes**.

[How the code works](#how-the-code-works) · [Mobile roadmap](#mobile-roadmap) · [Review interface changes](#review-interface-changes) · [Run locally](#open-on-this-mac)

This public repository contains the software and five fictional sample recipes. The app runs locally. The private pilot stages a selected batch for review. There is no automatic publication, sign-in, background sync or paid model use. Keep real recipes, private screenshots, shared links and credentials out of Git.

### Ten-recipe pilot

[How the worker runs](worker/README.md) · [Local review on the configured Mac](http://127.0.0.1:3000/pilot) · [Review the pilot code](https://github.com/meredithbowman/psychic-potato/compare/feature/recipe-book-links...feature/ten-recipe-pilot)

The pilot tested four Word files, four PDFs and two photos from separate folders. A repeat check reused all ten extractions. Drafts include human corrections and remain separate from the five public sample recipes. Only the empty report template is tracked here.

### What changed in the preview

- [Family categories](app/categories/page.tsx) displays a manually reviewed folder map. Several Dropbox folders can appear under one website category. Hidden folders and loose documents stay out of the directory. The five searchable sample cards remain separate.
- [Recipe Books](app/books/page.tsx) groups PDFs by section. Selecting a title opens [a local PDF route](app/books/%5Bid%5D/route.ts) that reads only the requested book or byte range. It never extracts book recipes. No books are prefetched.
- The [local preview reader](lib/local-preview.ts) expects optional category and book metadata in the Git-excluded `.private/` directory. The local server keeps Dropbox addresses out of the browser. A fresh checkout has no private index. These routes show no private entries in production. Do not expose the development server to the network.
- The shared viewer supported a manual folder listing and a single recipe read. The account connector could not list the share directly. Verify a supported read-only method for repeatable inventory and revision checks before building scheduled sync.

## How the code works

![The catalog reads sample text, feeds a shared list and individual recipe pages, and lets the browser store favorites.](docs/recipe-flow.svg)

### Follow one search

1. **Read the card.** On the server, [the catalog](lib/catalog.ts) reads [chicken.txt](fixtures/chicken.txt). Blank lines separate the heading, ingredients and directions. The catalog keeps the full text for the original view.
2. **Prepare the list.** The catalog assigns the short ID `chicken`, the nickname “Sunday chicken” and the category “Main Dishes.” It sorts summaries by source date, with missing dates last and the ID breaking ties.
3. **Find a match.** [The home page](app/page.tsx) sends summaries to [the list](app/catalog-view.tsx). Typing “Sunday chicken” matches the nickname regardless of capitalization. The browser filters the list and updates the address so Back can restore the search.
4. **Read and save.** The link opens `/recipes/lemon-roast-chicken`. The [recipe page](app/recipes/%5Bid%5D/page.tsx) looks up that URL name and shows the full card. [Open original](app/recipes/%5Bid%5D/original/page.tsx) shows the same source text. [The heart](app/favorite.tsx) saves the ID in this browser’s local storage. Clearing site data clears favorites.

### Where to look when a screen changes

| What you see | Files responsible | What they do |
| --- | --- | --- |
| All screens | [Layout](app/layout.tsx), [navigation](app/navigation.tsx), [styles](app/styles.css) | Set up the page, header, links, colors, text size and phone layouts. |
| Recipe list | [Home](app/page.tsx), [categories](app/categories/%5Bslug%5D/page.tsx), [favorites](app/favorites/page.tsx) | Choose the view and pass catalog data to the same [list component](app/catalog-view.tsx). |
| Beach scene, food photos and category buttons | [Public assets](public/), [category art](app/category-art.tsx), [app icon](app/icon.svg) | Supply the illustrations, dish photos and browser icon. |
| Original recipe and cooking view | [Samples](fixtures/), [catalog](lib/catalog.ts), [recipe routes](app/recipes/) | Convert text into ingredients and numbered steps while retaining the original wording. |
| Saved hearts | [Favorite control](app/favorite.tsx) | Read and update saved IDs, then refresh open views in this browser. |
| Evidence for a change | [Browser tests](tests/recipes.spec.ts), [test settings](playwright.config.ts), [screenshots](previews/) | Check behavior in two browser engines and give reviewers images to compare. |

The [package list](package.json) defines the commands and software dependencies. **Next.js** handles page addresses and server code. **React** controls interactive elements. **TypeScript** checks that the pieces exchange the expected data. **Lucide** supplies icons and **Fontsource** supplies local fonts. **Playwright** runs browser checks during development. The [lockfile](pnpm-lock.yaml) records exact package versions. [Next.js](next.config.ts) and [TypeScript](tsconfig.json) each have their own settings.

## Mobile roadmap

![The local prototype leads to read-only import, a private family site and finally an installable app for both phones.](docs/roadmap.svg)

### Phase 2 · Read recipes from subfolders

**`1-RECIPES` is the container. The recipes live in the folders inside it.** The importer will walk the subfolders and record each file’s immediate parent. A folder records where a document came from. A category describes how the family wants to find the dish.

```text
1-RECIPES/                       Shared container
├── Example folder A/
│   ├── Recipe file              Source folder = Example folder A
│   └── Example nested folder/
│       └── Recipe file          Source folder = Example nested folder
└── Example folder B/
    └── Recipe file              Source folder = Example folder B
```

The example names are illustrative. The pancakes sample deliberately tests a file placed directly at the root. The next importer should start with the subfolders, retaining the root label only as a fallback.

1. Verify that a viewer-only connection can list the container, enter a subfolder and read one sample file. Keep credentials and the shared link on the server. Never write to Dropbox.
2. Run a manual inventory with a Python worker. Traverse every page and folder, comparing source file IDs and revisions with the last successful scan. Preserve the last published version if a scan fails.
3. Skip unchanged revisions. For changed files, use embedded text first. If a quantity or instruction is unclear, show the source to a family reviewer. Keep the previous approved card visible until the change is accepted.
4. Store approved cards in the app’s catalog. Give each card a stable ID so a renamed source or several recipes on one page can be handled without losing favorites or corrections. Repeat the scan to verify there are no duplicates or unnecessary model calls.

### Phase 3 · Share a private catalog

Move approved recipes to **PostgreSQL**. Keep family notes, corrections and each person’s favorites there. Require an invited account for every recipe and original preview. Test direct links while signed out before deploying the site over HTTPS. Once manual refreshes are reliable, schedule them and show the last successful update.

### Phase 4 · Use the cookbook as a mobile app

The planned **progressive web app (PWA)** uses the same website and private catalog on both phones. A manifest supplies its name, icons and standalone window settings. The site will also remain usable in a browser.

| Phone | Planned installation | What to verify in the kitchen |
| --- | --- | --- |
| iPhone | Open the private site in Safari and use Add to Home Screen. | Launch from the icon, search with the keyboard open, swipe back, rotate and check the safe areas. |
| Android | Open the private site in Chrome and use its install or home-screen option. | Launch from the icon, test system Back, resize the viewport and return after switching apps. |

Add checkable ingredients and directions that survive switching apps. If offline saving is added, test only explicitly saved recipes in airplane mode and confirm sign-out clears private copies.

## Review interface changes

**Start with [the prototype snapshot](https://github.com/meredithbowman/psychic-potato/commit/f2332b93dd31b5fc0bed270af69911517fe856fc).** It is the first saved version of the app. Earlier design iterations have no separate Git history.

| Compare | Phone | Desktop |
| --- | --- | --- |
| Original prototype | [Original phone](https://github.com/meredithbowman/psychic-potato/blob/f2332b93dd31b5fc0bed270af69911517fe856fc/previews/phone.png) | [Original desktop](https://github.com/meredithbowman/psychic-potato/blob/f2332b93dd31b5fc0bed270af69911517fe856fc/previews/desktop.png) |
| Version you are reading | [Current phone](previews/phone.png) | [Current desktop](previews/desktop.png) |

[Branch history](https://github.com/meredithbowman/psychic-potato/commits/feature/recipe-book-links/) · [Changes since the prototype](https://github.com/meredithbowman/psychic-potato/compare/f2332b93dd31b5fc0bed270af69911517fe856fc...feature/recipe-book-links) · [Compare with main](https://github.com/meredithbowman/psychic-potato/compare/main...feature/recipe-book-links)

For each future interface change, use this review process.

1. Describe one user action to improve and the result to check. Start from the latest accepted app version.
2. Make the change on a branch. Run the tests and capture the same sample screens at the same widths. The current home previews use 390 and 1440 CSS pixels.
3. Commit the relevant code, tests and updated screenshots together. Git preserves the old images. Capturing new screenshots is a separate step from running the tests.
4. Compare the screens side by side. Review the changed files and record the decision before merging. The original prototype lives on `feature/family-recipe-cookbook`. [Review the PDF and category changes separately](https://github.com/meredithbowman/psychic-potato/compare/feature/family-recipe-cookbook...feature/recipe-book-links).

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
