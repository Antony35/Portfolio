import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkDirectory, checkImage } from "../../scripts/check-images.ts";

const picture = (width = 800) =>
	sharp({
		create: { width, height: 100, channels: 3, background: "#f69b5f" },
	});

describe("checkImage", () => {
	it("accepts a light WebP without metadata", async () => {
		const content = await picture().webp().toBuffer();
		expect(await checkImage("projets/cadence/accueil.webp", content)).toEqual(
			[],
		);
	});

	it("accepts a WebP exactly 1600 px wide", async () => {
		const content = await picture(1600).webp().toBuffer();
		expect(await checkImage("large.webp", content)).toEqual([]);
	});

	it("rejects a WebP wider than 1600 px", async () => {
		const content = await picture(1601).webp().toBuffer();
		expect(await checkImage("large.webp", content)).toEqual([
			"1601 px de large (1600 maximum)",
		]);
	});

	it("rejects a file heavier than 200 KB", async () => {
		const noise = Buffer.from(
			Array.from({ length: 600 * 600 * 3 }, (_, i) => (i * 7919) % 251),
		);
		const content = await sharp(noise, {
			raw: { width: 600, height: 600, channels: 3 },
		})
			.webp({ lossless: true, effort: 0 })
			.toBuffer();
		const padded = Buffer.concat([content, Buffer.alloc(201 * 1024)]);
		const problems = await checkImage("lourde.webp", padded);
		expect(problems).toHaveLength(1);
		expect(problems[0]).toMatch(/Ko \(200 maximum\)$/);
	});

	it.each(["photo.jpg", "photo.JPG", "photo.jpeg"])(
		"rejects the JPEG %s",
		async (path) => {
			const content = await picture().jpeg().toBuffer();
			expect(await checkImage(path, content)).toEqual([
				"format jpeg au lieu de webp",
			]);
		},
	);

	it("rejects a JPEG renamed to .webp", async () => {
		const content = await picture().jpeg().toBuffer();
		expect(await checkImage("fausse.webp", content)).toEqual([
			"format jpeg au lieu de webp",
		]);
	});

	it("rejects a photo that carries its GPS position", async () => {
		const content = await picture()
			.withExif({ IFD3: { GPSLatitudeRef: "N", GPSLatitude: "47/1 23/1 0/1" } })
			.webp()
			.toBuffer();
		expect(await checkImage("photo.webp", content)).toEqual([
			"contient des métadonnées",
		]);
	});

	it("reports an unreadable file instead of crashing", async () => {
		expect(await checkImage("vide.webp", Buffer.from("rien"))).toEqual([
			"image illisible",
		]);
	});

	it("accepts an SVG", async () => {
		expect(await checkImage("lampe.svg", Buffer.from("<svg/>"))).toEqual([]);
	});

	it("accepts a JPEG or a PNG only in partage/", async () => {
		const jpeg = await picture(1200).jpeg().toBuffer();
		const png = await picture(1200).png().toBuffer();
		expect(await checkImage("partage/defaut.jpg", jpeg)).toEqual([]);
		expect(await checkImage("partage/defaut.png", png)).toEqual([]);
		expect(await checkImage("projets/partage.png", png)).toEqual([
			"format png au lieu de webp",
		]);
	});
});

describe("checkDirectory", () => {
	let directory: string;

	beforeEach(async () => {
		directory = await mkdtemp(join(tmpdir(), "images-"));
	});

	afterEach(() => rm(directory, { recursive: true }));

	it("finds problems in nested folders and names the file", async () => {
		await mkdir(join(directory, "projets/cadence"), { recursive: true });
		await writeFile(
			join(directory, "projets/cadence/accueil.png"),
			await picture().png().toBuffer(),
		);
		await writeFile(
			join(directory, "portrait.webp"),
			await picture().webp().toBuffer(),
		);
		expect(await checkDirectory(directory)).toEqual([
			"projets/cadence/accueil.png : format png au lieu de webp",
		]);
	});

	it("succeeds when the folder does not exist yet", async () => {
		expect(await checkDirectory(join(directory, "absent"))).toEqual([]);
	});
});
