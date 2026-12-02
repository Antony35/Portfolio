import { expect, test } from "@playwright/test";

test("an unknown address answers 404 and leads back home", async ({ page }) => {
	const response = await page.goto("/adresse-inconnue/");
	expect(response?.status()).toBe(404);
	await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

	await page.getByRole("link", { name: "Revenir à l’accueil" }).click();
	await expect(page).toHaveURL("/");
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		"href",
		"https://antonyhuart.fr/",
	);
});
