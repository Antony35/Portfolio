import { expect, type Page, test } from "@playwright/test";

const PATH = "/services/outil-metier-sur-mesure/";

const progress = (page: Page) =>
	page
		.locator("[data-visual]")
		.evaluate((element) =>
			Number(getComputedStyle(element).getPropertyValue("--progress")),
		);

const wireBottom = (page: Page) =>
	page
		.locator('[data-wire="drawing"] .off')
		.evaluate((path) => (path as SVGPathElement).getBBox().height);

for (const [path, emailSubject] of [
	[PATH, "Outil métier sur mesure"],
	["/services/renfort-symfony-agence/", "Renfort Symfony"],
	["/services/maintenance-migration-symfony/", "Maintenance et migration"],
] as const) {
	test.describe(path, () => {
		test("keeps the visitor on the page down to the contact", async ({
			page,
		}) => {
			await page.goto(path);
			const nav = page.getByRole("navigation", { name: "Principale" });
			await expect(nav.getByRole("link", { name: "Services" })).toHaveAttribute(
				"aria-current",
				"true",
			);
			await expect(nav.getByRole("link", { name: "Contact" })).toHaveAttribute(
				"href",
				"#contact",
			);
			await page.getByRole("link", { name: "Parlons-en" }).first().click();
			await expect(page).toHaveURL(`${path}#contact`);
			await expect(page.locator("#contact h2")).toBeInViewport();
			await expect(
				page.locator("#contact").getByRole("link", { name: "Parlons-en" }),
			).toHaveAttribute(
				"href",
				`mailto:contact@antonyhuart.fr?subject=${encodeURIComponent(emailSubject)}`,
			);
		});

		for (const [width, height] of [
			[360, 740],
			[1280, 720],
		] as const) {
			test(`shows the promise and its button at once at ${width} x ${height}`, async ({
				page,
			}) => {
				await page.setViewportSize({ width, height });
				await page.goto(path);
				await expect(
					page.getByRole("link", { name: "Parlons-en" }).first(),
				).toBeInViewport({ ratio: 1 });
			});
		}

		test("has touch targets of at least 44 px", async ({ page }) => {
			await page.setViewportSize({ width: 360, height: 740 });
			await page.goto(path);
			for (const target of await page.locator("main a, summary").all()) {
				const box = await target.boundingBox();
				expect(Math.round(box?.height ?? 0)).toBeGreaterThanOrEqual(44);
			}
		});
	});
}

test("leads the agencies with a whole application to the maintenance page", async ({
	page,
}) => {
	await page.goto("/services/renfort-symfony-agence/");
	await page
		.getByRole("main")
		.getByRole("link", { name: "Maintenance et migration" })
		.click();
	await expect(page).toHaveURL("/services/maintenance-migration-symfony/");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Maintenance et migration de votre application PHP ou Symfony",
	);
});

test("redraws the wire down to the lamp when a question opens", async ({
	page,
}) => {
	await page.goto(PATH);
	const before = await wireBottom(page);
	await page.locator("summary").first().click();
	await expect.poll(() => wireBottom(page)).toBeGreaterThan(before + 20);
});

test("is complete when the visitor turned animations off", async ({ page }) => {
	await page.goto(PATH);
	expect(await progress(page)).toBe(1);
	await expect(page.locator("[data-node]:not([data-lit])")).toHaveCount(0);
	await expect(page.locator('[data-wire="end"][data-lit]')).toHaveCount(1);
});

test.describe("when animations are allowed", () => {
	test.use({ contextOptions: { reducedMotion: "no-preference" } });

	test("plays the drawing once, without scrolling", async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto(PATH);
		expect(await progress(page)).toBeLessThan(0.5);
		await expect.poll(() => progress(page), { timeout: 8000 }).toBe(1);
		// Unlike on the home page, scrolling does not play it again.
		await page.evaluate(() => scrollTo({ top: 600, behavior: "instant" }));
		await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
		expect(await progress(page)).toBe(1);
	});

	test("waits for the drawing to be visible on a phone", async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 640 });
		await page.goto(PATH);
		await page.waitForTimeout(500);
		expect(await progress(page)).toBe(0);
		await page.locator("[data-visual]").scrollIntoViewIfNeeded();
		await expect.poll(() => progress(page), { timeout: 8000 }).toBe(1);
	});

	for (const width of [390, 1280]) {
		test(`lights the steps, then the lamp, at ${width} px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto(PATH);
			const lit = page.locator("[data-node][data-lit]");
			const litLamp = page.locator('[data-wire="end"][data-lit]');
			await expect(lit).toHaveCount(0);

			await page
				.locator(".prices")
				.evaluate((element) =>
					element.scrollIntoView({ block: "center", behavior: "instant" }),
				);
			await expect(lit).toHaveCount(4);
			await expect(litLamp).toHaveCount(0);

			await page.evaluate(() =>
				scrollTo({
					top: document.documentElement.scrollHeight,
					behavior: "instant",
				}),
			);
			await expect(litLamp).toHaveCount(1);
		});
	}
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("still opens the questions, and shows no wire", async ({ page }) => {
		await page.goto(PATH);
		const answer = page.locator(".answer").first();
		await expect(answer).toBeHidden();
		await page.locator("summary").first().click();
		await expect(answer).toBeVisible();
		await expect(page.locator('[data-wire="end"]')).toBeHidden();
	});
});
