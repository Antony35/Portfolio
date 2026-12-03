/*
 * Types the texts marked data-type="title" or data-type="text" when they reach
 * the screen, or when the current of the wire reaches them. The whole text stays
 * in the page for search engines and screen readers: the CSS Custom Highlight API
 * only hides the part still to come.
 */
/** On a phone, only the main title and the text below it. Same rule in base.css. */
const TYPED = matchMedia("(width >= 52rem)").matches
	? "[data-type]"
	: ":is(h1, h1 + p)[data-type]";

/** A little faster once the visitor has seen the home page. */
const CHARACTERS_PER_SECOND =
	location.pathname === "/"
		? { title: 70, text: 120 }
		: { title: 80, text: 140 };

const root = document.documentElement;

/** Finds the text node and the offset of a position in an element's text. */
function locate(nodes: Text[], position: number): [Text, number] | undefined {
	let offset = position;
	for (const node of nodes) {
		if (offset < node.length) return [node, offset];
		offset -= node.length;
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

	const hiddenParts = new Map<Element, Range>();
	for (const element of document.querySelectorAll(TYPED)) {
		const range = new Range();
		range.selectNodeContents(element);
		toType.add(range);
		hiddenParts.set(element, range);
	}
	// The highlight hides the texts from now on.
	delete root.dataset["typing"];

	/** When each title is fully typed: the text below it waits for that moment. */
	const typedAt = new Map<Element, number>();

	function typeOut(element: Element, hiddenPart: Range) {
		const isTitle = element.matches('[data-type="title"]');
		const speed = CHARACTERS_PER_SECOND[isTitle ? "title" : "text"];
		const nodes = textNodes(element);
		let startsAt = performance.now();
		if (isTitle) {
			const characters = nodes.reduce((sum, node) => sum + node.length, 0);
			typedAt.set(element, startsAt + (characters / speed) * 1000);
		} else {
			const title = element.parentElement?.querySelector('[data-type="title"]');
			startsAt = Math.max(startsAt, (title && typedAt.get(title)) ?? 0);
		}
		const caretRange = new Range();

		requestAnimationFrame(function step(now) {
			const elapsed = Math.max(0, now - startsAt) / 1000;
			const place = locate(nodes, Math.floor(elapsed * speed));
			if (!place) {
				toType.delete(hiddenPart);
				caret.delete(caretRange);
				return;
			}
			const [node, offset] = place;
			hiddenPart.setStart(node, offset);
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
				const hiddenPart = hiddenParts.get(target);
				if (!isIntersecting || !hiddenPart) continue;
				observer.unobserve(target);
				typeOut(target, hiddenPart);
			}
		},
		{ rootMargin: "0px 0px -10% 0px" },
	);

	for (const [element, hiddenPart] of hiddenParts) {
		const node = element.closest("[data-node]");
		// Branched on the wire: the current decides (wire.ts). Elsewhere, the screen.
		if (!node) observer.observe(element);
		else if (node.hasAttribute("data-lit")) typeOut(element, hiddenPart);
		else {
			node.addEventListener("lit", () => typeOut(element, hiddenPart), {
				once: true,
			});
		}
	}
}

// FirstPaint.astro sets data-typing only when the browser and the visitor allow it.
if (root.dataset["typing"] !== undefined) start();
