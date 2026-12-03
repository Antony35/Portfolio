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
			/^Développeur Symfony à Tours\..*votre métier\.$/,
		);
		const atFirst = await leftToType(page);
		expect(atFirst).toBeGreaterThan(0);
		await expect(page.locator("html")).not.toHaveAttribute("data-typing");

		// The title and the text of the first screen, while the others wait.
		await expect
			.poll(() => leftToType(page), { timeout: 5000 })
			.toBe(atFirst - 2);
		await page
			.getByRole("heading", { level: 2 })
			.last()
			.scrollIntoViewIfNeeded();
		await expect
			.poll(() => leftToType(page), { timeout: 5000 })
			.toBeLessThan(atFirst - 2);
	});

	for (const [width, height] of [
		[1280, 720],
		[1440, 1400],
		[390, 1200],
	] as const) {
		test(`leaves the services for later on arrival at ${width} x ${height}`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height });
			await page.goto("/");
			const atFirst = await leftToType(page);
			await page.waitForTimeout(3000);
			expect(await leftToType(page)).toBe(atFirst - 2);
		});
	}
});

test("shows the texts at once when the visitor turned animations off", async ({
	page,
}) => {
	await page.goto("/");
	expect(await leftToType(page)).toBe(0);
	await expect(page.locator("html")).not.toHaveAttribute("data-typing");
});
