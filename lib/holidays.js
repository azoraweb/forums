// Holiday styles: which holidays decorate the site, and on which dates.
//
// The holidays themselves (name, look, default dates) are listed in config.js.
// What admins change in the panel (on/off, dates, greeting, animation) is saved
// per holiday in azf_meta as "holiday:<key>", on top of those defaults.
//
// Dates come in two kinds:
//   fixed    start/end as "MM-DD", repeating every year (may run past New Year)
//   moving   a day that changes every year (Easter, Thanksgiving), shown from
//            `before` days ahead of it until `after` days past it

const config = require("../config");
const db = require("./db");
const { HttpError } = require("./http");
const F = require("./forum");

const DAY = 86400000;
const MAX_DAYS = 62;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

/* ------------------------------------------------------------ calendar */

// Easter Sunday (Gregorian calendar, Meeus/Jones/Butcher).
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}
// US Thanksgiving: the fourth Thursday of November.
function thanksgiving(y) {
  const first = new Date(Date.UTC(y, 10, 1)).getUTCDay();
  return Date.UTC(y, 10, 1 + ((4 - first + 7) % 7) + 21);
}
const MOVING = { easter, thanksgiving };

/** Today's date (YYYY-MM-DD) on the site's clock. */
function today(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: config.HOLIDAY_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function range(h, y) {
  if (h.moving) {
    const t = MOVING[h.moving](y);
    return [iso(t - h.before * DAY), iso(t + h.after * DAY)];
  }
  const at = (md, year) => { const [m, d] = md.split("-").map(Number); return Date.UTC(year, m - 1, d); };
  return [iso(at(h.start, y)), iso(at(h.end, h.end < h.start ? y + 1 : y))];
}

/** The current or next few date ranges, soonest first. */
function ranges(h, day = today()) {
  const y = Number(day.slice(0, 4));
  return [y - 1, y, y + 1].map((n) => range(h, n)).filter((r) => r[1] >= day).slice(0, 2);
}

/* ------------------------------------------------------------- reading */

function merge(def, saved) {
  const h = {
    key: def.key, name: def.name, emoji: def.emoji,
    on: saved.on === true,
    greeting: typeof saved.greeting === "string" ? saved.greeting : def.greeting,
    animate: saved.animate !== false,
    updatedAt: saved.updatedAt || null, updatedBy: saved.updatedBy || "",
  };
  if (def.moving) {
    h.moving = def.moving;
    h.before = Number.isInteger(saved.before) ? saved.before : def.before;
    h.after = Number.isInteger(saved.after) ? saved.after : def.after;
  } else {
    h.start = saved.start || def.start;
    h.end = saved.end || def.end;
  }
  return h;
}

async function list() {
  const rows = await db.q(`SELECT key, value FROM azf_meta WHERE key LIKE 'holiday:%'`);
  const saved = {};
  for (const r of rows) { try { saved[r.key.slice(8)] = JSON.parse(r.value) || {}; } catch { /* use the defaults */ } }
  const day = today();
  const all = config.HOLIDAYS.map((d) => { const h = merge(d, saved[d.key] || {}); return { ...h, ranges: ranges(h, day) }; });
  // When two overlap, the one that started most recently shows.
  const live = all.filter((h) => h.on && h.ranges[0] && h.ranges[0][0] <= day).sort((a, b) => (a.ranges[0][0] < b.ranges[0][0] ? 1 : -1))[0];
  return all.map((h) => ({ ...h, showing: h === live }));
}

/** What the site-wide script needs. Holidays that are off have no dates (admins can still preview them). */
async function forSite() {
  return (await list()).map((h) => ({ key: h.key, name: h.name, emoji: h.emoji, greeting: h.greeting, animate: h.animate, ranges: h.on ? h.ranges : [] }));
}

/* ------------------------------------------------------------- editing */

function monthDay(raw, label) {
  const s = String(raw || "");
  const m = /^(\d{2})-(\d{2})$/.exec(s);
  const t = m && new Date(Date.UTC(2024, m[1] - 1, m[2])); // a leap year, so Feb 29 is allowed
  if (!m || t.getUTCMonth() !== m[1] - 1 || t.getUTCDate() !== Number(m[2])) throw new HttpError(400, `${label} isn't a real date.`);
  return s;
}
function days(raw, max, label) {
  const n = Number(raw);
  if (raw === "" || raw === null || !Number.isInteger(n) || n < 0 || n > max) throw new HttpError(400, `${label} must be between 0 and ${max} days.`);
  return n;
}

async function save(v, key, b) {
  const def = config.HOLIDAYS.find((d) => d.key === key);
  if (!def) throw new HttpError(404, "That holiday isn't on the list.");
  const patch = {};
  if (b.on !== undefined) patch.on = b.on === true;
  if (b.animate !== undefined) patch.animate = b.animate === true;
  if (b.greeting !== undefined) patch.greeting = F.text(b.greeting, 80, "Greeting");
  if (def.moving) {
    if (b.before !== undefined) patch.before = days(b.before, 30, "Days before");
    if (b.after !== undefined) patch.after = days(b.after, 14, "Days after");
  } else if (b.start !== undefined || b.end !== undefined) {
    // always saved as a pair, so the length check covers what ends up stored
    patch.start = monthDay(b.start, "The first day");
    patch.end = monthDay(b.end, "The last day");
    const [s, e] = range(patch, 2025);
    if ((Date.parse(e) - Date.parse(s)) / DAY + 1 > MAX_DAYS) {
      throw new HttpError(400, `That's more than ${MAX_DAYS} days. Check that the first day comes before the last day.`);
    }
  }
  if (!Object.keys(patch).length) throw new HttpError(400, "Nothing to change.");
  patch.updatedAt = new Date().toISOString();
  patch.updatedBy = v.name;
  await db.q(
    `INSERT INTO azf_meta (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = (azf_meta.value::jsonb || EXCLUDED.value::jsonb)::text`,
    [`holiday:${key}`, JSON.stringify(patch)]
  );
  await F.log(v, patch.on === undefined ? "holiday.edit" : patch.on ? "holiday.on" : "holiday.off", { detail: def.name });
  return { holidays: await list() };
}

module.exports = { list, forSite, save, ranges, today, easter, thanksgiving };
