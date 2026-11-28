/*!
 * Azora homepage feature cards: "Explore Azora" (available now) + "Coming soon".
 *   <div data-azora-showcase></div>
 *   <script src="https://YOUR-PROJECT.vercel.app/azora-showcase.js" defer></script>
 *
 * Optional on the <div>:
 *   data-login="/log-in"   where logged-out visitors go when a card links into /app/\u2026
 *   data-only="live"       show just one section ("live" or "soon")
 *
 * Everyone sees the cards. Admins also get add / edit / move / hide controls
 * right on the page (the API checks the admin plan on every change).
 */
(function () {
  "use strict";
  if (window.AzoraShowcase) return;
  window.AzoraShowcase = true;

  var SCRIPT = document.currentScript;
  var API = ((SCRIPT && SCRIPT.getAttribute("data-api")) ||
    (SCRIPT && SCRIPT.src ? new URL(SCRIPT.src).origin : "")).replace(/\/$/, "");
  var ADMIN_PLAN = "pln_administrator-jz1ge0dzd";

  /* -------------------------------------------------------------- icons */
  var P = {
    store: '<path d="M3 9l1.5-5h15L21 9M3 9h18M3 9v1a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9M5 12.5V20h14v-7.5M10 20v-5h4v5"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9.5" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.4c.6-.3 1.3-.4 2-.4 2.5 0 4 1.8 4 4.5"/>',
    church: '<path d="M12 2v4M10 4h4M6 21V11l6-5 6 5v10M3 21h18M10 21v-4a2 2 0 0 1 4 0v4"/>',
    audio: '<path d="M3 12h1M7 9v6M11 6v12M15 9v6M19 11v2M21 12h0"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M9 10h6M9 13.5h4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2M14 14h2M8 17.5h2"/>',
    map: '<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4zM9 4v13.5M15 6.5V20"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 5V5L7 10H4a1 1 0 0 0-1 1zM17 8a5 5 0 0 1 0 8M20 5a9 9 0 0 1 0 14"/>',
    book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
    lightbulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>',
    star: '<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    briefcase: '<rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2.5 12.5h19"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    sparkle: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.5 2.6 3.8 6 3.8 9.5s-1.3 6.9-3.8 9.5c-2.5-2.6-3.8-6-3.8-9.5S9.5 5.1 12 2.5z"/>',
    graduation: '<path d="M22 9 12 4 2 9l10 5 10-5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a3 3 0 0 1 4.2 0L21 9M21 3l1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>',
  };
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function icon(name, size) {
    var s = document.createElement("span");
    s.className = "azs-ic";
    s.innerHTML = '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.sparkle) + "</svg>";
    return s;
  }

  /* ---------------------------------------------------------------- css */
  var CSS = `
.azs, .azs *, .azs-ov, .azs-ov *, .azs-toast { box-sizing:border-box; }
.azs, .azs-ov, .azs-toast { --line:rgba(139,108,255,.2); --line2:rgba(139,108,255,.38); --panel:#0b0a14; --panel2:#100e1c; --panel3:#171528;
  --text:#f4f3fb; --silver:#b9b7c9; --dim:#8d8aa3; --faint:#5f5c75; --violet:#a78bfa; --purple:#8b6cff; --amber:#ffbf47;
  --grad:linear-gradient(135deg,#8b6cff 0%,#4f7dff 100%); }
.azs { color:var(--text); width:100%; max-width:1120px; margin:0 auto; padding:0 24px; text-align:left; line-height:1.55; -webkit-font-smoothing:antialiased; }
:where(.azs, .azs-ov) :is(button, input, textarea, select) { font:inherit; color:inherit; text-transform:inherit; letter-spacing:inherit; }
:where(.azs, .azs-ov) button { cursor:pointer; border:0; background:none; padding:0; }
:where(.azs, .azs-ov) :is(h2,h3,p) { margin:0; padding:0; }
.azs a { color:inherit; text-decoration:none; }
.azs-ic { display:inline-flex; }

.azs-sec { padding:48px 0 64px; }
.azs-head { display:flex; align-items:flex-end; justify-content:space-between; gap:24px; margin-bottom:32px; flex-wrap:wrap; position:relative; }
.azs-kicker { font-size:12px; font-weight:700; letter-spacing:.18em; text-transform:uppercase; color:var(--purple); margin-bottom:10px; }
.azs-head h2 { font-size:clamp(28px,4vw,40px); font-weight:750; letter-spacing:-.025em; line-height:1.1; }
.azs-head p { color:var(--dim); max-width:380px; font-size:15px; }
.azs-head.stack { display:block; }
.azs-head.stack p { margin-top:16px; max-width:420px; }

.azs-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }
.azs-card { position:relative; display:flex; flex-direction:column; background:linear-gradient(180deg,var(--panel2),var(--panel)); border:1px solid var(--line);
  border-radius:22px; padding:26px; overflow:hidden; transition:border-color .25s, transform .25s; min-width:0; }
.azs-card::before { content:""; position:absolute; inset:0 0 auto 0; height:1px; background:linear-gradient(90deg,transparent,rgba(167,139,250,.6),transparent); }
a.azs-card:hover { border-color:var(--line2); transform:translateY(-3px); }
.azs-icon { width:46px; height:46px; border-radius:13px; display:grid; place-items:center; margin-bottom:22px; background:rgba(139,108,255,.12); border:1px solid var(--line); color:var(--violet); flex:none; }
.azs-card h3 { font-size:19px; font-weight:750; letter-spacing:-.01em; line-height:1.25; margin-bottom:8px; }
.azs-card p { color:var(--silver); font-size:15px; white-space:pre-line; }
.azs-more { margin-top:auto; padding-top:20px; display:inline-flex; align-items:center; gap:8px; font-size:14px; font-weight:700; color:var(--violet); }
.azs-more svg { width:15px; height:15px; transition:transform .2s; }
a.azs-card:hover .azs-more svg { transform:translateX(3px); }
.azs-badge { position:absolute; top:22px; right:22px; padding:4px 10px; border-radius:999px; font-size:11.5px; font-weight:700; letter-spacing:.06em; color:#fff; background:var(--grad); box-shadow:0 6px 20px -6px rgba(79,125,255,.8); }

.azs-card.wide { grid-column:1/-1; flex-direction:row; align-items:center; gap:24px; padding:28px 30px; }
.azs-card.wide .azs-icon { margin:0; }
.azs-card.wide .azs-wtext { flex:1; min-width:0; }
.azs-card.wide h3 { font-size:22px; }
.azs-card.wide .azs-badge { position:static; display:inline-block; margin:0 0 8px; }
.azs-pillbtn { flex:none; display:inline-flex; align-items:center; gap:10px; padding:13px 22px; border-radius:999px; border:1px solid var(--line2); background:rgba(139,108,255,.06);
  font-weight:700; font-size:14.5px; color:var(--text); transition:background .2s, border-color .2s; white-space:nowrap; }
.azs-pillbtn svg { width:15px; height:15px; transition:transform .2s; }
a.azs-card:hover .azs-pillbtn { background:rgba(139,108,255,.16); border-color:var(--violet); }
a.azs-card:hover .azs-pillbtn svg { transform:translateX(3px); }

.azs-soon .azs-card { border-style:dashed; background:var(--panel); padding:24px; }
.azs-soon .azs-icon { width:42px; height:42px; margin-bottom:18px; opacity:.8; }
.azs-soon .azs-card h3 { font-size:17px; color:var(--silver); padding-right:52px; }
.azs-soon .azs-card p { font-size:14px; color:var(--dim); }
.azs-pill { position:absolute; top:20px; right:20px; font-size:11px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--violet); border:1px solid var(--line); padding:4px 9px; border-radius:999px; }

/* admin */
.azs-adminbar { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin:28px 0 4px; padding:12px 14px 12px 18px; border-radius:16px;
  background:rgba(255,191,71,.06); border:1px solid rgba(255,191,71,.28); color:#ffe2a8; font-size:14px; }
.azs-adminbar .row { display:flex; gap:8px; flex-wrap:wrap; }
.azs-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; height:40px; padding:0 16px; border-radius:12px; font-weight:650; font-size:14px;
  background:var(--panel3); border:1px solid rgba(255,255,255,.12) !important; color:#fff; white-space:nowrap; transition:background .15s, filter .15s; }
.azs-btn:hover { background:#211e38; }
.azs-btn.p { background:var(--grad); border-color:transparent !important; box-shadow:0 12px 30px -12px rgba(84,104,255,.85); }
.azs-btn.p:hover { filter:brightness(1.1); }
.azs-btn.ghost { background:none; border-color:transparent !important; color:var(--silver); }
.azs-btn.danger { background:rgba(255,93,122,.12); border-color:rgba(255,93,122,.35) !important; color:#ff8fa3; margin-right:auto; }
.azs-btn.sm { height:32px; padding:0 11px; font-size:12.5px; border-radius:9px; }
.azs-btn[disabled] { opacity:.5; pointer-events:none; }
.azs-tools { position:absolute; top:10px; right:10px; z-index:3; display:flex; gap:3px; padding:4px; border-radius:11px; background:rgba(0,0,0,.72);
  backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,.14); }
.azs-tools button { width:30px; height:30px; border-radius:8px; color:#dfe2ea; font-size:14px; display:flex; align-items:center; justify-content:center; }
.azs-tools button:hover { background:rgba(255,255,255,.14); }
.azs-tools button[disabled] { opacity:.3; pointer-events:none; }
.azs-admin .azs-card:not(.wide) .azs-badge, .azs-admin .azs-soon .azs-pill { top:14px; left:14px; right:auto; }
.azs-admin .azs-card:not(.wide) .azs-icon { margin-top:22px; }
.azs-admin .azs-card.wide .azs-tools { top:12px; }
.azs-card.is-hidden { opacity:.5; border-style:dashed; }
.azs-hflag { position:absolute; bottom:14px; right:14px; z-index:2; font-size:10.5px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; padding:3px 7px; border-radius:6px;
  background:rgba(0,0,0,.7); color:var(--amber); border:1px solid rgba(255,191,71,.4); }
.azs-headedit { position:absolute; top:-6px; right:0; }
.azs-empty { grid-column:1/-1; text-align:center; padding:40px 20px; border:1px dashed var(--line2); border-radius:20px; color:var(--dim); font-size:14.5px; }
.azs-skel { height:230px; border-radius:22px; border:1px solid var(--line); background:linear-gradient(90deg,var(--panel) 0%,#14121f 50%,var(--panel) 100%); background-size:200% 100%; animation:azs-sh 1.2s infinite; }
@keyframes azs-sh { to { background-position:-200% 0; } }

/* editor */
.azs-ov { position:fixed; inset:0; z-index:2147483000; background:rgba(0,0,0,.72); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px); display:flex; align-items:flex-start; justify-content:center;
  padding:5vh 14px; overflow-y:auto; font-size:15px; line-height:1.5; color:var(--text); text-transform:none; letter-spacing:normal; }
.azs-modal { width:100%; max-width:580px; background:#0a0911; border:1px solid var(--line2); border-radius:20px; box-shadow:0 40px 120px -30px rgba(84,104,255,.45); text-align:left; }
.azs-mh { display:flex; justify-content:space-between; align-items:center; padding:18px 22px; border-bottom:1px solid rgba(255,255,255,.07); }
.azs-mh h3 { font-size:17px; font-weight:700; }
.azs-x { width:32px; height:32px; border-radius:8px; color:var(--dim); font-size:22px; line-height:1; }
.azs-x:hover { background:rgba(255,255,255,.07); color:#fff; }
.azs-mb { padding:20px 22px; display:flex; flex-direction:column; gap:16px; }
.azs-mf { padding:14px 22px; border-top:1px solid rgba(255,255,255,.07); display:flex; gap:10px; justify-content:flex-end; align-items:center; flex-wrap:wrap; }
.azs-label { font-size:13px; font-weight:600; color:var(--silver); margin-bottom:7px; display:flex; justify-content:space-between; gap:10px; }
.azs-label span { color:var(--faint); font-weight:400; }
.azs-input, .azs-ta { width:100%; background:#06050c; border:1px solid rgba(255,255,255,.13); border-radius:12px; padding:0 14px; outline:none; font-size:15px; transition:border-color .15s, box-shadow .15s; }
.azs-input { height:46px; }
.azs-ta { padding:11px 14px; min-height:84px; resize:vertical; line-height:1.5; }
.azs-input:focus, .azs-ta:focus { border-color:rgba(139,108,255,.7); box-shadow:0 0 0 4px rgba(124,77,255,.13); }
.azs-two { display:grid; grid-template-columns:1fr 1.4fr; gap:12px; }
.azs-seg { display:grid; grid-template-columns:1fr 1fr; gap:6px; padding:5px; border-radius:14px; background:#06050c; border:1px solid rgba(255,255,255,.1); }
.azs-seg button { height:40px; border-radius:10px; font-weight:650; font-size:14px; color:var(--dim); }
.azs-seg button.on { background:var(--grad); color:#fff; }
.azs-icons { display:grid; grid-template-columns:repeat(auto-fill, minmax(44px, 1fr)); gap:6px; }
.azs-icons button { height:44px; border-radius:11px; display:grid; place-items:center; color:var(--silver); background:#06050c; border:1px solid rgba(255,255,255,.08) !important; }
.azs-icons button:hover { color:#fff; border-color:rgba(139,108,255,.5) !important; }
.azs-icons button.on { color:#fff; background:rgba(139,108,255,.25); border-color:var(--violet) !important; box-shadow:0 0 0 3px rgba(124,77,255,.2); }
.azs-hint { color:var(--faint); font-size:12.5px; margin-top:6px; }
.azs-check { display:flex; gap:10px; align-items:center; font-size:14px; color:var(--silver); cursor:pointer; }
.azs-check input { width:17px; height:17px; accent-color:#8b6cff; }
.azs-err { color:#ff9cae; font-size:13.5px; background:rgba(255,93,122,.08); border:1px solid rgba(255,93,122,.25); border-radius:10px; padding:10px 12px; }
.azs-err:empty { display:none; }
.azs-toast { position:fixed; left:50%; bottom:26px; transform:translateX(-50%); z-index:2147483200; background:#14121f; border:1px solid rgba(255,255,255,.14); color:#fff;
  padding:11px 16px; border-radius:12px; font-size:14px; box-shadow:0 20px 50px -10px rgba(0,0,0,.8); max-width:calc(100vw - 32px); }
.azs-toast.err { border-color:rgba(255,93,122,.5); }

@media (max-width:960px) { .azs-grid { grid-template-columns:1fr 1fr; } }
@media (max-width:640px) {
  .azs { padding:0 18px; }
  .azs-grid { grid-template-columns:1fr; }
  .azs-card.wide { flex-direction:column; align-items:flex-start; gap:16px; padding:24px; }
  .azs-two { grid-template-columns:1fr; }
}
`;

  /* ------------------------------------------------------------ helpers */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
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
  var tt;
  function toast(msg, err) {
    var o = document.querySelector(".azs-toast"); if (o) o.remove();
    var t = h("div", { class: "azs-toast" + (err ? " err" : ""), text: msg, role: "status" });
    document.body.appendChild(t);
    clearTimeout(tt); tt = setTimeout(function () { t.remove(); }, 3400);
  }
  function memberstack() {
    return new Promise(function (resolve) {
      var t0 = Date.now();
      (function poll() {
        if (window.$memberstackDom) return resolve(window.$memberstackDom);
        if (Date.now() - t0 > 5000) return resolve(null);
        setTimeout(poll, 100);
      })();
    });
  }
  async function currentMember() {
    var ms = await memberstack();
    if (!ms) return null;
    try { var r = await ms.getCurrentMember(); return (r && r.data) || null; } catch (e) { return null; }
  }
  function isAdmin(m) {
    return !!(m && (m.planConnections || []).some(function (p) {
      return (p.planId === ADMIN_PLAN || (p.plan && p.plan.id === ADMIN_PLAN)) && ["ACTIVE", "TRIALING", "PAST_DUE"].indexOf(String(p.status || "ACTIVE").toUpperCase()) > -1;
    }));
  }
  async function api(path, opts) {
    opts = opts || {};
    var headers = { "Content-Type": "application/json" };
    if (opts.auth) {
      var ms = await memberstack(), t = null;
      try { t = ms ? await ms.getMemberCookie() : null; } catch (e) {}
      if (t) headers.Authorization = "Bearer " + t;
    }
    var r = await fetch(API + path, { method: opts.method || "GET", headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined, cache: opts.auth ? "no-store" : "default" });
    var data = {};
    try { data = await r.json(); } catch (e) {}
    if (!r.ok) { var err = new Error(data.error || "Something went wrong. Please try again."); err.status = r.status; throw err; }
    return data;
  }
  function modal(title, body, foot) {
    var prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    var ov = h("div", { class: "azs-ov" }, h("div", { class: "azs-modal", role: "dialog", "aria-modal": "true", "aria-label": title }, [
      h("div", { class: "azs-mh" }, [h("h3", { text: title }), h("button", { class: "azs-x", type: "button", "aria-label": "Close", text: "\u00d7", onclick: function () { close(); } })]),
      h("div", { class: "azs-mb" }, body),
      h("div", { class: "azs-mf" }, foot),
    ]));
    function key(e) { if (e.key === "Escape") close(); }
    function close() { ov.remove(); document.removeEventListener("keydown", key); document.documentElement.style.overflow = prev; }
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(ov);
    return close;
  }
  function field(label, hint, input, note) {
    return h("div", null, [h("div", { class: "azs-label" }, [label, hint ? h("span", { text: hint }) : null]), input, note ? h("div", { class: "azs-hint", text: note }) : null]);
  }

  /* -------------------------------------------------------------- state */
  var S = { data: null, admin: false, member: null, icons: Object.keys(P) };
  var roots = [], opts = {}; // one or more containers (e.g. Explore near the top, Coming soon further down)

  // Logged-out visitors clicking into the app go to log in first, then come back.
  function hrefFor(link) {
    if (!link) return null;
    if (!S.member && /^\/app\//.test(link)) return (opts.login || "/log-in") + "?redirect=" + encodeURIComponent(link);
    return link;
  }
  function external(link) { return /^https?:\/\//i.test(link) && link.indexOf(location.host) === -1; }

  /* ------------------------------------------------------------- render */
  function liveCard(c, i, list) {
    var href = hrefFor(c.link);
    var attrs = { class: "azs-card" + (c.wide ? " wide" : "") + (c.hidden ? " is-hidden" : "") };
    if (href && !S.admin) { attrs.href = href; if (external(c.link)) { attrs.target = "_blank"; attrs.rel = "noopener"; } }
    var tag = href && !S.admin ? "a" : "div";
    var el;
    if (c.wide) {
      el = h(tag, attrs, [
        h("div", { class: "azs-icon" }, icon(c.icon)),
        h("div", { class: "azs-wtext" }, [c.badge ? h("span", { class: "azs-badge", text: c.badge }) : null, h("h3", { text: c.title }), c.description ? h("p", { text: c.description }) : null]),
        c.linkLabel && c.link ? h("span", { class: "azs-pillbtn", html: escapeText(c.linkLabel) + " " + ARROW }) : null,
      ]);
    } else {
      el = h(tag, attrs, [
        c.badge ? h("span", { class: "azs-badge", text: c.badge }) : null,
        h("div", { class: "azs-icon" }, icon(c.icon)),
        h("h3", { text: c.title }),
        c.description ? h("p", { text: c.description }) : null,
        c.linkLabel && c.link ? h("span", { class: "azs-more", html: escapeText(c.linkLabel) + " " + ARROW }) : null,
      ]);
    }
    if (S.admin) addTools(el, c, i, list, "live");
    return el;
  }
  function soonCard(c, i, list) {
    var el = h("div", { class: "azs-card" + (c.hidden ? " is-hidden" : "") }, [
      h("span", { class: "azs-pill", text: c.badge || "Soon" }),
      h("div", { class: "azs-icon" }, icon(c.icon, 20)),
      h("h3", { text: c.title }),
      c.description ? h("p", { text: c.description }) : null,
    ]);
    if (S.admin) addTools(el, c, i, list, "soon");
    return el;
  }
  function escapeText(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function addTools(el, c, i, list, section) {
    if (c.hidden) el.appendChild(h("span", { class: "azs-hflag", text: "Hidden" }));
    el.appendChild(h("div", { class: "azs-tools" }, [
      h("button", { type: "button", title: "Move earlier", "aria-label": "Move earlier", disabled: i === 0 ? true : null, text: "\u2190", onclick: function () { move(section, i, -1); } }),
      h("button", { type: "button", title: "Move later", "aria-label": "Move later", disabled: i === list.length - 1 ? true : null, text: "\u2192", onclick: function () { move(section, i, 1); } }),
      h("button", { type: "button", title: "Edit", "aria-label": "Edit", text: "\u270e", onclick: function () { editor(c); } }),
      h("button", { type: "button", title: c.hidden ? "Show on homepage" : "Hide from homepage", "aria-label": c.hidden ? "Show" : "Hide", text: c.hidden ? "\u25c9" : "\u25cc", onclick: function () { save(c.id, { hidden: !c.hidden }, c.hidden ? "Showing on the homepage." : "Hidden from visitors."); } }),
    ]));
  }
  function head(kind, hd) {
    var k = hd[kind + "Kicker"], t = hd[kind + "Title"], p = hd[kind + "Text"];
    return h("div", { class: "azs-head" + (kind === "live" ? " stack" : "") }, [
      h("div", null, [k ? h("div", { class: "azs-kicker", text: k }) : null, h("h2", { text: t })]),
      p ? h("p", { text: p }) : null,
      S.admin ? h("button", { class: "azs-btn sm azs-headedit", type: "button", text: "\u270e Edit heading", onclick: function () { headingEditor(kind); } }) : null,
    ]);
  }
  function render() { roots.forEach(function (r, i) { renderInto(r, i === 0); }); }
  function renderInto(root, first) {
    var d = S.data, only = root.getAttribute("data-only") || "";
    clear(root);
    root.classList.toggle("azs-admin", S.admin);
    if (S.admin && first) {
      root.appendChild(h("div", { class: "azs-adminbar" }, [
        h("span", { text: "Admin: you're editing the homepage feature cards. Visitors see changes within about a minute." }),
        h("div", { class: "row" }, [
          h("button", { class: "azs-btn p sm", type: "button", text: "+ Available feature", onclick: function () { editor(null, "live"); } }),
          h("button", { class: "azs-btn sm", type: "button", text: "+ Coming soon", onclick: function () { editor(null, "soon"); } }),
        ]),
      ]));
    }
    if (only !== "soon" && (d.live.length || S.admin)) {
      var g1 = h("div", { class: "azs-grid" });
      d.live.forEach(function (c, i) { g1.appendChild(liveCard(c, i, d.live)); });
      if (!d.live.length) g1.appendChild(h("div", { class: "azs-empty", text: "No available features yet. Add one above." }));
      root.appendChild(h("section", { class: "azs-sec azs-live", id: "azw-explore" }, [head("live", d.headings), g1]));
    }
    if (only !== "live" && (d.soon.length || S.admin)) {
      var g2 = h("div", { class: "azs-grid" });
      d.soon.forEach(function (c, i) { g2.appendChild(soonCard(c, i, d.soon)); });
      if (!d.soon.length) g2.appendChild(h("div", { class: "azs-empty", text: "Nothing coming soon right now. Visitors won't see this section until you add something." }));
      root.appendChild(h("section", { class: "azs-sec azs-soon" }, [head("soon", d.headings), g2]));
    }
  }

  /* ------------------------------------------------------------- admin */
  async function reload() {
    S.data = await api("/api/showcase?admin=1", { auth: true });
    if (S.data.icons) S.icons = S.data.icons.filter(function (k) { return P[k]; });
    render();
  }
  async function save(id, body, msg) {
    try { await api("/api/showcase?id=" + id, { method: "PATCH", auth: true, body: body }); await reload(); if (msg) toast(msg); }
    catch (e) { toast(e.message, true); }
  }
  async function move(section, i, dir) {
    var list = S.data[section].slice(), j = i + dir;
    if (j < 0 || j >= list.length) return;
    var t = list[i]; list[i] = list[j]; list[j] = t;
    S.data[section] = list; render();
    try { await api("/api/showcase", { method: "POST", auth: true, body: { action: "reorder", section: section, ids: list.map(function (c) { return c.id; }) } }); }
    catch (e) { toast(e.message, true); reload(); }
  }

  function editor(card, section) {
    var c = card || { section: section || "live", icon: section === "soon" ? "calendar" : "sparkle", title: "", description: "", linkLabel: "", link: "", badge: "", wide: false, hidden: false };
    var st = { section: c.section, icon: c.icon };
    var err = h("div", { class: "azs-err", role: "alert" });

    var segLive = h("button", { type: "button", text: "Available now" }), segSoon = h("button", { type: "button", text: "Coming soon" });
    function paintSeg() {
      segLive.classList.toggle("on", st.section === "live"); segSoon.classList.toggle("on", st.section === "soon");
      liveOnly.forEach(function (n) { n.style.display = st.section === "live" ? "" : "none"; });
      badgeIn.placeholder = st.section === "soon" ? "Soon" : "e.g. New";
    }
    segLive.onclick = function () { st.section = "live"; paintSeg(); };
    segSoon.onclick = function () { st.section = "soon"; paintSeg(); };

    var iconGrid = h("div", { class: "azs-icons", role: "radiogroup", "aria-label": "Icon" });
    S.icons.forEach(function (k) {
      var b = h("button", { type: "button", title: k, "aria-label": k, role: "radio" }, icon(k, 20));
      if (k === st.icon) b.classList.add("on");
      b.onclick = function () { st.icon = k; Array.prototype.forEach.call(iconGrid.children, function (x) { x.classList.remove("on"); }); b.classList.add("on"); };
      iconGrid.appendChild(b);
    });

    var titleIn = h("input", { class: "azs-input", maxlength: "60", value: c.title, placeholder: "e.g. Business maps" });
    var descIn = h("textarea", { class: "azs-ta", maxlength: "300", placeholder: "One or two short sentences about it." }); descIn.value = c.description || "";
    var labelIn = h("input", { class: "azs-input", maxlength: "40", value: c.linkLabel, placeholder: "e.g. Open the map" });
    var linkIn = h("input", { class: "azs-input", maxlength: "500", value: c.link, placeholder: "/forums  or  /app/dash#groups" });
    var badgeIn = h("input", { class: "azs-input", maxlength: "20", value: c.badge });
    var wideIn = h("input", { type: "checkbox" }); wideIn.checked = !!c.wide;
    var hiddenIn = h("input", { type: "checkbox" }); hiddenIn.checked = !!c.hidden;

    var linkRow = h("div", { class: "azs-two" }, [field("Button text", "optional", labelIn), field("Link", "optional", linkIn)]);
    var linkHint = h("div", { class: "azs-hint", text: "A page on your site (/forums, /app/dash#groups) or a full web address. Logged-out visitors who click a link into /app/ are asked to log in first." });
    var wideRow = h("label", { class: "azs-check" }, [wideIn, "Full-width banner (like the Forums card)"]);
    var liveOnly = [h("div", null, [linkRow, linkHint]), wideRow];

    var saveBtn = h("button", { class: "azs-btn p", type: "button", text: card ? "Save changes" : "Add card" });
    var foot = [
      card ? h("button", { class: "azs-btn danger", type: "button", text: "Remove", onclick: async function () {
        if (!confirm("Remove \u201c" + c.title + "\u201d from the homepage? This can't be undone. (To keep it for later, hide it instead.)")) return;
        try { await api("/api/showcase?id=" + c.id, { method: "DELETE", auth: true }); close(); await reload(); toast("Removed."); } catch (e) { err.textContent = e.message; }
      } }) : null,
      h("button", { class: "azs-btn ghost", type: "button", text: "Cancel", onclick: function () { close(); } }),
      saveBtn,
    ];
    var close = modal(card ? "Edit feature card" : (st.section === "soon" ? "Add a coming-soon feature" : "Add an available feature"), [
      field("Section", null, h("div", { class: "azs-seg" }, [segLive, segSoon]), card ? "Launching something? Switch it to Available now and give it a link." : null),
      field("Icon", null, iconGrid),
      field("Title", null, titleIn),
      field("Description", "optional", descIn),
      liveOnly[0],
      field("Badge", "optional", badgeIn, "A small tag in the corner, like New or Beta. Coming-soon cards show Soon if you leave it blank."),
      liveOnly[1],
      h("label", { class: "azs-check" }, [hiddenIn, "Hide from visitors (admins still see it)"]),
      err,
    ], foot);
    paintSeg();
    setTimeout(function () { titleIn.focus(); }, 30);

    saveBtn.onclick = async function () {
      err.textContent = "";
      var body = { section: st.section, icon: st.icon, title: titleIn.value, description: descIn.value, badge: badgeIn.value, hidden: hiddenIn.checked };
      if (st.section === "live") { body.linkLabel = labelIn.value; body.link = linkIn.value; body.wide = wideIn.checked; }
      else { body.wide = false; }
      if (!body.title.trim()) { err.textContent = "Give it a title."; titleIn.focus(); return; }
      if (st.section === "live" && body.link.trim() && !body.linkLabel.trim()) body.linkLabel = "Learn more";
      saveBtn.disabled = true; saveBtn.textContent = "Saving\u2026";
      try {
        if (card) await api("/api/showcase?id=" + c.id, { method: "PATCH", auth: true, body: body });
        else await api("/api/showcase", { method: "POST", auth: true, body: body });
        close(); await reload(); toast(card ? "Saved." : "Added to the homepage.");
      } catch (e) { err.textContent = e.message; saveBtn.disabled = false; saveBtn.textContent = card ? "Save changes" : "Add card"; }
    };
  }

  function headingEditor(kind) {
    var hd = S.data.headings, err = h("div", { class: "azs-err", role: "alert" });
    var k = h("input", { class: "azs-input", maxlength: "40", value: hd[kind + "Kicker"] });
    var t = h("input", { class: "azs-input", maxlength: "90", value: hd[kind + "Title"] });
    var p = h("textarea", { class: "azs-ta", maxlength: "240" }); p.value = hd[kind + "Text"];
    var btn = h("button", { class: "azs-btn p", type: "button", text: "Save heading" });
    var close = modal(kind === "live" ? "Available features heading" : "Coming soon heading", [
      field("Small label above", "optional", k), field("Heading", null, t), field("Text", "optional", p), err,
    ], [h("button", { class: "azs-btn ghost", type: "button", text: "Cancel", onclick: function () { close(); } }), btn]);
    btn.onclick = async function () {
      if (!t.value.trim()) { err.textContent = "The heading can't be empty."; return; }
      var body = {}; body[kind + "Kicker"] = k.value; body[kind + "Title"] = t.value; body[kind + "Text"] = p.value;
      btn.disabled = true;
      try { await api("/api/showcase", { method: "POST", auth: true, body: { action: "headings", headings: body } }); close(); await reload(); toast("Heading saved."); }
      catch (e) { err.textContent = e.message; btn.disabled = false; }
    };
  }

  /* --------------------------------------------------------------- boot */
  async function boot() {
    roots = [].slice.call(document.querySelectorAll("[data-azora-showcase]")).filter(function (r) { return !r.__azs; });
    if (!roots.length) return;
    opts = { login: roots[0].getAttribute("data-login") || "/log-in" };
    if (!document.getElementById("azs-css")) document.head.appendChild(h("style", { id: "azs-css", text: CSS }));
    roots.forEach(function (root) {
      root.__azs = true;
      root.classList.add("azs");
      clear(root).appendChild(h("div", { class: "azs-sec" }, h("div", { class: "azs-grid" }, [1, 2, 3, 4].map(function () { return h("div", { class: "azs-skel" }); }))));
    });

    var pub = api("/api/showcase").catch(function (e) { return { error: e }; });
    S.member = await currentMember();
    if (isAdmin(S.member)) {
      S.admin = true;
      try { await reload(); return; } catch (e) { S.admin = false; }
    }
    var d = await pub;
    if (d.error) { roots.forEach(clear); console.warn("[Azora] homepage features:", d.error.message); return; }
    S.data = d; render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
