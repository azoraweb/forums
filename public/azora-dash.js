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
    N.member.then(function (m) {
      if (!m) return;
      var cf = m.customFields || {}, name = String(cf["first-name"] || cf.name || "").trim().split(/\s+/)[0];
      if (name) hello.textContent = "Welcome back, " + name;
      function has(id) { return (m.planConnections || []).some(function (p) { return (p.planId === id || (p.plan && p.plan.id === id)) && /^(active|trialing|past_due)$/i.test(p.status || "active"); }); }
      manage.hidden = !has(ADMIN_PLAN);
      if (!has(BUSINESS_PLAN)) { noPosts = true; if (current === "posts") go("home"); }
      N.groups().then(function (g) {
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

  function safe() { try { start(); } catch (e) { console.error("[azora-dash]", e); ready(); } }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", safe); else safe();
})();
