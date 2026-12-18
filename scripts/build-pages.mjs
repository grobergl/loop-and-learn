import { mkdir, copyFile, writeFile } from "node:fs/promises";
await mkdir("docs", { recursive: true });
await copyFile("standalone/index.html", "docs/index.html");
await copyFile("standalone/manifest.webmanifest", "docs/manifest.webmanifest");
await copyFile("standalone/loop-learn-icon.svg", "docs/loop-learn-icon.svg");
await copyFile("standalone/loop-learn-icon-192.png", "docs/loop-learn-icon-192.png");
await copyFile("standalone/loop-learn-icon-512.png", "docs/loop-learn-icon-512.png");
await copyFile(
  "standalone/crochet-pattern-helper-chatgpt.md",
  "docs/crochet-pattern-helper-chatgpt.md",
);
await writeFile("docs/.nojekyll", "");
console.log("GitHub Pages files prepared in docs/.");
