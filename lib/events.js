// /api/events (served by api/team.js through a rewrite, because of Vercel's
// 12-function limit) — community events.
//
//   GET                           { events, types }   (public, cached briefly)
//   GET    ?me=1     (logged in)  { canCreate, isAdmin, mine: [eventId, ...] }
//   GET    ?hosts=1  (creators)   groups, churches and businesses to list an event under
//   GET    ?creators=1 (admins)   who may add events
//   GET    ?search=  (admins)     find members to add to that list
//   POST             (creators)   new event (see fields() below)
//   POST             (creators)   { action: "photo", data, contentType }
//   POST             (admins)     { action: "creator", memberId, allow: true | false }
//   PATCH  ?id=      (its creator or an admin)
//   DELETE ?id=      (its creator or an admin)
//
// Creators = admins + the members on the creators list. Only admins can make
// an event a banner event. The group meeting calendar is a separate project
// and nothing here touches it.

const config = require("../config");
const db = require("./db");
const { HttpError, noStore } = require("./http");
const { viewer, requireActive, fetchMember, listAllMembers, profileOf } = require("./auth");
const { gate } = require("./features");
const { savePhoto } = require("./photo");
const { wf } = require("./webflow");
const F = require("./forum");

const C = config.EVENTS_COLLECTION_ID;
const HOSTS = config.EVENT_HOSTS;
const isId = (s) => /^[a-f0-9]{24}$/i.test(String(s || ""));

async function route(req, res) {
  await gate(req, "event-list");
  const q = req.query;
  switch (req.method) {
    case "GET":
      if (q.me) return me(req, res);
      if (q.hosts) { await requireCreator(req, res); return { hosts: await hostChoices() }; }
      if (q.creators) { await requireAdmin(req, res); return { creators: await creators() }; }
      if (q.search !== undefined) return search(req, res);
      return publicList(req, res);
    case "POST":
      if (req.body.action === "creator") return setCreator(req, res);
      if (req.body.action === "photo") return savePhoto(await requireCreator(req, res), req.body, "event");
      return create(req, res);
    case "PATCH": return edit(req, res);
    case "DELETE": return remove(req, res);
    default: throw new HttpError(405, "Method not allowed");
  }
}

/* --------------------------------------------------------------- people */

async function requireAdmin(req, res) {
  noStore(res);
  const v = await viewer(req);
  if (!v.isAdmin) throw new HttpError(403, "Only Azora admins can do that.");
  return v;
}
const onList = async (id) => !!(await db.one(`SELECT 1 FROM event_creators WHERE member_id = $1`, [id]));
async function requireCreator(req, res) {
  noStore(res);
  const v = await viewer(req);
  requireActive(v);
  if (!v.isAdmin && !(await onList(v.id))) throw new HttpError(403, "You're not on the list of people who can add events. Ask an Azora admin.");
  return v;
}

async function me(req, res) {
  noStore(res);
  const v = await viewer(req);
  const canCreate = v.isAdmin || (!v.banned && (await onList(v.id)));
  const mine = canCreate ? await db.q(`SELECT item_id FROM event_info WHERE created_by = $1`, [v.id]) : [];
  return { canCreate, isAdmin: v.isAdmin, mine: mine.map((r) => r.item_id) };
}

async function creators() {
  const rows = await db.q(`SELECT * FROM event_creators ORDER BY lower(name), member_id`);
  return rows.map((r) => ({ id: r.member_id, name: r.name || "Azora member", avatar: r.avatar, addedBy: r.added_by }));
}

async function search(req, res) {
  await requireAdmin(req, res);
  const words = String(req.query.search || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return { members: [] };
  const taken = new Set((await creators()).map((c) => c.id));
  const members = [];
  for (const m of await listAllMembers()) {
    const p = profileOf(m);
    const email = String(m.auth?.email || "");
    const hay = `${p.name} ${email} ${m.customFields?.["business-name"] || ""}`.toLowerCase();
    if (!words.every((w) => hay.includes(w))) continue;
    members.push({ id: m.id, name: p.name, email, avatar: p.avatar, allowed: taken.has(m.id) });
    if (members.length >= 20) break;
  }
  return { members };
}

async function setCreator(req, res) {
  const v = await requireAdmin(req, res);
  const id = String(req.body.memberId || "").slice(0, 80);
  if (!id) throw new HttpError(400, "Choose a member.");
  if (req.body.allow === false) {
    const row = await db.one(`DELETE FROM event_creators WHERE member_id = $1 RETURNING name`, [id]);
    if (row) await F.log(v, "event.creator-remove", { detail: row.name });
  } else {
    const m = await fetchMember(id);
    if (!m) throw new HttpError(404, "That member wasn't found.");
    const p = profileOf(m);
    await db.q(
      `INSERT INTO event_creators (member_id, name, avatar, added_by) VALUES ($1,$2,$3,$4)
       ON CONFLICT (member_id) DO UPDATE SET name = EXCLUDED.name, avatar = EXCLUDED.avatar`,
      [id, p.name, p.avatar, v.name]
    );
    await F.log(v, "event.creator-add", { detail: p.name });
  }
  return { creators: await creators() };
}

/* -------------------------------------------------------------- Webflow */

// Small per-instance cache, so a busy dashboard doesn't use up Webflow's rate limit.
const memo = new Map();
async function cached(key, ms, fn) {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ms) return hit.value;
  const value = await fn();
  memo.set(key, { at: Date.now(), value });
  return value;
}

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
function schema(id) {
  return cached("schema:" + id, 600000, async () => {
    const c = await wf(`/collections/${id}`);
    const fields = c.fields || [];
    // by display name first; Webflow keeps the old slug when a field is renamed
    const find = (...names) => {
      for (const n of names) {
        const f = fields.find((x) => norm(x.displayName) === norm(n)) || fields.find((x) => norm(x.slug) === norm(n));
        if (f) return f;
      }
      return null;
    };
    return { path: c.slug, find };
  });
}
async function liveItems(id) {
  const out = [];
  for (let offset = 0; offset < 5000; offset += 100) {
    const r = await wf(`/collections/${id}/items/live?limit=100&offset=${offset}`);
    const items = r.items || [];
    out.push(...items);
    if (items.length < 100 || out.length >= (r.pagination?.total ?? 0)) break;
  }
  return out.filter((x) => !x.isArchived && !x.isDraft);
}

async function eventFields() {
  const s = await schema(C);
  return {
    description: s.find("Event Description"), date: s.find("Event Date"), url: s.find("Event URL"),
    image: s.find("Event Image"), tickets: s.find("Ticket Quantity"), moreInfo: s.find("More Info URL"),
    checkout: s.find("Checkout URL"), type: s.find("Type"), city: s.find("City"), schedule: s.find("Event Schedule"),
  };
}
const optionsOf = (f) => (f && f.type === "Option" ? (f.validations?.options || []).map((o) => ({ id: o.id, name: o.name })) : []);

async function hostOf(kind, item) {
  const H = HOSTS[kind];
  const s = await schema(H.collection);
  const fd = item.fieldData || {};
  const nameSlug = H.name.map((n) => s.find(n)?.slug).find((x) => x && fd[x]);
  const img = s.find(...H.image);
  return { kind, id: item.id, name: String((nameSlug && fd[nameSlug]) || fd.name || "").trim(), slug: fd.slug || "", image: (img && fd[img.slug]?.url) || "" };
}
function hostChoices() {
  return cached("hosts", 60000, async () => {
    const lists = await Promise.all(Object.keys(HOSTS).map(async (kind) =>
      Promise.all((await liveItems(HOSTS[kind].collection)).map((it) => hostOf(kind, it)))));
    return lists.flat().filter((h) => h.name).sort((a, b) => a.name.localeCompare(b.name));
  });
}
async function getHost(kind, id) {
  if (!HOSTS[kind] || !isId(id)) throw new HttpError(400, "Choose who's hosting from the list.");
  try {
    const it = await wf(`/collections/${HOSTS[kind].collection}/items/${id}`);
    if (it.isArchived || it.isDraft || !it.lastPublished) throw new HttpError(400, `That ${HOSTS[kind].label.toLowerCase()} isn't published on Azora yet.`);
    return hostOf(kind, it);
  } catch (e) {
    if (e.wfStatus === 404) throw new HttpError(400, `That ${HOSTS[kind].label.toLowerCase()} isn't on Azora anymore.`);
    throw e;
  }
}

/* -------------------------------------------------------------- reading */

const squash = (s) => String(s || "").replace(/\s+/g, " ").trim();

async function serialize(item, row) {
  const f = await eventFields();
  const fd = item.fieldData || {};
  const get = (k) => (f[k] ? fd[f[k].slug] : undefined);
  const type = f.type?.type === "Option" ? optionsOf(f.type).find((o) => o.id === get("type"))?.name || "" : get("type") || "";
  const wfText = String(get("description") || "");
  const out = {
    id: item.id,
    slug: fd.slug || "",
    name: fd.name || "",
    // Webflow may flatten line breaks; use our copy unless it was edited in Webflow since.
    description: row && squash(row.description) === squash(wfText) ? row.description : wfText,
    date: get("date") || null,
    endsAt: row?.ends_at ? new Date(row.ends_at).toISOString() : null,
    image: get("image")?.url || "",
    type,
    city: get("city") || "",
    venue: row?.venue || "",
    tickets: typeof get("tickets") === "number" ? get("tickets") : null,
    url: get("url") || "",
    moreInfo: get("moreInfo") || "",
    checkout: get("checkout") || "",
    schedule: get("schedule")?.url || "",
    banner: !!row?.banner,
    host: null,
  };
  // Date moved in Webflow to after the saved end time: that end time no longer applies.
  if (out.endsAt && out.date && out.endsAt <= out.date) out.endsAt = null;
  if (row?.host_kind && HOSTS[row.host_kind]) {
    const path = (await schema(HOSTS[row.host_kind].collection)).path;
    out.host = { kind: row.host_kind, id: row.host_id, name: row.host_name, slug: row.host_slug, image: row.host_image, link: path && row.host_slug ? `/${path}/${row.host_slug}` : "" };
  }
  return out;
}

async function list({ fresh = false } = {}) {
  if (fresh) memo.delete("events");
  const [items, rows] = await Promise.all([cached("events", 20000, () => liveItems(C)), db.q(`SELECT * FROM event_info`)]);
  const byId = new Map(rows.map((r) => [r.item_id, r]));
  const all = await Promise.all(items.map((it) => serialize(it, byId.get(it.id))));
  const oldest = Date.now() - 120 * 86400000;
  return all.filter((e) => e.date && Date.parse(e.endsAt || e.date) > oldest).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

async function publicList(req, res) {
  let fresh = false;
  if (req.query.fresh) { await requireCreator(req, res); fresh = true; }
  else res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=60");
  const events = await list({ fresh });
  return {
    events,
    types: optionsOf((await eventFields()).type).map((o) => o.name),
    timezone: config.EVENT_TIMEZONE,
    defaultHours: config.EVENT_DEFAULT_HOURS,
  };
}

/* -------------------------------------------------------------- writing */

// "2027-01-09" + "19:00" on the event clock -> the exact moment.
function moment(date, time, label) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || "")), t = /^(\d{2}):(\d{2})$/.exec(String(time || ""));
  if (!d || !t || +t[1] > 23 || +t[2] > 59) throw new HttpError(400, `Pick a ${label} date and time.`);
  const wall = Date.UTC(+d[1], d[2] - 1, +d[3], +t[1], +t[2]);
  if (new Date(wall).getUTCDate() !== +d[3] || +d[1] < 2020 || +d[1] > 2100) throw new HttpError(400, `Pick a real ${label} date.`);
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: config.EVENT_TIMEZONE, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
  const offset = (at) => {
    const p = {};
    for (const x of fmt.formatToParts(new Date(at))) p[x.type] = +x.value;
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at;
  };
  let at = wall - offset(wall);
  at = wall - offset(at); // settle around daylight-saving changes
  return new Date(at);
}

function link(raw, label) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  let u;
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : "https://" + s); } catch { throw new HttpError(400, `${label} isn't a valid web address.`); }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".") || s.length > 500) throw new HttpError(400, `${label} isn't a valid web address.`);
  return u.toString();
}

// Browser fields -> { wfData, info } (info = our own columns). `cur` = the event being edited.
//   name, description, startDate, startTime, endDate, endTime, type, city, venue,
//   tickets, url, moreInfo, checkout, image, host: { kind, id } | null, banner
async function fields(b, v, cur) {
  const f = await eventFields();
  const wfData = {}, info = {};
  const put = (k, value) => { if (f[k]) wfData[f[k].slug] = value; };
  const has = (k) => b[k] !== undefined;

  if (has("name") || !cur) wfData.name = F.text(b.name, 120, "Event name", { required: true });
  if (has("description") || !cur) {
    info.description = F.text(b.description, 4000, "Description", { multiline: true });
    put("description", info.description);
  }
  let start = cur ? new Date(cur.date) : null;
  if (has("startDate") || !cur) {
    start = moment(b.startDate, b.startTime, "start");
    if (!f.date) throw new HttpError(500, "The Events collection in Webflow has no Event Date field.");
    put("date", start.toISOString());
  }
  if (has("endTime") || has("startDate") || !cur) {
    let end = null;
    if (b.endTime) {
      end = moment(b.endDate || b.startDate, b.endTime, "end");
      // "9 PM to 1 AM" with no end date means the next morning
      if (end <= start && !b.endDate) end = moment(new Date(Date.parse(b.startDate + "T00:00:00Z") + 86400000).toISOString().slice(0, 10), b.endTime, "end");
      if (end <= start) throw new HttpError(400, "The event has to end after it starts.");
      if (end - start > 31 * 86400000) throw new HttpError(400, "An event can run for up to 31 days.");
    }
    info.ends_at = end ? end.toISOString() : null;
  }
  if (has("type")) {
    if (f.type?.type === "Option") {
      const o = b.type ? optionsOf(f.type).find((x) => x.name === b.type) : null;
      if (b.type && !o) throw new HttpError(400, "Pick a type from the list.");
      put("type", o ? o.id : null);
    } else put("type", F.text(b.type, 60, "Type"));
  }
  if (has("city")) put("city", F.text(b.city, 80, "City"));
  if (has("venue")) info.venue = F.text(b.venue, 160, "Place");
  if (has("tickets")) {
    const n = b.tickets === "" || b.tickets === null ? null : Number(b.tickets);
    if (n !== null && (!Number.isInteger(n) || n < 0 || n > 1000000)) throw new HttpError(400, "Tickets must be a whole number.");
    put("tickets", n);
  }
  for (const [k, label] of [["url", "Event website"], ["moreInfo", "More info link"], ["checkout", "Ticket link"]]) {
    if (has(k)) put(k, link(b[k], label) || null);
  }
  if (has("image") && String(b.image || "") !== (cur ? cur.image : "")) put("image", b.image ? { url: F.images([b.image], 1)[0] } : null);
  if (has("host")) {
    const h = b.host ? await getHost(b.host.kind, b.host.id) : { kind: "", id: "", name: "", slug: "", image: "" };
    Object.assign(info, { host_kind: h.kind, host_id: h.id, host_name: h.name, host_slug: h.slug, host_image: h.image });
  }
  if (has("banner") && !!b.banner !== !!(cur && cur.banner)) {
    if (!v.isAdmin) throw new HttpError(403, "Only admins can make an event a banner event.");
    info.banner = !!b.banner;
  }
  return { wfData, info };
}

// Send to Webflow. Its plain text fields refuse line breaks unless "Multi-line"
// is on, so if that's the problem send the description on one line (our own
// copy keeps the breaks).
async function push(path, method, wfData) {
  const send = (d) => wf(path, { method, body: JSON.stringify({ isArchived: false, isDraft: false, fieldData: d }) });
  try {
    try { return await send(wfData); } catch (e) {
      const d = (await eventFields()).description?.slug;
      if (e.wfStatus !== 400 || !d || !/\n/.test(wfData[d] || "")) throw e;
      return await send({ ...wfData, [d]: squash(wfData[d]) });
    }
  } catch (e) {
    console.error("[events] Webflow refused the event", e.message);
    if (e.wfStatus === 409) throw new HttpError(409, "Webflow is busy or needs the site published first. Wait a minute and try again.");
    if (e.wfStatus === 400) throw new HttpError(400, "Webflow didn't accept those details. Check the links and photo, then try again.");
    throw e;
  }
}

async function saveInfo(id, info, v) {
  const keys = Object.keys(info);
  const cols = ["item_id", ...keys, "created_by", "created_name"];
  await db.q(
    `INSERT INTO event_info (${cols.join(", ")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(", ")})
     ON CONFLICT (item_id) DO UPDATE SET ${[...keys.map((k) => `${k} = EXCLUDED.${k}`), "updated_at = now()"].join(", ")}`,
    [id, ...keys.map((k) => info[k]), v ? v.id : "", v ? v.name : ""]
  );
}

async function create(req, res) {
  const v = await requireCreator(req, res);
  const { wfData, info } = await fields(req.body, v, null);
  const slug = `${F.slugify(wfData.name, 50) || "event"}-${Math.random().toString(36).slice(2, 7)}`;
  const made = await push(`/collections/${C}/items/live`, "POST", { ...wfData, slug });
  const item = made.id ? made : made.items?.[0];
  if (!item?.id) throw new Error("Webflow didn't return the new event");
  try { await saveInfo(item.id, info, v); } catch (e) {
    await drop(item.id).catch(() => {}); // don't leave half an event behind
    throw e;
  }
  memo.delete("events");
  await F.log(v, "event.create", { detail: wfData.name });
  return { event: await load(item.id) };
}

async function load(id) {
  if (!isId(id)) throw new HttpError(400, "Missing event.");
  let item;
  try { item = await wf(`/collections/${C}/items/${id}/live`); } catch (e) {
    if (e.wfStatus === 404) throw new HttpError(404, "That event was already removed.");
    throw e;
  }
  const row = await db.one(`SELECT * FROM event_info WHERE item_id = $1`, [id]);
  const event = await serialize(item, row);
  Object.defineProperty(event, "createdBy", { value: row?.created_by || "", enumerable: false });
  return event;
}
async function mayChange(req, res) {
  const v = await requireCreator(req, res);
  const event = await load(String(req.query.id || ""));
  if (!v.isAdmin && event.createdBy !== v.id) throw new HttpError(403, "You can only change events you added.");
  return { v, event };
}

async function edit(req, res) {
  const { v, event } = await mayChange(req, res);
  const { wfData, info } = await fields(req.body, v, event);
  if (!Object.keys(wfData).length && !Object.keys(info).length) throw new HttpError(400, "Nothing to change.");
  if (Object.keys(wfData).length) await push(`/collections/${C}/items/${event.id}/live`, "PATCH", wfData);
  if (Object.keys(info).length) await saveInfo(event.id, info, null);
  memo.delete("events");
  await F.log(v, info.banner === undefined ? "event.edit" : info.banner ? "event.banner-on" : "event.banner-off", { detail: event.name });
  return { event: await load(event.id) };
}

async function drop(id) {
  await wf(`/collections/${C}/items/${id}/live`, { method: "DELETE" }).catch((e) => { if (![404, 409].includes(e.wfStatus)) throw e; });
  await wf(`/collections/${C}/items/${id}`, { method: "DELETE" }).catch((e) => { if (e.wfStatus !== 404) throw e; });
}
async function remove(req, res) {
  const { v, event } = await mayChange(req, res);
  await drop(event.id);
  await db.q(`DELETE FROM event_info WHERE item_id = $1`, [event.id]);
  memo.delete("events");
  await F.log(v, "event.delete", { detail: event.name });
  return { ok: true };
}

module.exports = { route, moment };
