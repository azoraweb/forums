/*!
 * Azora Admin panel — feature switches.
 *   <div data-azora-admin></div>
 *   <script src="https://YOUR-PROJECT.vercel.app/azora-admin.js" defer></script>
 *
 * Admins only (the API checks the admin plan on every change).
 * Flip any feature between Live and Dev mode. In dev mode, admins and
 * developers still see it (with a DEV badge); everyone else sees
 * "Under construction. Back soon."
 *
 * Holiday styles: turn a holiday on and the site decorates itself on its
 * dates every year (the decorations are in azora-holidays.js).
 */
(function () {
  "use strict";
  if (window.AzoraAdmin) return;
  window.AzoraAdmin = true;

  var SCRIPT = document.currentScript;
  var API = ((SCRIPT && SCRIPT.getAttribute("data-api")) ||
    (SCRIPT && SCRIPT.src ? new URL(SCRIPT.src).origin : "")).replace(/\/$/, "");

  var CSS = `
.aza, .aza *, .aza-ov, .aza-ov *, .aza-toast { box-sizing:border-box; }
.aza, .aza-ov, .aza-toast { --line:rgba(255,255,255,.08); --line2:rgba(255,255,255,.14); --panel:#0b0b12; --panel2:#11111a; --panel3:#171724;
  --text:#f2f3f8; --silver:#c4c8d4; --dim:#8f95a8; --faint:#5d6375; --green:#38d39f; --amber:#ffbf47; --danger:#ff5d7a;
  --grad:linear-gradient(135deg,#7c4dff 0%,#5468ff 50%,#2f8cff 100%); }
.aza { color:var(--text); font-size:15px; line-height:1.55; width:100%; max-width:1000px; margin:0 auto; padding:8px 16px 80px; text-align:left; -webkit-font-smoothing:antialiased; }
:where(.aza, .aza-ov) :is(button, input, textarea) { font:inherit; color:inherit; }
:where(.aza, .aza-ov) button { cursor:pointer; border:0; background:none; padding:0; }
:where(.aza, .aza-ov) :is(h1,h2,h3,p) { margin:0; padding:0; }
.aza-head { border:1px solid var(--line); border-radius:22px; padding:28px; margin-bottom:20px; position:relative; overflow:hidden;
  background:radial-gradient(800px 240px at 0% 0%, rgba(124,77,255,.26), transparent 60%), radial-gradient(600px 220px at 100% 100%, rgba(47,140,255,.18), transparent 60%), #07070d; }
.aza-eyebrow { font-size:12px; letter-spacing:.14em; text-transform:uppercase; color:var(--silver); opacity:.8; margin-bottom:8px; }
.aza-head h1 { font-size:clamp(26px,3.6vw,36px); font-weight:800; letter-spacing:-.02em; line-height:1.1; }
.aza-head h1 span { background:var(--grad); -webkit-background-clip:text; background-clip:text; color:transparent; }
.aza-head p { color:var(--silver); margin-top:10px; max-width:620px; }
.aza-sum { display:flex; gap:10px; margin-top:18px; flex-wrap:wrap; align-items:center; }
.aza-pill { display:inline-flex; align-items:center; gap:7px; height:32px; padding:0 12px; border-radius:20px; background:rgba(0,0,0,.4); border:1px solid var(--line2); font-size:13px; color:var(--silver); }
.aza-pill i { width:8px; height:8px; border-radius:50%; display:block; }
.aza-pill b { color:#fff; }
.aza-tools { display:flex; justify-content:space-between; align-items:center; gap:12px; margin:0 0 12px; flex-wrap:wrap; }
.aza-tools h2 { font-size:18px; font-weight:700; }
.aza-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; height:40px; padding:0 16px; border-radius:11px; font-weight:600; font-size:14px;
  background:var(--panel3); border:1px solid var(--line2) !important; color:var(--text); white-space:nowrap; transition:background .15s, filter .15s; text-decoration:none; }
.aza-btn:hover { background:#1f1f30; }
.aza-btn.primary { background:var(--grad); border-color:transparent !important; box-shadow:0 10px 30px -12px rgba(84,104,255,.8); }
.aza-btn.primary:hover { filter:brightness(1.1); }
.aza-btn.ghost { background:none; border-color:transparent !important; color:var(--silver); }
.aza-btn.danger { background:rgba(255,93,122,.12); border-color:rgba(255,93,122,.35) !important; color:#ff8fa3; }
.aza-btn.sm { height:32px; padding:0 11px; font-size:13px; border-radius:9px; }
.aza-btn[disabled] { opacity:.5; pointer-events:none; }
.aza-list { display:flex; flex-direction:column; gap:10px; }
.aza-feat { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:16px; align-items:center; padding:18px 20px; background:var(--panel); border:1px solid var(--line); border-radius:16px; transition:border-color .2s, box-shadow .2s; }
.aza-feat.dev { border-color:rgba(255,191,71,.4); box-shadow:0 0 0 1px rgba(255,191,71,.08), 0 18px 50px -30px rgba(255,191,71,.5); }
.aza-feat h3 { font-size:16px; font-weight:700; display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.aza-key { font:12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; color:var(--dim); background:rgba(255,255,255,.05); padding:2px 7px; border-radius:6px; font-weight:400; }
.aza-desc { color:var(--silver); font-size:14px; margin-top:3px; }
.aza-where { display:flex; gap:6px; flex-wrap:wrap; margin-top:10px; }
.aza-chip { display:inline-flex; align-items:center; gap:5px; height:24px; padding:0 9px; border-radius:7px; background:var(--panel3); border:1px solid var(--line); font:12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; color:var(--silver); max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.aza-chip.pg::before { content:"📄"; font-size:11px; }
.aza-chip.el::before { content:"◻︎"; font-size:11px; opacity:.7; }
.aza-meta { color:var(--faint); font-size:12.5px; margin-top:8px; }
.aza-right { display:flex; flex-direction:column; align-items:flex-end; gap:8px; }
.aza-seg { display:inline-flex; padding:4px; border-radius:12px; background:#06060b; border:1px solid var(--line2); position:relative; }
.aza-seg button { position:relative; z-index:1; height:34px; min-width:96px; padding:0 14px; border-radius:9px; font-size:13.5px; font-weight:700; color:var(--dim); transition:color .2s; display:inline-flex; align-items:center; justify-content:center; gap:7px; }
.aza-seg button i { width:8px; height:8px; border-radius:50%; background:currentColor; display:block; opacity:.8; }
.aza-seg .knob { position:absolute; top:4px; bottom:4px; left:4px; width:calc(50% - 4px); border-radius:9px; transition:transform .22s cubic-bezier(.3,.7,.2,1), background .2s; }
.aza-seg.live .knob { background:rgba(56,211,159,.16); box-shadow:inset 0 0 0 1px rgba(56,211,159,.45); }
.aza-seg.dev .knob { transform:translateX(100%); background:rgba(255,191,71,.16); box-shadow:inset 0 0 0 1px rgba(255,191,71,.5); }
.aza-seg.live button.l { color:#6ff0c0; } .aza-seg.dev button.d { color:#ffd27a; }
.aza-seg.three .knob { width:calc((100% - 8px) / 3); } .aza-seg.three button { flex:1; min-width:84px; white-space:nowrap; justify-content:center; } .aza-seg.off .knob { transform:translateX(200%); background:rgba(255,255,255,.08); box-shadow:inset 0 0 0 1px rgba(255,255,255,.25); } .aza-seg.off button.o { color:#fff; }
.aza-seg.busy { opacity:.6; pointer-events:none; }
.aza-hol { margin-top:36px; scroll-margin-top:130px; }
.aza-hol .aza-tools { margin-bottom:4px; }
.aza-hol-lead { color:var(--silver); font-size:14px; margin-bottom:14px !important; max-width:640px; }
.aza-hols { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
.aza-hcard { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:4px 14px; align-items:center; padding:16px 18px; background:var(--panel); border:1px solid var(--line); border-radius:16px; transition:border-color .2s; }
.aza-hcard.on { border-color:rgba(139,108,255,.45); }
.aza-hcard.showing { border-color:rgba(56,211,159,.5); }
.aza-hcard .e { font-size:26px; line-height:1; }
.aza-hcard h3 { font-size:16px; font-weight:700; }
.aza-hcard .when { color:var(--silver); font-size:13.5px; }
.aza-hcard .st { font-size:12.5px; color:var(--dim); }
.aza-hcard.on .st { color:#b9a6ff; } .aza-hcard.showing .st { color:#6ff0c0; font-weight:600; }
.aza-hcard .row { grid-column:2 / -1; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-top:6px; }
.aza-hcard .acts { display:flex; gap:4px; margin-right:-11px; }
.aza-sw { position:relative; width:50px; height:29px; border-radius:20px; background:#06060b !important; box-shadow:inset 0 0 0 1px var(--line2); transition:background .2s; flex:none; }
.aza-sw::after { content:""; position:absolute; top:4px; left:4px; width:21px; height:21px; border-radius:50%; background:var(--dim); transition:transform .2s, background .2s; }
.aza-sw[aria-checked=true] { background:var(--grad) !important; } .aza-sw[aria-checked=true]::after { transform:translateX(21px); background:#fff; }
.aza-sw:focus-visible { outline:2px solid #8b6cff; outline-offset:2px; } .aza-sw[disabled] { opacity:.55; }
.aza-two { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.aza-md { display:grid; grid-template-columns:1fr 76px; gap:8px; }
select.aza-input { appearance:auto; color-scheme:dark; color:var(--text); padding:0 10px; }
.aza-check { display:flex; align-items:center; justify-content:space-between; gap:14px; }
.aza-check b { display:block; font-size:14.5px; font-weight:600; } .aza-check small { color:var(--dim); font-size:12.5px; }
.aza-help { margin-top:24px; padding:18px 20px; border-radius:16px; border:1px dashed var(--line2); color:var(--silver); font-size:14px; }
.aza-help h3 { color:#fff; font-size:15px; margin-bottom:8px; }
.aza-help code { background:rgba(255,255,255,.08); padding:2px 6px; border-radius:5px; font-size:13px; color:#fff; }
.aza-help ol { margin:6px 0 0 18px; padding:0; } .aza-help li + li { margin-top:4px; }
.aza-health { margin-top:24px; border:1px solid var(--line); border-radius:16px; background:var(--panel); overflow:hidden; }
.aza-health-h { display:flex; justify-content:space-between; align-items:center; gap:10px; padding:16px 20px; border-bottom:1px solid var(--line); }
.aza-health-h h3 { font-size:15px; font-weight:700; color:#fff; }
.aza-hrow { display:grid; grid-template-columns:22px 1fr auto; gap:12px; align-items:center; padding:12px 20px; font-size:14px; }
.aza-hrow + .aza-hrow { border-top:1px solid var(--line); }
.aza-hrow .d { width:10px; height:10px; border-radius:50%; background:var(--faint); justify-self:center; }
.aza-hrow .d.ok { background:var(--green); box-shadow:0 0 8px var(--green); }
.aza-hrow .d.bad { background:var(--danger); box-shadow:0 0 8px var(--danger); }
.aza-hrow .d.idle { background:var(--amber); }
.aza-hrow b { color:#fff; font-weight:600; display:block; }
.aza-hrow small { color:var(--dim); font-size:12.5px; }
.aza-hrow .w { color:var(--silver); font-size:13px; text-align:right; }
.aza-health-note { padding:12px 20px 16px; color:var(--dim); font-size:13px; border-top:1px solid var(--line); }
.aza-empty { text-align:center; padding:60px 20px; border:1px dashed var(--line2); border-radius:16px; color:var(--dim); }
.aza-empty .big { font-size:36px; margin-bottom:8px; } .aza-empty h3 { color:#fff; font-size:18px; margin-bottom:6px; }
.aza-empty .aza-btn { margin-top:16px; }
.aza-skel { height:96px; border-radius:16px; border:1px solid var(--line); background:linear-gradient(90deg,var(--panel) 0%,#12121c 50%,var(--panel) 100%); background-size:200% 100%; animation:aza-sh 1.2s infinite; }
@keyframes aza-sh { to { background-position:-200% 0; } }
.aza-ov { position:fixed; inset:0; z-index:2147483000; background:rgba(0,0,0,.72); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px); display:flex; align-items:flex-start; justify-content:center; padding:6vh 14px; overflow-y:auto; font-size:15px; line-height:1.55; color:var(--text); }
.aza-modal { width:100%; max-width:560px; background:#0a0a11; border:1px solid var(--line2); border-radius:20px; box-shadow:0 40px 120px -30px rgba(84,104,255,.45); text-align:left; }
.aza-mh { display:flex; justify-content:space-between; align-items:center; padding:18px 22px; border-bottom:1px solid var(--line); }
.aza-mh h3 { font-size:17px; font-weight:700; }
.aza-x { width:32px; height:32px; border-radius:8px; color:var(--dim); font-size:22px; line-height:1; }
.aza-x:hover { background:rgba(255,255,255,.07); color:#fff; }
.aza-mb { padding:20px 22px; display:flex; flex-direction:column; gap:16px; }
.aza-mf { padding:14px 22px; border-top:1px solid var(--line); display:flex; gap:10px; justify-content:flex-end; align-items:center; }
.aza-label { font-size:13px; font-weight:600; color:var(--silver); margin-bottom:7px; display:flex; justify-content:space-between; gap:10px; }
.aza-label span { color:var(--faint); font-weight:400; text-align:right; }
.aza-input, .aza-ta { width:100%; background:#06060b; border:1px solid var(--line2); border-radius:12px; padding:0 14px; outline:none; font-size:15px; transition:border-color .15s, box-shadow .15s; }
.aza-input { height:46px; }
.aza-ta { padding:11px 14px; min-height:84px; resize:vertical; line-height:1.55; }
.aza-ta.mono { font:13.5px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; }
.aza-input:focus, .aza-ta:focus { border-color:rgba(139,108,255,.7); box-shadow:0 0 0 4px rgba(124,77,255,.13); }
.aza-hint { color:var(--faint); font-size:12.5px; margin-top:6px; }
.aza-err { color:#ff9cae; font-size:13.5px; background:rgba(255,93,122,.08); border:1px solid rgba(255,93,122,.25); border-radius:10px; padding:10px 12px; }
.aza-err:empty { display:none; }
.aza-toast { position:fixed; left:50%; bottom:26px; transform:translateX(-50%); z-index:2147483200; background:#14141f; border:1px solid var(--line2); color:#fff; padding:11px 16px; border-radius:12px; font-size:14px; box-shadow:0 20px 50px -10px rgba(0,0,0,.8); max-width:calc(100vw - 32px); }
.aza-toast.err { border-color:rgba(255,93,122,.5); }
@media (max-width:640px) {
  .aza-head { padding:22px 18px; }
  .aza-feat { grid-template-columns:1fr; }
  .aza-right { align-items:stretch; }
  .aza-seg { display:flex; } .aza-seg button { flex:1; }
  .aza-hols, .aza-two { grid-template-columns:1fr; }
}
`;

  /* ------------------------------------------------------------- helpers */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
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
  function ago(iso) {
    if (!iso) return "";
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 45) return "just now";
    if (s < 3600) return Math.round(s / 60) + "m ago";
    if (s < 86400) return Math.round(s / 3600) + "h ago";
    if (s < 86400 * 30) return Math.round(s / 86400) + "d ago";
    return new Date(iso).toLocaleDateString();
  }
  var tt;
  function toast(msg, err) {
    var o = document.querySelector(".aza-toast"); if (o) o.remove();
    var t = h("div", { class: "aza-toast" + (err ? " err" : ""), text: msg, role: "status" });
    document.body.appendChild(t);
    clearTimeout(tt); tt = setTimeout(function () { t.remove(); }, 3500);
  }
  function memberstack() {
    return new Promise(function (resolve) {
      var t0 = Date.now();
      (function poll() {
        if (window.$memberstackDom) return resolve(window.$memberstackDom);
        if (Date.now() - t0 > 6000) return resolve(null);
        setTimeout(poll, 100);
      })();
    });
  }
  async function api(path, opts) {
    opts = opts || {};
    var ms = await memberstack();
    var token = null;
    try { token = ms ? await ms.getMemberCookie() : null; } catch (e) {}
    var headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    var r = await fetch(API + path, { method: opts.method || "GET", headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined, cache: "no-store" });
    var data = {};
    try { data = await r.json(); } catch (e) {}
    if (!r.ok) { var err = new Error(data.error || "Something went wrong. Please try again."); err.status = r.status; throw err; }
    return data;
  }

  function modal(title, body, foot) {
    var prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    var ov = h("div", { class: "aza-ov" }, h("div", { class: "aza-modal", role: "dialog", "aria-modal": "true" }, [
      h("div", { class: "aza-mh" }, [h("h3", { text: title }), h("button", { class: "aza-x", type: "button", "aria-label": "Close", text: "×", onclick: function () { close(); } })]),
      h("div", { class: "aza-mb" }, body),
      h("div", { class: "aza-mf" }, foot),
    ]));
    function key(e) { if (e.key === "Escape") close(); }
    function close() { ov.remove(); document.removeEventListener("keydown", key); document.documentElement.style.overflow = prev; }
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(ov);
    return close;
  }

  /* --------------------------------------------------------------- state */
  var S = { features: [], holidays: [], settings: {} };
  var root, listEl, sumEl, holEl;

  function previewing() { try { return localStorage.getItem("azora_preview_member") === "1"; } catch (e) { return false; } }

  function drawSummary() {
    clear(sumEl);
    var live = S.features.filter(function (f) { return f.mode === "live"; }).length;
    var dev = S.features.filter(function (f) { return f.mode === "dev"; }).length;
    sumEl.appendChild(h("span", { class: "aza-pill" }, [h("i", { style: "background:var(--green);box-shadow:0 0 8px var(--green)" }), h("b", { text: String(live) }), " live"]));
    sumEl.appendChild(h("span", { class: "aza-pill" }, [h("i", { style: "background:var(--amber);box-shadow:0 0 8px var(--amber)" }), h("b", { text: String(dev) }), " in dev mode"]));
    var on = S.holidays.filter(function (x) { return x.on; }), showing = on.filter(function (x) { return x.showing; })[0];
    if (S.holidays.length) sumEl.appendChild(h("button", { class: "aza-pill", type: "button", onclick: function () { holEl.scrollIntoView({ behavior: "smooth" }); } },
      showing ? [showing.emoji + " ", h("b", { text: showing.name }), " is showing"] : ["🎄 ", h("b", { text: String(on.length) }), on.length === 1 ? " holiday on" : " holidays on"]));
    var p = previewing();
    sumEl.appendChild(h("button", { class: "aza-btn sm", type: "button", style: "margin-left:auto", title: "See the site the way a regular member does (on this browser only)",
      onclick: function () {
        try { p ? localStorage.removeItem("azora_preview_member") : localStorage.setItem("azora_preview_member", "1"); } catch (e) {}
        toast(p ? "Preview off — you'll see dev-mode features again." : "Preview on — browse the site to see what members see. Turn it off here or from the banner.");
        drawSummary();
      } }, p ? "👁️ Previewing as member — turn off" : "👁️ Preview site as a member"));
  }

  function featureCard(f) {
    var seg = h("div", { class: "aza-seg " + f.mode + (f.key === "site-nav" ? " three" : ""), role: "radiogroup", "aria-label": f.name + " mode" }, [
      h("span", { class: "knob" }),
      h("button", { class: "l", type: "button", role: "radio", "aria-checked": String(f.mode === "live"), onclick: function () { setMode(f, "live", seg); } }, [h("i"), "Live"]),
      h("button", { class: "d", type: "button", role: "radio", "aria-checked": String(f.mode === "dev"), onclick: function () { setMode(f, "dev", seg); } }, [h("i"), "Dev mode"]),
      f.key === "site-nav" ? h("button", { class: "o", type: "button", role: "radio", "aria-checked": String(f.mode === "off"), onclick: function () { setMode(f, "off", seg); } }, [h("i"), "Off"]) : null,
    ]);
    var where = h("div", { class: "aza-where" });
    (f.paths || []).forEach(function (p) { where.appendChild(h("span", { class: "aza-chip pg", text: p, title: "Page" })); });
    (f.selectors || []).forEach(function (s) { where.appendChild(h("span", { class: "aza-chip el", text: s, title: "Page section" })); });
    where.appendChild(h("span", { class: "aza-chip el", text: 'data-azora-feature="' + f.key + '"', title: "Any Webflow element with this custom attribute" }));
    return h("div", { class: "aza-feat" + (f.mode === "dev" ? " dev" : ""), "data-key": f.key }, [
      h("div", { style: "min-width:0" }, [
        h("h3", null, [f.name, h("span", { class: "aza-key", text: f.key })]),
        f.description ? h("p", { class: "aza-desc", text: f.description }) : null,
        where,
        f.updatedBy ? h("div", { class: "aza-meta", text: "Last changed " + ago(f.updatedAt) + " by " + f.updatedBy }) : null,
      ]),
      h("div", { class: "aza-right" }, [seg, h("button", { class: "aza-btn sm ghost", type: "button", text: "Edit", onclick: function () { editor(f); } })]),
    ]);
  }

  function drawList() {
    clear(listEl);
    if (!S.features.length) {
      listEl.appendChild(h("div", { class: "aza-empty" }, [h("div", { class: "big", text: "🎛️" }), h("h3", { text: "No features yet" }), h("p", { text: "Add the parts of Azora you want to be able to switch." }),
        h("button", { class: "aza-btn primary", type: "button", text: "+ Add feature", onclick: function () { editor(null); } })]));
      return;
    }
    S.features.forEach(function (f) { listEl.appendChild(featureCard(f)); });
  }

  async function setMode(f, mode, seg) {
    if (f.mode === mode) return;
    var before = f.mode;
    f.mode = mode;
    seg.className = "aza-seg " + mode + (f.key === "site-nav" ? " three" : "") + " busy";
    seg.closest(".aza-feat").classList.toggle("dev", mode === "dev");
    try {
      var r = await api("/api/features?key=" + encodeURIComponent(f.key), { method: "PATCH", body: { mode: mode } });
      Object.assign(f, r.feature);
      if (f.key === "site-nav") toast(mode === "off" ? "Sidebar is off. Everyone has the Webflow navbar (within about 15 seconds)." : mode === "dev" ? "Only admins and developers get the sidebar now. Everyone else has the Webflow navbar." : "Everyone gets the sidebar (within about 15 seconds).");
      else if (f.key === "new-dash") toast(mode === "dev" ? "Only admins and developers get the new dashboard now. Everyone else has the old one." : "✅ Everyone gets the new dashboard (within about 15 seconds).");
      else toast(mode === "dev" ? "🚧 " + f.name + " is in dev mode. Members will see “Under construction” within about 15 seconds." : "✅ " + f.name + " is live for everyone (within about 15 seconds).");
    } catch (e) { f.mode = before; toast(e.message, true); }
    drawList(); drawSummary();
  }

  function validSelector(s) { try { document.createDocumentFragment().querySelector(s); return true; } catch (e) { return false; } }

  function editor(f) {
    var editing = !!f;
    f = f || { mode: "live", paths: [], selectors: [] };
    var name = h("input", { class: "aza-input", maxlength: "60", value: f.name || "", placeholder: "e.g. Business directory" });
    var key = h("input", { class: "aza-input", maxlength: "40", value: f.key || "", placeholder: "e.g. businesses", style: "font-family:ui-monospace,Menlo,Consolas,monospace" });
    if (editing) key.disabled = true;
    var desc = h("input", { class: "aza-input", maxlength: "300", value: f.description || "", placeholder: "What is it? (only admins see this)" });
    var msg = h("textarea", { class: "aza-ta", maxlength: "300", placeholder: S.settings.defaultMessage || "Under construction. Back soon." });
    msg.value = f.message || "";
    var paths = h("textarea", { class: "aza-ta mono", placeholder: "/forums\n/business/*" });
    paths.value = (f.paths || []).join("\n");
    var sels = h("textarea", { class: "aza-ta mono", placeholder: "[data-azora-forums]\n.business-posts-section" });
    sels.value = (f.selectors || []).join("\n");
    var err = h("div", { class: "aza-err" });
    var keyTouched = editing;
    key.addEventListener("input", function () { keyTouched = true; });
    name.addEventListener("input", function () {
      if (!keyTouched) key.value = name.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    });
    var save = h("button", { class: "aza-btn primary", type: "button", text: editing ? "Save" : "Add feature" });
    var close = modal(editing ? "Edit " + f.name : "Add a feature", [
      h("div", null, [h("div", { class: "aza-label", text: "Name" }), name]),
      h("div", null, [h("div", { class: "aza-label" }, ["Key", h("span", { text: editing ? "can't be changed" : "used in Webflow attributes" })]), key]),
      h("div", null, [h("div", { class: "aza-label", text: "Description" }), desc]),
      h("div", null, [h("div", { class: "aza-label" }, ["Message members see", h("span", { text: "first sentence becomes the title" })]), msg]),
      h("div", null, [h("div", { class: "aza-label" }, ["Whole pages", h("span", { text: "one per line · /path/* covers everything under it" })]), paths,
        h("div", { class: "aza-hint", text: "In dev mode, members visiting these pages get a full-screen “Under construction”." })]),
      h("div", null, [h("div", { class: "aza-label" }, ["Page sections", h("span", { text: "CSS selectors, one per line (optional)" })]), sels,
        h("div", { class: "aza-hint", text: "Easier: in Webflow, give any element the custom attribute data-azora-feature = " + (f.key || "your-key") + "." })]),
      err,
    ], [
      editing ? h("button", { class: "aza-btn danger", type: "button", text: "Delete", style: "margin-right:auto", onclick: async function () {
        if (!window.confirm("Delete the " + f.name + " switch? Anything it covers will simply stay visible.")) return;
        try { await api("/api/features?key=" + encodeURIComponent(f.key), { method: "DELETE" }); close(); toast(f.name + " switch deleted"); load(); } catch (e) { err.textContent = e.message; }
      } }) : null,
      h("button", { class: "aza-btn ghost", type: "button", text: "Cancel", onclick: function () { close(); } }),
      save,
    ]);
    setTimeout(function () { name.focus(); }, 30);
    save.addEventListener("click", async function () {
      err.textContent = "";
      var selList = sels.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      var bad = selList.filter(function (s) { return !validSelector(s); });
      if (bad.length) { err.textContent = "These aren't valid CSS selectors: " + bad.join(", "); return; }
      var body = { name: name.value, description: desc.value, message: msg.value, paths: paths.value.split("\n"), selectors: selList };
      if (!editing) { body.key = key.value; body.mode = "live"; }
      save.disabled = true;
      try {
        if (editing) await api("/api/features?key=" + encodeURIComponent(f.key), { method: "PATCH", body: body });
        else await api("/api/features", { method: "POST", body: body });
        close(); toast(editing ? "Saved" : "Feature added — it starts out live."); load();
      } catch (e) { err.textContent = e.message; save.disabled = false; }
    });
  }

  async function load() {
    try {
      var d = await api("/api/features?admin=1");
      S.features = d.features; S.holidays = d.holidays || []; S.settings = d.settings || {};
      drawList(); drawHolidays(); drawSummary();
    } catch (e) {
      clear(root);
      root.appendChild(h("div", { class: "aza-empty" }, [h("div", { class: "big", text: e.status === 401 || e.status === 403 ? "🔒" : "⚠️" }),
        h("h3", { text: e.status === 401 ? "Please log in" : e.status === 403 ? "Admins only" : "Couldn't load the admin panel" }),
        h("p", { text: e.status === 401 ? "Log in with your Azora admin account to manage features." : e.message }),
        e.status === 401 ? h("a", { class: "aza-btn primary", href: root.getAttribute("data-login-url") || "/login", text: "Log in" }) : null]));
    }
  }

  /* ------------------------------------------------------ holiday styles */
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function nice(iso, year) {
    var p = iso.split("-");
    return MONTHS[p[1] - 1].slice(0, 3) + " " + Number(p[2]) + (year ? ", " + p[0] : "");
  }
  function span(r) { return r[0] === r[1] ? nice(r[0], true) : nice(r[0], r[0].slice(0, 4) !== r[1].slice(0, 4)) + " – " + nice(r[1], true); }

  function drawHolidays() {
    clear(holEl);
    if (!S.holidays.length) return;
    holEl.appendChild(h("div", { class: "aza-tools" }, h("h2", { text: "Holiday styles" })));
    holEl.appendChild(h("p", { class: "aza-hol-lead", text: "Turn a holiday on and the whole site decorates itself on those dates, every year. It takes itself down afterwards." }));
    holEl.appendChild(h("div", { class: "aza-hols" }, S.holidays.map(holidayCard)));
  }

  function holidayCard(x) {
    var sw = h("button", { class: "aza-sw", type: "button", role: "switch", "aria-checked": String(x.on), "aria-label": x.name, onclick: function () { saveHoliday(x, { on: !x.on }, sw).catch(function (e) { toast(e.message, true); }); } });
    return h("div", { class: "aza-hcard" + (x.on ? " on" : "") + (x.showing ? " showing" : ""), "data-holiday": x.key }, [
      h("span", { class: "e", text: x.emoji, "aria-hidden": "true" }),
      h("div", null, [h("h3", { text: x.name }), h("div", { class: "when", text: span(x.ranges[0]) })]),
      sw,
      h("div", { class: "row" }, [
        h("span", { class: "st", text: x.showing ? "Showing now" : x.on ? "On" : "Off" }),
        h("span", { class: "acts" }, [
          h("a", { class: "aza-btn sm ghost", href: "/?azora-holiday=" + x.key, target: "_blank", rel: "noopener", text: "Preview", title: "Open the homepage with this style. Only you see it." }),
          h("button", { class: "aza-btn sm ghost", type: "button", text: "Edit", onclick: function () { holidayEditor(x); } }),
        ]),
      ]),
    ]);
  }

  async function saveHoliday(x, body, btn) {
    btn.disabled = true;
    try {
      var r = await api("/api/features?holiday=" + encodeURIComponent(x.key), { method: "PATCH", body: body });
      S.holidays = r.holidays;
      var now = S.holidays.filter(function (y) { return y.key === x.key; })[0];
      toast(!now.on ? now.name + (body.on === false ? " is off." : " saved. It's still off.") : now.showing ? now.emoji + " " + now.name + " is on. The site changes within about 15 seconds." : now.emoji + " " + now.name + " is on for " + span(now.ranges[0]) + ".");
      drawHolidays(); drawSummary();
    } finally { btn.disabled = false; }
  }

  function holidayEditor(x) {
    var err = h("div", { class: "aza-err", role: "alert" }), when, dates;
    function label(text, hint) { return h("div", { class: "aza-label" }, [text, hint ? h("span", { text: hint }) : null]); }
    if (x.moving) {
      var before = h("input", { class: "aza-input", type: "number", min: "0", max: "30", value: String(x.before), "aria-label": "Days before" });
      var after = h("input", { class: "aza-input", type: "number", min: "0", max: "14", value: String(x.after), "aria-label": "Days after" });
      when = h("div", null, [
        h("div", { class: "aza-two" }, [h("div", null, [label("Start this many days before"), before]), h("div", null, [label("Keep it up this many days after"), after])]),
        h("div", { class: "aza-hint", text: x.name + " moves every year, so the date is worked out for you." }),
      ]);
      dates = function () { return { before: before.value === "" ? "" : Number(before.value), after: after.value === "" ? "" : Number(after.value) }; };
    } else {
      var monthDay = function (md, name) {
        var m = h("select", { class: "aza-input", "aria-label": name + ": month" }, MONTHS.map(function (n, i) { return h("option", { value: String(i + 1), text: n }); }));
        var d = h("select", { class: "aza-input", "aria-label": name + ": day" });
        function fillDays(keep) {
          clear(d);
          for (var i = 1, n = new Date(2024, Number(m.value), 0).getDate(); i <= n; i++) d.appendChild(h("option", { value: String(i), text: String(i) }));
          d.value = String(Math.min(keep, n));
        }
        m.value = String(Number(md.slice(0, 2))); fillDays(Number(md.slice(3)));
        m.addEventListener("change", function () { fillDays(Number(d.value)); });
        return { el: h("div", { class: "aza-md" }, [m, d]), get: function () { return ("0" + m.value).slice(-2) + "-" + ("0" + d.value).slice(-2); } };
      };
      var a = monthDay(x.start, "First day"), b = monthDay(x.end, "Last day");
      when = h("div", null, [
        h("div", { class: "aza-two" }, [h("div", null, [label("First day"), a.el]), h("div", null, [label("Last day"), b.el])]),
        h("div", { class: "aza-hint", text: "Same dates every year, midnight to midnight Eastern time." }),
      ]);
      dates = function () { return { start: a.get(), end: b.get() }; };
    }
    var hello = h("input", { class: "aza-input", maxlength: "80", value: x.greeting, "aria-label": "Greeting" });
    var move = h("button", { class: "aza-sw", type: "button", role: "switch", "aria-checked": String(x.animate), "aria-label": "Movement", onclick: function () { move.setAttribute("aria-checked", String(move.getAttribute("aria-checked") !== "true")); } });
    var ok = h("button", { class: "aza-btn primary", type: "button", text: "Save", onclick: async function () {
      err.textContent = "";
      var body = dates();
      body.greeting = hello.value; body.animate = move.getAttribute("aria-checked") === "true";
      try { await saveHoliday(x, body, ok); close(); } catch (e) { err.textContent = e.message; }
    } });
    var close = modal(x.emoji + " " + x.name, [
      when,
      h("div", null, [label("Greeting", "Leave empty for none"), hello, h("div", { class: "aza-hint", text: "Pops up in the corner once a day per visitor, then goes away." })]),
      h("div", { class: "aza-check" }, [h("div", null, [h("b", { text: "Movement" }), h("small", { text: "Snow, leaves, fireworks. Off leaves just the garland, for everyone. When it's on, visitors can still turn it off for themselves." })]), move]),
      err,
    ], [h("button", { class: "aza-btn ghost", type: "button", text: "Cancel", onclick: function () { close(); } }), ok]);
  }

  // The list lives with the events widget; load it when it's needed.
  function openCreators(btn) {
    if (window.AzoraEvents) return window.AzoraEvents.openCreators();
    btn.disabled = true;
    var s = h("script", { src: API + "/azora-events.js", onload: function () { btn.disabled = false; window.AzoraEvents.mount(h("div", { "data-azora-events": "banner" })); window.AzoraEvents.openCreators(); }, onerror: function () { btn.disabled = false; toast("Couldn't load the events list. Please try again.", true); } });
    document.head.appendChild(s);
  }

  async function boot(el) {
    root = el;
    if (!document.getElementById("aza-css")) document.head.appendChild(h("style", { id: "aza-css", text: CSS }));
    el.classList.add("aza");
    clear(el);
    // Hide everything from non-admins before anything shows.
    var ms = await memberstack();
    var m = null;
    try { m = ms ? ((await ms.getCurrentMember()) || {}).data : null; } catch (e) {}
    if (!m) {
      el.appendChild(h("div", { class: "aza-empty" }, [h("div", { class: "big", text: "🔒" }), h("h3", { text: "Please log in" }), h("p", { text: "Log in with your Azora admin account to manage features." }),
        h("a", { class: "aza-btn primary", href: el.getAttribute("data-login-url") || "/login", text: "Log in" })]));
      return;
    }
    sumEl = h("div", { class: "aza-sum" });
    listEl = h("div", { class: "aza-list" }, [h("div", { class: "aza-skel" }), h("div", { class: "aza-skel" }), h("div", { class: "aza-skel" })]);
    el.appendChild(h("section", { class: "aza-head" }, [
      h("div", { class: "aza-eyebrow", text: "Azora Admin" }),
      h("h1", null, ["Feature ", h("span", { text: "switches" })]),
      h("p", { text: "Working on something? Flip it to Dev mode. Members see “Under construction. Back soon.” — admins and developers still see it, marked with a DEV badge." }),
      sumEl,
    ]));
    el.appendChild(h("div", { class: "aza-tools" }, [h("h2", { text: "Features" }), h("button", { class: "aza-btn primary", type: "button", text: "+ Add feature", onclick: function () { editor(null); } })]));
    el.appendChild(listEl);
    el.appendChild(h("section", { class: "aza-hol" }, [
      h("div", { class: "aza-tools" }, [h("h2", { text: "Events" }), h("button", { class: "aza-btn", type: "button", text: "Who can add events", onclick: function (e) { openCreators(e.currentTarget); } })]),
      h("p", { class: "aza-hol-lead", style: "margin-bottom:0 !important", text: "Admins can always add events. Allow other members here." }),
    ]));
    holEl = h("section", { class: "aza-hol" });
    el.appendChild(holEl);
    el.appendChild(h("div", { class: "aza-help" }, [
      h("h3", { text: "Putting something new under a switch" }),
      h("ol", null, [
        h("li", null, ["Add a feature here (or use an existing one) and note its ", h("b", { text: "key" }), "."]),
        h("li", null, ["Whole page? Add its path, like ", h("code", { text: "/forums" }), " or ", h("code", { text: "/business/*" }), " for every business page."]),
        h("li", null, ["Just part of a page? In Webflow, select the element → Settings → Custom attributes → add ", h("code", { text: "data-azora-feature" }), " with the key as the value. Publish."]),
        h("li", null, ["Directory tabs (businesses, groups, audios, churches, lkbi) are switched automatically by their key."]),
      ]),
    ]));
    var healthEl = h("div", { class: "aza-health" });
    el.appendChild(healthEl);
    drawSummary();
    load();
    loadHealth(healthEl);
  }

  // ---- Inbox connections: is each project reaching the inbox?
  async function loadHealth(box) {
    clear(box);
    box.appendChild(h("div", { class: "aza-health-h" }, [h("h3", { text: "Inbox connections" }), h("button", { class: "aza-btn sm ghost", type: "button", text: "Check again", onclick: function () { loadHealth(box); } })]));
    var d;
    try { d = await api("/api/inbox?health=1"); }
    catch (e) { box.appendChild(h("div", { class: "aza-health-note", text: "Couldn't check: " + e.message })); return; }
    function row(state, title, sub, when) {
      box.appendChild(h("div", { class: "aza-hrow" }, [h("span", { class: "d " + state }), h("div", null, [h("b", { text: title }), sub ? h("small", { text: sub }) : null]), h("span", { class: "w", text: when || "" })]));
    }
    var L = d.last || {};
    function seen(types) {
      var best = null;
      types.forEach(function (t) { if (L[t] && (!best || L[t].at > best.at)) best = L[t]; });
      return best;
    }
    row(d.secretSet ? "ok" : "bad", "Forums project has INBOX_SECRET", d.secretSet ? "Ready to receive updates from your other projects." : "Add INBOX_SECRET to the forums project in Vercel, then redeploy.", "");
    [
      ["Business registrations", "accounts project", ["business.registered"]],
      ["LKBi registrations & status", "accounts project", ["lkbi.registered", "lkbi.status"]],
      ["Group adds & removes", "accounts project", ["group.member"]],
      ["New business posts → followers", "business-posts project", ["business.post"]],
    ].forEach(function (x) {
      var s = seen(x[2]);
      var extra = s && s.notified !== undefined ? " · reached " + s.notified + " follower" + (s.notified === 1 ? "" : "s") : "";
      row(s ? "ok" : "idle", x[0], "From the " + x[1] + (s ? extra : " · nothing received yet"), s ? ago(s.at) : "never");
    });
    if (d.rejected) {
      row("bad", "A project was turned away", d.rejected.why === "missing-here"
        ? "INBOX_SECRET isn't set in the forums project."
        : "Its INBOX_SECRET doesn't match the forums project's" + (d.rejected.type ? " (it was sending: " + d.rejected.type + ")" : "") + ". Copy the exact same value into every project and redeploy.", ago(d.rejected.at));
    }
    row(d.follows.total ? "ok" : "idle", "Follows", d.follows.total + " follow" + (d.follows.total === 1 ? "" : "s") + " across " + d.follows.businesses + " business" + (d.follows.businesses === 1 ? "" : "es"), "");
    box.appendChild(h("div", { class: "aza-health-note", text: "“Nothing received yet” is normal until that thing happens once. If you just did it and it still says never, that project is missing INBOX_SECRET or hasn't been redeployed since you added it." }));
  }

  function start() { var el = document.querySelector("[data-azora-admin]"); if (el) boot(el); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
