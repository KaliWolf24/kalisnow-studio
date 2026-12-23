import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/lib/power.ts", import.meta.url), "utf8");
const ids = [...source.matchAll(/\{ id: "([^"]+)", category:/g)].map((match) => match[1]);
if (ids.length !== 69) {
  console.error(`Expected 69 upgrades, found ${ids.length}`);
  process.exit(1);
}
if (new Set(ids).size !== ids.length) {
  console.error("Upgrade ids must be unique");
  process.exit(1);
}
console.log(`upgrades: ${ids.length}`);
