import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.goto("/"));

test("shows every link on a large screen", async ({ page }) => {
	const nav = page.getByRole("navigation", { name: "Principale" });
	await expect(nav.getByRole("link")).toHaveText([
		"Services",
		"Projets",
		"CV",
		"Contact",
	]);
	await expect(nav.getByRole("button", { name: "Menu" })).toBeHidden();
});

test("lets the keyboard jump over the menu", async ({ page, browserName }) => {
	test.skip(browserName === "webkit", "Safari skips links with Tab by default");
	await page.keyboard.press("Tab");
	const skip = page.getByRole("link", { name: "Aller au contenu" });
	await expect(skip).toBeInViewport();
	await skip.press("Enter");
	await expect(page.locator("main")).toBeFocused();
});

test.describe("on a phone", () => {
	test.use({ viewport: { width: 360, height: 740 } });

	test("keeps Contact visible and folds the other links", async ({ page }) => {
		const nav = page.getByRole("navigation", { name: "Principale" });
		await expect(nav.getByRole("link")).toHaveText(["Contact"]);

		const menu = nav.getByRole("button", { name: "Menu" });
		await menu.click();
		await expect(nav.getByRole("link", { name: "Projets" })).toBeVisible();

		await page.keyboard.press("Escape");
		await expect(nav.getByRole("link", { name: "Projets" })).toBeHidden();
		await expect(menu).toBeFocused();
	});

	test("closes the menu after following a link", async ({ page }) => {
		const nav = page.getByRole("navigation", { name: "Principale" });
		await nav.getByRole("button", { name: "Menu" }).click();
		await nav.getByRole("link", { name: "Projets" }).click();
		await expect(page).toHaveURL(/#projets$/);
		await expect(nav.getByRole("link", { name: "Projets" })).toBeHidden();
	});

	test("has touch targets of at least 44 px", async ({ page }) => {
		const targets = page.locator("header a, header button, footer a, main a");
		for (const target of await targets.all()) {
			if (!(await target.isVisible())) continue;
			const box = await target.boundingBox();
			const name = (await target.textContent()) ?? "";
			expect(Math.round(box?.height ?? 0), name).toBeGreaterThanOrEqual(44);
			expect(Math.round(box?.width ?? 0), name).toBeGreaterThanOrEqual(44);
		}
	});
});
