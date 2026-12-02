import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920, 2560];

test.beforeEach(({ page }) => page.goto("/"));

test("has a French page with a title and a single main heading", async ({
	page,
}) => {
	await expect(page.locator("html")).toHaveAttribute("lang", "fr");
	await expect(page).toHaveTitle(/Antony Huart/);
	await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("has no detectable accessibility issue", async ({ page }) => {
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations).toEqual([]);
});

for (const width of WIDTHS) {
	test(`does not scroll sideways at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		const overflow = await page.evaluate(
			() =>
				document.documentElement.scrollWidth -
				document.documentElement.clientWidth,
		);
		expect(overflow).toBe(0);
	});
}
