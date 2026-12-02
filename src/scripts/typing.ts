/*
 * Types the texts marked data-type="title" or data-type="text" when they reach
 * the screen. The whole text stays in the page for search engines and screen
 * readers: the CSS Custom Highlight API only hides the part still to come.
 */
const CHARACTERS_PER_SECOND = { title: 100, text: 150 };
const TEXT_DELAY = 900;

const root = document.documentElement;

/** Finds the text node and the offset of a position in an element's text. */
function locate(nodes: Text[], position: number): [Text, number] | undefined {
	let rest = position;
	for (const node of nodes) {
		if (rest < node.length) return [node, rest];
		rest -= node.length;
	}
	return undefined;
}

function textNodes(element: Element): Text[] {
	const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
	const nodes: Text[] = [];
	while (walker.nextNode()) nodes.push(walker.currentNode as Text);
	return nodes;
}

function start() {
	const toType = new Highlight();
	const caret = new Highlight();
	CSS.highlights.set("to-type", toType);
	CSS.highlights.set("caret", caret);

	const hidden = new Map<Element, Range>();
	for (const element of document.querySelectorAll("[data-type]")) {
		const range = new Range();
		range.selectNodeContents(element);
		toType.add(range);
		hidden.set(element, range);
	}
	// The highlight hides the texts from now on.
	delete root.dataset["typing"];

	function type(element: Element, rest: Range) {
		const kind =
			element.getAttribute("data-type") === "title" ? "title" : "text";
		const nodes = textNodes(element);
		const startsAt = performance.now() + (kind === "title" ? 0 : TEXT_DELAY);
		const caretRange = new Range();

		requestAnimationFrame(function step(now) {
			const elapsed = Math.max(0, now - startsAt) / 1000;
			const place = locate(
				nodes,
				Math.floor(elapsed * CHARACTERS_PER_SECOND[kind]),
			);
			if (!place) {
				toType.delete(rest);
				caret.delete(caretRange);
				return;
			}
			const [node, offset] = place;
			rest.setStart(node, offset);
			if (elapsed > 0) {
				caretRange.setStart(node, offset);
				caretRange.setEnd(node, offset + 1);
				caret.add(caretRange);
			}
			requestAnimationFrame(step);
		});
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				const rest = hidden.get(target);
				if (!isIntersecting || !rest) continue;
				observer.unobserve(target);
				type(target, rest);
			}
		},
		{ rootMargin: "0px 0px -10% 0px" },
	);
	for (const element of hidden.keys()) observer.observe(element);
}

// FirstPaint.astro sets data-typing only when the browser and the visitor allow it.
if (root.dataset["typing"] !== undefined) start();
