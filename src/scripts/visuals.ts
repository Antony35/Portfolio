/*
 * Plays the drawings of the services: each one gets --progress, from 0 to 1.
 * On the home page they follow the scroll. At the top of a service page
 * (data-plays-once) the drawing is on screen at once, so it plays by itself.
 * Without JavaScript they stay at 1, their final state.
 */
/** Where the middle of a drawing is on the screen (0 top, 1 bottom) at each end. */
const STARTS_AT = 0.95;
const ENDS_AT = 0.5;

/** How long a drawing takes by itself, in ms, and how much of it must be visible. */
const PLAYS_FOR = 3600;
const VISIBLE_SHARE = 0.6;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const visuals = [
	...document.querySelectorAll<HTMLElement>(
		"[data-visual]:not([data-plays-once] *)",
	),
];
const playedOnce = document.querySelector<HTMLElement>(
	"[data-plays-once] [data-visual]",
);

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

function playOnce(visual: HTMLElement) {
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry || entry.intersectionRatio < VISIBLE_SHARE) return;
			observer.disconnect();
			const startedAt = performance.now();
			requestAnimationFrame(function step(now) {
				const progress = reducedMotion.matches
					? 1
					: Math.min(1, Math.max(0, (now - startedAt) / PLAYS_FOR));
				visual.style.setProperty("--progress", progress.toFixed(3));
				if (progress < 1) requestAnimationFrame(step);
			});
		},
		{ threshold: VISIBLE_SHARE },
	);
	observer.observe(visual);
}

if (playedOnce) playOnce(playedOnce);
update();
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
reducedMotion.addEventListener("change", update);
