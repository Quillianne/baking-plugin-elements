import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const src = fileURLToPath(new URL("src/", import.meta.url));

// One module per file of `src/elements`. `baking.json` refers to their names, so
// only the code they share has a name that changes.
const elements = readdirSync(`${src}elements`).map((file) => file.replace(/\.ts$/, ""));

export default defineConfig({
  root: "src",
  base: "./",
  build: {
    target: "es2022",
    outDir: "../dist/web",
    emptyOutDir: true,
    modulePreload: false,
    rolldownOptions: {
      preserveEntrySignatures: "strict",
      input: Object.fromEntries(elements.map((name) => [name, `${src}elements/${name}.ts`])),
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "shared/[name]-[hash].js",
      },
    },
  },
});
