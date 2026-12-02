/*
 * The inline script of FirstPaint.astro sets data-theme before the first paint.
 * This module handles what comes after: the buttons and the system changes.
 */
export type Theme = "light" | "dark";

const KEY = "theme";
const root = document.documentElement;
const system = matchMedia("(prefers-color-scheme: dark)");
const buttons = document.querySelectorAll("[data-theme-toggle]");

export function currentTheme(): Theme {
	return root.dataset["theme"] === "dark" ? "dark" : "light";
}

/** Shows a theme without remembering it. Ends the opening if it is playing. */
export function showTheme(theme: Theme) {
	delete root.dataset["lighting"];
	root.dataset["theme"] = theme;
	updateButtons();
}

/** Applies the visitor's choice and remembers it, when the browser allows it. */
function chooseTheme(theme: Theme) {
	showTheme(theme);
	try {
		localStorage.setItem(KEY, theme);
	} catch {
		// Storage is blocked: the choice only lasts for this page.
	}
}

function updateButtons() {
	for (const button of buttons) {
		button.setAttribute("aria-pressed", String(currentTheme() === "dark"));
	}
}

function hasChosen(): boolean {
	try {
		return localStorage.getItem(KEY) !== null;
	} catch {
		return false;
	}
}

updateButtons();

for (const button of buttons) {
	button.addEventListener("click", () => {
		chooseTheme(currentTheme() === "dark" ? "light" : "dark");
	});
}

system.addEventListener("change", () => {
	if (!hasChosen()) showTheme(system.matches ? "dark" : "light");
});
