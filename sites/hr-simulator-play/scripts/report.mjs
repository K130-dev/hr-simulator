import { endings } from "../worker/index.js";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";

// Pass the owner-only ending_counts rows from Sites, never the deduplication keys.
export function distribution(rows) {
  const counts = Array(endings.length).fill(0);
  for (const {ending_id, completions} of rows) {
    const id = Number(ending_id);
    const count = Number(completions);
    if (!Number.isInteger(id) || id < 0 || id >= endings.length ||
        !Number.isSafeInteger(count) || count < 0) throw new Error("Invalid ending count");
    counts[id] = count;
  }
  const total = counts.reduce((sum, n) => sum + n, 0);
  const results = endings.map((name, id) => ({
    name, count: counts[id], percentage: total ? (counts[id] * 100 / total).toFixed(2) + "%" : "—"
  }));
  return {total, results};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = JSON.parse(readFileSync(0, "utf8"));
  console.log(JSON.stringify(distribution(rows), null, 2));
}
