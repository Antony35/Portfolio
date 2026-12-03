import { expect, type Locator, test } from "@playwright/test";

const progress = (visual: Locator) =>
	visual.evaluate((element) =>
		Number(getComputedStyle(element).getPropertyValue("--progress")),
	);

/** Scrolls until the middle of the drawing is at this share of the screen. */
const scrollMiddleTo = (visual: Locator, share: number) =>
	visual.evaluate((element, to) => {
		const { top, height } = element.getBoundingClientRect();
		scrollBy({ top: top + height / 2 - innerHeight * to, behavior: "instant" });
	}, share);

test.describe("when animations are allowed", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	for (const width of [390, 1280]) {
		test(`plays each drawing with the scroll at ${width} px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto("/");
			const visuals = page.locator("[data-visual]");
			await expect(visuals).toHaveCount(3);
			for (const visual of await visuals.all()) {
				await expect.poll(() => progress(visual)).toBe(0);
				await scrollMiddleTo(visual, 0.725);
				await expect.poll(() => progress(visual)).toBeCloseTo(0.5, 1);
				await scrollMiddleTo(visual, 0.45);
				await expect.poll(() => progress(visual)).toBe(1);
			}
		});
	}

	test("delivers the ticket in the last column", async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto("/");
		const visual = page
			.locator("[data-visual]")
			.filter({ has: page.locator(".mine") });
		await scrollMiddleTo(visual, 0.45);
		await expect
			.poll(async () => {
				const ticket = await visual.locator(".mine").boundingBox();
				const column = await visual.locator(".column").last().boundingBox();
				if (!ticket || !column) return false;
				return (
					ticket.x >= column.x &&
					ticket.x + ticket.width <= column.x + column.width
				);
			})
			.toBe(true);
	});
});

test("shows the drawings finished when the visitor turned animations off", async ({
	page,
}) => {
	await page.goto("/");
	for (const visual of await page.locator("[data-visual]").all()) {
		await expect.poll(() => progress(visual)).toBe(1);
	}
});
