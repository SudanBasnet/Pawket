import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve("dist/web");
const page = resolve(root, "index.html");
const html = await readFile(page, "utf8");
await copyFile("assets/icons/icon.png", resolve(root, "pawket.png"));
await writeFile(
  resolve(root, "manifest.webmanifest"),
  JSON.stringify({
    name: "Pawket",
    short_name: "Pawket",
    description: "Your wallet has feelings.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F7FC",
    theme_color: "#6C5CE7",
    icons: [{ src: "/pawket.png", sizes: "1024x1024", type: "image/png" }],
  }),
);
await writeFile(
  page,
  html.replace(
    "</head>",
    `<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/pawket.png">
<meta name="theme-color" content="#6C5CE7">
<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>console.warn('Offline launch unavailable'))</script></head>`,
  ),
);
// Cache only the immutable build, never wallet data, downloads or third-party responses.
const paths = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile() && f.name !== "sw.js" && f.name !== "metadata.json")
  .map((f) =>
    resolve(f.parentPath, f.name).slice(root.length).replaceAll("\\", "/"),
  )
  .sort();
const code = await readFile("scripts/worker.js", "utf8");
const hash = createHash("sha256").update(code);
for (const path of paths) hash.update(path).update(await readFile(root + path));
await writeFile(
  resolve(root, "sw.js"),
  `const CACHE="pawket-${hash.digest("hex").slice(0, 16)}";\nconst ASSETS=${JSON.stringify(paths)};\n${code}`,
);
console.log("Prepared " + paths.length + " files for offline launch");
