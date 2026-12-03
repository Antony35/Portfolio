/*
 * The wire that guides the reader through the home page. It follows the real
 * positions of the blocks marked data-wire, and lights up down to the reader.
 */
import { drawWire, type Point } from "./wire-path";

/** The height of the screen the current follows: 0 is the top, 1 the bottom. */
const READING_HEIGHT = 0.7;
/** The share of its delay the current catches up on each frame. */
const CATCH_UP = 0.16;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
/** Below this width the wire stays on the left, see also Node.astro. */
const largeScreen = matchMedia("(width >= 52rem)");

const main = document.querySelector("main") as HTMLElement;
const find = (name: string) =>
	document.querySelector(`[data-wire="${name}"]`) as Element;
const drawing = find("drawing");
const endLamp = find("end");
const offPath = drawing.querySelector(".off") as SVGPathElement;
const litPath = drawing.querySelector(".lit") as SVGPathElement;
const nodes = [...document.querySelectorAll<HTMLElement>("[data-node]")];

let wire = drawWire([]);
/** The line under the circuit is always lit, down to the first corner. */
let alwaysLit = 0;
let litLength = 0;
let moving = false;

/** The position of an element in <main>, where the wire is drawn. */
function box(element: Element) {
	const { left, right, top, bottom } = element.getBoundingClientRect();
	const origin = main.getBoundingClientRect();
	return {
		left: left - origin.left,
		right: right - origin.left,
		top: top - origin.top,
		bottom: bottom - origin.top,
	};
}

function route(): Point[] {
	const circuit = box(find("start"));
	const hero = box(find("hero"));
	const lamp = box(endLamp);
	// Custom properties keep their unit: --wire-inset is in rem.
	const styles = getComputedStyle(document.documentElement);
	const inset =
		Number.parseFloat(styles.getPropertyValue("--wire-inset")) *
		Number.parseFloat(styles.fontSize);
	const left = hero.left + inset;
	const right = hero.right - inset;

	// The circuit ends at x = 20 in its 480-wide drawing, which browsers place on
	// a whole pixel: without rounding too, the two lines would not quite meet.
	const circuitEnd =
		Math.round(circuit.left) + ((circuit.right - circuit.left) * 20) / 480;
	const points = [
		{ x: circuitEnd, y: circuit.bottom },
		{ x: circuitEnd, y: hero.bottom },
		{ x: left, y: hero.bottom },
	];
	if (largeScreen.matches) {
		const toRight = box(find("to-right")).top;
		const toLeft = box(find("to-left")).top;
		points.push(
			{ x: left, y: toRight },
			{ x: right, y: toRight },
			{ x: right, y: toLeft },
			{ x: left, y: toLeft },
		);
	}
	const lampMiddle = (lamp.top + lamp.bottom) / 2;
	points.push({ x: left, y: lampMiddle }, { x: lamp.left, y: lampMiddle });
	return points;
}

/** Where the reader is on the screen: it ends at the bottom, to reach the lamp. */
function readingLine(): number {
	const scrollable = document.documentElement.scrollHeight - innerHeight;
	const progress = scrollable > 0 ? scrollY / scrollable : 1;
	return innerHeight * (READING_HEIGHT + (1 - READING_HEIGHT) * progress ** 6);
}

function update() {
	const line = readingLine();
	for (const node of nodes) {
		const reached =
			reducedMotion.matches || node.getBoundingClientRect().top < line;
		if (reached === node.hasAttribute("data-lit")) continue;
		node.toggleAttribute("data-lit", reached);
		// typing.ts writes the text of a node once the current reaches it.
		if (reached) node.dispatchEvent(new Event("lit"));
	}
	if (!moving) {
		moving = true;
		requestAnimationFrame(moveCurrent);
	}
}

/** Lets the current catch up with the reader instead of jumping to them. */
function moveCurrent() {
	const target = reducedMotion.matches
		? wire.length
		: Math.max(
				alwaysLit,
				wire.litAt(readingLine() - main.getBoundingClientRect().top),
			);
	const delay = target - litLength;
	const arrived = reducedMotion.matches || Math.abs(delay) < 0.5;
	litLength = arrived ? target : litLength + delay * CATCH_UP;
	litPath.style.strokeDashoffset = String(wire.length - litLength);
	endLamp.toggleAttribute("data-lit", litLength >= wire.length - 1);
	if (arrived) moving = false;
	else requestAnimationFrame(moveCurrent);
}

function draw() {
	const points = route();
	wire = drawWire(points);
	alwaysLit = (points[1]?.y ?? 0) - (points[0]?.y ?? 0);
	offPath.setAttribute("d", wire.path);
	litPath.setAttribute("d", wire.path);
	litPath.style.strokeDasharray = `${wire.length} ${wire.length}`;
	update();
}

// Fires once at the start, then whenever a text, an image or the window resizes.
new ResizeObserver(draw).observe(main);
addEventListener("scroll", update, { passive: true });
reducedMotion.addEventListener("change", update);
