import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const titledText = z.object({ title: z.string(), text: z.string() });

const services = defineCollection({
	loader: glob({ pattern: "*.md", base: "src/content/services" }),
	schema: ({ image }) =>
		z.object({
			/** On the home page. */
			order: z.number(),
			title: z.string(),
			summary: z.string(),
			/** The page of the service, in the order of its sections. */
			page: z.object({
				seoTitle: z.string(),
				seoDescription: z.string(),
				heading: z.string(),
				intro: z.string(),
				/** A title and its text, or a single sentence with its start in bold. */
				tasks: z.array(
					z.union([
						titledText,
						z.object({ start: z.string(), text: z.string() }),
					]),
				),
				/** Below the list. The link, if any, ends the sentence. */
				tasksNote: z
					.object({
						text: z.string(),
						link: z.object({ label: z.string(), href: z.string() }).optional(),
					})
					.optional(),
				example: z.object({
					paragraphs: z.array(z.string()),
					/** Without any, the portrait takes their place. */
					screenshots: z
						.object({
							images: z.array(z.object({ image: image(), alt: z.string() })),
							caption: z.string(),
						})
						.optional(),
				}),
				steps: z.array(titledText),
				prices: z.array(
					z.object({
						label: z.string(),
						/** What the visitor looks for: shown larger than the text. */
						amount: z.string().optional(),
						text: z.string(),
					}),
				),
				questions: z.array(
					z.object({ question: z.string(), answer: z.array(z.string()) }),
				),
				contact: titledText.extend({ emailSubject: z.string() }),
			}),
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
