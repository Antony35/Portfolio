import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
	"/",
	"/services/outil-metier-sur-mesure/",
	"/services/renfort-symfony-agence/",
	"/services/maintenance-migration-symfony/",
	"/adresse-inconnue/",
];
const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920, 2560];

for (const path of PAGES) {
	test.describe(path, () => {
		test("has its own title, description and single main heading", async ({
			page,
		}) => {
			await page.goto(path);
			await expect(page.locator("html")).toHaveAttribute("lang", "fr");
			await expect(page).toHaveTitle(/Antony Huart/);
			await expect(page.locator('meta[name="description"]')).toHaveAttribute(
				"content",
				/.{50,160}/,
			);
			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
		});

		for (const colorScheme of ["light", "dark"] as const) {
			test(`has no detectable accessibility issue in ${colorScheme}`, async ({
				page,
			}) => {
				await page.emulateMedia({ colorScheme });
				await page.goto(path);
				const { violations } = await new AxeBuilder({ page }).analyze();
				expect(violations).toEqual([]);
			});
		}

		test("never scrolls sideways", async ({ page }) => {
			await page.goto(path);
			for (const width of WIDTHS) {
				await page.setViewportSize({ width, height: 800 });
				const overflow = await page.evaluate(
					() =>
						document.documentElement.scrollWidth -
						document.documentElement.clientWidth,
				);
				expect(overflow, `at ${width} px`).toBe(0);
			}
		});
	});
}
