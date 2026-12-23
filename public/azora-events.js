/*!
 * Azora Events. Loaded for you by azora-features.js on the dashboard and on
 * group, church and business pages. To show events anywhere else:
 *   <div data-azora-events="list"></div>      the full Events section
 *   <div data-azora-events="banner"></div>    banner events (hidden when there are none)
 *   <div data-azora-events="next" data-limit="3"></div>   the next few
 *   <div data-azora-events="host" data-kind="group" data-slug="..."></div>   one host's events
 *   <script src="https://forums-orpin.vercel.app/azora-events.js" defer></script>
 *
 * Community events only. Group meetings live in the calendar widget.
 */
(function () {
  "use strict";
  if (window.AzoraEvents) return;

  var SCRIPT = document.currentScript || document.querySelector('script[src*="azora-events.js"]');
  var API = ((SCRIPT && SCRIPT.getAttribute("data-api")) || (SCRIPT && SCRIPT.src ? new URL(SCRIPT.src).origin : "")).replace(/\/$/, "");
  var DASH = "/app/dash";
  var KIND = { group: "Group", church: "Church", business: "Business" };
  var KINDS = { group: "Groups", church: "Churches", business: "Businesses", none: "Azora" };

  var CSS = `
.aze, .aze *, .aze-ov, .aze-ov *, .aze-toast { box-sizing:border-box; }
.aze, .aze-ov, .aze-toast { --line:rgba(255,255,255,.09); --line2:rgba(255,255,255,.16); --panel:#0b0b12; --panel2:#12121c; --panel3:#191926;
  --text:#f2f3f8; --silver:#c4c8d4; --dim:#9298ab; --violet:#a78bff; --danger:#ff8fa3; --green:#6ff0c0;
  --grad:linear-gradient(135deg,#7c4dff 0%,#5468ff 50%,#2f8cff 100%); color:var(--text); font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif; font-size:15px; line-height:1.5; text-align:left; font-style:normal; text-transform:none; letter-spacing:normal; -webkit-font-smoothing:antialiased; }
.aze { width:100%; }
:where(.aze, .aze-ov) :is(h2,h3,h4,p,ul) { margin:0; padding:0; font-family:inherit; text-transform:none; letter-spacing:normal; color:inherit; font-style:normal; }
:where(.aze, .aze-ov) :is(button,input,select,textarea) { font:inherit; color:inherit; text-transform:none; letter-spacing:normal; margin:0; }
:where(.aze, .aze-ov) button { cursor:pointer; border:0; background:none; padding:0; }
:where(.aze, .aze-ov) a { color:inherit; text-decoration:none; opacity:1; }
.aze svg, .aze-ov svg { width:18px; height:18px; flex:none; display:block; }
.aze :focus-visible, .aze-ov :focus-visible { outline:2px solid #8b6cff; outline-offset:2px; }
.aze [hidden], .aze-ov [hidden] { display:none !important; }

.aze-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:42px; padding:0 16px; border-radius:12px; font-weight:600; font-size:14px; line-height:1.2; white-space:nowrap; text-align:center;
  background:var(--panel3) !important; border:1px solid var(--line2) !important; color:var(--text); transition:background .15s, filter .15s; }
.aze-btn:hover { background:#232335 !important; }
.aze-btn.pri { background:var(--grad) !important; border-color:transparent !important; color:#fff !important; }
.aze-btn.pri:hover { filter:brightness(1.12); }
.aze-btn.sm { min-height:36px; padding:0 12px; font-size:13px; border-radius:10px; }
.aze-btn.danger { color:var(--danger) !important; background:rgba(255,93,122,.1) !important; border-color:rgba(255,93,122,.35) !important; }
.aze-btn[disabled] { opacity:.55; pointer-events:none; }
.aze-btn svg { width:16px; height:16px; }

.aze-head { display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:14px; }
.aze-head h2 { font-size:22px; font-weight:700; line-height:1.2; }
.aze-head h3 { font-size:17px; font-weight:700; }
.aze-head .r { display:flex; gap:8px; flex-wrap:wrap; }
.aze-filters { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px; align-items:center; }
.aze-chip { min-height:36px; padding:0 14px !important; border-radius:20px; border:1px solid var(--line2) !important; font-size:13.5px; font-weight:600; color:var(--silver) !important; background:transparent !important; }
.aze-chip[aria-pressed=true] { background:rgba(124,77,255,.24) !important; border-color:rgba(139,108,255,.6) !important; color:#fff !important; }
.aze-filters .past { margin-left:auto; }
.aze-month { font-size:14px !important; font-weight:600; color:var(--dim) !important; margin:22px 0 10px !important; }
.aze-month:first-child { margin-top:0 !important; }
.aze-list { display:flex; flex-direction:column; gap:10px; }

.aze-card { position:relative; display:grid; grid-template-columns:58px minmax(0,1fr) auto; gap:16px; align-items:center; padding:14px; background:var(--panel); border:1px solid var(--line); border-radius:16px; transition:border-color .15s, background .15s; }
.aze-card:hover { border-color:rgba(139,108,255,.5); background:#0e0e17; }
.aze-card.past { opacity:.65; }
.aze-date { width:58px; padding:8px 0 7px; border-radius:12px; background:rgba(124,77,255,.16); text-align:center; line-height:1.1; }
.aze-date small { display:block; font-size:12px; font-weight:600; color:#c3b3ff; }
.aze-date b { display:block; font-size:23px; font-weight:700; color:#fff; margin-top:2px; }
.aze-card h4 { font-size:16px; font-weight:650; line-height:1.3; }
.aze-card h4 button { text-align:left; font-weight:650; }
.aze-card h4 button::after { content:""; position:absolute; inset:0; border-radius:16px; }
.aze-line { color:var(--silver); font-size:14px; margin-top:3px !important; overflow-wrap:anywhere; }
.aze-tags { display:flex; gap:6px; flex-wrap:wrap; margin-top:7px; }
.aze-tag { display:inline-flex; align-items:center; gap:6px; min-height:24px; padding:2px 9px; border-radius:7px; background:var(--panel3); font-size:12.5px; color:var(--silver); max-width:100%; }
.aze-tag img { width:16px; height:16px; border-radius:50%; object-fit:cover; background:#fff; }
.aze-tag.on { background:rgba(111,240,192,.14); color:var(--green); }
.aze-tag.ban { background:rgba(124,77,255,.22); color:#cbbcff; }
.aze-thumb { width:96px; height:72px; border-radius:11px; object-fit:cover; display:block; background:var(--panel3); }
.aze-empty { padding:34px 20px; border:1px dashed var(--line2); border-radius:16px; text-align:center; color:var(--silver); }
.aze-empty .aze-btn { margin-top:14px; }
.aze-skel { height:96px; border-radius:16px; background:var(--panel2); animation:aze-p 1.4s ease-in-out infinite; }
@keyframes aze-p { 50% { opacity:.5; } }

.aze-ban { position:relative; overflow:hidden; border-radius:22px; background:#0d0a1c; border:1px solid rgba(139,108,255,.4); display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); min-height:270px; }
.aze-ban.noimg { grid-template-columns:1fr; min-height:200px; background:radial-gradient(600px 300px at 100% 0,rgba(47,140,255,.35),transparent 70%),radial-gradient(600px 300px at 0 100%,rgba(124,77,255,.45),transparent 70%),#0d0a1c; }
.aze-ban .tx { padding:28px; display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:8px; min-width:0; }
.aze-ban .when { color:#c3b3ff; font-weight:600; font-size:15px; }
.aze-ban h2 { font-size:clamp(25px,3.6vw,38px); line-height:1.12; font-weight:750; letter-spacing:-.015em; overflow-wrap:anywhere; text-wrap:balance; }
.aze-ban .aze-line { font-size:15px; }
.aze-ban .btns { display:flex; gap:10px; flex-wrap:wrap; margin-top:12px; }
.aze-ban .pic { position:relative; min-height:200px; }
.aze-ban .pic img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.aze-dots { display:flex; justify-content:center; gap:2px; margin-top:6px; }
.aze-dots button { width:32px; height:28px; display:grid; place-items:center; }
.aze-dots button i { display:block; width:8px; height:8px; border-radius:8px; background:rgba(160,160,190,.5); transition:width .2s; }
.aze-dots button[aria-current=true] i { width:22px; background:var(--violet); }

.aze-ov { position:fixed; inset:0; z-index:99990; background:rgba(3,3,8,.76); backdrop-filter:blur(5px); -webkit-backdrop-filter:blur(5px); overflow-y:auto; display:flex; align-items:flex-start; justify-content:center; padding:5vh 14px; }
.aze-modal { width:100%; max-width:600px; background:#0b0b13; border:1px solid var(--line2); border-radius:20px; overflow:hidden; }
.aze-mh { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px 20px; border-bottom:1px solid var(--line); }
.aze-mh h3 { font-size:18px; font-weight:700; }
.aze-x { width:40px; height:40px; margin:-6px -8px -6px 0 !important; border-radius:10px; font-size:24px !important; line-height:1; color:var(--silver) !important; }
.aze-x:hover { background:var(--panel3) !important; }
.aze-mb { padding:20px; display:flex; flex-direction:column; gap:16px; }
.aze-mf { padding:14px 20px; border-top:1px solid var(--line); display:flex; gap:10px; justify-content:flex-end; align-items:center; flex-wrap:wrap; }
.aze-mf .l { margin-right:auto; }
.aze-hero { position:relative; background:#050509; }
.aze-hero img { width:100%; max-height:340px; object-fit:contain; display:block; }
.aze-hero .aze-x { position:absolute; right:12px; top:12px; margin:0 !important; background:rgba(0,0,0,.65) !important; color:#fff !important; }
.aze-det h2 { font-size:25px; font-weight:750; line-height:1.2; overflow-wrap:anywhere; }
.aze-facts { display:flex; flex-direction:column; gap:12px; }
.aze-fact { display:grid; grid-template-columns:20px minmax(0,1fr); gap:12px; align-items:start; }
.aze-fact svg { color:var(--violet); margin-top:2px; }
.aze-fact b { display:block; font-weight:600; }
.aze-fact span { color:var(--silver); font-size:14px; }
.aze-fact a { color:#b9a6ff !important; font-weight:600; }
.aze-fact a:hover { text-decoration:underline; }
.aze-desc { white-space:pre-line; color:#dadde7 !important; overflow-wrap:anywhere; }
.aze-acts { display:flex; gap:10px; flex-wrap:wrap; }

.aze-f label, .aze-f .lb { display:block; font-size:13.5px; font-weight:600; color:var(--silver); margin-bottom:7px; }
.aze-f small { display:block; color:var(--dim); font-size:13px; margin-top:6px; }
.aze-in { width:100%; min-width:0; min-height:46px; padding:0 13px; background:#06060b !important; border:1px solid var(--line2) !important; border-radius:12px; font-size:16px !important; outline:none; color-scheme:dark; }
textarea.aze-in { padding:11px 13px; min-height:110px; resize:vertical; line-height:1.5; display:block; }
.aze-in:focus { border-color:#8b6cff !important; box-shadow:0 0 0 3px rgba(124,77,255,.2); }
.aze-g2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.aze-g2 > *, .aze-dt > * { min-width:0; }
.aze-dt { display:grid; grid-template-columns:1.25fr 1fr; gap:10px; }
.aze-pick { border:1px solid var(--line2); border-radius:12px; background:#06060b; overflow:hidden; }
.aze-pick .aze-in { border:0 !important; border-radius:0; box-shadow:none !important; border-bottom:1px solid var(--line) !important; }
.aze-opts { max-height:208px; overflow-y:auto; }
.aze-opt { width:100%; min-height:46px; display:flex !important; align-items:center; gap:11px; padding:7px 13px !important; text-align:left; font-size:14.5px; }
.aze-opt:hover { background:var(--panel3) !important; }
.aze-opt small { margin:0 0 0 auto !important; }
.aze-av { width:32px; height:32px; border-radius:50%; object-fit:cover; background:var(--panel3); flex:none; display:grid; place-items:center; font-size:12px; font-weight:700; color:var(--silver); overflow:hidden; }
.aze-picked { display:flex; align-items:center; gap:11px; padding:8px 8px 8px 13px; border:1px solid rgba(139,108,255,.5); border-radius:12px; background:rgba(124,77,255,.1); }
.aze-picked div { min-width:0; flex:1; } .aze-picked b { display:block; line-height:1.3; } .aze-picked small { margin:0 !important; }
.aze-photo { display:flex; gap:14px; align-items:center; }
.aze-photo img { width:128px; height:84px; object-fit:cover; border-radius:12px; }
.aze-row { display:flex; justify-content:space-between; align-items:center; gap:14px; }
.aze-row b { display:block; font-weight:600; } .aze-row small { margin:2px 0 0 !important; }
.aze-sw { position:relative; width:50px; height:29px; border-radius:20px; background:#06060b !important; box-shadow:inset 0 0 0 1px var(--line2); flex:none; }
.aze-sw::after { content:""; position:absolute; top:4px; left:4px; width:21px; height:21px; border-radius:50%; background:var(--dim); transition:transform .2s; }
.aze-sw[aria-checked=true] { background:var(--grad) !important; } .aze-sw[aria-checked=true]::after { transform:translateX(21px); background:#fff; }
.aze-ov details { border-top:1px solid var(--line); padding-top:14px; }
.aze-ov summary { cursor:pointer; font-weight:600; font-size:14.5px; color:var(--silver); }
.aze-ov details > div { display:flex; flex-direction:column; gap:14px; margin-top:14px; }
.aze-err { color:#ffb3c0; background:rgba(255,93,122,.1); border:1px solid rgba(255,93,122,.35); border-radius:11px; padding:10px 13px; font-size:14px; }
.aze-err:empty { display:none; }
.aze-people { display:flex; flex-direction:column; }
.aze-person { display:flex; align-items:center; gap:12px; padding:10px 0; }
.aze-person + .aze-person { border-top:1px solid var(--line); }
.aze-person div { flex:1; min-width:0; } .aze-person b { display:block; font-weight:600; } .aze-person small { color:var(--dim); font-size:13px; overflow-wrap:anywhere; }
.aze-toast { position:fixed; left:50%; bottom:26px; transform:translateX(-50%); z-index:99999; background:#191926; border:1px solid var(--line2); padding:12px 17px; border-radius:12px; font-size:14.5px; max-width:calc(100vw - 32px); }
.aze-toast.err { border-color:rgba(255,93,122,.6); }
/* same width as the group, church and business page above it */
.aze[data-azora-events="host"] { max-width:980px; margin:32px auto; }
@media (max-width:640px) {
  .aze-ban { grid-template-columns:1fr; } .aze-ban .pic { min-height:0; aspect-ratio:16/9; order:-1; } .aze-ban .tx { padding:20px; }
  .aze-ban .btns { width:100%; } .aze-ban .btns > * { flex:1; }
  .aze-card { grid-template-columns:54px minmax(0,1fr); gap:13px; } .aze-date { width:54px; } .aze-thumb { display:none; }
  .aze-g2 { grid-template-columns:1fr; } .aze-ov { padding:0; } .aze-modal { border-radius:0; border:0; min-height:100%; }
  .aze-acts > * { flex:1 1 auto; }
}
@media (prefers-reduced-motion:reduce) { .aze-skel { animation:none; } .aze *, .aze-ov * { transition:none !important; } }
`;

  /* ------------------------------------------------------------- helpers */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v; // our own icons only
      else if (k === "value") el.value = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    (Array.isArray(kids) ? kids : [kids]).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  var PATHS = {
    cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    host: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 7M21.500 20a6.500 6.500 0 0 0-4-6"/>',
    ticket: '<path d="M3.500 9V6.500h17V9a3 3 0 0 0 0 6v2.500h-17V15a3 3 0 0 0 0-6ZM14 6.500v11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
    share: '<path d="M12 15V4M8 7.500 12 4l4 3.500M5 12.500V20h14v-7.500"/>'
  };
  function icon(n) { return h("span", { style: "display:inline-flex", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PATHS[n] + "</svg>" }).firstChild; }
  function initials(n) { return String(n || "?").split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ""; }).join("").toUpperCase(); }
  function avatar(p) { return p.image || p.avatar ? h("img", { class: "aze-av", src: p.image || p.avatar, alt: "" }) : h("span", { class: "aze-av", text: initials(p.name), "aria-hidden": "true" }); }
  function btn(label, cls, fn, ic) { return h("button", { type: "button", class: "aze-btn " + (cls || ""), onclick: fn }, [ic ? icon(ic) : null, label]); }
  function out(label, url, cls) { return h("a", { class: "aze-btn " + (cls || ""), href: url, target: "_blank", rel: "noopener", text: label }); }
  var tt;
  function toast(msg, err) {
    var o = document.querySelector(".aze-toast"); if (o) o.remove();
    document.body.appendChild(h("div", { class: "aze-toast" + (err ? " err" : ""), text: msg, role: "status" }));
    clearTimeout(tt); tt = setTimeout(function () { var t = document.querySelector(".aze-toast"); if (t) t.remove(); }, 3800);
  }

  /* ----------------------------------------------------------- times
     Always on the event clock (Eastern), because that's what the poster on
     the wall says. Visitors elsewhere see "ET" next to the time. */
  var TZ = "America/New_York", HOURS = 3;
  function parts(iso) {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(iso)).forEach(function (x) { p[x.type] = x.value; });
    return p;
  }
  function f(iso, opt) { opt.timeZone = TZ; return new Intl.DateTimeFormat("en-US", opt).format(new Date(iso)); }
  function dayKey(iso) { var p = parts(iso); return p.year + "-" + p.month + "-" + p.day; }
  function clock(iso) { return f(iso, { hour: "numeric", minute: "2-digit" }).replace(":00", ""); }
  function et() { try { return f(Date.now(), { hour: "numeric" }) === new Intl.DateTimeFormat("en-US", { hour: "numeric" }).format(Date.now()) ? "" : " ET"; } catch (e) { return ""; } }
  function endOf(e) { return e.endsAt ? Date.parse(e.endsAt) : Date.parse(e.date) + HOURS * 3600000; }
  function isOver(e) { return endOf(e) < Date.now(); }
  function isOn(e) { return Date.parse(e.date) <= Date.now() && !isOver(e); }
  function dayName(iso) {
    var k = dayKey(iso);
    if (k === dayKey(Date.now())) return "Today";
    if (k === dayKey(Date.now() + 86400000)) return "Tomorrow";
    return f(iso, { weekday: "short", month: "short", day: "numeric" });
  }
  function hours(e) {
    if (!e.endsAt) return clock(e.date) + et();
    if (dayKey(e.date) === dayKey(e.endsAt) || endOf(e) - Date.parse(e.date) < 12 * 3600000) return clock(e.date) + " – " + clock(e.endsAt) + et();
    return clock(e.date) + " – " + f(e.endsAt, { weekday: "short", month: "short", day: "numeric" }) + ", " + clock(e.endsAt) + et();
  }
  function placeOf(e) {
    var city = e.city && e.venue && e.venue.toLowerCase().indexOf(e.city.toLowerCase()) >= 0 ? "" : e.city;
    return [e.venue, city].filter(Boolean).join(", ");
  }

  /* ----------------------------------------------------------------- data */
  function memberstack() {
    return new Promise(function (resolve) {
      var t0 = Date.now();
      (function poll() {
        if (window.$memberstackDom) return resolve(window.$memberstackDom);
        if (Date.now() - t0 > 6000) return resolve(null);
        setTimeout(poll, 80);
      })();
    });
  }
  async function token() { var ms = await memberstack(); try { return ms ? (await ms.getMemberCookie()) || "" : ""; } catch (e) { return ""; } }
  async function api(qs, opts) {
    opts = opts || {};
    var headers = {};
    if (opts.auth !== false) { var t = await token(); if (t) headers.Authorization = "Bearer " + t; }
    if (opts.body) headers["Content-Type"] = "application/json";
    var r = await fetch(API + "/api/events" + (qs || ""), { method: opts.method || "GET", headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
    var d = {};
    try { d = await r.json(); } catch (e) {}
    if (!r.ok) { var err = new Error(d.error || "Something went wrong. Please try again."); err.status = r.status; throw err; }
    return d;
  }

  var S = { events: null, types: [], me: { canCreate: false, isAdmin: false, mine: [] }, error: "" };
  var views = [], loading = null;
  function take(d) { S.events = d.events; S.types = d.types || []; TZ = d.timezone || TZ; HOURS = d.defaultHours || HOURS; S.error = ""; }
  function load() {
    if (loading) return loading;
    var AF = window.AzoraFeatures;
    // while the switch is in dev mode the server only answers staff, so send the login
    var dev = AF && AF.mode("event-list") === "dev";
    return (loading = Promise.all([
      api("", { auth: !!dev }).then(take).catch(function (e) { S.error = e.message; }),
      token().then(function (t) { return t ? api("?me=1").then(function (m) { S.me = m; }) : null; }).catch(function () {})
    ]).then(redraw));
  }
  function redraw() {
    views = views.filter(function (v) { return v.el.isConnected || !v.drawn; });
    views.forEach(function (v) { v.drawn = true; v.draw(); });
    document.dispatchEvent(new CustomEvent("azora:events"));
  }
  function store(ev, gone) {
    S.events = (S.events || []).filter(function (x) { return x.id !== ev.id; });
    if (!gone) { S.events.push(ev); if (S.me.mine.indexOf(ev.id) < 0 && ev.__new) S.me.mine.push(ev.id); }
    S.events.sort(function (a, b) { return Date.parse(a.date) - Date.parse(b.date); });
    redraw();
  }
  function upcoming() { return (S.events || []).filter(function (e) { return !isOver(e); }); }
  function mayEdit(e) { return S.me.isAdmin || (S.me.canCreate && S.me.mine.indexOf(e.id) >= 0); }

  /* ---------------------------------------------------------------- modal */
  function modal(build, label) {
    var back = document.activeElement, prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    var box = h("div", { class: "aze-modal", role: "dialog", "aria-modal": "true", "aria-label": label, tabindex: "-1" });
    var ov = h("div", { class: "aze-ov" }, box), M = { box: box, guard: null };
    M.close = function (force) {
      if (!force && M.guard && !M.guard()) return;
      ov.remove(); document.removeEventListener("keydown", key, true);
      document.documentElement.style.overflow = prev;
      if (M.onclose) M.onclose();
      if (back && back.focus && back.isConnected) back.focus({ preventScroll: true });
    };
    function key(e) {
      if (document.querySelectorAll(".aze-ov").length && [].slice.call(document.querySelectorAll(".aze-ov")).pop() !== ov) return;
      if (e.key === "Escape") { e.stopPropagation(); M.close(); }
      if (e.key === "Tab") { // keep focus inside
        var f = [].filter.call(ov.querySelectorAll("button,a[href],input,select,textarea,summary"), function (x) { return x.offsetParent && !x.disabled; });
        if (!f.length) return;
        if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === box)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) M.close(); });
    document.addEventListener("keydown", key, true);
    build(M);
    document.body.appendChild(ov);
    box.focus({ preventScroll: true });
    return M;
  }
  function xbtn(M) { return h("button", { type: "button", class: "aze-x", "aria-label": "Close", text: "×", onclick: function () { M.close(); } }); }

  /* -------------------------------------------------------------- details */
  function calDates(e) { function z(t) { return new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ""); } return [z(e.date), z(endOf(e))]; }
  function linkTo(e) { return location.origin + DASH + "#event/" + e.slug; }
  function googleCal(e) {
    var d = calDates(e);
    return "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: e.name, dates: d[0] + "/" + d[1], location: placeOf(e), details: (e.description ? e.description.slice(0, 800) + "\n\n" : "") + linkTo(e) });
  }
  function icsFile(e) {
    var d = calDates(e), t = function (s) { return String(s || "").replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n"); };
    var txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Azora//Events//EN", "BEGIN:VEVENT", "UID:" + e.id + "@azoraapp.com", "DTSTAMP:" + calDates({ date: Date.now(), endsAt: "" })[0], "DTSTART:" + d[0], "DTEND:" + d[1], "SUMMARY:" + t(e.name), "LOCATION:" + t(placeOf(e)), "DESCRIPTION:" + t(e.description), "URL:" + linkTo(e), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = h("a", { href: URL.createObjectURL(new Blob([txt], { type: "text/calendar" })), download: (e.slug || "event") + ".ics" });
    document.body.appendChild(a); a.click(); a.remove();
  }
  async function share(e) {
    var d = { title: e.name, text: e.name + ", " + dayName(e.date) + " at " + clock(e.date), url: linkTo(e) };
    if (navigator.share) { try { await navigator.share(d); return; } catch (x) { if (x && x.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(d.text + " " + d.url); toast("Link copied"); } catch (x) { toast(d.url); }
  }

  function open(e) {
    var AT = "#event/" + e.slug, before = location.hash === AT ? "" : location.hash;
    try { history.replaceState(null, "", location.pathname + location.search + AT); } catch (x) {}
    modal(function (M) {
      M.onclose = function () { try { if (location.hash === AT) history.replaceState(null, "", location.pathname + location.search + before); } catch (x) {} };
      function fact(ic, kids) { return h("div", { class: "aze-fact" }, [icon(ic), h("div", null, kids)]); }
      var where = placeOf(e);
      var tags = [isOn(e) ? h("span", { class: "aze-tag on", text: "Happening now" }) : isOver(e) ? h("span", { class: "aze-tag", text: "This event is over" }) : null, e.type ? h("span", { class: "aze-tag", text: e.type }) : null, e.banner && S.me.isAdmin ? h("span", { class: "aze-tag ban", text: "Banner event" }) : null].filter(Boolean);
      if (e.image) M.box.appendChild(h("div", { class: "aze-hero" }, [h("img", { src: e.image, alt: "" }), xbtn(M)]));
      else M.box.appendChild(h("div", { class: "aze-mh" }, [h("h3", { text: "Event" }), xbtn(M)]));
      M.box.appendChild(h("div", { class: "aze-mb aze-det" }, [
        h("div", null, [h("h2", { text: e.name }), tags.length ? h("div", { class: "aze-tags" }, tags) : null]),
        h("div", { class: "aze-facts" }, [
          fact("cal", [h("b", { text: f(e.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) }), h("span", { text: hours(e) })]),
          where ? fact("pin", [h("b", { text: where }), /^(online|virtual|zoom|azora ?meet)/i.test(where) ? null : h("a", { href: "https://www.google.com/maps/search/?" + new URLSearchParams({ api: 1, query: where }), target: "_blank", rel: "noopener", text: "Get directions" })]) : null,
          e.host ? fact("host", [h("b", { text: e.host.name }), e.host.link ? h("a", { href: e.host.link, text: "See this " + KIND[e.host.kind].toLowerCase() }) : h("span", { text: KIND[e.host.kind] })]) : null,
          e.tickets !== null ? fact("ticket", [h("b", { text: e.tickets === 0 ? "Sold out" : e.tickets.toLocaleString() + (e.tickets === 1 ? " ticket" : " tickets") })]) : null
        ]),
        e.description ? h("p", { class: "aze-desc", text: e.description }) : null,
        h("div", { class: "aze-acts" }, [
          e.checkout && !isOver(e) && e.tickets !== 0 ? out("Get tickets", e.checkout, "pri") : null,
          e.url ? out("Event website", e.url) : null,
          e.moreInfo ? out("More info", e.moreInfo) : null,
          e.schedule ? out("Schedule", e.schedule) : null
        ]),
        h("div", { class: "aze-acts" }, [
          isOver(e) ? null : out("Google Calendar", googleCal(e), "sm"),
          isOver(e) ? null : btn("Apple / Outlook", "sm", function () { icsFile(e); }),
          btn("Share", "sm", function () { share(e); }, "share")
        ])
      ]));
      if (mayEdit(e)) M.box.appendChild(h("div", { class: "aze-mf" }, [
        S.me.isAdmin && !isOver(e) ? btn(e.banner ? "Remove banner" : "Make banner event", "sm l", async function (x) {
          var b = x.currentTarget; b.disabled = true;
          try { var r = await api("?id=" + e.id, { method: "PATCH", body: { banner: !e.banner } }); store(r.event); M.close(true); toast(r.event.banner ? "It's now a banner at the top of the dashboard." : "Banner removed. The event is still listed."); }
          catch (er) { b.disabled = false; toast(er.message, true); }
        }) : null,
        btn("Edit event", "sm pri", function () { M.close(true); editor(e); }, "edit")
      ]));
    }, e.name);
  }

  /* --------------------------------------------------------------- editor */
  var hostList = null;
  function hostPicker(current, onpick) {
    var el = h("div"), all = [];
    function chosen(x) {
      onpick(x);
      clear(el).appendChild(h("div", { class: "aze-picked" }, [x ? avatar(x) : null, h("div", null, [h("b", { text: x ? x.name : "Azora community" }), h("small", { text: x ? KIND[x.kind] : "Not tied to a group, church or business" })]), btn("Change", "sm", pick)]));
    }
    function pick() {
      var q = h("input", { class: "aze-in", type: "search", placeholder: "Search groups, churches, businesses", "aria-label": "Search hosts" });
      var opts = h("div", { class: "aze-opts" }, h("div", { style: "padding:13px;color:var(--dim)", text: "Loading…" }));
      clear(el).appendChild(h("div", { class: "aze-pick" }, [q, opts]));
      function draw() {
        var words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
        clear(opts);
        if (!words.length) opts.appendChild(h("button", { type: "button", class: "aze-opt", onclick: function () { chosen(null); } }, [h("span", { class: "aze-av", text: "A" }), "Azora community", h("small", { text: "No host" })]));
        var hit = all.filter(function (x) { var s = (x.name + " " + KIND[x.kind]).toLowerCase(); return words.every(function (w) { return s.indexOf(w) >= 0; }); });
        hit.forEach(function (x) { opts.appendChild(h("button", { type: "button", class: "aze-opt", onclick: function () { chosen(x); } }, [avatar(x), x.name, h("small", { text: KIND[x.kind] })])); });
        if (words.length && !hit.length) opts.appendChild(h("div", { style: "padding:13px;color:var(--dim)", text: "Nothing matches “" + q.value + "”." }));
      }
      q.addEventListener("input", draw);
      (hostList = hostList || api("?hosts=1").then(function (d) { return d.hosts; })).then(function (l) { all = l; draw(); })
        .catch(function (e) { hostList = null; clear(opts).appendChild(h("div", { class: "aze-err", text: e.message })); });
      if (el.isConnected) q.focus();
    }
    if (current === undefined) pick(); else chosen(current);
    return el;
  }

  function shrink(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//.test(file.type)) return reject(new Error("Choose a photo (JPG, PNG or WebP)."));
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.86));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("That photo couldn't be opened. Try a JPG or PNG.")); };
      img.src = url;
    });
  }

  // e = the event to edit; preset = { host } for a new one
  function editor(e, preset) {
    preset = preset || {};
    var isNew = !e, v = e || { name: "", description: "", type: "", city: "", venue: "", tickets: null, url: "", moreInfo: "", checkout: "", image: "", banner: false, host: preset.host };
    var s = e ? parts(e.date) : null, n = e && e.endsAt ? parts(e.endsAt) : null;
    var day = function (p) { return p ? p.year + "-" + p.month + "-" + p.day : ""; }, tm = function (p) { return p ? p.hour + ":" + p.minute : ""; };
    var host = v.host || null, image = v.image, dirty = false, uploading = false;
    function inp(attrs) { attrs.class = "aze-in"; return h("input", attrs); }
    var id = 0;
    function fld(label, input, hint) { var k = "aze-f" + (++id); if (input.tagName !== "DIV") input.id = k; return h("div", { class: "aze-f" }, [h("label", { for: k, text: label }), input, hint ? h("small", { text: hint }) : null]); }
    var F = {
      name: inp({ maxlength: 120, value: v.name, autocomplete: "off" }),
      sd: inp({ type: "date", value: day(s) }), st: inp({ type: "time", value: tm(s), "aria-label": "Start time" }),
      ed: inp({ type: "date", value: n && day(n) !== day(s) ? day(n) : "", "aria-label": "End date, if it's a different day" }), et: inp({ type: "time", value: tm(n), "aria-label": "End time" }),
      venue: inp({ maxlength: 160, value: v.venue, placeholder: "Name or street address" }), city: inp({ maxlength: 80, value: v.city, placeholder: "Wooster, OH" }),
      type: h("select", { class: "aze-in" }, [h("option", { value: "", text: "None" })].concat(S.types.map(function (t) { return h("option", { value: t, text: t }); }))),
      desc: h("textarea", { class: "aze-in", maxlength: 4000, value: v.description }),
      checkout: inp({ type: "url", value: v.checkout, placeholder: "https://" }), tickets: inp({ type: "number", min: 0, step: 1, inputmode: "numeric", value: v.tickets === null ? "" : v.tickets }),
      url: inp({ type: "url", value: v.url, placeholder: "https://" }), moreInfo: inp({ type: "url", value: v.moreInfo, placeholder: "https://" })
    };
    F.type.value = v.type;
    var ban = h("button", { type: "button", class: "aze-sw", role: "switch", "aria-label": "Banner event", "aria-checked": String(!!v.banner), onclick: function () { dirty = true; ban.setAttribute("aria-checked", String(ban.getAttribute("aria-checked") !== "true")); } });
    var err = h("div", { class: "aze-err", role: "alert" });

    modal(function (M) {
      M.guard = function () { return !dirty || confirm(isNew ? "Discard this event?" : "Discard your changes?"); };
      var photo = h("div", { class: "aze-photo" });
      var file = h("input", { type: "file", accept: "image/*", hidden: true, onchange: async function () {
        var x = file.files[0]; file.value = ""; if (!x) return;
        uploading = true; err.textContent = ""; drawPhoto();
        try {
          var data = await shrink(x);
          var r = await api("", { method: "POST", body: { action: "photo", data: data.split(",")[1], contentType: "image/jpeg" } });
          image = r.url; dirty = true;
        } catch (e2) { err.textContent = e2.message; }
        uploading = false; drawPhoto();
      } });
      function drawPhoto() {
        clear(photo);
        if (image && !uploading) photo.appendChild(h("img", { src: image, alt: "Event photo" }));
        var b = btn(uploading ? "Uploading…" : image ? "Change photo" : "Add a photo", "sm", function () { file.click(); });
        b.disabled = uploading;
        photo.appendChild(b);
        if (image && !uploading) photo.appendChild(btn("Remove", "sm", function () { image = ""; dirty = true; drawPhoto(); }));
        photo.appendChild(file);
      }
      drawPhoto();
      M.box.addEventListener("input", function () { dirty = true; });
      M.box.appendChild(h("div", { class: "aze-mh" }, [h("h3", { text: isNew ? "Add an event" : "Edit event" }), xbtn(M)]));
      M.box.appendChild(h("div", { class: "aze-mb" }, [
        fld("Event name", F.name),
        h("div", { class: "aze-f" }, [h("div", { class: "lb", text: "Hosted by" }), hostPicker(isNew && !preset.host ? undefined : v.host || null, function (x) { if (host !== x) dirty = dirty || !isNew; host = x; })]),
        fld("Starts", h("div", { class: "aze-dt" }, [F.sd, F.st])),
        fld("Ends (optional)", h("div", { class: "aze-dt" }, [F.ed, F.et]), "Skip the date if it ends the same night."),
        h("div", { class: "aze-g2" }, [fld("Place", F.venue), fld("City", F.city)]),
        fld("Description", F.desc),
        h("div", { class: "aze-f" }, [h("div", { class: "lb", text: "Photo" }), photo, h("small", { text: "A wide photo or flyer looks best." })]),
        S.types.length ? fld("Type", F.type) : null,
        S.me.isAdmin ? h("div", { class: "aze-row aze-f" }, [h("div", null, [h("b", { text: "Banner event" }), h("small", { text: "Shows big at the top of everyone's dashboard until it's over." })]), ban]) : null,
        h("details", { open: !!(v.checkout || v.url || v.moreInfo || v.tickets !== null) }, [h("summary", { text: "Tickets and links" }), h("div", null, [
          h("div", { class: "aze-g2" }, [fld("Ticket link", F.checkout), fld("Number of tickets", F.tickets, "0 shows it as sold out.")]),
          h("div", { class: "aze-g2" }, [fld("Event website", F.url), fld("More info link", F.moreInfo)])
        ])]),
        err
      ]));
      var save = btn(isNew ? "Add event" : "Save", "pri", async function () {
        err.textContent = "";
        function bad(m, el) { err.textContent = m; if (el) el.focus(); else err.scrollIntoView({ block: "nearest" }); }
        if (uploading) return bad("Wait for the photo to finish uploading.");
        if (!F.name.value.trim()) return bad("Give the event a name.", F.name);
        if (!F.sd.value) return bad("Pick the day it starts.", F.sd);
        if (!F.st.value) return bad("Pick the time it starts.", F.st);
        if (F.ed.value && !F.et.value) return bad("Pick the time it ends, or clear the end date.", F.et);
        var body = { name: F.name.value, description: F.desc.value, startDate: F.sd.value, startTime: F.st.value, endDate: F.ed.value, endTime: F.et.value, city: F.city.value, venue: F.venue.value,
          tickets: F.tickets.value, url: F.url.value, moreInfo: F.moreInfo.value, checkout: F.checkout.value, image: image, host: host ? { kind: host.kind, id: host.id } : null };
        if (S.types.length) body.type = F.type.value;
        if (S.me.isAdmin) body.banner = ban.getAttribute("aria-checked") === "true";
        save.disabled = true; save.textContent = "Saving…";
        try {
          var r = await api(isNew ? "" : "?id=" + e.id, { method: isNew ? "POST" : "PATCH", body: body });
          if (isNew) r.event.__new = true;
          store(r.event); M.close(true);
          toast(isNew ? "Event added. Everyone can see it now." : "Saved.");
          if (isOver(r.event) && isNew) toast("Added, but that date has already passed, so it's under Past events.");
        } catch (e2) { bad(e2.message); save.disabled = false; save.textContent = isNew ? "Add event" : "Save"; }
      });
      M.box.appendChild(h("div", { class: "aze-mf" }, [
        isNew ? null : btn("Delete", "danger l", async function (x) {
          if (!confirm("Delete “" + e.name + "”? This can't be undone.")) return;
          var b = x.currentTarget; b.disabled = true;
          try { await api("?id=" + e.id, { method: "DELETE" }); M.close(true); store(e, true); toast("Event deleted."); } catch (e2) { b.disabled = false; bad2(e2.message); }
        }),
        btn("Cancel", "", function () { M.close(); }), save
      ]));
      function bad2(m) { err.textContent = m; }
    }, isNew ? "Add an event" : "Edit event");
    F.name.focus();
  }

  /* ------------------------------------------------- who can add events */
  function openCreators() {
    modal(function (M) {
      var listEl = h("div", { class: "aze-people" }, h("div", { class: "aze-skel", style: "height:52px" }));
      var found = h("div", { class: "aze-people" }), q = h("input", { class: "aze-in", type: "search", placeholder: "Name or email", "aria-label": "Find a member" }), list = [];
      function person(p, action) { return h("div", { class: "aze-person" }, [avatar(p), h("div", null, [h("b", { text: p.name }), p.email ? h("small", { text: p.email }) : p.addedBy ? h("small", { text: "Added by " + p.addedBy }) : null]), action]); }
      function draw() {
        clear(listEl);
        if (!list.length) listEl.appendChild(h("p", { style: "color:var(--dim)", text: "Nobody yet. Only admins can add events right now." }));
        list.forEach(function (p) { listEl.appendChild(person(p, btn("Remove", "sm", function (x) { set(p, false, x.currentTarget); }))); });
      }
      async function set(p, allow, b) {
        b.disabled = true;
        try { list = (await api("", { method: "POST", body: { action: "creator", memberId: p.id, allow: allow } })).creators; draw(); toast(allow ? p.name + " can add events now." : p.name + " can't add events anymore."); if (allow) { q.value = ""; clear(found); } }
        catch (e) { b.disabled = false; toast(e.message, true); }
      }
      var t, seq = 0;
      q.addEventListener("input", function () {
        clearTimeout(t); var my = ++seq, s = q.value.trim();
        if (s.length < 2) return clear(found);
        t = setTimeout(async function () {
          try {
            var d = await api("?search=" + encodeURIComponent(s)); if (my !== seq) return;
            clear(found);
            if (!d.members.length) found.appendChild(h("p", { style: "color:var(--dim);padding:10px 0", text: "No members match “" + s + "”." }));
            d.members.forEach(function (p) { found.appendChild(person(p, p.allowed ? h("small", { text: "On the list" }) : btn("Allow", "sm pri", function (x) { set(p, true, x.currentTarget); }))); });
          } catch (e) { if (my === seq) clear(found).appendChild(h("div", { class: "aze-err", text: e.message })); }
        }, 250);
      });
      M.box.appendChild(h("div", { class: "aze-mh" }, [h("h3", { text: "Who can add events" }), xbtn(M)]));
      M.box.appendChild(h("div", { class: "aze-mb" }, [
        h("p", { style: "color:var(--silver)", text: "Admins can always add events. People you allow here can add events and change or delete their own. Only admins can make banner events." }),
        h("div", { class: "aze-f" }, [h("div", { class: "lb", text: "Allow someone" }), q, found]),
        h("div", { class: "aze-f" }, [h("div", { class: "lb", text: "On the list" }), listEl])
      ]));
      api("?creators=1").then(function (d) { list = d.creators; draw(); }).catch(function (e) { clear(listEl).appendChild(h("div", { class: "aze-err", text: e.message })); });
    }, "Who can add events");
  }

  /* ---------------------------------------------------------------- views */
  function card(e, opt) {
    opt = opt || {};
    var over = isOver(e);
    var line = [opt.day ? dayName(e.date) : f(e.date, { weekday: "short" }), hours(e)].join(", "), place = placeOf(e);
    var tags = [isOn(e) ? h("span", { class: "aze-tag on", text: "Happening now" }) : null,
      e.host && !opt.nohost ? h("span", { class: "aze-tag" }, [e.host.image ? h("img", { src: e.host.image, alt: "" }) : null, e.host.name]) : null,
      e.type && !opt.small ? h("span", { class: "aze-tag", text: e.type }) : null,
      e.banner && S.me.isAdmin && !over && !opt.small ? h("span", { class: "aze-tag ban", text: "Banner" }) : null].filter(Boolean);
    return h("article", { class: "aze-card" + (over ? " past" : "") }, [
      h("div", { class: "aze-date", "aria-hidden": "true" }, [h("small", { text: f(e.date, { month: "short" }) }), h("b", { text: f(e.date, { day: "numeric" }) })]),
      h("div", { style: "min-width:0" }, [h("h4", null, h("button", { type: "button", text: e.name, onclick: function () { open(e); } })), h("p", { class: "aze-line", text: line + (place ? " · " + place : "") }), tags.length ? h("div", { class: "aze-tags" }, tags) : null]),
      e.image ? h("img", { class: "aze-thumb", src: e.image, alt: "", loading: "lazy" }) : null
    ]);
  }
  function skeleton(el, n) { clear(el); for (var i = 0; i < n; i++) el.appendChild(h("div", { class: "aze-skel", style: "margin-bottom:10px" })); }

  function listView(el) {
    var st = { kind: "all", past: false };
    skeleton(el, 3);
    return function () {
      clear(el);
      el.appendChild(h("div", { class: "aze-head" }, [h("h2", { text: "Events" }), S.me.canCreate ? h("div", { class: "r" }, [S.me.isAdmin ? btn("Who can add events", "sm", openCreators) : null, btn("Add event", "sm pri", function () { editor(null); }, "plus")]) : null]));
      if (S.events === null) return el.appendChild(h("div", { class: "aze-empty" }, [h("p", { text: "Events couldn't load. " + S.error }), btn("Try again", "sm", retry)]));
      var pool = S.events.filter(function (e) { return isOver(e) === st.past; });
      if (st.past) pool.reverse();
      var kinds = ["group", "church", "business", "none"].filter(function (k) { return pool.some(function (e) { return (e.host ? e.host.kind : "none") === k; }); });
      if (st.kind !== "all" && kinds.indexOf(st.kind) < 0) st.kind = "all";
      var anyPast = S.events.some(isOver), again = function () { redrawOne(); };
      function chip(label, on, fn, cls) { return h("button", { type: "button", class: "aze-chip " + (cls || ""), "aria-pressed": String(on), text: label, onclick: fn }); }
      if (kinds.length > 1 || anyPast) el.appendChild(h("div", { class: "aze-filters" },
        (kinds.length > 1 ? [chip("All", st.kind === "all", function () { st.kind = "all"; again(); })].concat(kinds.map(function (k) { return chip(KINDS[k], st.kind === k, function () { st.kind = k; again(); }); })) : [])
          .concat(anyPast ? [chip("Past events", st.past, function () { st.past = !st.past; again(); }, "past")] : [])));
      var show = pool.filter(function (e) { return st.kind === "all" || (e.host ? e.host.kind : "none") === st.kind; });
      if (!show.length) return el.appendChild(h("div", { class: "aze-empty" }, [h("p", { text: st.past ? "No past events." : "No events coming up yet." }), S.me.canCreate && !st.past ? btn("Add the first one", "sm pri", function () { editor(null); }) : null]));
      var box = h("div", { class: "aze-list" }), month = "";
      show.forEach(function (e) {
        var m = f(e.date, { month: "long", year: "numeric" });
        if (m !== month) { month = m; box.appendChild(h("h3", { class: "aze-month", text: m })); }
        box.appendChild(card(e));
      });
      el.appendChild(box);
      function redrawOne() { var v = views.filter(function (x) { return x.el === el; })[0]; if (v) v.draw(); }
    };
  }
  function retry() { loading = null; load(); }

  function bannerView(el) {
    var at = 0;
    el.hidden = true;
    return function draw() {
      var AF = window.AzoraFeatures;
      var list = AF && AF.blocked("event-list") ? [] : upcoming().filter(function (e) { return e.banner; });
      clear(el); el.hidden = !list.length;
      if (!list.length) return;
      at = Math.min(at, list.length - 1);
      var e = list[at], place = placeOf(e);
      el.appendChild(h("section", { class: "aze-ban" + (e.image ? "" : " noimg"), "aria-label": "Featured event" }, [
        h("div", { class: "tx" }, [
          h("div", { class: "when", text: isOn(e) ? "Happening now, " + hours(e) : dayName(e.date) + ", " + hours(e) }),
          h("h2", { text: e.name }),
          h("p", { class: "aze-line", text: [place, e.host ? "Hosted by " + e.host.name : ""].filter(Boolean).join(" · ") }),
          h("div", { class: "btns" }, [e.checkout && e.tickets !== 0 ? out("Get tickets", e.checkout, "pri") : null, btn("See details", e.checkout && e.tickets !== 0 ? "" : "pri", function () { open(e); })])
        ]),
        e.image ? h("div", { class: "pic" }, h("img", { src: e.image, alt: "" })) : null
      ]));
      if (list.length > 1) el.appendChild(h("div", { class: "aze-dots" }, list.map(function (x, i) { return h("button", { type: "button", "aria-label": x.name, "aria-current": String(i === at), onclick: function () { at = i; draw(); el.querySelectorAll(".aze-dots button")[i].focus(); } }, h("i")); })));
    };
  }

  function nextView(el) {
    var n = Number(el.getAttribute("data-limit")) || 3;
    skeleton(el, 2);
    return function () {
      var list = upcoming(), banners = list.filter(function (e) { return e.banner; });
      // the banner already shows these right above
      if (el.hasAttribute("data-skip-banner")) list = list.filter(function (e) { return !e.banner; });
      clear(el);
      el.appendChild(h("div", { class: "aze-head" }, [h("h3", { text: "Upcoming events" }), h("div", { class: "r" }, [S.me.canCreate ? btn("Add event", "sm", function () { editor(null); }, "plus") : null, list.length || banners.length ? btn("See all", "sm", function () { document.dispatchEvent(new CustomEvent("azora:go", { detail: "events" })); }) : null])]));
      if (!list.length) return el.appendChild(h("div", { class: "aze-empty", text: S.events === null ? "Events couldn't load. Refresh to try again." : banners.length ? "That's the only thing on the calendar right now." : "No events coming up yet." }));
      el.appendChild(h("div", { class: "aze-list" }, list.slice(0, n).map(function (e) { return card(e, { day: true, small: true }); })));
    };
  }

  // On a group, church or business page. Stays out of the way when it has no events.
  function hostView(el) {
    var kind = el.getAttribute("data-kind"), slug = (el.getAttribute("data-slug") || "").toLowerCase();
    el.hidden = true;
    return function () {
      var list = upcoming().filter(function (e) { return e.host && e.host.kind === kind && e.host.slug.toLowerCase() === slug; });
      clear(el); el.hidden = !list.length && !S.me.canCreate;
      if (el.hidden) return;
      el.appendChild(h("div", { class: "aze-hostsec" }, [
        h("div", { class: "aze-head" }, [h("h3", { text: "Upcoming events" }), S.me.canCreate ? btn("Add event", "sm", async function (x) {
          var b = x.currentTarget; b.disabled = true;
          try { var all = await (hostList = hostList || api("?hosts=1").then(function (d) { return d.hosts; })); editor(null, { host: all.filter(function (y) { return y.kind === kind && y.slug.toLowerCase() === slug; })[0] }); }
          catch (e) { hostList = null; toast(e.message, true); }
          b.disabled = false;
        }, "plus") : null]),
        list.length ? h("div", { class: "aze-list" }, list.map(function (e) { return card(e, { day: true, nohost: true }); })) : h("div", { class: "aze-empty", text: "No events listed here yet. Only people who can add events see this." })
      ]));
    };
  }

  /* ----------------------------------------------------------------- boot */
  var VIEWS = { list: listView, banner: bannerView, next: nextView, host: hostView };
  function mount(el) {
    var make = VIEWS[el.getAttribute("data-azora-events") || "list"];
    if (!make || el.__aze) return;
    el.__aze = true;
    if (!document.getElementById("aze-css")) document.head.appendChild(h("style", { id: "aze-css", text: CSS }));
    el.classList.add("aze");
    var mode = el.getAttribute("data-azora-events"), AF = window.AzoraFeatures;
    var go = function () {
      if (AF && AF.blocked("event-list")) { if (mode === "list") clear(el).appendChild(AF.placeholder("event-list")); else el.hidden = true; return; }
      var v = { el: el, draw: make(el) };
      views.push(v);
      if (S.events !== null || S.error) { v.drawn = true; v.draw(); }
      load().then(deepLink);
    };
    AF ? AF.ready.then(go) : go();
  }
  var linked = false;
  function deepLink() {
    if (linked) return; linked = true;
    var m = /^#event\/(.+)$/.exec(window.__azoraHash || location.hash); if (!m) return;
    var e = (S.events || []).filter(function (x) { return x.slug === decodeURIComponent(m[1]); })[0];
    if (e) open(e); else if (S.events) toast("That event isn't listed anymore.");
  }
  function boot() {
    // group, church and business pages: add the section under the page's details
    var at = window.__azoraEventHost, page = document.querySelector('[data-azora="page"]');
    if (at && page && !document.querySelector('[data-azora-events="host"]')) page.insertAdjacentElement("afterend", h("div", { "data-azora-events": "host", "data-kind": at.kind, "data-slug": page.getAttribute("data-slug") || at.slug }));
    [].forEach.call(document.querySelectorAll("[data-azora-events]"), mount);
  }
  window.AzoraEvents = { mount: mount, openCreators: function () { return load().then(openCreators); }, add: function () { return load().then(function () { if (S.me.canCreate) editor(null); }); }, refresh: retry };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
