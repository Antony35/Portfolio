import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
	site: "https://antonyhuart.fr",
	trailingSlash: "always",
	// Downloaded at build time and served by the site itself. Astro generates the
	// two CSS variables, and tokens.css gives them their everyday names.
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: "Space Grotesk",
			cssVariable: "--astro-font-title",
			weights: [500],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["sans-serif"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "Inter",
			cssVariable: "--astro-font-text",
			weights: [400, 500],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["sans-serif"],
		},
	],
});
