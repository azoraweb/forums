/*!
 * Azora dashboard layout. Loaded by azora-features.js on the dashboard page
 * when the "New dashboard layout" switch allows it.
 *
 * It takes the widgets that are already on the page (profile, directory,
 * posts, meetings, calendar, LKBI), sorts them into pages with a sidebar, adds
 * Events, and hides the old layout around them. On phones the sidebar is a
 * drawer: swipe right to open it, left to close it.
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
  var TEAM_PLANS = ["pln_team-member-y9mv03y5", "pln_board-d0vk03yx"];
  // Pages whose own server decides who may see them. Nobody else gets a link.
  var GUARDED_PAGE = "/app/game", GUARDED_KEY = "azora_pages_api";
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
.azdash { --side:264px; box-sizing:border-box; min-height:100vh; padding-left:var(--side); color:#f2f3f8; text-align:left; font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif; font-size:15px; line-height:1.5; text-transform:none; letter-spacing:normal; transition:padding-left .2s; }
.azdash.rail { --side:60px; }
.azdash-in { max-width:1004px; margin:0 auto; padding:46px 28px 110px; }
.azdash-in.wide { max-width:1240px; padding-left:8px; padding-right:8px; padding-top:8px; }
.azdash-in.wide .azdash-hi { display:none; }
.azdash *, .azdash *::before { box-sizing:border-box; }
.azdash [hidden] { display:none !important; }
[data-azdash-old] { display:none !important; }
.azdash-hi { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:0 0 14px; }
.azdash-hi h1 { margin:0; padding:0; font:inherit; font-size:26px; line-height:1.2; font-weight:700; letter-spacing:-.01em; text-transform:none; color:inherit; }
.azdash-ban { margin-bottom:26px; }
.azdash a:focus-visible, .azside :focus-visible, .azdash-menu:focus-visible { outline:2px solid #8b6cff; outline-offset:-2px; border-radius:8px; }
.azdash-top { display:none; }
.azdash-menu { all:unset; box-sizing:border-box; cursor:pointer; width:44px; height:44px; display:grid; place-items:center; border-radius:8px; color:#c4c8d4; }
.azside, .azside * { box-sizing:border-box; }
.azside { position:fixed; left:0; top:0; bottom:0; width:264px; z-index:40; display:flex; flex-direction:column; background:#0a0a0f; border-right:1px solid rgba(255,255,255,.08); color:#c9cdd9; font:14.5px/1.4 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif; letter-spacing:normal; text-transform:none; text-align:left; transition:width .2s; }
html { overscroll-behavior-x:none; } .azside:focus { outline:none; }
.azside [hidden] { display:none !important; }
.azside-h { display:flex; align-items:center; justify-content:space-between; padding:12px 10px 8px 20px; flex:none; }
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
  .azdash, .azdash.rail { padding-left:0; }
  .azdash-in { padding:4px 16px 100px; } .azdash-in.wide { padding:0; }
  .azdash-top { display:flex; align-items:center; gap:4px; padding:14px 8px 4px; } .azdash-top b { font-size:16px; font-weight:600; }
  .azside, .azside.rail { width:min(300px,84vw); top:0 !important; bottom:0 !important; z-index:2147481000; transform:translateX(-102%); visibility:hidden; transition:transform .24s cubic-bezier(.2,.8,.2,1), visibility 0s .24s; }
  .azside.open { transform:none; visibility:visible; transition:transform .24s cubic-bezier(.2,.8,.2,1); }
  .azside.drag { visibility:visible; transition:none; }
  .azside .azside-r { min-height:44px; font-size:15.5px; }
  .azside-dim { display:block; z-index:2147480999; pointer-events:none; transition:opacity .24s; } .azside-dim.on { opacity:1; pointer-events:auto; } .azside-dim.drag { transition:none; }
}
@media (prefers-reduced-motion:reduce) { .azdash, .azside, .azside-dim { transition:none !important; } }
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

    var pane = {}, tabs = {}, current = "", isAdmin = false;
    var LABEL = { home: "Home", events: "Events", discover: "Discover", groups: "My groups", posts: "My posts", profile: "Profile" };
    var panes = el("div"), hello = el("h1", { text: "Welcome back" }), topName = el("b", { text: "Home" });
    var banner = el("div", { class: "azdash-ban", "data-azora-events": "banner", hidden: true });
    var bannerBox = el("div", null, banner);

    /* ---- the sidebar. It lives on <body>, so no wrapper in the page can clip it. */
    function row(icon, label, to) { // `to` is a function (page inside the dashboard) or an address
      var link = typeof to === "string";
      return el(link ? "a" : "button", { class: "azside-r", type: link ? null : "button", href: link ? to : null, title: label, onclick: link ? null : to }, [svg(icon), el("span", { text: label })]);
    }
    function addPane(k, before) {
      pane[k] = el("section", { class: "azdash-pane", id: "azdash-p-" + k, "aria-label": LABEL[k], hidden: true });
      panes.appendChild(pane[k]);
      if (k !== "profile") mainNav.insertBefore(tabs[k] = row(k, LABEL[k], function () { go(k, true); }), before || null);
    }
    var mainNav = el("div"), siteNav = el("div", { class: "azside-s" }, el("p", { class: "azside-t", text: "Azora" })), teamNav = el("div", { class: "azside-s", hidden: true }, el("p", { class: "azside-t", text: "Team" }));
    var sideGroups = el("div", { class: "azside-g" });
    var avatar = el("i", { "aria-hidden": "true" }), meName = el("span", { text: "Profile" });
    tabs.profile = el("button", { class: "azside-r", type: "button", title: "Profile", onclick: function () { go("profile", true); } }, [avatar, meName]);
    var toggle = el("button", { type: "button", "aria-label": "Collapse sidebar", onclick: function () { small() ? drawer(false) : rail(!side0.classList.contains("rail"), true); } }, svg("panel"));
    var side0 = el("aside", { class: "azside", id: "azside", tabindex: "-1", "aria-label": "Dashboard menu" }, [
      el("div", { class: "azside-h" }, [el("b", { text: "Azora" }), toggle]),
      el("nav", { "aria-label": "Dashboard" }, [mainNav, sideGroups, siteNav, teamNav]),
      el("div", { class: "azside-me" }, tabs.profile)]);
    var dim = el("div", { class: "azside-dim", onclick: function () { drawer(false); } });
    var menuBtn = el("button", { class: "azdash-menu", type: "button", "aria-label": "Open menu", "aria-controls": "azside", "aria-expanded": "false", onclick: function () { drawer(true); } }, svg("menu"));
    Object.keys(LABEL).forEach(function (k) { if (k !== "posts" || found.posts) addPane(k); });

    var homeGroups = el("div"), allGroups = el("div");
    var side = el("div", { class: "azdash-side" }, [found.upcoming, homeGroups]);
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
    doc.body.appendChild(dim); doc.body.appendChild(side0);
    old.forEach(function (n) { n.setAttribute("data-azdash-old", ""); });

    /* ---- where things sit. The page scrolls; the sidebar stays between the navbar and the footer. */
    function small() { return innerWidth < 900; }
    function place() {
      shell.style.width = shell.style.marginLeft = "";
      var w = html.clientWidth, r = shell.getBoundingClientRect();
      if (Math.abs(r.width - w) > 1 || Math.abs(r.left) > 1) { shell.style.width = w + "px"; shell.style.maxWidth = "none"; shell.style.marginLeft = (parseFloat(getComputedStyle(shell).marginLeft) || 0) - r.left + "px"; }
      // a navbar that floats over the page mustn't cover the top of the dashboard
      var n = nav && /fixed|sticky/.test(getComputedStyle(nav).position) ? nav.getBoundingClientRect() : null;
      shell.style.paddingTop = n && n.top < 1 ? Math.max(0, n.height - (r.top + scrollY)) + "px" : "";
      pin();
      if (!small() && side0.classList.contains("open")) drawer(false);
      side0.inert = small() && !side0.classList.contains("open");
      label();
    }
    function pin() {
      if (small()) return;
      var r = shell.getBoundingClientRect(), n = nav ? nav.getBoundingClientRect() : null, stuck = n && /fixed|sticky/.test(getComputedStyle(nav).position) ? Math.max(0, n.bottom) : 0;
      side0.style.top = Math.max(0, stuck, r.top) + "px";
      side0.style.bottom = Math.max(0, innerHeight - r.bottom) + "px";
    }
    function label() { toggle.setAttribute("aria-label", small() ? "Close menu" : side0.classList.contains("rail") ? "Expand sidebar" : "Collapse sidebar"); }
    function rail(on, save) {
      side0.classList.toggle("rail", on); shell.classList.toggle("rail", on); label();
      if (save) try { localStorage.setItem("azora_side_rail", on ? "1" : "0"); } catch (e) {}
    }
    try { rail(localStorage.getItem("azora_side_rail") === "1"); } catch (e) {}
    var wasFocus = null;
    function drawer(on) {
      var was = side0.classList.contains("open");
      side0.classList.remove("drag"); dim.classList.remove("drag"); side0.style.transform = dim.style.opacity = "";
      side0.classList.toggle("open", on); dim.classList.toggle("on", on);
      side0.inert = small() && !on; menuBtn.setAttribute("aria-expanded", String(on)); html.style.overflow = on ? "hidden" : "";
      if (on && !was) { wasFocus = doc.activeElement; side0.focus({ preventScroll: true }); }
      if (!on && was && wasFocus && wasFocus.isConnected) wasFocus.focus({ preventScroll: true });
    }
    addEventListener("scroll", pin, { passive: true });
    addEventListener("resize", place);
    new ResizeObserver(pin).observe(shell);
    addEventListener("keydown", function (e) { if (e.key === "Escape" && side0.classList.contains("open")) drawer(false); });

    /* ---- swipe right to open, left to close. The drawer follows your finger. */
    var T = null;
    function busy(e, open) { // things that need the sideways swipe themselves
      return e.composedPath().some(function (n) {
        if (n.nodeType !== 1 || n === doc.body || n === html) return false;
        if (n.matches('input,textarea,select,[contenteditable="true"],[role="dialog"],[aria-modal="true"],[data-no-swipe],.azi')) return true;
        return !open && n.scrollLeft > 0 && /auto|scroll/.test(getComputedStyle(n).overflowX);
      });
    }
    doc.addEventListener("touchstart", function (e) {
      T = null;
      if (!small() || e.touches.length !== 1) return;
      var open = side0.classList.contains("open");
      if (!open && html.style.overflow === "hidden" || busy(e, open)) return;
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
      if (!pane[k] || tabs[k].hidden) k = "home";
      if (current === "discover") dirTab = location.hash; // come back to the same directory tab
      current = k;
      Object.keys(pane).forEach(function (x) { pane[x].hidden = x !== k; if (x === k) tabs[x].setAttribute("aria-current", "page"); else tabs[x].removeAttribute("aria-current"); });
      topName.textContent = LABEL[k]; hello.parentNode.hidden = k !== "home"; inner.classList.toggle("wide", !!pane[k].azWide);
      if (pane[k].azOpen) { pane[k].azOpen(); pane[k].azOpen = null; }
      bannerBox.hidden = k !== "home" && k !== "events";
      if (byUser) {
        var h = k === "discover" && dirTab ? dirTab : HASH[k];
        try { history.replaceState(null, "", location.pathname + location.search + h); } catch (e) {}
        if (side0.classList.contains("open")) drawer(false);
        var top = shell.getBoundingClientRect().top; if (top < 0) scrollTo(0, scrollY + top - (nav && /fixed|sticky/.test(getComputedStyle(nav).position) ? nav.offsetHeight : 0));
      }
    }
    var first = window.__azoraHash !== undefined ? window.__azoraHash : location.hash;
    go(forHash(first)); place(); addEventListener("load", place);
    // The directory writes its own tab into the address as it loads. Put the real one back.
    if (current !== "discover") [0, 300, 1200].forEach(function (ms) {
      setTimeout(function () { if (current !== "discover" && IN_DISCOVER.indexOf(location.hash.slice(1)) >= 0) { dirTab = dirTab || location.hash; try { history.replaceState(null, "", location.pathname + location.search + (/^#event\//.test(first) ? location.hash : HASH[current])); } catch (e) {} } }, ms);
    });
    addEventListener("hashchange", function () { var k = forHash(location.hash); if (k !== current) go(k); });
    doc.addEventListener("azora:go", function (e) { go(e.detail, true); });
    doc.addEventListener("azora:directory", function () { go("discover", true); }); // "See all" on Businesses you follow

    ready();
    if (window.AzoraEvents) [].forEach.call(shell.querySelectorAll("[data-azora-events]"), window.AzoraEvents.mount);

    /* ---- other Azora pages. A page in dev mode is only listed for admins and developers. */
    function links() {
      var F = window.AzoraFeatures;
      [["forums", "Forums", "/forums", "forums"], ["audios", "Audios", "/listen", "audios"], ["meet", "Meet", "/app/meet"], ["updates", "Updates", "/updates", "changelog"]].forEach(function (l) {
        if (!(l[3] && F && F.blocked && F.blocked(l[3]))) siteNav.appendChild(row(l[0], l[1], l[2]));
      });
    }
    window.AzoraFeatures && window.AzoraFeatures.ready ? window.AzoraFeatures.ready.then(links) : links();
    // Inbox: only when the navbar's inbox button is there, with the same count on it.
    var inbox = null;
    function syncInbox() {
      var btn = doc.querySelector("[data-azora-inbox] .azi-btn"); if (!btn) return;
      if (!inbox) { inbox = row("inbox", "Inbox", function () { drawer(false); window.AzoraInbox && window.AzoraInbox.open && window.AzoraInbox.open(); }); inbox.appendChild(el("em", { hidden: true })); mainNav.insertBefore(inbox, tabs.events); }
      var b = btn.querySelector(".azi-badge"), n = inbox.lastChild, t = b ? b.textContent : "";
      if (n.textContent !== t) n.textContent = t; n.hidden = !t;
    }
    [].forEach.call(doc.querySelectorAll("[data-azora-inbox]"), function (n) { new MutationObserver(syncInbox).observe(n, { childList: true, subtree: true }); });
    syncInbox();

    /* ---- pages that decide for themselves who may see them */
    async function guarded(token) {
      var api = null;
      try { api = localStorage.getItem(GUARDED_KEY); } catch (e) {}
      if (!api) {
        var page = await fetch(GUARDED_PAGE, { credentials: "same-origin" }).then(function (x) { return x.ok ? x.text() : ""; });
        var tag = new DOMParser().parseFromString(page, "text/html").querySelector('script[src*=".vercel.app/azora-"][src$="' + GUARDED_PAGE.split("/").pop() + '.js"]');
        api = tag && new URL(tag.src).origin;
      }
      if (!api || !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(api) && !/^http:\/\/localhost:\d+$/.test(api)) return;
      var d = await fetch(api + "/api/nav", { headers: { Authorization: "Bearer " + token } }).then(function (x) { if (!x.ok) throw new Error("nav " + x.status); return x.json(); });
      (d.pages || []).forEach(function (p) {
        if (pane[p.id]) return;
        LABEL[p.id] = p.label; HASH[p.id] = "#" + p.id;
        addPane(p.id, tabs.events);
        pane[p.id].azWide = true;
        pane[p.id].azOpen = function () { // load it the first time it's opened
          var box = el("div", { "data-embedded": true }); box.setAttribute(p.attr, "");
          pane[p.id].appendChild(box); doc.head.appendChild(el("script", { src: api + p.script }));
        };
        if (first === "#" + p.id && current === "home") go(p.id);
      });
      try { localStorage.setItem(GUARDED_KEY, api); } catch (e) {}
    }

    /* ---- who's here */
    member().then(function (m) {
      if (!m) return;
      var cf = m.customFields || {}, name = String(cf["first-name"] || cf.name || "").trim().split(/\s+/)[0];
      if (name) { hello.textContent = "Welcome back, " + name; meName.textContent = name; }
      avatar.textContent = (name || (m.auth && m.auth.email) || "A").slice(0, 1).toUpperCase();
      if (/^https:/.test(m.profileImage || "")) { var im = el("img", { src: m.profileImage, alt: "" }); im.onload = function () { avatar.textContent = ""; avatar.appendChild(im); }; }
      function has(id) { return (m.planConnections || []).some(function (p) { return (p.planId === id || (p.plan && p.plan.id === id)) && /^(active|trialing|past_due)$/i.test(p.status || "active"); }); }
      isAdmin = has(ADMIN_PLAN); manage.hidden = !isAdmin;
      var portal = null;
      function addPortal() { if (portal) return; portal = row("portal", "Portal", "/portal"); teamNav.insertBefore(portal, teamNav.children[1] || null); teamNav.hidden = false; }
      if (TEAM_PLANS.some(has)) addPortal();
      else [0, 1000, 3000, 6000].forEach(function (ms) { setTimeout(function () { if (doc.querySelector("[data-azora-portal-link][data-azp-ok]")) addPortal(); }, ms); });
      if (isAdmin) { teamNav.appendChild(row("calendar", "Meetings", MEETINGS_PAGE)); teamNav.appendChild(row("admin", "Admin", "/admin")); teamNav.hidden = false; }
      Promise.resolve(window.$memberstackDom.getMemberCookie()).then(guarded).catch(function (e) { console.warn("[azora-dash]", e); });
      if (tabs.posts && !has(BUSINESS_PLAN)) { tabs.posts.hidden = true; if (current === "posts") go("home"); }
      myGroups();
    });

    async function myGroups() {
      var A = window.AzoraAccount;
      try {
        var token = await window.$memberstackDom.getMemberCookie();
        var r = await Promise.all([
          fetch(A.api + "/api/me/access", { headers: { Authorization: "Bearer " + token } }).then(function (x) { if (!x.ok) throw 0; return x.json(); }),
          fetch(A.api + "/api/directory?tab=groups").then(function (x) { if (!x.ok) throw 0; return x.json(); })
        ]);
        var mine = (r[0].groups || []).concat(r[0].hostOf || []), d = r[1];
        var items = d.items.filter(function (g) { return mine.indexOf(g.id) >= 0; });
        var nm = (d.fields.filter(function (f) { return /^next meeting$/i.test(f.name); })[0] || {}).slug;
        [homeGroups, allGroups].forEach(function (box) {
          while (box.firstChild) box.firstChild.remove();
          box.appendChild(el("h2", { class: "azdash-h", text: "My groups" }));
          if (!items.length) return box.appendChild(el("p", { class: "azdash-none" }, ["You're not in a group yet. ", el("button", { type: "button", text: "Find one", onclick: function () { doc.dispatchEvent(new CustomEvent("azora:directory", { detail: { tab: "groups" } })); } })]));
          box.appendChild(el("div", { class: "azdash-groups" }, items.map(function (g) {
            var name = g.f[d.map.title] || "Group", img = d.map.image && g.f[d.map.image], next = nm && g.f[nm];
            return el("a", { class: "azdash-g", href: "/" + d.collectionSlug + "/" + g.slug }, [
              img ? el("img", { src: img, alt: "", loading: "lazy" }) : el("i", { "aria-hidden": "true", text: name.slice(0, 1).toUpperCase() }),
              el("span", null, [el("b", { text: name }), next ? el("small", { text: "Next meeting: " + next }) : null])]);
          })));
        });
        if (items.length) {
          sideGroups.appendChild(el("p", { class: "azside-t", text: "Go to group" }));
          items.slice(0, 6).forEach(function (g) { sideGroups.appendChild(row("dot", g.f[d.map.title] || "Group", "/" + d.collectionSlug + "/" + g.slug)); });
        }
      } catch (e) {
        console.warn("[azora-dash] groups didn't load", e);
        allGroups.appendChild(el("p", { class: "azdash-none", text: "Your groups couldn't load. Refresh to try again." }));
      }
    }
  }

  var ICONS = {
    home: "M3 11l9-7 9 7v9H3zM9 20v-6h6v6", events: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3", discover: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M16 16l5 5",
    groups: "M9 5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5.500a3 3 0 0 1 0 6M18 14.500c2.300.700 3.500 2.700 3.500 5.500", posts: "M4 20h4L20 8l-4-4L4 16zM13 7l4 4",
    game: "M12 3a9 9 0 1 1-9 9M12 8v4l3 2", forums: "M4 5h16v11H10l-5 4v-4H4z", audios: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z", meet: "M3 7h12v10H3zM15 11l6-3v8l-6-3", updates: "M5 4h14v16H5zM9 9h6M9 13h6",
    inbox: "M4 5h16v14H4zM4 13h5l1.500 2.500h3L15 13h5", portal: "M4 8h16v11H4zM9 8V5h6v3M4 13h16", calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", admin: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
    panel: "M4 5h16v14H4zM10 5v14", menu: "M4 8h16M4 16h11", dot: "M12 10.500a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3"
  };
  function svg(k) {
    var n = "http://www.w3.org/2000/svg", s = doc.createElementNS(n, "svg"), p = doc.createElementNS(n, "path");
    [["width", 19], ["height", 19], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", 1.7], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"]].forEach(function (a) { s.setAttribute(a[0], a[1]); });
    p.setAttribute("d", ICONS[k] || ICONS.dot); s.appendChild(p); return s;
  }
  function member() {
    return new Promise(function (resolve) {
      var t0 = Date.now();
      (function poll() {
        var ms = window.$memberstackDom;
        if (ms) return ms.getCurrentMember().then(function (r) { resolve((r && r.data) || null); }, function () { resolve(null); });
        if (Date.now() - t0 > 6000) return resolve(null);
        setTimeout(poll, 80);
      })();
    });
  }
  function safe() { try { start(); } catch (e) { console.error("[azora-dash]", e); ready(); } }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", safe); else safe();
})();
