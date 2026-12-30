import { expect, test, type Page } from "@playwright/test";

const expected = [
  ["Lemon Roast Chicken", "Family Dinners", "Jun 14, 2026", "Main Dishes"],
  ["Mom’s Key Lime Pie", "Mom’s Recipe Cards", "Jun 11, 2026", "Desserts"],
  ["Buttermilk Pancakes", "1-RECIPES", "Jun 8, 2026", "Breakfast"],
  ["Summer Caprese Salad", "Summer Cookouts", "May 30, 2026", "Salads & Sides"],
  ["Chocolate Chip Cookies", "Grandma’s Handwritten Recipes", "Date unavailable", "Desserts"],
];

async function checkWidth(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const leaks = await page.evaluate(() =>
    [...document.querySelectorAll("html,table,td,th,nav,main,.actions,.categories a")].filter(e =>
      e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1
    ).map(e => [e.tagName, e.className, e.scrollWidth, e.clientWidth])
  );
  expect(leaks).toEqual([]);
}

test("source folders, ordering, and all five detail pages", async ({page}) => {
  await page.goto("/");
  await checkWidth(page);
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(5);
  for (const [i, [title, folder, date, category]] of expected.entries()) {
    const row = rows.nth(i);
    await expect(row.locator("th")).toHaveText(title);
    await expect(row.locator("td").first()).toHaveText(folder);
    await expect(row.locator("td").nth(1)).toHaveText(date);
    await row.getByRole("link").click();
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page.locator(".source")).toContainText(folder);
    await expect(page.locator(".kicker")).toContainText(category);
    await expect(page.locator("ul li").first()).toBeVisible();
    await expect(page.locator("ol li").first()).toBeVisible();
    await page.goBack();
  }
  await page.reload();
  await expect(rows.locator("th")).toHaveText(expected.map(r => r[0]));
});

test("each category has the right recipes and survives direct navigation", async ({page}) => {
  await page.goto("/");
  const cards = page.locator(".categories a");
  await expect(cards).toHaveCount(4);
  for (const group of new Set(expected.map(r => r[3]))) {
    await cards.filter({hasText:group}).click();
    await expect(page.locator("h1")).toHaveText(group);
    await page.reload();
    await expect(page.locator("tbody th")).toHaveText(expected.filter(r => r[3] === group).map(r => r[0]));
    await page.locator("tbody a").first().click();
    await expect(page.locator(".recipeIntro h1")).toHaveText(expected.find(r => r[3] === group)![0]);
    await page.locator(".detail .back").click();
    await expect(page.locator("h1")).toHaveText(group);
    await page.getByRole("link",{name:"All recipes"}).click();
    await expect(page.getByRole("searchbox")).toBeVisible();
  }
});

test.describe("phone", () => {
  test.use({isMobile:true, hasTouch:true, viewport:{width:390,height:844}});
  for (const width of [360,375,390,412]) {
    test(width + "px including landscape, back, and saved state", async ({page}) => {
      await page.setViewportSize({width, height:800});
      await page.goto("/");
      await checkWidth(page);
      for (const element of await page.locator("tbody a,.categories a, nav a:visible, form button").all()) {
        const rect = await element.boundingBox();
        expect(rect?.height).toBeGreaterThanOrEqual(48);
        expect(rect?.width).toBeGreaterThanOrEqual(48);
      }
      await expect(page.getByRole("columnheader")).toHaveCount(3);
      const search = page.getByRole("searchbox");
      await search.fill("no matches");
      await expect(page.getByText("No recipes found")).toBeVisible();
      await page.getByRole("button",{name:"Clear search"}).tap();
      await search.fill("DESSERTS");
      await expect(page.locator("tbody tr")).toHaveCount(2);
      await search.fill("Sunday chicken");
      await search.press("Enter");
      await expect(page.locator("tbody th")).toHaveText(["Lemon Roast Chicken"]);
      await page.locator("tbody a").tap();
      await expect(page.locator(".recipeIntro h1")).toHaveText("Lemon Roast Chicken");
      await checkWidth(page);
      const heart = page.getByRole("button",{name:"Favorite Lemon Roast Chicken"});
      await heart.tap();
      await expect(heart).toHaveAttribute("aria-pressed","true");
      await page.reload();
      await expect(heart).toHaveAttribute("aria-pressed","true");
      await page.getByText("Open original").tap();
      await expect(page.locator("pre")).toContainText("425°F");
      await checkWidth(page);
      await page.goBack();
      await expect(heart).toHaveAttribute("aria-pressed","true");
      await page.setViewportSize({width:800,height:width});
      await checkWidth(page);
      await page.goBack();
      await expect(search).toHaveValue("Sunday chicken");
      await page.getByRole("button",{name:"Clear search"}).tap();
      await checkWidth(page);
      await page.getByRole("link",{name:"Favorites",exact:true}).tap();
      await expect(page.locator("tbody th")).toHaveText(["Lemon Roast Chicken"]);
      await page.locator("tbody button").tap();
      await expect(page.getByText("No favorites yet")).toBeVisible();
      await page.setViewportSize({width,height:800});
      await page.locator(".categories a").first().tap();
      await expect(page.locator("h1")).toHaveText("Breakfast");
      await page.goBack();
      await expect(page.locator("h1")).toHaveText("Favorites");
    });
  }
  test("large text, deep links, and search return link",async ({page}) => {
    await page.setViewportSize({width:360,height:740});
    await page.goto("/?q=lemon");
    await page.addStyleTag({content:"html {font-size: 150% !important}"});
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await checkWidth(page);
    await page.locator("tbody a").tap();
    await expect(page.locator(".recipeIntro h1")).toHaveText("Lemon Roast Chicken");
    await checkWidth(page);
    await page.locator(".back").tap();
    await expect(page.getByRole("searchbox")).toHaveValue("lemon");
    await page.locator(".brand").tap();
    await expect(page.getByRole("searchbox")).toHaveValue("");
  });
});

test("book links stay local and open only on request", async ({page, request}) => {
  const loads: string[] = [];
  page.on("request", req => {
    if (new URL(req.url()).pathname.startsWith("/books/")) loads.push(req.method());
  });
  await page.setViewportSize({width:360,height:800});
  await page.goto("/");
  await page.getByRole("link",{name:"Recipe Books"}).click();
  await expect(page.locator("h1")).toHaveText("Recipe Books");
  await checkWidth(page);
  const links = page.locator("article li a");
  if (await links.count()) {
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("href", /^\/books\/[a-f0-9]{20}$/);
      await expect(link).toHaveAttribute("target", "_blank");
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(48);
    }
  } else {
    await expect(page.getByText("No PDF links are available in this preview.")).toBeVisible();
  }
  expect(loads).toEqual([]);
  expect((await page.content()).includes("rlkey=")).toBe(false);
  const missing = await request.get("/books/unknown");
  expect(missing.status()).toBe(404);
  await page.locator(".back").click();
  await expect(page.getByRole("searchbox")).toBeVisible();
});

test("the local folder preview stays separate from sample recipes", async ({page}) => {
  await page.setViewportSize({width:360,height:800});
  await page.goto("/");
  const directory = page.locator(".familyDirectory");
  if (!(await directory.count())) {
    await page.goto("/categories");
    await expect(page.getByText("Family folders are unavailable in this preview.")).toBeVisible();
    return;
  }
  const expected = Number((await directory.innerText()).match(/\d+/)?.[0]);
  await directory.click();
  await expect(page.locator("details")).toHaveCount(expected);
  await page.locator("summary").first().click();
  await expect(page.locator("details[open] p").first()).toBeVisible();
  await checkWidth(page);
  await expect(page.locator("a[href^='/recipes/']")).toHaveCount(0);
});
