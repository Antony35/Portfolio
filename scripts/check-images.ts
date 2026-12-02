import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import sharp from "sharp";

const ASSETS = "src/assets";
const MAX_WIDTH = 1600;
const MAX_KILOBYTES = 200;
const IMAGE = /\.(avif|gif|jpe?g|png|svg|tiff?|webp)$/i;

/**
 * Lists what is wrong with a source image. Astro derives the served versions
 * from it, so the source only has to stay light and free of private metadata.
 *
 * @param path path relative to the assets folder, with forward slashes
 */
export async function checkImage(
	path: string,
	content: Buffer,
): Promise<string[]> {
	if (/\.svg$/i.test(path)) return [];

	// The content decides, not the extension: a renamed JPEG is still a JPEG.
	const metadata = await sharp(content)
		.metadata()
		.catch(() => null);
	if (!metadata) return ["image illisible"];

	// Social networks handle JPEG and PNG better than WebP.
	const allowed = path.startsWith("partage/")
		? ["webp", "jpeg", "png"]
		: ["webp"];
	const kilobytes = Math.ceil(content.length / 1024);
	const problems: string[] = [];

	if (!allowed.includes(metadata.format)) {
		problems.push(`format ${metadata.format} au lieu de webp`);
	}
	if (metadata.width > MAX_WIDTH) {
		problems.push(`${metadata.width} px de large (${MAX_WIDTH} maximum)`);
	}
	if (kilobytes > MAX_KILOBYTES) {
		problems.push(`${kilobytes} Ko (${MAX_KILOBYTES} maximum)`);
	}
	if (metadata.exif || metadata.xmp || metadata.iptc) {
		problems.push("contient des métadonnées");
	}
	return problems;
}

/** Checks every image of a folder and prefixes each problem with its file. */
export async function checkDirectory(directory: string): Promise<string[]> {
	if (!existsSync(directory)) return [];

	const entries = await readdir(directory, {
		recursive: true,
		withFileTypes: true,
	});
	const files = entries
		.filter((entry) => entry.isFile() && IMAGE.test(entry.name))
		.map((entry) => join(entry.parentPath, entry.name))
		.sort();

	const problems: string[] = [];
	for (const file of files) {
		const path = relative(directory, file).split(sep).join("/");
		for (const problem of await checkImage(path, await readFile(file))) {
			problems.push(`${path} : ${problem}`);
		}
	}
	return problems;
}

if (import.meta.main) {
	const problems = await checkDirectory(ASSETS);
	for (const problem of problems) console.error(`${ASSETS}/${problem}`);
	if (problems.length > 0) process.exitCode = 1;
	else console.log("Images : rien à signaler.");
}
