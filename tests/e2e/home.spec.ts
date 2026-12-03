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

test("presents each service with its drawing and a link to its page", async ({
	page,
}) => {
	await page.goto("/");
	const articles = page.locator("#services article");
	await expect(articles.getByRole("heading", { level: 3 })).toHaveText([
		"Outils métier sur mesure",
		"Renfort Symfony pour agences",
		"Maintenance et migration",
	]);
	await expect(articles.locator("[data-visual]")).toContainText([
		"Interventions",
		"Export PDF",
		"TaskController.php",
	]);
	// The three links look the same: a screen reader also gives their service.
	for (const [service, path] of [
		["Outils métier sur mesure", "/services/outil-metier-sur-mesure/"],
		["Renfort Symfony pour agences", "/services/renfort-symfony-agence/"],
		["Maintenance et migration", "/services/maintenance-migration-symfony/"],
	] as const) {
		await expect(
			articles.getByRole("link", {
				name: `Voir le déroulement et les prix : ${service}`,
				exact: true,
			}),
		).toHaveAttribute("href", path);
	}
});

for (const width of [360, 1280]) {
	test(`keeps the text of each service clear of its drawing at ${width} px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 720 });
		await page.goto("/");
		for (const article of await page.locator("#services article").all()) {
			const text = await article.locator(".text").boundingBox();
			const drawing = await article.locator("[data-visual]").boundingBox();
			const link = await article.getByRole("link").boundingBox();
			if (!text || !drawing || !link) throw new Error("nothing is laid out");
			expect(link.height).toBeGreaterThanOrEqual(44);
			// Beside it on a large screen, above it on a phone.
			if (width > 832) {
				expect(text.x + text.width).toBeLessThanOrEqual(drawing.x);
				// The text stops at 30 % of the screen: its link must still show.
				expect(720 * 0.3 + text.height).toBeLessThanOrEqual(720);
			} else expect(text.y + text.height).toBeLessThanOrEqual(drawing.y);
		}
	});
}

for (const colorScheme of ["light", "dark"] as const) {
	test(`makes the links of the services stand out in ${colorScheme}`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme });
		await page.goto("/");
		const background = (name: string) =>
			page
				.getByRole("link", { name })
				.evaluateAll((links) =>
					links.map((link) => getComputedStyle(link).backgroundColor),
				);
		const [orange] = await background("Parlons-en");
		expect(await background("Voir le déroulement et les prix")).toEqual([
			orange,
			orange,
			orange,
		]);
		expect(await background("Voir les projets")).not.toContain(orange);
	});
}
