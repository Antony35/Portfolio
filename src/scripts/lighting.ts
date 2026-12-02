/*
 * The opening of the home page. FirstPaint.astro decides whether it plays and
 * shows the page in the dark (data-lighting="off"). Then, once and for all:
 * the lever comes down ("closing"), the lamp lights up and the page turns light.
 */
import { showTheme } from "./theme";

const DARK_FOR = 400;
const LEVER_FALLS_FOR = 300;

const root = document.documentElement;
const wait = (duration: number) =>
	new Promise((resolve) => setTimeout(resolve, duration));

/** Resolves when the page is on screen: it may open in a background tab. */
const onScreen = () =>
	new Promise<void>((resolve) => {
		if (!document.hidden) resolve();
		else {
			document.addEventListener("visibilitychange", () => resolve(), {
				once: true,
			});
		}
	});

async function lightUp() {
	await onScreen();
	try {
		sessionStorage.setItem("lit", "yes");
	} catch {
		// FirstPaint.astro does not play the opening when storage is blocked.
	}

	// showTheme() removes data-lighting: the visitor's click ends the opening.
	await wait(DARK_FOR);
	if (!root.dataset["lighting"]) return;
	root.dataset["lighting"] = "closing";

	await wait(LEVER_FALLS_FOR);
	if (!root.dataset["lighting"]) return;
	showTheme("light");
}

if (root.dataset["lighting"]) lightUp();
