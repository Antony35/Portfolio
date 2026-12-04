import { expect, type Page, test } from "@playwright/test";

const ALLOW_MOTION = { reducedMotion: "no-preference" } as const;

/** Records every theme the page goes through, from its very first moment. */
async function recordThemes(page: Page) {
	await page.addInitScript(() => {
		const themes: string[] = [];
		Object.assign(window, { themes });
		new MutationObserver(() => {
			const theme = document.documentElement?.dataset["theme"];
			if (theme && theme !== themes.at(-1)) themes.push(theme);
		}).observe(document, {
			attributes: true,
			attributeFilter: ["data-theme"],
			subtree: true,
		});
	});
}

const themes = (page: Page) =>
	page.evaluate(() => (window as unknown as { themes: string[] }).themes);

/** Longer than the whole opening, so that anything due has happened. */
const letItPlay = (page: Page) => page.waitForTimeout(1800);

test.describe("with a light system", () => {
	test.use({ colorScheme: "light", contextOptions: ALLOW_MOTION });

	test.beforeEach(({ page }) => recordThemes(page));

	test("lights the home page up once per visit", async ({ page }) => {
		await page.goto("/");
		await letItPlay(page);
		expect(await themes(page)).toEqual(["dark", "light"]);

		await page.reload();
		await letItPlay(page);
		expect(await themes(page)).toEqual(["light"]);
	});

	test("does not count as a choice of theme", async ({ page }) => {
		await page.goto("/");
		await letItPlay(page);
		expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
	});

	test("gives way to the visitor", async ({ page }) => {
		await page.goto("/");
		const button = page.getByRole("button", { name: "Thème sombre" });
		await button.click();
		await button.click();
		await letItPlay(page);
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	});

	test("does not play for a link to a section", async ({ page }) => {
		await page.goto("/#projets");
		await letItPlay(page);
		expect(await themes(page)).toEqual(["light"]);
	});

	test("only plays on the home page", async ({ page }) => {
		await page.goto("/adresse-inconnue/");
		await letItPlay(page);
		expect(await themes(page)).toEqual(["light"]);
	});
});

test("never lights up for a visitor whose system is dark", async ({
	browser,
}) => {
	const page = await browser.newPage({ ...ALLOW_MOTION, colorScheme: "dark" });
	await recordThemes(page);
	await page.goto("/");
	await letItPlay(page);
	expect(await themes(page)).toEqual(["dark"]);
	await page.close();
});

test("is light at once when the visitor turned animations off", async ({
	page,
}) => {
	await recordThemes(page);
	await page.goto("/");
	await letItPlay(page);
	expect(await themes(page)).toEqual(["light"]);
});

test("the switch of the circuit changes the theme", async ({ page }) => {
	await page.goto("/");
	const circuit = page.getByRole("button", { name: "Couper le courant" });
	await circuit.click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await expect(circuit).toHaveAttribute("aria-pressed", "true");
	await expect(
		page.getByRole("button", { name: "Thème sombre" }),
	).toHaveAttribute("aria-pressed", "true");
});
