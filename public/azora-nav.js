/*!
 * Azora sidebar: one navigation for the whole site, like an app.
 * Loaded by azora-features.js. window.__azoraNav says how to run:
 *   site: true   the "Sidebar navigation" switch is on for this visitor. The
 *                Webflow navbar is hidden and the sidebar is on every page.
 *   site: false  only the new dashboard needs it. The navbar stays.
 *
 * On phones it's a drawer: swipe right to open, left to close.
 * Links someone adds to the Webflow navbar later show up here on their own.
 * Nothing in Webflow is changed, so switching it off brings the navbar back.
 */
(function () {
  "use strict";
  if (window.__aznavBoot) return; // a retry can deliver this file twice
  window.__aznavBoot = true;
  var doc = document, html = doc.documentElement, O = window.__azoraNav || {};
  var DASH = O.dash || "/app/dash", ADMIN = O.admin || "/admin", MEETINGS_PAGE = "/app/admin/meetings";
  var BUSINESS_PLAN = "pln_business-5i1py0esb", ADMIN_PLAN = "pln_administrator-jz1ge0dzd", DEV_PLAN = "pln_developer-qk9e0ch7";
  var TEAM_PLANS = ["pln_team-member-y9mv03y5", "pln_board-d0vk03yx"];
  // A page whose own server decides who may see it. Nobody else gets a link.
  var GUARDED_PAGE = "/app/game", GUARDED_KEY = "azora_pages_api";
  // icon, label, address, switch in the admin panel, "in" = only when logged in
  var LINKS = [
    ["forums", "Forums", "/forums", "forums"], ["audios", "Audios", "/listen", "audios"], ["meet", "Meet", "/app/meet", "", "in"], ["updates", "What's new", "/updates", "changelog"],
    ["dream", "Azora's Dream", "/dream"], ["services", "Event services", "/events-azora", "events"], ["kids", "LKBi", "/lkbi", "lkbi"]];
  var W_FULL = 264, W_RAIL = 60, BAR = 54;

  var CSS = `
.azside, .azside * { box-sizing:border-box; }
.azside { position:fixed; left:0; top:0; bottom:0; width:264px; z-index:1900; display:flex; flex-direction:column; background:#0a0a0f; border-right:1px solid rgba(255,255,255,.08); color:#c9cdd9; font:14.5px/1.4 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif; letter-spacing:normal; text-transform:none; text-align:left; }
html { overscroll-behavior-x:none; } .azside:focus { outline:none; }
.azside [hidden] { display:none !important; }
.azside-h { display:flex; align-items:center; justify-content:space-between; padding:12px 10px 10px 15px; flex:none; }
.azside-h b { font-weight:650; font-size:17px; color:#fff; }
.azside-h button { all:unset; box-sizing:border-box; cursor:pointer; width:38px; height:38px; display:grid; place-items:center; border-radius:8px; color:#9298ab; }
.azside-h button:hover { background:rgba(255,255,255,.07); color:#fff; }
.azside nav { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:2px 10px 16px; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.16) transparent; }
.azside .azside-r { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:12px; width:100%; min-height:38px; padding:6px 11px; border-radius:8px; color:#c9cdd9; font:inherit; line-height:1.35; margin-bottom:1px; }
.azside .azside-r:hover { background:rgba(255,255,255,.055); color:#fff; }
.azside .azside-r[aria-current] { background:rgba(255,255,255,.1); color:#fff; font-weight:550; }
.azside .azside-r svg { flex:none; opacity:.85; } .azside .azside-r span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.azside .azside-r em { font:600 11.5px/18px inherit; font-style:normal; min-width:18px; padding:0 5px; text-align:center; border-radius:9px; background:#6f5cf0; color:#fff; font-size:11.5px; }
.azside-t { margin:18px 11px 6px; font-size:12.5px; color:#8b91a4; }
.azside-me { flex:none; border-top:1px solid rgba(255,255,255,.08); padding:8px 10px calc(8px + env(safe-area-inset-bottom)); }
.azside-me .azside-r { min-height:48px; margin:0; }
.azside-me i { flex:none; width:30px; height:30px; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:#26263a; color:#fff; font:600 13px/1 inherit; font-style:normal; } .azside-me img { width:100%; height:100%; object-fit:cover; display:block; }
.azside-dim { display:none; position:fixed; inset:0; background:rgba(0,0,0,.6); opacity:0; }
@media (min-width:900px) {
.azside.rail { width:60px; } .azside.rail .azside-h { padding:12px 11px 8px; } .azside.rail .azside-h b, .azside.rail .azside-r span, .azside.rail .azside-r em, .azside.rail .azside-g, .azside.rail .azside-t { display:none; }
.azside.rail .azside-s { margin-top:12px; padding-top:12px; border-top:1px solid rgba(255,255,255,.08); } .azside.rail .azside-me .azside-r { padding:6px 5px; }
}
.azp-fab { display:none !important; }
@media (min-width:900px) { .azside { visibility:visible !important; transform:none !important; } }
@media (max-width:899px) {
  .azside, .azside.rail { width:min(300px,84vw); top:0 !important; bottom:0 !important; z-index:2147481000; transform:translateX(-102%); visibility:hidden; transition:transform .24s cubic-bezier(.2,.8,.2,1), visibility 0s .24s; }
  .azside.open { transform:none; visibility:visible; transition:transform .24s cubic-bezier(.2,.8,.2,1); }
  .azside.drag { visibility:visible; transition:none; }
  .azside .azside-r { min-height:44px; font-size:15.5px; }
  .azside-dim { display:block; z-index:2147480999; pointer-events:none; transition:opacity .24s; } .azside-dim.on { opacity:1; pointer-events:auto; } .azside-dim.drag { transition:none; }
}
@media (prefers-reduced-motion:reduce) { .azside, .azside-dim { transition:none !important; } }
.azside-h a { display:flex; align-items:center; gap:10px; color:#fff; text-decoration:none; } .azside-h a svg { flex:none; }
.azside.guest .in, .azside:not(.guest) .out { display:none !important; }
.azside-me .azside-cta { justify-content:center; background:#6f5cf0; color:#fff; font-weight:600; min-height:40px; margin-bottom:4px; } .azside-me .azside-cta:hover { background:#7f6dfa; } .azside-me .azside-cta span { flex:none; }
.azside-me .azside-alt { justify-content:center; min-height:38px; } .azside-me .azside-alt span { flex:none; } .azside-me .out svg { display:none; }
@media (min-width:900px) { .azside.rail .azside-h { flex-direction:column; gap:6px; } .azside.rail .azside-h a { gap:0; } .azside.rail .azside-me .out svg { display:block; } .azside.rail .azside-me .out { justify-content:center; padding:6px; } .azside.rail .azside-alt { display:none; } }
.aznav-top { display:none; }
html.aznav-on .w-nav { display:none !important; }
@media (min-width:900px) {
  html.aznav-on body { padding-left:var(--aznav-w) !important; }
  html.aznav-on .aznav-fit { width:var(--aznav-fw) !important; min-width:0 !important; max-width:none !important; margin-left:var(--aznav-ml,0px) !important; margin-right:0 !important; }
  html.aznav-on .azh-g { left:var(--aznav-w); } html.aznav-on .azh-b, html.aznav-on .azh-hi { left:calc(var(--aznav-w) + 18px); }
}
@media (max-width:899px) {
  html.aznav-on body { padding-top:54px !important; } html.aznav-on .azh-g { margin-top:54px; } html.aznav-on { scroll-padding-top:54px; }
  .aznav-top { position:fixed; left:0; right:0; top:0; height:54px; z-index:1900; box-sizing:border-box; display:flex; align-items:center; gap:4px; padding:0 8px; background:#07070b; border-bottom:1px solid rgba(255,255,255,.08); color:#f2f3f8; font:600 16px/1.2 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif; letter-spacing:normal; text-transform:none; }
  .aznav-top button { all:unset; box-sizing:border-box; cursor:pointer; width:44px; height:44px; display:grid; place-items:center; border-radius:8px; color:#c9cdd9; position:relative; } .aznav-top button:focus-visible { outline:2px solid #8b6cff; outline-offset:-2px; }
  .aznav-top a { display:grid; place-items:center; width:38px; height:44px; margin-right:4px; border-radius:8px; }
  .aznav-top b { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; } .aznav-top em { position:absolute; top:4px; right:2px; min-width:17px; padding:0 4px; box-sizing:border-box; border-radius:9px; background:#6f5cf0; color:#fff; font:600 11px/17px -apple-system,"Segoe UI",sans-serif; text-align:center; } .aznav-top [hidden] { display:none; }
}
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
  var ICONS = {
    home: "M3 11l9-7 9 7v9H3zM9 20v-6h6v6", events: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3", discover: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M16 16l5 5",
    groups: "M9 5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5.500a3 3 0 0 1 0 6M18 14.500c2.300.700 3.500 2.700 3.500 5.500", posts: "M4 20h4L20 8l-4-4L4 16zM13 7l4 4",
    game: "M12 3a9 9 0 1 1-9 9M12 8v4l3 2", forums: "M4 5h16v11H10l-5 4v-4H4z", audios: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z", meet: "M3 7h12v10H3zM15 11l6-3v8l-6-3", updates: "M5 4h14v16H5zM9 9h6M9 13h6",
    inbox: "M4 5h16v14H4zM4 13h5l1.500 2.500h3L15 13h5", portal: "M4 8h16v11H4zM9 8V5h6v3M4 13h16", calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", admin: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
    dream: "M12 3l2.500 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z", services: "M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4", kids: "M12 3a6 6 0 0 1 3.500 10.900V17h-7v-3.100A6 6 0 0 1 12 3M9.500 20.500h5", login: "M14 4h5v16h-5M4 12h11M11 8l4 4-4 4",
    panel: "M4 5h16v14H4zM10 5v14", menu: "M4 8h16M4 16h11", dot: "M12 10.500a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3"
  };
  function svg(k) {
    var n = "http://www.w3.org/2000/svg", s = doc.createElementNS(n, "svg"), p = doc.createElementNS(n, "path");
    [["width", 19], ["height", 19], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", 1.7], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"]].forEach(function (a) { s.setAttribute(a[0], a[1]); });
    p.setAttribute("d", ICONS[k] || ICONS.dot); s.appendChild(p); return s;
  }
  // The Azora logo, traced from the original file (1932 units wide). The rings are
  // drawn heavier so they hold up at icon size, and the links are light because
  // the original's near-black ones can't be seen on the dark sidebar.
  var logos = 0;
  function logo(size) {
    var n = "http://www.w3.org/2000/svg", id = "azlogo" + (++logos), far = 772, near = 546, spots = [[0, 0], [0, -far], [near, -near], [far, 0], [near, near], [0, far], [-near, near], [-far, 0], [-near, -near]];
    function mk(tag, a, kids) { var e = doc.createElementNS(n, tag); for (var k in a) e.setAttribute(k, a[k]); (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
    var links = spots.slice(1).map(function (q) { var d = Math.hypot(q[0], q[1]), x = q[0] / d, y = q[1] / d; return "M" + (966 + x * 194).toFixed(0) + " " + (966 + y * 194).toFixed(0) + "L" + (966 + x * (d - 194)).toFixed(0) + " " + (966 + y * (d - 194)).toFixed(0); }).join("");
    return mk("svg", { width: size, height: size, viewBox: "0 0 1932 1932", "aria-hidden": "true" }, [
      mk("defs", {}, [mk("linearGradient", { id: id, x1: ".15", y1: ".15", x2: ".85", y2: ".85" }, [mk("stop", { "stop-color": "#7a48ea" }), mk("stop", { offset: "1", "stop-color": "#1f7cff" })])]),
      mk("path", { d: links, stroke: "#d5d8e2", "stroke-width": 52 })
    ].concat(spots.map(function (q) { return mk("circle", { cx: 966 + q[0], cy: 966 + q[1], r: 161, fill: "none", stroke: "url(#" + id + ")", "stroke-width": 66 }); })));
  }
  function member() {
    // Resolves with the member, or null when Memberstack says nobody is logged in.
    // If it doesn't answer, ask again: a stalled check isn't the same as logged out.
    return new Promise(function (resolve) {
      var t0 = Date.now(), asks = 0;
      (function poll() {
        var ms = window.$memberstackDom;
        if (ms) return ask(ms);
        setTimeout(poll, Date.now() - t0 > 15000 ? 1000 : 80);
      })();
      function ask(ms) {
        var n = ++asks, answered = false;
        function again() { if (!answered && n === asks && asks < 8) ask(ms); }
        ms.getCurrentMember().then(function (r) { answered = true; resolve((r && r.data) || null); }, function () { setTimeout(again, 1000 * n); });
        setTimeout(again, 3000 + 1500 * n);
      }
    });
  }
  function norm(p) { p = String(p || "/").toLowerCase().split(/[?#]/)[0]; return p.length > 1 ? p.replace(/\/+$/, "") : "/"; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var who = member(), dash = null, here = norm(location.pathname), waiting = [];

  /** The groups this member is in or hosts: [{ name, href, image, next }] */
  var groupsOnce = null;
  function groups() {
    return groupsOnce || (groupsOnce = (async function () {
      var api = (window.AzoraAccount && window.AzoraAccount.api !== undefined ? window.AzoraAccount.api : O.accounts) || "", token = await window.$memberstackDom.getMemberCookie();
      var ok = function (x) { if (!x.ok) throw new Error("groups " + x.status); return x.json(); };
      var r = await Promise.all([fetch(api + "/api/me/access", { headers: { Authorization: "Bearer " + token } }).then(ok), fetch(api + "/api/directory?tab=groups").then(ok)]);
      var mine = (r[0].groups || []).concat(r[0].hostOf || []), d = r[1], nm = (d.fields.filter(function (f) { return /^next meeting$/i.test(f.name); })[0] || {}).slug;
      return d.items.filter(function (g) { return mine.indexOf(g.id) >= 0; }).map(function (g) {
        return { name: g.f[d.map.title] || "Group", href: "/" + d.collectionSlug + "/" + g.slug, image: d.map.image && g.f[d.map.image], next: nm && g.f[nm] };
      });
    })());
  }

  function start() {
    doc.head.appendChild(el("style", { id: "aznav-css", text: CSS }));
    var rows = {};
    function row(icon, label, to, cls) { // a link, or a button when `to` is a function
      var link = typeof to === "string", n = el(link ? "a" : "button", { class: "azside-r" + (cls ? " " + cls : ""), type: link ? null : "button", href: link ? to : null, title: label, onclick: link ? null : to }, [svg(icon), el("span", { text: label })]);
      if (link && norm(to) === here && to.indexOf("#") < 0 && here !== norm(DASH)) n.setAttribute("aria-current", "page");
      return n;
    }
    // A dashboard page: switches in place on the dashboard, a normal link everywhere else.
    function page(k, label, hash) {
      var n = rows[k] = row(k, label, DASH + hash, "in");
      n.addEventListener("click", function (e) { if (dash && dash.has(k) && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); dash.go(k); } });
      return n;
    }
    var mainNav = el("div", null, [row("home", "Home", "/", "out"), page("home", "Home", ""), page("events", "Events", "#events"), page("discover", "Discover", "#businesses"), page("groups", "My groups", "#my-groups"), page("posts", "My posts", "#your-posts")]);
    rows.posts.hidden = true;
    var sideGroups = el("div", { class: "azside-g in" }), siteNav = el("div", { class: "azside-s" }, el("p", { class: "azside-t", text: "Azora" })), teamNav = el("div", { class: "azside-s in", hidden: true }, el("p", { class: "azside-t", text: "Team" }));
    var avatar = el("i", { "aria-hidden": "true" }), meName = el("span", { text: "Profile" }), me = page("profile", "Profile", "#profile");
    me.replaceChildren(avatar, meName);
    var toggle = el("button", { type: "button", onclick: function () { small() ? drawer(false) : rail(!side0.classList.contains("rail"), true); } }, svg("panel"));
    var brand = el("a", { href: "/", "aria-label": "Azora home" }, [logo(34), el("b", { text: "Azora" })]);
    var side0 = el("aside", { class: "azside" + (get("azora_nav_in") === "1" ? "" : " guest"), id: "azside", tabindex: "-1", "aria-label": "Azora menu" }, [
      el("div", { class: "azside-h" }, [brand, toggle]),
      el("nav", { "aria-label": "Azora" }, [mainNav, sideGroups, siteNav, teamNav]),
      el("div", { class: "azside-me" }, [me, row("login", "Log in", "/log-in", "out azside-cta"), row("login", "Create an account", "/sign-up", "out azside-alt")])]);
    var dim = el("div", { class: "azside-dim", onclick: function () { drawer(false); } });
    var menuBtn = el("button", { type: "button", "aria-label": "Open menu", "aria-controls": "azside", "aria-expanded": "false", onclick: function () { drawer(true); } }, svg("menu"));
    var topName = el("b", { text: "Azora" }), topInbox = el("button", { type: "button", "aria-label": "Inbox", hidden: true, onclick: openInbox }, [svg("inbox"), el("em", { hidden: true })]);
    var topLogo = el("a", { href: "/", "aria-label": "Azora home" }, logo(30));
    var topBar = el("div", { class: "aznav-top" }, [menuBtn, topLogo, topName, topInbox]);
    doc.body.appendChild(dim); doc.body.appendChild(side0);

    /* ---- sizes. The page scrolls; the sidebar stays between any navbar and the footer edge. */
    function small() { return innerWidth < 900; }
    function width() { return small() ? 0 : side0.classList.contains("rail") ? W_RAIL : W_FULL; }
    function place() {
      if (!small() && side0.classList.contains("open")) drawer(false);
      side0.inert = small() && !side0.classList.contains("open");
      html.style.setProperty("--aznav-w", width() + "px");
      toggle.setAttribute("aria-label", small() ? "Close menu" : side0.classList.contains("rail") ? "Expand sidebar" : "Collapse sidebar");
      toggle.title = small() ? "" : toggle.getAttribute("aria-label") + (/Mac/.test(navigator.platform) ? " (⌘B)" : " (Ctrl+B)");
      if (dash) dash.place();
      pin(); fit();
    }
    function pin() {
      if (small()) return;
      if (O.site) { side0.style.top = "0px"; side0.style.bottom = docked() + "px"; return; }
      if (!dash) return;
      var r = dash.shell.getBoundingClientRect(), n = dash.nav ? dash.nav.getBoundingClientRect() : null, stuck = n && /fixed|sticky/.test(getComputedStyle(dash.nav).position) ? Math.max(0, n.bottom) : 0;
      side0.style.top = Math.max(0, stuck, r.top) + "px";
      side0.style.bottom = Math.max(0, innerHeight - r.bottom) + "px";
    }
    function docked() { // height of a full-width bar at the bottom of the screen, like the audio player
      var h = 0;
      [].forEach.call(doc.body.children, function (n) {
        if (n === side0 || n === dim || n === topBar || getComputedStyle(n).position !== "fixed") return;
        var r = n.getBoundingClientRect();
        if (r.left < 30 && r.width > innerWidth * .9 && r.height > 20 && r.height < 160 && Math.abs(innerHeight - r.bottom) < 3) h = Math.max(h, r.height);
      });
      return h;
    }
    // Some pages stretch a section to the full window, which would run under the
    // sidebar. Find those and fit them into the room next to it.
    var fitted = [];
    function fit() {
      // Before the page has moved over for the sidebar, every section looks stretched.
      if (!O.site || small() || !html.classList.contains("aznav-on") || (parseFloat(getComputedStyle(doc.body).paddingLeft) || 0) < width() - 1) return;
      var side = width(), full = html.clientWidth, room = full - side;
      (function walk(n, depth) {
        [].forEach.call(n.children, function (c) {
          if (c === side0 || c === dim || c === topBar || fitted.indexOf(c) >= 0 || (dash && c === dash.shell) || /^(SCRIPT|STYLE|LINK|IFRAME|NOSCRIPT|SVG|CANVAS)$/i.test(c.tagName)) return;
          var r = c.getBoundingClientRect(); if (!r.width) { return; }
          if (r.width > full - 24 && r.width < innerWidth + 2 && r.left < side - 2 && getComputedStyle(c).position !== "fixed") { fitted.push(c); c.classList.add("aznav-fit"); return; }
          if (depth < 9) walk(c, depth + 1);
        });
      })(doc.body, 0);
      fitted.forEach(function (c) {
        var w = room, ml = 0, i;
        c.style.setProperty("--aznav-fw", w + "px"); c.style.setProperty("--aznav-ml", "0px");
        var r = c.getBoundingClientRect(); if (!r.width) return;
        if (Math.abs(r.width - room) > 1) { w = room * room / r.width; c.style.setProperty("--aznav-fw", w + "px"); } // inside something scaled
        for (i = 0; i < 4; i++) { var off = side - c.getBoundingClientRect().left; if (Math.abs(off) < .5) break; ml += off; c.style.setProperty("--aznav-ml", ml + "px"); }
      });
    }
    function rail(on, save) { side0.classList.toggle("rail", on); if (save) set("azora_side_rail", on ? "1" : "0"); place(); }
    var wasFocus = null;
    function drawer(on) {
      var was = side0.classList.contains("open");
      side0.classList.remove("drag"); dim.classList.remove("drag"); side0.style.transform = dim.style.opacity = "";
      if (!was && !on) return;
      side0.classList.toggle("open", on); dim.classList.toggle("on", on);
      side0.inert = small() && !on; menuBtn.setAttribute("aria-expanded", String(on)); html.style.overflow = on ? "hidden" : "";
      if (on && !was) { wasFocus = doc.activeElement; side0.focus({ preventScroll: true }); }
      if (!on && was && wasFocus && wasFocus.isConnected) wasFocus.focus({ preventScroll: true });
    }
    addEventListener("scroll", pin, { passive: true });
    addEventListener("resize", function () { place(); setTimeout(place, 60); });
    var t1 = 0; new ResizeObserver(function () { clearTimeout(t1); t1 = setTimeout(function () { pin(); fit(); }, 80); }).observe(doc.body);
    // Safari brings a page back from memory exactly as it was left, so tidy up.
    addEventListener("pageshow", function (e) { if (e.persisted) { drawer(false); html.style.overflow = ""; place(); } });
    addEventListener("load", place); [300, 1200, 3500].forEach(function (ms) { setTimeout(place, ms); });
    addEventListener("keydown", function (e) {
      if (e.key === "Escape" && side0.classList.contains("open")) return drawer(false);
      // Ctrl+B (Cmd+B on a Mac) opens and closes it. In a text editor that key still means bold.
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && !e.repeat && String(e.key).toLowerCase() === "b" && (O.site || dash)) {
        if (e.defaultPrevented || e.composedPath().some(function (n) { return n.isContentEditable; })) return;
        e.preventDefault();
        small() ? drawer(!side0.classList.contains("open")) : rail(!side0.classList.contains("rail"), true);
      }
    });

    /* ---- swipe right to open, left to close. The drawer follows your finger. */
    var T = null;
    function busy(e, open) { // things that need the sideways swipe themselves
      return e.composedPath().some(function (n) {
        if (n.nodeType !== 1 || n === doc.body || n === html) return false;
        if (n.matches('input,textarea,select,[contenteditable="true"],[role="dialog"],[aria-modal="true"],[data-no-swipe],.azi,.w-slider,[class*="slider" i],[class*="carousel" i],[class*="lightbox" i],[class*="gallery" i]')) return true;
        return !open && n.scrollLeft > 0 && /auto|scroll/.test(getComputedStyle(n).overflowX);
      });
    }
    doc.addEventListener("touchstart", function (e) {
      T = null;
      if (!small() || e.touches.length !== 1) return;
      var open = side0.classList.contains("open");
      if (!open && (html.style.overflow === "hidden" || (!O.site && !dash)) || busy(e, open)) return;
      T = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, open: open, w: side0.offsetWidth, on: false, dx: 0 };
    }, { passive: true });
    doc.addEventListener("touchmove", function (e) {
      if (!T) return;
      if (e.touches.length !== 1) { if (T.on) drawer(T.open); T = null; return; }
      var dx = e.touches[0].clientX - T.x, dy = e.touches[0].clientY - T.y;
      if (!T.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { T = null; return; }
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        if (T.open ? dx > 0 : dx < 0) { T = null; return; }
        T.on = true; side0.classList.add("drag"); dim.classList.add("drag");
      }
      if (e.cancelable) e.preventDefault();
      T.dx = dx;
      var p = Math.max(0, Math.min(1, (T.open ? 1 : 0) + dx / T.w));
      side0.style.transform = "translateX(" + (p - 1) * 100 + "%)"; dim.style.opacity = p;
    }, { passive: false });
    function lift(e) {
      if (!T || !T.on) { T = null; return; }
      var fast = Math.abs(T.dx) / Math.max(1, e.timeStamp - T.t) > .35, far = Math.abs(T.dx) > T.w * .4, flip = e.type === "touchend" && (fast || far), to = flip ? !T.open : T.open;
      T = null; side0.offsetWidth; drawer(to);
    }
    doc.addEventListener("touchend", lift); doc.addEventListener("touchcancel", lift);

    /* ---- links to the rest of Azora. A page in dev mode is only listed for admins and developers. */
    var listed = {};
    LINKS.forEach(function (l) { listed[l[2]] = 1; });
    function links() {
      var F = window.AzoraFeatures;
      LINKS.forEach(function (l) { if (!(l[3] && F && F.blocked && F.blocked(l[3]))) siteNav.appendChild(row(l[0], l[1], l[2], l[4])); });
      who.then(function () { whenParsed(function () { setTimeout(extras, 600); }); });
    }
    // Anything else in the Webflow navbar that this visitor is allowed to see.
    function extras() {
      [DASH, "/", "/log-in", "/login", "/sign-up", ADMIN, MEETINGS_PAGE, "/portal", GUARDED_PAGE, "/app/meet"].forEach(function (p) { listed[p] = 1; });
      [].forEach.call(doc.querySelectorAll(".w-nav a[href]"), function (a) {
        var name = a.textContent.trim().replace(/\s+/g, " "), u; try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
        if (!name || name.length > 40 || !/^https?:$/.test(u.protocol) || a.getAttribute("href").charAt(0) === "#") return;
        var ours = /(^|\.)azoraapp\.com$/.test(u.hostname) || u.host === location.host, key = ours ? norm(u.pathname) : u.href;
        if (listed[key]) return;
        for (var n = a; n && !n.matches(".w-nav, .w-nav-menu"); n = n.parentElement) if (getComputedStyle(n).display === "none") return;
        listed[key] = 1; siteNav.appendChild(row("dot", name === name.toUpperCase() ? name.charAt(0) + name.slice(1).toLowerCase() : name, ours ? u.pathname + u.search + u.hash : u.href));
      });
    }
    // Don't wait on the switches for more than a moment: with none in dev mode there's nothing to wait for.
    var linked = false; function linkOnce() { if (!linked) { linked = true; links(); } }
    if (window.AzoraFeatures && window.AzoraFeatures.ready && (window.AzoraFeatures.list || []).some(function (f) { return f.mode === "dev"; })) { window.AzoraFeatures.ready.then(linkOnce); setTimeout(linkOnce, 6000); } else linkOnce();

    /* ---- inbox: only when the navbar's inbox button is there, with the same count on it */
    var inbox = null;
    function openInbox() { drawer(false); if (window.AzoraInbox && window.AzoraInbox.open) window.AzoraInbox.open(); }
    function syncInbox() {
      var btn = doc.querySelector("[data-azora-inbox] .azi-btn"); if (!btn) return;
      if (!inbox) { inbox = row("inbox", "Inbox", openInbox, "in"); inbox.appendChild(el("em", { hidden: true })); mainNav.insertBefore(inbox, rows.events); topInbox.hidden = false; }
      var b = btn.querySelector(".azi-badge"), t = b ? b.textContent : "";
      [inbox.lastChild, topInbox.lastChild].forEach(function (n) { if (n.textContent !== t) n.textContent = t; n.hidden = !t; });
    }
    whenParsed(function () {
      [].forEach.call(doc.querySelectorAll("[data-azora-inbox]"), function (n) { new MutationObserver(syncInbox).observe(n, { childList: true, subtree: true }); });
      syncInbox(); place();
    });

    /* ---- a page that decides for itself who may see it */
    async function guarded(token) {
      var api = get(GUARDED_KEY);
      if (!api) {
        var html0 = await fetch(GUARDED_PAGE, { credentials: "same-origin" }).then(function (x) { return x.ok ? x.text() : ""; });
        var tag = new DOMParser().parseFromString(html0, "text/html").querySelector('script[src*=".vercel.app/azora-"][src$="' + GUARDED_PAGE.split("/").pop() + '.js"]');
        api = tag && new URL(tag.src).origin;
      }
      if (!api || !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(api) && !/^http:\/\/localhost:\d+$/.test(api)) return;
      var d = await fetch(api + "/api/nav", { headers: { Authorization: "Bearer " + token } }).then(function (x) { if (!x.ok) throw new Error("nav " + x.status); return x.json(); });
      (d.pages || []).forEach(function (p) {
        if (rows[p.id]) return;
        mainNav.insertBefore(page(p.id, p.label, ""), rows.events);
        rows[p.id].href = p.href; if (norm(p.href) === here) rows[p.id].setAttribute("aria-current", "page");
        if (dash) dash.addPage(p, api); else waiting.push([p, api]);
      });
      set(GUARDED_KEY, api);
    }

    /* ---- who's here */
    who.then(function (m) {
      side0.classList.toggle("guest", !m); set("azora_nav_in", m ? "1" : "0"); brand.href = topLogo.href = m ? DASH : "/";
      if (!m) return;
      var cf = m.customFields || {}, name = String(cf["first-name"] || cf.name || "").trim().split(/\s+/)[0];
      function has(id) { return (m.planConnections || []).some(function (p) { return (p.planId === id || (p.plan && p.plan.id === id)) && /^(active|trialing|past_due)$/i.test(p.status || "active"); }); }
      if (name) meName.textContent = name;
      avatar.textContent = (name || (m.auth && m.auth.email) || "A").slice(0, 1).toUpperCase();
      if (/^https:/.test(m.profileImage || "")) { var im = el("img", { src: m.profileImage, alt: "" }); im.onload = function () { avatar.textContent = ""; avatar.appendChild(im); }; }
      rows.posts.hidden = !has(BUSINESS_PLAN);
      var portal = null, ptl = "[data-azora-portal-link][data-azp-ok]";
      function addPortal() { if (portal) return; portal = row("portal", "Portal", "/portal"); teamNav.insertBefore(portal, teamNav.children[1] || null); teamNav.hidden = false; }
      if (TEAM_PLANS.some(has)) addPortal();
      else [0, 1000, 3000, 6000].forEach(function (ms) { setTimeout(function () { if (doc.querySelector(ptl)) { addPortal(); set("azora_nav_portal", m.id); } else if (ms === 0 && get("azora_nav_portal") === m.id) addPortal(); }, ms); });
      if (has(ADMIN_PLAN)) { teamNav.appendChild(row("calendar", "Meetings", MEETINGS_PAGE)); teamNav.appendChild(row("admin", "Dev panel", ADMIN)); teamNav.hidden = false; }
      groups().then(function (g) {
        if (!g.length) return;
        sideGroups.appendChild(el("p", { class: "azside-t", text: "Go to group" }));
        g.slice(0, 6).forEach(function (x) { sideGroups.appendChild(row("dot", x.name, x.href)); });
      }).catch(function (e) { console.warn("[azora-nav]", e); });
      (function private_(n) {
        Promise.resolve(window.$memberstackDom.getMemberCookie()).then(guarded).catch(function (e) { console.warn("[azora-nav]", e); if (n < 3) setTimeout(function () { private_(n + 1); }, 2500 * (n + 1)); });
      })(0);
    });

    /* ---- on every page, or just the dashboard */
    function goSite() {
      O.site = true;
      if (!topBar.isConnected) doc.body.appendChild(topBar);
      var cur = side0.querySelector('[aria-current="page"] span'); if (cur && !dash) topName.textContent = cur.textContent;
      html.classList.add("aznav-on"); html.classList.remove("aznav-wait");
      place();
    }
    window.AzoraNav = {
      member: who, groups: groups, icon: svg, goSite: goSite,
      open: function () { drawer(true); }, close: function () { drawer(false); },
      space: function () { return { side: width(), site: !!O.site, top: O.site && small() ? BAR : 0 }; },
      current: function (k, label) {
        for (var x in rows) if (x === k) rows[x].setAttribute("aria-current", "page"); else rows[x].removeAttribute("aria-current");
        if (label) topName.textContent = label;
      },
      attach: function (d) {
        dash = d; new ResizeObserver(pin).observe(d.shell);
        waiting.splice(0).forEach(function (w) { d.addPage(w[0], w[1]); });
        place();
      }
    };
    var saved = get("azora_side_rail");
    side0.classList.toggle("rail", saved === null ? innerWidth < 1200 : saved === "1");
    if (O.site) goSite(); else place();
  }
  function whenParsed(fn) { if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", fn); else fn(); }
  function safe() { try { start(); } catch (e) { console.error("[azora-nav]", e); html.classList.remove("aznav-wait", "aznav-on"); } }
  // Start as soon as there's a page to put it in, not after every other script has finished.
  (function begin() { if (doc.body) safe(); else setTimeout(begin, 20); })();
})();
