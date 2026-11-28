// /api/showcase (served by api/team.js through a rewrite in vercel.json, because
// Vercel's Hobby plan allows 12 functions per project) — the homepage's "Explore Azora" (available now) and
// "Coming soon" feature cards. Everyone can read them; only admins change them.
//
//   GET                          { headings, live: [...], soon: [...] }  (public, cached briefly)
//   GET    ?admin=1   (admins)   same, plus hidden cards, never cached
//   POST   (admins)              new card { section, icon, title, description, linkLabel, link, badge, wide, hidden }
//   POST   (admins)              { action: "reorder", section, ids: [cardId, ...] }
//   POST   (admins)              { action: "headings", headings: { liveKicker, liveTitle, ... } }
//   PATCH  ?id=  (admins)        any card field above (changing `section` moves it to the end of that section)
//   DELETE ?id=  (admins)        remove a card

const config = require("../config");
const db = require("./db");
const { HttpError, noStore } = require("./http");
const { viewer } = require("./auth");
const F = require("./forum");

const SECTIONS = ["live", "soon"];
const ICONS = [
  "store", "users", "church", "audio", "chat", "calendar", "map", "video", "megaphone", "book",
  "lightbulb", "star", "heart", "briefcase", "camera", "music", "rocket", "shield", "gift",
  "sparkle", "mic", "bell", "globe", "graduation", "handshake", "inbox",
];
const HEADING_KEYS = Object.keys(config.SHOWCASE_HEADINGS);

async function route(req, res) {
  switch (req.method) {
    case "GET": return list(req, res);
    case "POST":
      if (req.body.action === "reorder") return reorder(req, res);
      if (req.body.action === "headings") return saveHeadings(req, res);
      return create(req, res);
    case "PATCH": return edit(req, res);
    case "DELETE": return remove(req, res);
    default: throw new HttpError(405, "Method not allowed");
  }
}
module.exports = { route };

function serialize(r, admin) {
  const out = {
    id: Number(r.id),
    section: r.section,
    icon: r.icon,
    title: r.title,
    description: r.description,
    linkLabel: r.link_label,
    link: r.link,
    badge: r.badge,
    wide: !!r.wide,
  };
  if (admin) out.hidden = !!r.hidden;
  return out;
}

async function headings() {
  const row = await db.one(`SELECT value FROM azf_meta WHERE key = 'showcase_headings'`);
  let saved = {};
  try { saved = row ? JSON.parse(row.value) : {}; } catch { saved = {}; }
  const out = {};
  for (const k of HEADING_KEYS) out[k] = typeof saved[k] === "string" ? saved[k] : config.SHOWCASE_HEADINGS[k];
  return out;
}

async function requireAdmin(req, res) {
  noStore(res);
  const v = await viewer(req);
  if (!v.isAdmin) throw new HttpError(403, "Only Azora admins can edit the homepage features.");
  return v;
}

async function list(req, res) {
  const admin = !!req.query.admin;
  if (admin) await requireAdmin(req, res);
  else res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
  const rows = await db.q(
    `SELECT * FROM showcase ${admin ? "" : "WHERE NOT hidden"} ORDER BY sort_order, id`
  );
  const cards = rows.map((r) => serialize(r, admin));
  return {
    headings: await headings(),
    live: cards.filter((c) => c.section === "live"),
    soon: cards.filter((c) => c.section === "soon"),
    ...(admin ? { icons: ICONS } : {}),
  };
}

// Links: a page on the site ("/forums", "/app/dash#groups"), an anchor ("#explore"),
// or a full web address. Anything else (javascript:, data:, …) is refused.
function cleanLink(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  if (s.length > 500) throw new HttpError(400, "That link is too long.");
  if (/^\/(?!\/)/.test(s) || /^#[\w-]*$/.test(s)) {
    if (/[\s<>"']/.test(s)) throw new HttpError(400, "That link isn't valid.");
    return s;
  }
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s); } catch { throw new HttpError(400, "That link isn't valid."); }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) throw new HttpError(400, "That link isn't valid.");
  return u.toString();
}

function fields(b, { creating = false } = {}) {
  const out = {};
  if (b.section !== undefined || creating) {
    const sec = String(b.section || "live");
    if (!SECTIONS.includes(sec)) throw new HttpError(400, "Choose Available now or Coming soon.");
    out.section = sec;
  }
  if (b.icon !== undefined || creating) {
    const icon = String(b.icon || "sparkle");
    if (!ICONS.includes(icon)) throw new HttpError(400, "Choose an icon from the list.");
    out.icon = icon;
  }
  if (b.title !== undefined || creating) out.title = F.text(b.title, 60, "Title", { required: true });
  if (b.description !== undefined) out.description = F.text(b.description, 300, "Description", { multiline: true });
  if (b.linkLabel !== undefined) out.link_label = F.text(b.linkLabel, 40, "Button text");
  if (b.link !== undefined) out.link = cleanLink(b.link);
  if (b.badge !== undefined) out.badge = F.text(b.badge, 20, "Badge");
  if (b.wide !== undefined) out.wide = !!b.wide;
  if (b.hidden !== undefined) out.hidden = !!b.hidden;
  return out;
}

async function nextOrder(section) {
  const r = await db.one(`SELECT coalesce(max(sort_order), 0) + 10 AS n FROM showcase WHERE section = $1`, [section]);
  return Number(r.n);
}

async function create(req, res) {
  await requireAdmin(req, res);
  const f = fields(req.body, { creating: true });
  const count = await db.one(`SELECT count(*)::int AS n FROM showcase`);
  if (count.n >= 60) throw new HttpError(400, "That's a lot of cards. Remove some before adding more.");
  const keys = Object.keys(f);
  const row = await db.one(
    `INSERT INTO showcase (${keys.join(", ")}, sort_order) VALUES (${keys.map((_, i) => `$${i + 1}`).join(", ")}, $${keys.length + 1}) RETURNING *`,
    [...keys.map((k) => f[k]), await nextOrder(f.section)]
  );
  return { card: serialize(row, true) };
}

async function edit(req, res) {
  await requireAdmin(req, res);
  const id = F.intId(req.query.id, "card");
  const f = fields(req.body);
  const keys = Object.keys(f);
  if (!keys.length) throw new HttpError(400, "Nothing to change.");
  const cur = await db.one(`SELECT section FROM showcase WHERE id = $1`, [id]);
  if (!cur) throw new HttpError(404, "That card was already removed.");
  if (f.section && f.section !== cur.section) { f.sort_order = await nextOrder(f.section); keys.push("sort_order"); }
  const sets = keys.map((k, i) => `${k} = $${i + 2}`).join(", ");
  const row = await db.one(`UPDATE showcase SET ${sets}, updated_at = now() WHERE id = $1 RETURNING *`, [id, ...keys.map((k) => f[k])]);
  return { card: serialize(row, true) };
}

async function reorder(req, res) {
  await requireAdmin(req, res);
  const section = String(req.body.section || "");
  if (!SECTIONS.includes(section)) throw new HttpError(400, "Unknown section.");
  const ids = (Array.isArray(req.body.ids) ? req.body.ids : []).map((x) => F.intId(x, "card")).slice(0, 100);
  await db.q(
    `UPDATE showcase s SET sort_order = o.ord * 10
       FROM (SELECT value::int AS id, ordinality AS ord FROM jsonb_array_elements_text($1::jsonb) WITH ORDINALITY) o
      WHERE s.id = o.id AND s.section = $2`,
    [db.json(ids.map(String)), section]
  );
  return { ok: true };
}

async function saveHeadings(req, res) {
  await requireAdmin(req, res);
  const input = req.body.headings || {};
  const cur = await headings();
  const limits = { liveKicker: 40, soonKicker: 40, liveTitle: 90, soonTitle: 90, liveText: 240, soonText: 240 };
  for (const k of HEADING_KEYS) {
    if (input[k] !== undefined) cur[k] = F.text(input[k], limits[k] || 120, "Heading");
  }
  await db.q(
    `INSERT INTO azf_meta (key, value) VALUES ('showcase_headings', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [JSON.stringify(cur)]
  );
  return { headings: cur };
}

async function remove(req, res) {
  await requireAdmin(req, res);
  const id = F.intId(req.query.id, "card");
  await db.q(`DELETE FROM showcase WHERE id = $1`, [id]);
  return { ok: true };
}
