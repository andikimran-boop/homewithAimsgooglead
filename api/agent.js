// 12 Dec 2026 (Andik): registered agents (CEA lists dated 1 Sep 2026) can't use the valuation form.
// _agents.json holds HMAC-SHA256(AGENT_KEY, 8-digit mobile), first 20 hex characters. AGENT_KEY lives only in
// Vercel's environment variables, so the list can't be turned back into numbers from this public repo.
// If AGENT_KEY is missing the check lets everyone through.
const crypto = require("crypto");
const LIST = new Set(require("./_agents.json"));
const TESTERS = new Set(["87368736", "97108150", "94508732"]);   // Andik, Mirta, Andik's CEA mobile

module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  let m = "";
  try { m = String((req.body && req.body.m) || (req.query && req.query.m) || ""); } catch (e) {}
  m = m.replace(/\D/g, "").replace(/^65(?=\d{8}$)/, "");
  const key = process.env.AGENT_KEY || process.env.Agent_key;   // saved in Vercel as "Agent_key"
  if (!key || !/^[89]\d{7}$/.test(m) || TESTERS.has(m)) return res.status(200).json({ agent: false });
  const h = crypto.createHmac("sha256", Buffer.from(key, "hex")).update(m).digest("hex").slice(0, 20);
  res.status(200).json({ agent: LIST.has(h) });
};
