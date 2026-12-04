/*
 * The inline script of FirstPaint.astro sets data-theme before the first paint.
 * This module handles what comes after: the buttons, the system changes, and a
 * choice made on another page or in another tab.
 */
type Theme = "light" | "dark";

const KEY = "theme";
const root = document.documentElement;
const system = matchMedia("(prefers-color-scheme: dark)");
const buttons = document.querySelectorAll("[data-theme-toggle]");

function currentTheme(): Theme {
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

/** Catches up with a choice made while this page was not the one in use. */
function showSavedTheme() {
	let choice: string | null;
	try {
		choice = localStorage.getItem(KEY);
	} catch {
		return;
	}
	if (choice === "light" || choice === "dark") showTheme(choice);
	else showTheme(system.matches ? "dark" : "light");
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

// "Back" can bring a page back as it was left, without running FirstPaint.astro.
addEventListener("pageshow", ({ persisted }) => {
	if (persisted) showSavedTheme();
});

// Another tab. The key is null when the whole storage was cleared.
addEventListener("storage", ({ key }) => {
	if (key === KEY || key === null) showSavedTheme();
});
