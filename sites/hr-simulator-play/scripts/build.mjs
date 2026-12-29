import { mkdir, cp, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { endings } from "../worker/index.js";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const manifest = JSON.parse(await readFile(".openai/hosting.json", "utf8"));
assert.ok(manifest.project_id && manifest.d1 === "DB" && !manifest.static);
const html = await readFile("public/index.html", "utf8");
const profiles = [...html.matchAll(/\["([一-鿿]+)","[A-Z ]+","#[a-f0-9]{6}"/g)].map(m => m[1]);
assert.deepEqual(profiles, endings, "Update the ending names when updating the game");
const worker = await readFile("worker/index.js", "utf8");
const pageToken = '/* GAME_HTML */ ""';
assert.equal(worker.split(pageToken).length, 2);
await mkdir("dist/server", {recursive:true});
await Promise.all([
  cp(".openai/hosting.json", "dist/.openai/hosting.json"),
  cp("drizzle", "dist/drizzle", {recursive:true}),
  cp("public", "dist/client", {recursive:true}),
  writeFile("dist/server/index.js", worker.replace(pageToken, () => JSON.stringify(html)))
]);
assert.equal(typeof (await import("../dist/server/index.js")).default.fetch, "function");
console.log("Built game assets, Worker and D1 migrations.");
