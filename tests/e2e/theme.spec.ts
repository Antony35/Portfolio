import { expect, test } from "@playwright/test";

const LIGHT = "rgb(235, 238, 242)";
const DARK = "rgb(12, 15, 19)";

test.describe("with a light system", () => {
	test.use({ colorScheme: "light" });

	test("starts light, then keeps the chosen theme on the next visit", async ({
		page,
	}) => {
		await page.goto("/");
		const body = page.locator("body");
		await expect(body).toHaveCSS("background-color", LIGHT);

		await page.getByRole("button", { name: "Thème sombre" }).click();
		await expect(body).toHaveCSS("background-color", DARK);

		await page.reload();
		await expect(body).toHaveCSS("background-color", DARK);
		await expect(
			page.getByRole("button", { name: "Thème sombre" }),
		).toHaveAttribute("aria-pressed", "true");
	});

	test("follows the system while nothing is chosen", async ({ page }) => {
		await page.goto("/");
		await page.emulateMedia({ colorScheme: "dark" });
		await expect(page.locator("body")).toHaveCSS("background-color", DARK);
	});
});

test.describe("with a dark system", () => {
	test.use({ colorScheme: "dark" });

	test("starts dark, and a light choice wins over the system", async ({
		page,
	}) => {
		await page.goto("/");
		const body = page.locator("body");
		await expect(body).toHaveCSS("background-color", DARK);

		await page.getByRole("button", { name: "Thème sombre" }).press("Enter");
		await page.reload();
		await expect(body).toHaveCSS("background-color", LIGHT);
	});

	test("still works when the browser blocks storage", async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(window, "localStorage", {
				get() {
					throw new DOMException("blocked", "SecurityError");
				},
			});
		});
		await page.goto("/");
		await page.getByRole("button", { name: "Thème sombre" }).click();
		await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
	});
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false, colorScheme: "dark" });

	test("is light and hides the theme button", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
		await expect(
			page.getByRole("button", { name: "Thème sombre" }),
		).toHaveCount(0);
	});
});
