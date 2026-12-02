import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
	site: "https://antonyhuart.fr",
	trailingSlash: "always",
	// Downloaded at build time and served by the site itself.
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: "Space Grotesk",
			cssVariable: "--font-title",
			weights: [500],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["sans-serif"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "Inter",
			cssVariable: "--font-text",
			weights: [400, 500],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["sans-serif"],
		},
	],
});
