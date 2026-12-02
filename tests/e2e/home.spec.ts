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
		await expect(
			page.getByRole("link", { name: "Parler de votre projet" }),
		).toBeInViewport({ ratio: 1 });
	});
}
