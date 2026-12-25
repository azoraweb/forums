/*!
 * Azora dashboard layout. Loaded by azora-features.js on the dashboard page
 * when the "New dashboard layout" switch allows it.
 *
 * It takes the widgets that are already on the page (profile, directory,
 * posts, meetings, calendar, LKBI), sorts them into pages with a sidebar, adds
 * Events, and hides the old layout around them. On phones the sidebar is a
 * drawer: swipe right to open it, left to close it. The sidebar itself is
 * azora-nav.js, shared with the rest of the site.
 * Nothing in Webflow has to change, and flipping the switch back brings the
 * old page back exactly as it was.
 *
 * If the page doesn't have the widgets it expects, it leaves the page alone.
 * Add ?classic to the address to see the old layout once.
 */
(function () {
  "use strict";
  if (window.AzoraDash) return;
  window.AzoraDash = true;
  var doc = document, html = doc.documentElement;
  var BUSINESS_PLAN = "pln_business-5i1py0esb", ADMIN_PLAN = "pln_administrator-jz1ge0dzd", MEETINGS_PAGE = "/app/admin/meetings";
  var SCRIPT = doc.currentScript, API = SCRIPT && SCRIPT.src ? new URL(SCRIPT.src).origin : "";
  function ready() { html.classList.remove("azdash-wait"); }

  var WIDGETS = {
    profile: '[data-azora="profile"],[data-azora="dashboard"]',
    directory: '[data-azora="directory"]',
    lkbi: '[data-azora="lkbi-status"]',
    posts: '[data-azora-posts="dashboard"]',
    upcoming: "[data-azora-upcoming]",
    calendar: "[data-azora-calendar]"
  };
  var NAVS = [".w-nav", '[role="banner"]', "header"], FOOT = 'footer, [role="contentinfo"], [class*="footer" i]';

  var CSS = `
.azdash { box-sizing:border-box; min-height:100vh; padding-left:var(--azdash-pad,0px); color:#f2f3f8; text-align:left; font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif; font-size:15px; line-height:1.5; text-transform:none; letter-spacing:normal; }
.azdash-in { max-width:1004px; margin:0 auto; padding:46px 28px 110px; }
.azdash-in.wide { max-width:1240px; padding-left:8px; padding-right:8px; padding-top:8px; }
.azdash-in.wide .azdash-hi { display:none; }
.azdash *, .azdash *::before { box-sizing:border-box; }
.azdash [hidden] { display:none !important; }
[data-azdash-old] { display:none !important; }
.azdash-hi { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:0 0 14px; }
.azdash-hi h1 { margin:0; padding:0; font:inherit; font-size:26px; line-height:1.2; font-weight:700; letter-spacing:-.01em; text-transform:none; color:inherit; }
.azdash-ban { margin-bottom:26px; }
.azdash a:focus-visible, .azdash-menu:focus-visible { outline:2px solid #8b6cff; outline-offset:-2px; border-radius:8px; }
.azdash-top { display:none; }
.azdash-menu { all:unset; box-sizing:border-box; cursor:pointer; width:44px; height:44px; display:grid; place-items:center; border-radius:8px; color:#c4c8d4; }
.azdash-me { border:1px solid rgba(255,255,255,.09); border-radius:14px; background:#0b0b12; padding:18px 20px; margin-bottom:16px; }
.azdash-id { display:flex; align-items:center; gap:14px; flex-wrap:wrap; }
.azdash-id > i { flex:none; width:52px; height:52px; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:#26263a; color:#fff; font-style:normal; font-weight:600; font-size:19px; } .azdash-id > i.sq { border-radius:12px; } .azdash-id img { width:100%; height:100%; object-fit:cover; display:block; }
.azdash-id > div { flex:1; min-width:170px; } .azdash-id b { display:block; font-weight:650; font-size:17px; line-height:1.3; overflow-wrap:anywhere; } .azdash-id p { margin:2px 0 0; padding:0; color:#a3a9ba; font-size:13.5px; line-height:1.45; overflow-wrap:anywhere; }
.azdash .azdash-b { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; min-height:38px; padding:0 14px; border-radius:9px; border:1px solid rgba(255,255,255,.17); color:#f2f3f8; font-size:14px; font-weight:550; white-space:nowrap; } .azdash .azdash-b:hover { border-color:#8b7bff; } .azdash .azdash-b:focus-visible { outline:2px solid #8b6cff; outline-offset:2px; } .azdash .azdash-b.p { background:#6f5cf0; border-color:#6f5cf0; color:#fff; }
.azdash .azdash-id > .azdash-acts { flex:none; min-width:0; display:flex; gap:8px; flex-wrap:wrap; }
.azdash-nums { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; margin-top:16px; padding-top:16px; border-top:1px solid rgba(255,255,255,.08); } .azdash-nums.three { grid-template-columns:repeat(3,minmax(0,1fr)); }
.azdash .azdash-n { all:unset; display:block; align-self:start; box-sizing:border-box; color:inherit; min-width:0; } .azdash a.azdash-n, .azdash button.azdash-n { cursor:pointer; } .azdash a.azdash-n:hover strong, .azdash button.azdash-n:hover strong { color:#b9a6ff; } .azdash .azdash-n:focus-visible { outline:2px solid #8b6cff; outline-offset:4px; border-radius:6px; }
.azdash-n span { display:block; font-size:13px; color:#a3a9ba; } .azdash-n strong { display:block; font-size:25px; font-weight:650; line-height:1.25; font-variant-numeric:tabular-nums; } .azdash-n em { display:block; font-style:normal; font-size:12.5px; color:#8b91a4; line-height:1.4; } .azdash-n em.up { color:#3ddc97; }
.azdash-ring { position:relative; flex:none; width:58px; height:58px; display:grid; place-items:center; } .azdash .azdash-id > .azdash-ring { flex:none; min-width:0; } .azdash-ring svg { position:absolute; inset:0; width:100%; height:100%; transform:rotate(-90deg); } .azdash-ring strong { font-size:19px; font-weight:700; }
.azdash-tag { display:inline-block; margin-left:8px; padding:1px 8px; border-radius:6px; border:1px solid rgba(255,255,255,.2); color:#c9cdd9; font-size:12px; font-weight:600; line-height:18px; vertical-align:2px; } .azdash-tag.on { color:#3ddc97; border-color:rgba(61,220,151,.45); } .azdash-tag.wait { color:#ffc861; border-color:rgba(255,200,97,.45); }
.azdash-more { display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); gap:28px; margin-top:18px; padding-top:16px; border-top:1px solid rgba(255,255,255,.08); } .azdash-more h3 { margin:0 0 10px; padding:0; font:inherit; font-size:13.5px; font-weight:600; color:#c9cdd9; text-transform:none; letter-spacing:normal; } .azdash-more h3 small { font-weight:400; font-size:13px; color:#8b91a4; margin-left:8px; }
.azdash-bars { display:flex; align-items:flex-end; gap:2px; height:84px; border-bottom:1px solid rgba(255,255,255,.12); } .azdash-bars u { flex:1; height:100%; display:flex; align-items:flex-end; text-decoration:none; } .azdash-bars u::before { content:""; display:block; width:100%; height:var(--h); background:#7a6cf0; border-radius:3px 3px 0 0; } .azdash-bars u:last-child::before { background:#a99eff; } .azdash-bars u:hover::before { background:#c9c2ff; }
.azdash-ax { display:flex; justify-content:space-between; font-size:12px; color:#8b91a4; margin-top:5px; }
.azdash-fol { display:flex; align-items:center; gap:10px; padding:5px 0; font-size:14px; } .azdash-fol i { flex:none; width:26px; height:26px; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:#26263a; font-style:normal; font-size:11.5px; font-weight:600; } .azdash-fol img { width:100%; height:100%; object-fit:cover; } .azdash-fol span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .azdash-fol small { color:#8b91a4; font-size:12.5px; white-space:nowrap; }
@media (max-width:640px) { .azdash-me { padding:16px; } .azdash-nums:not(.three) { grid-template-columns:repeat(2,minmax(0,1fr)); } .azdash-more { grid-template-columns:minmax(0,1fr); gap:20px; } .azdash .azdash-id > .azdash-acts { width:100%; } }
.azdash-home { display:grid; grid-template-columns:minmax(0,1.45fr) minmax(0,1fr); gap:32px; align-items:start; }
.azdash-side { display:flex; flex-direction:column; gap:30px; padding-top:5px; }
.azdash h2.azdash-h { margin:0 0 14px; padding:0; font:inherit; font-size:17px; font-weight:700; line-height:1.3; text-transform:none; letter-spacing:normal; color:inherit; }
.azdash-side .azu-h { font-size:17px !important; font-weight:700 !important; margin-bottom:14px !important; }
.azdash-side .azu-grid, .azdash-side .azu-sk-grid { grid-template-columns:1fr !important; }
.azdash-pane > * + * { margin-top:28px; }
.azdash-groups { display:grid; grid-template-columns:repeat(auto-fill,minmax(270px,1fr)); gap:10px; }
.azdash-side .azdash-groups { grid-template-columns:1fr; }
.azdash .azdash-g { display:flex; align-items:center; gap:13px; padding:11px 13px; min-height:64px; border-radius:14px; border:1px solid rgba(255,255,255,.09); background:#0b0b12; color:inherit; text-decoration:none; opacity:1; transition:border-color .15s; }
.azdash a.azdash-g:hover { border-color:rgba(139,108,255,.5); }
.azdash-g img, .azdash-g i { width:42px; height:42px; border-radius:50%; object-fit:cover; flex:none; background:#191926; display:grid; place-items:center; font-style:normal; font-weight:700; font-size:14px; color:#c4c8d4; }
.azdash-g span { min-width:0; } .azdash-g b { display:block; font-weight:600; line-height:1.3; overflow-wrap:anywhere; } .azdash-g small { display:block; font-size:13.5px; color:#9298ab; }
.azdash-none { margin:0; padding:20px; border:1px dashed rgba(255,255,255,.16); border-radius:14px; color:#c4c8d4; font-size:14.5px; }
.azdash-none button { all:unset; cursor:pointer; color:#b9a6ff; font-weight:600; } .azdash-none button:hover { text-decoration:underline; }
.azdash-row { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px; flex-wrap:wrap; } .azdash-row h2.azdash-h { margin:0; }
.azdash a.azdash-link { color:#b9a6ff; font-weight:600; font-size:14px; text-decoration:none; opacity:1; padding:6px 0; } .azdash a.azdash-link:hover { text-decoration:underline; }
@media (max-width:899px) { .azdash-in { padding:4px 16px 100px; } .azdash-in.wide { padding:0; } .azdash-top { display:flex; align-items:center; gap:4px; padding:14px 8px 4px; } .azdash-top b { font-size:16px; font-weight:600; } html.aznav-on .azdash-top { display:none; } html.aznav-on .azdash-in:not(.wide) { padding-top:18px; } }
@media (max-width:820px) { .azdash-home { grid-template-columns:1fr; } }
@media (max-width:480px) { .azdash-hi h1 { font-size:22px; } }
`;

  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    for (var k in attrs || {}) {
      if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue;
      if (k === "text") n.textContent = attrs[k]; else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    [].concat(kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? doc.createTextNode(c) : c); });
    return n;
  }

  function start() {
    var found = {}, list = [];
    Object.keys(WIDGETS).forEach(function (k) { var w = doc.querySelector(WIDGETS[k]); if (w) { found[k] = w; list.push(w); } });
    var N = window.AzoraNav;
    if (!N) { console.warn("[azora-dash] the sidebar didn't load, so the old layout stays."); return ready(); }
    if (!found.profile || !found.directory) { console.warn("[azora-dash] the dashboard widgets aren't on this page, so the old layout stays."); return ready(); }

    // Keep Memberstack's own show/hide wrapper around a widget, if it has one to itself.
    Object.keys(found).forEach(function (k) {
      var g = found[k].closest("[data-ms-content]");
      if (g && g !== doc.body && !list.some(function (w) { return w !== found[k] && g.contains(w); })) found[k] = g;
    });

    // The block that holds the old dashboard: the biggest one with every widget but not the navbar.
    var nav = null;
    NAVS.forEach(function (s) { nav = nav || [].filter.call(doc.querySelectorAll(s), function (n) { return !list.some(function (w) { return n.contains(w) || w.contains(n); }); })[0] || null; });
    var root = found.profile.parentElement;
    while (root !== doc.body && !list.every(function (w) { return root.contains(w); })) root = root.parentElement;
    while (root !== doc.body && root.parentElement !== doc.body && !(nav && root.parentElement.contains(nav))) root = root.parentElement;
    var wraps = root === doc.body || (nav && root.contains(nav)); // widgets and navbar share this parent
    var parent = wraps ? root : root.parentElement;

    function keep(n) {
      if (n === root) return false;
      if (/^(SCRIPT|STYLE|LINK|NOSCRIPT|IFRAME|TEMPLATE)$/.test(n.tagName)) return true;
      if ((nav && n.contains(nav)) || n.matches(FOOT)) return true;
      var s = getComputedStyle(n);
      return s.display === "none" || s.position === "fixed"; // popups, players, floating buttons
    }
    var old = [].filter.call(parent.children, function (n) { return !keep(n); });
    if (!old.length) return ready();

    doc.head.appendChild(el("style", { id: "azdash-css", text: CSS }));

    var pane = {}, current = "", noPosts = !found.posts;
    var LABEL = { home: "Home", events: "Events", discover: "Discover", groups: "My groups", posts: "My posts", profile: "Profile" };
    var panes = el("div"), hello = el("h1", { text: "Welcome back" }), topName = el("b", { text: "Home" });
    function addPane(k) { panes.appendChild(pane[k] = el("section", { class: "azdash-pane", id: "azdash-p-" + k, "aria-label": LABEL[k], hidden: true })); }
    Object.keys(LABEL).forEach(function (k) { if (k !== "posts" || found.posts) addPane(k); });
    var menuBtn = el("button", { class: "azdash-menu", type: "button", "aria-label": "Open menu", "aria-controls": "azside", onclick: function () { N.open(); } }, N.icon("menu"));
    var banner = el("div", { class: "azdash-ban", "data-azora-events": "banner", hidden: true });
    var bannerBox = el("div", null, banner);

    var homeGroups = el("div"), allGroups = el("div");
    var side = el("div", { class: "azdash-side" }, [found.upcoming, homeGroups]);
    var meBox = el("div"), cardBox = el("div"), bizBox = el("div"), refreshCards = [];
    pane.home.appendChild(meBox); pane.home.appendChild(cardBox); pane.home.appendChild(bizBox);
    pane.home.appendChild(el("div", { class: "azdash-home" }, [el("div", { "data-azora-events": "next", "data-limit": "4", "data-skip-banner": true }), side]));
    pane.events.appendChild(el("div", { "data-azora-events": "list" }));
    pane.discover.appendChild(found.directory);
    pane.groups.appendChild(allGroups);
    var manage = el("a", { class: "azdash-link", href: MEETINGS_PAGE, text: "Manage all meetings", hidden: true });
    if (found.calendar) pane.groups.appendChild(el("div", null, [el("div", { class: "azdash-row" }, [el("h2", { class: "azdash-h", text: "Meeting calendar" }), manage]), found.calendar]));
    if (found.posts) pane.posts.appendChild(found.posts);
    pane.profile.appendChild(found.profile);
    if (found.lkbi) pane.profile.appendChild(found.lkbi);

    var inner = el("div", { class: "azdash-in" }, [bannerBox, el("div", { class: "azdash-hi" }, hello), panes]);
    var shell = el("div", { class: "azdash" }, [el("div", { class: "azdash-top" }, [menuBtn, topName]), inner]);
    parent.insertBefore(shell, old[0]);
    old.forEach(function (n) { n.setAttribute("data-azdash-old", ""); });

    /* ---- fill the room next to the sidebar, whatever box Webflow has this in. */
    function place() {
      var s = N.space(), left = s.site ? s.side : 0, w = html.clientWidth - left;
      shell.style.width = shell.style.marginLeft = shell.style.paddingTop = "";
      shell.style.setProperty("--azdash-pad", (s.site ? 0 : s.side) + "px");
      var r = shell.getBoundingClientRect();
      if (Math.abs(r.width - w) > 1 || Math.abs(r.left - left) > 1) { shell.style.maxWidth = "none"; shell.style.width = w + "px"; shell.style.marginLeft = (parseFloat(getComputedStyle(shell).marginLeft) || 0) + left - r.left + "px"; }
      // a navbar that floats over the page mustn't cover the top of the dashboard
      var n = nav && /fixed|sticky/.test(getComputedStyle(nav).position) ? nav.getBoundingClientRect() : null;
      if (n && n.height && n.top < 1) shell.style.paddingTop = Math.max(0, n.height - (r.top + scrollY)) + "px";
    }

    /* ---- pages and addresses. Older links keep working: #businesses, #groups,
       #audios, #churches, #lkbi and #forums are parts of Discover. */
    var ALIAS = { "": "home", dashboard: "home", "my-groups": "groups", "your-posts": "posts", "my-posts": "posts" };
    var IN_DISCOVER = ["businesses", "groups", "audios", "churches", "lkbi", "forums"];
    var HASH = { home: "", groups: "#my-groups", posts: "#your-posts", events: "#events", profile: "#profile", discover: "#businesses" };
    function forHash(x) {
      x = String(x || "").replace(/^#/, "");
      if (IN_DISCOVER.indexOf(x) >= 0) return "discover";
      if (/^event\//.test(x)) return "events";
      return ALIAS[x] || (pane[x] ? x : "home");
    }
    var dirTab = "";
    function go(k, byUser) {
      if (!pane[k] || (k === "posts" && noPosts)) k = "home";
      if (current === "discover") dirTab = location.hash; // come back to the same directory tab
      if (k === "home" && current && current !== "home") refreshCards.forEach(function (f) { f(); });
      current = k;
      Object.keys(pane).forEach(function (x) { pane[x].hidden = x !== k; });
      N.current(k, LABEL[k]);
      topName.textContent = LABEL[k]; hello.parentNode.hidden = k !== "home"; inner.classList.toggle("wide", !!pane[k].azWide);
      if (pane[k].azOpen) { pane[k].azOpen(); pane[k].azOpen = null; }
      bannerBox.hidden = k !== "home" && k !== "events";
      if (byUser) {
        var h = k === "discover" && dirTab ? dirTab : HASH[k];
        try { history.replaceState(null, "", location.pathname + location.search + h); } catch (e) {}
        N.close();
        var top = shell.getBoundingClientRect().top; if (top < 0) scrollTo(0, scrollY + top - (nav && /fixed|sticky/.test(getComputedStyle(nav).position) ? nav.offsetHeight : 0) - N.space().top);
      }
    }
    var first = window.__azoraHash !== undefined ? window.__azoraHash : location.hash;
    // The sidebar hands its clicks to us, so pages switch without a reload.
    N.attach({
      shell: shell, nav: nav, place: place, has: function (k) { return !!pane[k]; }, go: function (k) { go(k, true); },
      addPage: function (p, api) { // a private page the server says this person may see
        if (pane[p.id]) return;
        LABEL[p.id] = p.label; HASH[p.id] = "#" + p.id;
        addPane(p.id);
        pane[p.id].azWide = true;
        pane[p.id].azOpen = function () { // load it the first time it's opened
          var box = el("div", { "data-embedded": true }); box.setAttribute(p.attr, "");
          pane[p.id].appendChild(box); doc.head.appendChild(el("script", { src: api + p.script }));
        };
        if (p.card) { // its own summary for Home. The page's server decides what's on it.
          var box = el("div"); cardBox.appendChild(box);
          var load = function () { summary(p, api, box); };
          refreshCards.push(load); load();
          doc.addEventListener("visibilitychange", function () { if (!doc.hidden && current === "home") load(); });
        }
        if (first === "#" + p.id && current === "home") go(p.id);
      }
    });
    go(forHash(first)); place(); addEventListener("load", place); addEventListener("resize", place);
    // The directory writes its own tab into the address as it loads. Put the real one back.
    if (current !== "discover") [0, 300, 1200].forEach(function (ms) {
      setTimeout(function () { if (current !== "discover" && IN_DISCOVER.indexOf(location.hash.slice(1)) >= 0) { dirTab = dirTab || location.hash; try { history.replaceState(null, "", location.pathname + location.search + (/^#event\//.test(first) ? location.hash : HASH[current])); } catch (e) {} } }, ms);
    });
    addEventListener("hashchange", function () { var k = forHash(location.hash); if (k !== current) go(k); });
    doc.addEventListener("azora:go", function (e) { go(e.detail, true); });
    doc.addEventListener("azora:directory", function () { go("discover", true); }); // "See all" on Businesses you follow

    ready();
    if (window.AzoraEvents) [].forEach.call(shell.querySelectorAll("[data-azora-events]"), window.AzoraEvents.mount);

    /* ---- who's here */
    /* ---- Home: who you are, and how your business is doing */
    var nums = {};
    function pic(src, name, sq) {
      var i = el("i", { class: sq ? "sq" : null, "aria-hidden": "true", text: (String(name || "A").trim().charAt(0) || "A").toUpperCase() });
      if (/^https:/.test(src || "")) { var im = el("img", { src: src, alt: "" }); im.onload = function () { i.textContent = ""; i.appendChild(im); }; }
      return i;
    }
    function num(label, value, note, to, up) {
      var v = el("strong", { text: value });
      var n = el(typeof to === "string" ? "a" : to ? "button" : "div", { class: "azdash-n", href: typeof to === "string" ? to : null, type: typeof to === "function" ? "button" : null, onclick: typeof to === "function" ? to : null }, [el("span", { text: label }), v, note ? el("em", { class: up ? "up" : null, text: note }) : null]);
      n.value0 = v; return n;
    }
    function day(s, opt) { return new Date(String(s).length === 10 ? s + "T12:00:00" : s).toLocaleDateString("en-US", opt || { month: "short", day: "numeric" }); }
    function ago(s) { var d = Math.floor((Date.now() - new Date(s)) / 864e5); return d < 1 ? "today" : d === 1 ? "yesterday" : d < 30 ? d + " days ago" : day(s); }
    function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }

    function ring(r) {
      var s = "http://www.w3.org/2000/svg", C = 2 * Math.PI * 25, id = "azdash-rg", v = doc.createElementNS(s, "svg");
      function mk(t, a, into) { var n = doc.createElementNS(s, t); for (var k in a) n.setAttribute(k, a[k]); return into.appendChild(n); }
      v.setAttribute("viewBox", "0 0 58 58"); v.setAttribute("aria-hidden", "true");
      var g = mk("linearGradient", { id: id }, mk("defs", {}, v)); mk("stop", { "stop-color": "#9a6bff" }, g); mk("stop", { offset: "1", "stop-color": "#2f8cff" }, g);
      mk("circle", { cx: 29, cy: 29, r: 25, fill: "none", stroke: "rgba(140,140,160,.2)", "stroke-width": 5 }, v);
      if (r.pct > 0) mk("circle", { cx: 29, cy: 29, r: 25, fill: "none", stroke: "url(#" + id + ")", "stroke-width": 5, "stroke-linecap": "round", "stroke-dasharray": r.pct / 100 * C + " " + C }, v);
      return el("div", { class: "azdash-ring", role: "img", "aria-label": r.name }, [v, el("strong", { text: r.label })]);
    }
    async function summary(p, api, box) {
      try {
        var t = new Date(), today = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
        var token = await window.$memberstackDom.getMemberCookie();
        var d = await fetch(api + p.card + "?today=" + today, { headers: { Authorization: "Bearer " + token }, cache: "no-store" }).then(function (x) { if (x.status === 401 || x.status === 403) return null; if (!x.ok) throw new Error(p.id + " card " + x.status); return x.json(); });
        if (!d) return box.replaceChildren();
        var open = function () { go(p.id, true); };
        box.replaceChildren(el("div", { class: "azdash-me" }, [
          el("div", { class: "azdash-id" }, [d.ring ? ring(d.ring) : null, el("div", null, [el("b", { text: d.title }), el("p", { text: (d.ring ? d.ring.name + " · " : "") + d.line })]),
            el("div", { class: "azdash-acts" }, el("button", { class: "azdash-b", type: "button", text: d.action, onclick: open }))]),
          d.stats.length ? el("div", { class: "azdash-nums" }, d.stats.map(function (s) { return num(s.label, s.value, s.note, open); })) : null]));
      } catch (e) { console.warn("[azora-dash]", e); } // keep what was there
    }

    async function homeCards(m, name, has) {
      var cf = m.customFields || {}, full = String(cf.name || name || "Your profile").trim(), joined = m.createdAt && new Date(m.createdAt);
      var miss = [!m.profileImage && "a photo", !cf.bio && "a short bio"].filter(Boolean);
      var edit = function () { window.AzoraAccount && window.AzoraAccount.openEditor ? window.AzoraAccount.openEditor("profile") : go("profile", true); };
      var row = el("div", { class: "azdash-nums three" });
      function put(k, label, value, to) { var n = num(label, value, "", to); nums[k] = n.value0; row.appendChild(n); }
      put("groups", "Groups", "–", function () { go("groups", true); }); put("following", "Following", "–", function () { go("profile", true); }); put("forum", "Forum posts", "–", "/forums");
      meBox.appendChild(el("div", { class: "azdash-me" }, [
        el("div", { class: "azdash-id" }, [pic(m.profileImage, full), el("div", null, [
          el("b", { text: full }),
          el("p", { text: [m.auth && m.auth.email, joined && !isNaN(joined) ? "Member since " + joined.toLocaleDateString("en-US", { month: "long", year: "numeric" }) : ""].filter(Boolean).join(" · ") }),
          cf.bio ? el("p", { text: String(cf.bio).slice(0, 180) }) : null,
          miss.length ? el("p", { text: "Add " + miss.join(" and ") + " so people know who you are." }) : null]),
          el("div", { class: "azdash-acts" }, el("button", { class: "azdash-b", type: "button", text: "Edit profile", onclick: edit }))]),
        row]));

      var hasBiz = String(cf["business-id"] || "").trim() || has(BUSINESS_PLAN), d;
      var token = await window.$memberstackDom.getMemberCookie(), H = { headers: { Authorization: "Bearer " + token } };
      try {
        d = await fetch(API + "/api/follow?home=1", H).then(function (x) { if (!x.ok) throw new Error("home " + x.status); return x.json(); });
      } catch (e) {
        console.warn("[azora-dash] stats didn't load", e);
      }
      if (hasBiz && (!d || d.businessError)) bizBox.appendChild(el("p", { class: "azdash-none", style: "margin-bottom:26px", text: "Your business stats couldn't load. Refresh to try again." }));
      if (!d) return;
      nums.following.textContent = fmt(d.me.following); nums.forum.textContent = fmt(d.me.threads + d.me.replies);
      if (d.business) business(d.business, has, H);
    }

    function business(b, has, H) {
      try { localStorage.setItem("azora_my_biz", b.slug); } catch (e) {} // your own visits don't count
      var pending = has("pln_business-registration-pending-8216101z6"), yes = has("pln_business-approved-m41qi0ern") || has("pln_business-scholarship-applied-4016201mr"), active = has(BUSINESS_PLAN);
      var tag = b.live ? ["Live", "on"] : yes && !active ? ["Approved", "wait"] : pending ? ["In review", "wait"] : ["Not published", ""];
      var line = b.live ? "Your business page is public." : yes && !active ? "You're approved. Activate your business to go live." : pending ? "We're reviewing your registration. You'll hear from us in your inbox." : "Your page isn't public yet.";
      var head = el("div", { class: "azdash-id" }, [pic(b.logo, b.name, true), el("div", null, [el("b", null, [b.name || "Your business", el("span", { class: "azdash-tag " + tag[1], text: tag[0] })]), el("p", { text: line })]),
        el("div", { class: "azdash-acts" }, [
          b.url ? el("a", { class: "azdash-b", href: b.url, text: "View page" }) : null,
          b.live && !noPosts ? el("button", { class: "azdash-b p", type: "button", text: "New post", onclick: function () { go("posts", true); } }) : null,
          !b.live && yes && !active ? el("button", { class: "azdash-b p", type: "button", text: "Activate", onclick: function () { go("profile", true); } }) : null])]);
      var card = el("div", { class: "azdash-me" }, head); card.style.marginBottom = "30px";
      if (!b.live && !b.followers && !b.visits.total) { bizBox.appendChild(card); return; }

      var v = b.visits, days = v.days, today = days[days.length - 1].n, max = Math.max.apply(null, days.map(function (x) { return x.n; }));
      // Only compare with the 30 days before once we've been counting that long.
      var full = v.since && (new Date(days[0].day) - new Date(v.since)) / 864e5 >= 30, pct = full && v.before ? Math.round((v.total - v.before) / v.before * 100) : null;
      var posts = num("Posts", "–", "", noPosts ? null : function () { go("posts", true); });
      card.appendChild(el("div", { class: "azdash-nums" }, [
        num("Page visits, 30 days", fmt(v.total), pct !== null ? (pct > 0 ? "▲ " + pct + "%" : pct < 0 ? "▼ " + -pct + "%" : "Same") + " vs the 30 days before" : v.since ? "Counting since " + day(v.since) : "Counting starts now", null, pct > 0),
        num("Visits today", fmt(today), ""),
        num("Followers", fmt(b.followers), b.newFollowers ? "+" + fmt(b.newFollowers) + " in 30 days" : "None new in 30 days", null, b.newFollowers > 0),
        posts]));
      if (v.total || b.recent.length) {
        var read = el("small"), bars = el("div", { class: "azdash-bars", role: "img", "aria-label": fmt(v.total) + " visits in the last 30 days" }, days.map(function (x) {
          var u = el("u", { style: "--h:" + (max && x.n ? Math.max(4, x.n / max * 100) : 0) + "%" }), show = function () { read.textContent = day(x.day) + ": " + fmt(x.n) + (x.n === 1 ? " visit" : " visits"); };
          u.addEventListener("pointerenter", show); u.addEventListener("click", show); return u;
        }));
        bars.addEventListener("pointerleave", function () { read.textContent = max ? "Best day: " + fmt(max) : ""; }); read.textContent = max ? "Best day: " + fmt(max) : "";
        card.appendChild(el("div", { class: "azdash-more" }, [
          el("div", null, [el("h3", null, ["Visits per day", read]), bars, el("div", { class: "azdash-ax" }, [el("span", { text: day(days[0].day) }), el("span", { text: "Today" })])]),
          el("div", null, [el("h3", { text: "Newest followers" })].concat(b.recent.length ? b.recent.map(function (f) { return el("div", { class: "azdash-fol" }, [pic(f.avatar, f.name), el("span", { text: f.name }), el("small", { text: ago(f.since) })]); }) : el("p", { style: "margin:0;color:#8b91a4;font-size:14px", text: "No followers yet. Share your page to get your first." })))]));
      }
      bizBox.appendChild(card);

      var src = doc.querySelector('script[src*="/azora-posts.js"]');
      if (!src || noPosts) { posts.remove(); card.querySelector(".azdash-nums").classList.add("three"); return; }
      fetch(new URL(src.src).origin + "/api/my-posts?business=" + encodeURIComponent(b.id), H).then(function (x) { if (!x.ok) throw new Error("posts " + x.status); return x.json(); }).then(function (p) {
        posts.value0.textContent = fmt(p.posts.length);
        var last = p.posts.map(function (x) { return x.createdOn; }).filter(Boolean).sort().pop();
        posts.appendChild(el("em", { text: last ? "Last one " + ago(last) : "Post an update to reach your followers" }));
      }).catch(function (e) { console.warn("[azora-dash]", e); });
    }

    N.member.then(function (m) {
      if (!m) return;
      var cf = m.customFields || {}, name = String(cf["first-name"] || cf.name || "").trim().split(/\s+/)[0];
      if (name) hello.textContent = "Welcome back, " + name;
      function has(id) { return (m.planConnections || []).some(function (p) { return (p.planId === id || (p.plan && p.plan.id === id)) && /^(active|trialing|past_due)$/i.test(p.status || "active"); }); }
      manage.hidden = !has(ADMIN_PLAN);
      if (!has(BUSINESS_PLAN)) { noPosts = true; if (current === "posts") go("home"); }
      homeCards(m, name, has);
      N.groups().then(function (g) {
        if (nums.groups) nums.groups.textContent = g.length;
        [homeGroups, allGroups].forEach(function (box) {
          box.appendChild(el("h2", { class: "azdash-h", text: "My groups" }));
          if (!g.length) return box.appendChild(el("p", { class: "azdash-none" }, ["You're not in a group yet. ", el("button", { type: "button", text: "Find one", onclick: function () { doc.dispatchEvent(new CustomEvent("azora:directory", { detail: { tab: "groups" } })); } })]));
          box.appendChild(el("div", { class: "azdash-groups" }, g.map(function (x) {
            return el("a", { class: "azdash-g", href: x.href }, [
              x.image ? el("img", { src: x.image, alt: "", loading: "lazy" }) : el("i", { "aria-hidden": "true", text: x.name.slice(0, 1).toUpperCase() }),
              el("span", null, [el("b", { text: x.name }), x.next ? el("small", { text: "Next meeting: " + x.next }) : null])]);
          })));
        });
      }).catch(function (e) {
        console.warn("[azora-dash] groups didn't load", e);
        allGroups.appendChild(el("p", { class: "azdash-none", text: "Your groups couldn't load. Refresh to try again." }));
      });
    });
  }

  // The sidebar may still be on its way on a slow connection. The old layout shows
  // meanwhile, and this takes over when it arrives.
  var waited = Date.now();
  function safe() {
    if (!window.AzoraNav && Date.now() - waited < 25000) return void setTimeout(safe, 60);
    try { start(); } catch (e) { console.error("[azora-dash]", e); ready(); } }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", safe); else safe();
})();
