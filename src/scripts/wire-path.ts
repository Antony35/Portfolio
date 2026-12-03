export interface Point {
	x: number;
	y: number;
}

interface Wire {
	/** The "d" attribute of the SVG path. */
	path: string;
	length: number;
	/** How much of the wire is lit when the reader has reached this height. */
	litAt: (y: number) => number;
}

/**
 * A crossing is horizontal: the reader passes it at once, while the current has
 * the whole page to cross. It is spread over this distance before and after.
 */
const CROSSING_SPREAD = 130;

/** Draws a wire made of vertical and horizontal lines, from top to bottom. */
export function drawWire(points: Point[]): Wire {
	const path = `M${points.map(({ x, y }) => `${x} ${y}`).join("L")}`;

	// Heights and the lit length reached there. In between, it grows evenly.
	const steps: { y: number; lit: number }[] = [];
	let length = 0;

	points.forEach((point, index) => {
		const previous = points[index - 1];
		if (!previous) {
			steps.push({ y: point.y, lit: 0 });
			return;
		}
		const start = length;
		length += Math.abs(point.x - previous.x) + Math.abs(point.y - previous.y);
		if (point.y !== previous.y) return;

		// Never more than half of a vertical line: it may have a crossing at each end.
		const above = previous.y - (points[index - 2]?.y ?? previous.y);
		const below = (points[index + 1]?.y ?? point.y) - point.y;
		const before = Math.min(CROSSING_SPREAD, above / 2);
		const after = Math.min(CROSSING_SPREAD, below / 2);
		steps.push(
			{ y: point.y - before, lit: start - before },
			{ y: point.y + after, lit: length + after },
		);
	});
	steps.push({ y: points.at(-1)?.y ?? 0, lit: length });

	function litAt(y: number): number {
		const next = steps.findIndex((step) => step.y > y);
		const to = steps[next];
		const from = steps[next - 1];
		if (!to) return length;
		if (!from) return 0;
		return from.lit + ((to.lit - from.lit) * (y - from.y)) / (to.y - from.y);
	}

	return { path, length, litAt };
}
