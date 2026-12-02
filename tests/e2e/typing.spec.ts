import { expect, type Page, test } from "@playwright/test";

/** How many texts are still partly hidden. */
const leftToType = (page: Page) =>
	page.evaluate(() => CSS.highlights.get("to-type")?.size ?? 0);

test.describe("when animations are allowed", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	test("types the texts on screen, which are complete from the start", async ({
		page,
	}) => {
		await page.goto("/");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			/^Développeur Symfony à Tours\..*sur mobile\.$/,
		);
		expect(await leftToType(page)).toBeGreaterThan(0);
		await expect.poll(() => leftToType(page), { timeout: 5000 }).toBe(0);
		await expect(page.locator("html")).not.toHaveAttribute("data-typing");
	});
});

test("shows the texts at once when the visitor turned animations off", async ({
	page,
}) => {
	await page.goto("/");
	expect(await leftToType(page)).toBe(0);
	await expect(page.locator("html")).not.toHaveAttribute("data-typing");
});
