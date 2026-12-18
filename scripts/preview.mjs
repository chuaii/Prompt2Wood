// Package the pre-rendered home page and its client assets for local file viewing.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const asset = path => readFileSync(".next/static/" + path, "utf8");
const html = readFileSync(".next/server/app/index.html", "utf8")
    .replace(/<link rel="preload" as="script"[^>]+>/g, "")
    .replace(/\/_next\/static\/(css\/[\w.-]+\.css)/g,
        (_, path) => "data:text/css;base64," + Buffer.from(asset(path)).toString("base64"))
    .replace(/<script src="\/_next\/static\/([^"]+)"([^>]*)><\/script>/g,
        (_, path, attrs) => attrs.includes("noModule") ? "" :
            `<script>${asset(path).replace(/<\/script/gi,"<\\/script")}</script>`);
if (html.includes('src="/_next/') || !html.includes("data:text/css")) {
    throw new Error("Next.js asset layout changed. Check inline preview packaging.");
}
mkdirSync("out", { recursive: true });
writeFileSync("out/Prompt2Wood.html", html);
console.log("Created out/Prompt2Wood.html");
