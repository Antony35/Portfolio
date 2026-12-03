import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const services = defineCollection({
	loader: glob({ pattern: "*.md", base: "src/content/services" }),
	schema: z.object({
		order: z.number(),
		title: z.string(),
		summary: z.string(),
	}),
});

const projets = defineCollection({
	loader: glob({ pattern: "*.md", base: "src/content/projets" }),
	schema: ({ image }) =>
		z.object({
			order: z.number(),
			title: z.string(),
			summary: z.string(),
			technology: z.string(),
			device: z.enum(["desktop", "phone"]).default("desktop"),
			/** Without any, the name of the project takes their place. */
			screenshots: z
				.array(z.object({ image: image(), alt: z.string() }))
				.default([]),
		}),
});

export const collections = { services, projets };
