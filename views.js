// contador de visitas. Precisa do Upstash Redis, veja o LEIA-ME.
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redis(cmds) {
  const r = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error("redis");
  return r.json();
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method" });
  }
  if (!URL_ || !TOKEN) return res.status(503).json({ error: "not_configured" });

  // só aceita chamada do próprio site
  const origin = req.headers.origin;
  if (origin) {
    try { if (new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "origin" }); }
    catch { return res.status(403).json({ error: "origin" }); }
  }

  try {
    if (req.method === "POST") {
      const ip = String(req.headers["x-forwarded-for"] || "anon").split(",")[0].trim().slice(0, 64);
      const rk = `mako:rl:${ip}`;
      const [[c]] = [await redis([["INCR", rk], ["EXPIRE", rk, 600, "NX"]])];
      if (Number(c.result) <= 5) {
        const out = await redis([["INCR", "mako:views"]]);
        return res.status(200).json({ views: Number(out[0].result) });
      }
    }
    const out = await redis([["GET", "mako:views"]]);
    return res.status(200).json({ views: Number(out[0].result || 0) });
  } catch {
    return res.status(502).json({ error: "upstream" });
  }
};
