import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildThemeCss, buildTokensCss, readFrontMatter } from "./tokens-core.mjs";

const designMd = fileURLToPath(new URL("../../../../DESIGN.md", import.meta.url));
const stylesDir = new URL("../src/styles/", import.meta.url);

const fm = readFrontMatter(readFileSync(designMd, "utf8"));
writeFileSync(new URL("tokens.css", stylesDir), buildTokensCss(fm));
writeFileSync(new URL("theme.css", stylesDir), buildThemeCss(fm));
console.log("Wrote src/styles/tokens.css and src/styles/theme.css from DESIGN.md");
