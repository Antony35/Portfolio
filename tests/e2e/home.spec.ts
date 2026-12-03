import { expect, test } from "@playwright/test";

for (const [width, height] of [
	[1280, 720],
	[1366, 768],
] as const) {
	test(`shows the whole pitch without scrolling at ${width} x ${height}`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height });
		await page.goto("/");
		await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({
			ratio: 1,
		});
		await expect(page.getByRole("link", { name: "Parlons-en" })).toBeInViewport(
			{ ratio: 1 },
		);
	});
}

test("fills each project frame with its screenshots", async ({ page }) => {
	await page.goto("/");
	const frames = page.locator("#projets .frame");
	for (const frame of await frames.all()) {
		const outer = await frame.boundingBox();
		const images = await frame.locator("img").all();
		for (const image of images) {
			const inner = await image.boundingBox();
			if (!outer || !inner) throw new Error("nothing is laid out");
			// A phone stays whole inside the frame, a desktop covers it entirely.
			expect(inner.x).toBeGreaterThanOrEqual(outer.x - 1);
			expect(inner.x + inner.width).toBeLessThanOrEqual(
				outer.x + outer.width + 1,
			);
			expect(inner.y).toBeGreaterThanOrEqual(outer.y - 1);
			expect(inner.y + inner.height).toBeLessThanOrEqual(
				outer.y + outer.height + 1,
			);
			if (images.length === 1) {
				expect(inner.height).toBeCloseTo(outer.height, 0);
				expect(inner.width).toBeCloseTo(outer.width, 0);
			}
		}
	}
});
