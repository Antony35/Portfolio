import { expect, type Page, test } from "@playwright/test";

const LIGHT = "rgb(235, 238, 242)";
const DARK = "rgb(12, 15, 19)";

const themeButton = (page: Page) =>
	page.getByRole("button", { name: "Thème sombre" });

test.describe("with a light system", () => {
	test.use({ colorScheme: "light" });

	test("starts light, then keeps the chosen theme on the next visit", async ({
		page,
	}) => {
		await page.goto("/");
		const body = page.locator("body");
		await expect(body).toHaveCSS("background-color", LIGHT);

		await themeButton(page).click();
		await expect(body).toHaveCSS("background-color", DARK);

		await page.reload();
		await expect(body).toHaveCSS("background-color", DARK);
		await expect(themeButton(page)).toHaveAttribute("aria-pressed", "true");
	});

	test("follows a choice made in another tab", async ({ page, context }) => {
		await page.goto("/");
		const otherTab = await context.newPage();
		await otherTab.goto("/services/outil-metier-sur-mesure/");
		await themeButton(otherTab).click();
		await expect(page.locator("body")).toHaveCSS("background-color", DARK);
		await expect(themeButton(page)).toHaveAttribute("aria-pressed", "true");
	});

	test("keeps the theme chosen on the next page after going back", async ({
		playwright,
		browserName,
		baseURL,
	}) => {
		test.skip(browserName !== "chromium", "only Chromium can keep pages here");
		// Playwright turns off the cache that brings a page back as it was left.
		const browser = await playwright.chromium.launch({
			channel: "chromium",
			ignoreDefaultArgs: ["--disable-back-forward-cache"],
		});
		try {
			const page = await browser.newPage({
				...(baseURL && { baseURL }),
				colorScheme: "light",
				// This browser does not get the options of playwright.config.ts.
				reducedMotion: "reduce",
			});
			await page.addInitScript(() => {
				addEventListener("pageshow", ({ persisted }) => {
					document.documentElement.dataset["restored"] = String(persisted);
				});
				// Chromium also delivers the storage event once the page is back. Without
				// it, only the pageshow of theme.ts can bring the theme up to date.
				addEventListener("storage", (event) =>
					event.stopImmediatePropagation(),
				);
			});
			await page.goto("/");
			await page.locator("#services article a").first().click();
			await expect(page).toHaveURL(/\/services\//);
			await themeButton(page).click();
			await page.evaluate(() => history.back());

			const root = page.locator("html");
			await expect(root).toHaveAttribute("data-restored", "true");
			await expect(root).toHaveAttribute("data-theme", "dark");
			await expect(themeButton(page)).toHaveAttribute("aria-pressed", "true");
		} finally {
			await browser.close();
		}
	});

	test("follows the system while nothing is chosen", async ({ page }) => {
		await page.goto("/");
		await page.emulateMedia({ colorScheme: "dark" });
		await expect(page.locator("body")).toHaveCSS("background-color", DARK);
	});
});

test.describe("with a dark system", () => {
	test.use({ colorScheme: "dark" });

	test("starts dark, and a light choice wins over the system", async ({
		page,
	}) => {
		await page.goto("/");
		const body = page.locator("body");
		await expect(body).toHaveCSS("background-color", DARK);

		await themeButton(page).press("Enter");
		await page.reload();
		await expect(body).toHaveCSS("background-color", LIGHT);
	});

	test("still works when the browser blocks storage", async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(window, "localStorage", {
				get() {
					throw new DOMException("blocked", "SecurityError");
				},
			});
		});
		await page.goto("/");
		await themeButton(page).click();
		await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
	});
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false, colorScheme: "dark" });

	test("is light and hides the theme button", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
		await expect(themeButton(page)).toHaveCount(0);
	});
});
