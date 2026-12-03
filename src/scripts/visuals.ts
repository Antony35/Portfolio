/*
 * Plays the drawings of the services with the scroll: each one gets --progress,
 * from 0 to 1. Without this script they stay at 1, their final state.
 */
/** Where the middle of a drawing is on the screen (0 top, 1 bottom) at each end. */
const STARTS_AT = 0.95;
const ENDS_AT = 0.5;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const visuals = [...document.querySelectorAll<HTMLElement>("[data-visual]")];

function update() {
	for (const visual of visuals) {
		const { top, height } = visual.getBoundingClientRect();
		const middle = (top + height / 2) / innerHeight;
		const progress = (STARTS_AT - middle) / (STARTS_AT - ENDS_AT);
		const shown = reducedMotion.matches
			? 1
			: Math.min(1, Math.max(0, progress));
		visual.style.setProperty("--progress", shown.toFixed(3));
	}
}

update();
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
reducedMotion.addEventListener("change", update);
