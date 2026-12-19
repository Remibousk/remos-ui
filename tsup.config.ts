import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "tsup";

const sharedExternal = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "lucide-react",
  "tailwindcss",
];

export default defineConfig([
  {
    name: "client",
    entry: {
      index: "lib/entry-ui.ts",
      theme: "lib/theme/index.ts",
    },
    format: ["esm"],
    outDir: "dist",
    outExtension: () => ({ js: ".mjs" }),
    dts: true,
    splitting: true,
    clean: false,
    treeshake: false,
    external: sharedExternal,
    banner: {
      js: '"use client";',
    },
  },
  {
    name: "server",
    entry: {
      "theme-script": "lib/theme/script.ts",
    },
    format: ["esm"],
    outDir: "dist",
    outExtension: () => ({ js: ".mjs" }),
    dts: true,
    splitting: false,
    clean: false,
    treeshake: false,
    external: sharedExternal,
    onSuccess: async () => {
      mkdirSync("dist", { recursive: true });
      copyFileSync(
        path.resolve("styles/remos-ui.css"),
        path.resolve("dist/styles.css"),
      );
    },
  },
]);
