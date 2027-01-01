import devtoolsJson from "vite-plugin-devtools-json";
import adapter from "@sveltejs/adapter-cloudflare";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),

      // Pages carry their styles. A linked sheet can answer 404 while a deploy
      // spreads, and the page then shows unstyled.
      inlineStyleThreshold: Number.POSITIVE_INFINITY,

      inspector: {
        toggleKeyCombo: "control-shift",
        holdMode: true,
        showToggleButton: "always",
      },
    }),
    devtoolsJson(),
  ],

  server: {
    allowedHosts: [".trycloudflare.com", ".ngrok-free.app"],
  },
});
