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

	for (const path of ["/", "/services/outil-metier-sur-mesure/"]) {
		for (const { screen, width, height, typesAll } of [
			{ screen: "a phone", width: 390, height: 844, typesAll: false },
			{ screen: "a computer", width: 1280, height: 720, typesAll: true },
		]) {
			test(`types ${typesAll ? "every text" : "only the top"} of ${path} on ${screen}`, async ({
				page,
			}) => {
				await page.setViewportSize({ width, height });
				await page.goto(path);
				const texts = await page.locator("[data-type]").count();
				expect(texts).toBeGreaterThan(2);
				expect(await leftToType(page)).toBe(typesAll ? texts : 2);

				// Before typing.ts runs, the texts it will not type are already visible.
				const hidden = await page.evaluate(() => {
					document.documentElement.dataset["typing"] = "";
					const elements = [...document.querySelectorAll("[data-type]")];
					const transparent = elements.filter(
						(element) =>
							getComputedStyle(element).webkitTextFillColor ===
							"rgba(0, 0, 0, 0)",
					);
					delete document.documentElement.dataset["typing"];
					return transparent.length;
				});
				expect(hidden).toBe(typesAll ? texts : 2);

				await expect
					.poll(() => leftToType(page), { timeout: 8000 })
					.toBeLessThanOrEqual(typesAll ? texts - 2 : 0);
			});
		}
	}
});

test("shows the texts at once when the visitor turned animations off", async ({
	page,
}) => {
	await page.goto("/");
	expect(await leftToType(page)).toBe(0);
	await expect(page.locator("html")).not.toHaveAttribute("data-typing");
});
