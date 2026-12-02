/*
 * The inline script of ThemeInit.astro sets data-theme before the first paint.
 * This module handles what comes after: the buttons and the system changes.
 */
export type Theme = "light" | "dark";

const KEY = "theme";
const system = matchMedia("(prefers-color-scheme: dark)");

export function currentTheme(): Theme {
	return document.documentElement.dataset["theme"] === "dark"
		? "dark"
		: "light";
}

function show(theme: Theme) {
	document.documentElement.dataset["theme"] = theme;
	for (const button of document.querySelectorAll("[data-theme-toggle]")) {
		button.setAttribute("aria-pressed", String(theme === "dark"));
	}
}

function hasChosen(): boolean {
	try {
		return localStorage.getItem(KEY) !== null;
	} catch {
		return false;
	}
}

/** Applies the visitor's choice and remembers it, when the browser allows it. */
export function chooseTheme(theme: Theme) {
	show(theme);
	try {
		localStorage.setItem(KEY, theme);
	} catch {
		// Storage is blocked: the choice only lasts for this page.
	}
}

show(currentTheme());

for (const button of document.querySelectorAll("[data-theme-toggle]")) {
	button.addEventListener("click", () => {
		chooseTheme(currentTheme() === "dark" ? "light" : "dark");
	});
}

system.addEventListener("change", () => {
	if (!hasChosen()) show(system.matches ? "dark" : "light");
});
