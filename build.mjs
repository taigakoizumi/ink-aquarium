import { build } from "esbuild";

await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  outfile: "main.js",
  external: ["obsidian"],
  platform: "browser",
  format: "cjs",
  target: "es2022",
  legalComments: "none",
});
