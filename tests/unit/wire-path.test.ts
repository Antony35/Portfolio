import { describe, expect, it } from "vitest";
import { drawWire } from "../../src/scripts/wire-path";

// Down 500, across 300 to the right, down 500.
const wire = drawWire([
	{ x: 0, y: 0 },
	{ x: 0, y: 500 },
	{ x: 300, y: 500 },
	{ x: 300, y: 1000 },
]);

describe("drawWire", () => {
	it("draws the path and measures it", () => {
		expect(wire.path).toBe("M0 0L0 500L300 500L300 1000");
		expect(wire.length).toBe(1300);
	});

	it("is off above its start and fully lit below its end", () => {
		expect(wire.litAt(-50)).toBe(0);
		expect(wire.litAt(0)).toBe(0);
		expect(wire.litAt(1000)).toBe(1300);
		expect(wire.litAt(5000)).toBe(1300);
	});

	it("crosses the page while the reader scrolls past the crossing", () => {
		// The crossing is half done when the reader is level with it.
		expect(wire.litAt(500)).toBe(650);
		// It has not started far above, and is over far below.
		expect(wire.litAt(300)).toBeLessThan(500);
		expect(wire.litAt(700)).toBeGreaterThan(800);
	});

	it("never goes backwards while the reader goes down", () => {
		let previous = 0;
		for (let y = -100; y <= 1100; y += 5) {
			const lit = wire.litAt(y);
			expect(lit).toBeGreaterThanOrEqual(previous);
			previous = lit;
		}
	});

	it("never goes backwards when two crossings are close together", () => {
		const tight = drawWire([
			{ x: 0, y: 0 },
			{ x: 300, y: 0 },
			{ x: 300, y: 40 },
			{ x: 0, y: 40 },
			{ x: 0, y: 60 },
		]);
		let previous = 0;
		for (let y = -200; y <= 300; y += 5) {
			const lit = tight.litAt(y);
			expect(lit).toBeGreaterThanOrEqual(previous);
			previous = lit;
		}
		expect(previous).toBe(tight.length);
	});
});
