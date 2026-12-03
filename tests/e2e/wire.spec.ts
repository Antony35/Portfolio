import { expect, type Page, test } from "@playwright/test";

/** The share of the wire that is lit, from 0 to 1. */
const litShare = (page: Page) =>
	page.evaluate(() => {
		const path = document.querySelector('[data-wire="drawing"] .lit');
		if (!(path instanceof SVGPathElement)) return Number.NaN;
		return (
			1 - Number.parseFloat(path.style.strokeDashoffset) / path.getTotalLength()
		);
	});

const scrollPageTo = (page: Page, share: number) =>
	page.evaluate(
		(to) =>
			scrollTo({
				top: (document.documentElement.scrollHeight - innerHeight) * to,
				behavior: "instant",
			}),
		share,
	);

test.describe("when animations are allowed", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	for (const width of [390, 1280, 2560]) {
		test(`follows the reader down to the end at ${width} px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto("/");
			const nodes = page.locator("[data-node]");
			const lit = page.locator("[data-node][data-lit]");
			const litLamp = page.locator('[data-wire="end"][data-lit]');

			await expect.poll(() => litShare(page)).toBeLessThan(0.3);
			await expect(lit).toHaveCount(0);

			await scrollPageTo(page, 0.5);
			await expect.poll(() => litShare(page)).toBeGreaterThan(0.3);
			await expect.poll(() => litShare(page)).toBeLessThan(0.8);
			await expect(litLamp).toHaveCount(0);

			await scrollPageTo(page, 1);
			await expect.poll(() => litShare(page)).toBeCloseTo(1, 2);
			await expect(lit).toHaveCount(await nodes.count());
			await expect(litLamp).toHaveCount(1);
		});
	}

	test("is redrawn when the window changes size", async ({ page }) => {
		const path = page.locator('[data-wire="drawing"] .off');
		const lines = async () =>
			((await path.getAttribute("d")) ?? "").split("L").length;
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto("/");
		await expect.poll(lines).toBe(9);
		// On a phone the wire no longer crosses the page for the projects.
		await page.setViewportSize({ width: 390, height: 800 });
		await expect.poll(lines).toBe(5);
	});
});

test("is fully lit when the visitor turned animations off", async ({
	page,
}) => {
	await page.goto("/");
	await expect.poll(() => litShare(page)).toBeCloseTo(1, 2);
	await expect(page.locator("[data-node]:not([data-lit])")).toHaveCount(0);
	await expect(page.locator('[data-wire="end"][data-lit]')).toHaveCount(1);
});
