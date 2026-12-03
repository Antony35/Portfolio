import { defineConfig, devices } from "@playwright/test";

// Not the default port: a running `pnpm dev` must never be tested by mistake.
const port = 4322;
const url = `http://localhost:${port}`;
const isCI = Boolean(process.env["CI"]);

// The tests run against the built site: run `pnpm build` first.
export default defineConfig({
	testDir: "tests/e2e",
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 1 : 0,
	reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
	use: {
		baseURL: url,
		// Still pages are faster and steadier to test. The animations have their own tests.
		contextOptions: { reducedMotion: "reduce" },
		trace: "on-first-retry",
	},
	projects: [
		{ name: "chromium", use: devices["Desktop Chrome"] },
		{ name: "firefox", use: devices["Desktop Firefox"] },
		{ name: "webkit", use: devices["Desktop Safari"] },
	],
	webServer: {
		// --ignore-lock keeps the server in the foreground, whoever starts it.
		command: `pnpm preview --port ${port} --ignore-lock`,
		url,
		reuseExistingServer: false,
	},
});
