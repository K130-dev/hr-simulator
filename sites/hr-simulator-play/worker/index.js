// Order is the game's stable awardId, shared by both characters.
export const endings = [
  "经营领航者", "员工守护者", "机制设计师", "变革推动者",
  "职场倾听者", "共识搭建者", "制度革新者", "逆风撑伞人",
  "全景决策者", "孤岛指挥官", "兜底专业户", "最后关灯人"
];

function response(status) {
  return new Response(null, {status, headers:{"Cache-Control":"no-store"}});
}

// D1 runs the batch as one transaction. A lost acknowledgement can safely be
// retried. The set of consumed round IDs does not retain their ending IDs.
async function recordEnding(db, roundId, playerId, endingId) {
  await db.batch([
    db.prepare(`
      INSERT INTO ending_counts (ending_id, ending_name, completions)
      SELECT ?, ?, 1 WHERE NOT EXISTS (
        SELECT 1 FROM counted_rounds WHERE round_id = ?
      )
      ON CONFLICT (ending_id) DO UPDATE SET completions = completions + 1
    `).bind(endingId, endings[endingId], roundId),
    db.prepare(`
      INSERT INTO player_counts (player_id, completions)
      SELECT ?, 1 WHERE NOT EXISTS (
        SELECT 1 FROM counted_rounds WHERE round_id = ?
      )
      ON CONFLICT (player_id) DO UPDATE SET completions = completions + 1
    `).bind(playerId, roundId),
    db.prepare("INSERT INTO counted_rounds (round_id) VALUES (?) ON CONFLICT (round_id) DO NOTHING")
      .bind(roundId)
  ]);
}

async function submit(request, url, db) {
  if (request.method !== "POST") return response(405);
  const site = request.headers.get("Sec-Fetch-Site");
  if (request.headers.get("Origin") !== url.origin || (site && site !== "same-origin")) {
    return response(403);
  }
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return response(415);
  }
  // A normal submission is under 120 bytes. Reject oversized or invalid data.
  const size = Number(request.headers.get("Content-Length"));
  if (size > 128) return response(413);
  let payload;
  try {
    const reader = request.body.getReader();
    const bytes = new Uint8Array(128);
    let offset = 0;
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      if (offset + value.length > bytes.length) {
        await reader.cancel();
        return response(413);
      }
      bytes.set(value, offset);
      offset += value.length;
    }
    payload = JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset)));
  } catch {
    return response(400);
  }
  const {roundId, playerId, endingId} = payload ?? {};
  if (typeof roundId !== "string" || !/^[0-9a-f]{32}$/.test(roundId) ||
      typeof playerId !== "string" || !/^[0-9a-f]{32}$/.test(playerId) || playerId === roundId ||
      !Number.isInteger(endingId) || endingId < 0 || endingId >= endings.length ||
      Object.keys(payload).length !== 3) return response(400);
  try {
    await recordEnding(db, roundId, playerId, endingId);
    return response(204);
  } catch {
    // Never log a request body or a player identifier.
    console.error("Ending counter unavailable");
    return response(503);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/endings") return submit(request, url, env.DB);
    // No public reporting route. Sites' authenticated D1 reader is used by the owner.
    if (url.pathname.startsWith("/api/")) return response(404);
    if (request.method !== "GET" && request.method !== "HEAD") return response(405);
    if (env.ASSETS) return env.ASSETS.fetch(request);
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(request.method === "HEAD" ? null : gamePage, {
        headers:{"Content-Type":"text/html; charset=utf-8", "Cache-Control":"no-cache"}
      });
    }
    return response(404);
  }
};

// The build embeds the single-file game for runtimes without an asset binding.
const gamePage = /* GAME_HTML */ "";
