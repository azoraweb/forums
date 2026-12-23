/*!
 * Azora holiday styles. Loaded by /azora-features.js only while a holiday is
 * showing (or being previewed), so it costs nothing the rest of the year.
 *
 * Adds three things on top of the page, and changes nothing in it:
 *   1. a garland hanging from the bottom edge of the navbar
 *   2. slow drifting shapes (snow, hearts, leaves...), or fireworks
 *   3. a small greeting, once a day per visitor
 * A button in the bottom left lets each visitor stop the drifting shapes. The
 * garland stays, and their choice is remembered for every holiday.
 * Clicks always pass through. Visitors who ask their device for reduced motion
 * get the garland and greeting without any movement.
 */
(function () {
  "use strict";
  var H = window.AzoraHoliday;
  if (!H || H.started) return;
  H.started = true;
  var doc = document, html = doc.documentElement;
  var calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* --------------------------------------------------------------- shapes
     Path strings in a box of about 20 x 20 around 0,0. The garland (SVG) and
     the drifting shapes (canvas) use the same ones. */
  var P = {
    heart: "M0 9C-12 0-10-9-4.6-9C-1.8-9 0-6.6 0-5C0-6.6 1.8-9 4.6-9C10-9 12 0 0 9Z",
    leaf: "M0-11C2-8 3-7 5-7.500C5-5 6-4 9.500-4C8-1 7.500 0 8.500 2.500C5 2.500 3 4 .7 6L.7 11L-.7 11L-.7 6C-3 4-5 2.500-8.500 2.500C-7.500 0-8-1-9.500-4C-6-4-5-5-5-7.500C-3-7-2-8 0-11Z",
    egg: "M0-10C5-10 8-2 8 2.500C8 7 4.500 10 0 10C-4.500 10-8 7-8 2.500C-8-2-5-10 0-10Z",
    petal: "M0-8C5-5 6 2 0 8C-6 2-5-5 0-8Z",
    star: "M0-10L2.600-3.400L9.500-3.100L4.100 1.300L5.900 8.100L0 4.200L-5.900 8.100L-4.100 1.300L-9.500-3.100L-2.600-3.400Z",
    bat: "M0-2.500L1.600-5L2.400-2.200C5-5.500 9-5.500 13-3.500C10.500-2.500 9.800-.5 9.800 1.800C7.800.5 6 .8 5 2.800C3.500 1.800 1.500 2.500 0 5.500C-1.500 2.500-3.500 1.800-5 2.800C-6 .8-7.800.5-9.800 1.800C-9.800-.5-10.500-2.500-13-3.500C-9-5.500-5-5.500-2.400-2.200L-1.600-5Z",
    bulb: "M-2.600-7C-6-3-6 1-4.600 4.500C-3.400 7.500-1.500 9.500 0 11C1.500 9.500 3.400 7.500 4.600 4.500C6 1 6-3 2.600-7Z",
    flag: "M-10-9L10-9L0 10Z",
    rect: "M-3-5L3-5L3 5L-3 5Z"
  };
  // four heart leaves around a stem
  P.clover = (function () {
    var one = "M0 0C-5.500-4-5.500-9.500-2.600-9.500C-1-9.500 0-8.200 0-7C0-8.200 1-9.500 2.600-9.500C5.500-9.500 5.500-4 0 0Z", out = "M-.5 0L.8 0C1.200 5 2.500 8 4.500 10L3.600 11C1.200 8 0 5-.5 0Z";
    [0, 90, 180, 270].forEach(function (deg) {
      var a = (deg + 45) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), i = 0;
      out += one.replace(/-?\d*\.?\d+[ ,]?-?\d*\.?\d+/g, function (m) {
        var n = m.match(/-?\d*\.?\d+/g); i++;
        if (n.length < 2) return m;
        return " " + (n[0] * c - n[1] * s).toFixed(2) + " " + (n[0] * s + n[1] * c).toFixed(2) + " ";
      });
    });
    return out;
  })();

  /* --------------------------------------------------------------- looks
     hang:   what the garland carries, repeated in order   [shape, color]
     drift:  what moves: shapes, colors ([dark mode], [light mode]), direction
     glow:   the soft light under the navbar */
  var LOOKS = {
    "christmas": {
      word: "snow",
      wire: "#2f9e63", glow: ["#ff4d5e", "#ffc94d", "#2fd27a"], lit: true,
      hang: [["bulb", "#ff4d5e"], ["bulb", "#ffc94d"], ["bulb", "#2fd27a"], ["bulb", "#5b8cff"], ["bulb", "#a78bff"]],
      drift: { shape: ["dot", "dot", "dot", "mark"], dark: ["#ffffff", "#dfe8ff"], light: ["#8fb0ea", "#a99cf0"], move: "fall", n: 46, size: [2, 5] }
    },
    "new-year": {
      word: "confetti",
      wire: "#b9962f", glow: ["#ffd76a", "#a78bff", "#5b8cff"], lit: true,
      hang: [["star", "#ffd76a"], ["bulb", "#fff1c2"], ["bulb", "#a78bff"], ["bulb", "#fff1c2"]],
      drift: { shape: ["rect"], dark: ["#ffd76a", "#fff1c2", "#a78bff", "#5b8cff"], light: ["#d9a520", "#8b6cff", "#3d7bff"], move: "tumble", n: 20, size: [6, 10] },
      burst: ["#ffd76a", "#a78bff", "#6fa0ff"]
    },
    "valentines": {
      word: "hearts",
      wire: "#8b4a6b", glow: ["#ff5f8f", "#a76bff", "#ff5f8f"],
      hang: [["heart", "#ff5f8f"], ["heart", "#ffa3c0"], ["heart", "#a78bff"]],
      drift: { shape: ["heart"], dark: ["#ff5f8f", "#ff8fb0", "#a78bff"], light: ["#f0437a", "#ff8fb0", "#8b6cff"], move: "rise", n: 20, size: [7, 15] }
    },
    "st-patricks": {
      word: "clovers",
      wire: "#2c7a4b", glow: ["#23c46b", "#ffd05a", "#23c46b"],
      hang: [["clover", "#2fd27a"], ["clover", "#1fa45a"], ["clover", "#ffd05a"]],
      drift: { shape: ["clover"], dark: ["#2fd27a", "#1fa45a", "#7be3a8"], light: ["#149a50", "#2fbf70"], move: "tumble", n: 18, size: [8, 15] }
    },
    "easter": {
      word: "petals",
      wire: "#8a7fb5", glow: ["#ff9ecb", "#8fd8ff", "#ffe08a"],
      hang: [["egg", "#ff9ecb"], ["egg", "#8fd8ff"], ["egg", "#ffe08a"], ["egg", "#b79bff"], ["egg", "#96e6b3"]],
      drift: { shape: ["petal"], dark: ["#ffc2dd", "#ff9ecb", "#ffe3f0"], light: ["#f58bbb", "#ffb0d3"], move: "tumble", n: 22, size: [6, 11] }
    },
    "july-4": {
      word: "fireworks",
      wire: "#6b7aa8", glow: ["#ff4d5e", "#ffffff", "#3d7bff"], tight: true,
      hang: [["flag", "#e8384a"], ["flag", "#ffffff"], ["flag", "#2f62e0"]],
      drift: null, burst: ["#ff5a6a", "#ffffff", "#5b8cff"], burstLight: ["#e8384a", "#8b6cff", "#2f62e0"]
    },
    "halloween": {
      word: "bats",
      wire: "#6b5a7d", glow: ["#ff8a2b", "#8b4dff", "#ff8a2b"], lit: true,
      hang: [["pumpkin", "#ff8a2b"], ["bat", "#a06bff"]],
      drift: { shape: ["bat"], dark: ["#8b5cf0", "#6b4bb8", "#ff8a2b"], light: ["#3a2a55", "#5a3f8c"], move: "fly", n: 9, size: [11, 20] }
    },
    "thanksgiving": {
      word: "leaves",
      wire: "#8a5a34", glow: ["#ff9a3d", "#d9502e", "#ffc94d"],
      hang: [["leaf", "#e8662e"], ["leaf", "#ffb23d"], ["leaf", "#c9402b"], ["leaf", "#d98a3a"]],
      drift: { shape: ["leaf"], dark: ["#e8662e", "#ffb23d", "#c9402b", "#a8692f"], light: ["#d9561f", "#e89a22", "#b5351f"], move: "tumble", n: 18, size: [10, 18] }
    }
  };
  var L = LOOKS[H.key];
  if (!L) return;

  /* ----------------------------------------------------------- light/dark
     The site's light mode may flip the whole page's colors with a CSS filter.
     If so, flip ours back so red bulbs stay red. */
  function inverted(el) { return !!el && /invert\((?!0\))/.test(getComputedStyle(el).filter || ""); }
  function brightness(el) {
    var m = el && /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(getComputedStyle(el).backgroundColor);
    return m && m[4] !== "0" ? (m[1] * 0.3 + m[2] * 0.59 + m[3] * 0.11) / 255 : null;
  }
  function tone() {
    var flipHtml = inverted(html), flip = flipHtml || inverted(doc.body);
    var b = brightness(doc.body); if (b === null) b = brightness(html);
    var light = b !== null && b > 0.6;
    if (flip) light = !light;
    var sw = doc.querySelector('button[aria-label*="light/dark" i][aria-pressed]');
    if (sw) light = sw.getAttribute("aria-pressed") === "true";
    return { light: light, counter: flipHtml };
  }
  var T = tone();

  /* --------------------------------------------------------------- frame */
  var css = doc.createElement("style");
  css.textContent = [
    ".azh{position:fixed;inset:0;z-index:2000;pointer-events:none;overflow:hidden;contain:strict}",
    ".azh.flip,.azh-hi.flip{filter:invert(1) hue-rotate(180deg)}",
    ".azh canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".azh-g{position:absolute;left:0;top:0;width:100%;will-change:transform}",
    ".azh-g svg{position:absolute;left:0;top:0;display:block;overflow:visible}",
    ".azh-g:before{content:'';position:absolute;left:0;right:0;top:0;height:110px;background:var(--glow);opacity:.2;-webkit-mask:linear-gradient(#000,transparent);mask:linear-gradient(#000,transparent)}",
    ".azh.light .azh-g:before{opacity:.24}",
    ".azh-g .tw{animation:azh-tw 3.2s ease-in-out infinite}",
    ".azh-g .sw{animation:azh-sw 5s ease-in-out infinite alternate;transform-box:view-box}",
    "@keyframes azh-tw{0%,100%{opacity:1}50%{opacity:.35}}",
    "@keyframes azh-sw{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}",
    ".azh-calm .tw,.azh-calm .sw{animation:none!important}",
    // the phone menu opens right where the garland hangs
    "html:has(.w-nav-button.w--open) .azh-g{opacity:0}",
    ".azh-hi{position:fixed;left:18px;bottom:18px;z-index:2001;display:flex;align-items:center;gap:12px;box-sizing:border-box;max-width:min(380px,calc(100vw - 100px));padding:12px 10px 12px 16px;border-radius:14px;",
    "background:#0d0d16;border:1px solid rgba(139,108,255,.4);color:#f2f3f8;font:600 14.5px/1.35 Inter,-apple-system,Segoe UI,Roboto,sans-serif;text-align:left;text-transform:none;letter-spacing:0;box-shadow:0 18px 44px -14px rgba(0,0,0,.6);transition:opacity .35s,transform .35s}",
    ".azh-hi.light{background:#fff;color:#14121f;border-color:rgba(124,77,255,.3);box-shadow:0 18px 44px -16px rgba(60,40,120,.4)}",
    ".azh-hi.out{opacity:0;transform:translateY(12px)}",
    ".azh-hi i{font-style:normal;font-size:22px;line-height:1}",
    ".azh-hi small{display:block;font-weight:400;font-size:12.5px;opacity:.7;margin-top:2px}",
    ".azh-hi button{all:unset;box-sizing:border-box;cursor:pointer;width:32px;height:32px;border-radius:9px;text-align:center;font-size:20px;line-height:30px;opacity:.65;flex:none}",
    ".azh-hi button:hover{opacity:1;background:rgba(139,108,255,.18)}.azh-hi button:focus-visible{outline:2px solid #8b6cff;opacity:1}",
    ".azh-b{all:unset;box-sizing:border-box;position:fixed;left:18px;bottom:20px;z-index:2001;display:flex;align-items:center;height:44px;min-width:44px;max-width:calc(100vw - 100px);padding:0 11px;border-radius:22px;cursor:pointer;white-space:nowrap;",
    "background:#0d0d16;border:1px solid rgba(139,108,255,.4);color:#f2f3f8;font:600 13.5px/1 Inter,-apple-system,Segoe UI,Roboto,sans-serif;text-transform:none;letter-spacing:0;box-shadow:0 10px 26px -10px rgba(0,0,0,.6)}",
    ".azh-b.light{background:#fff;color:#14121f;border-color:rgba(124,77,255,.35);box-shadow:0 10px 26px -12px rgba(60,40,120,.45)}",
    ".azh-b.flip{filter:invert(1) hue-rotate(180deg)}",
    ".azh-b:focus-visible{outline:2px solid #8b6cff;outline-offset:3px}",
    ".azh-b i{position:relative;font-style:normal;font-size:20px;line-height:20px;width:20px;text-align:center;flex:none}",
    ".azh-b[aria-checked=false] i{filter:grayscale(1);opacity:.7}",
    ".azh-b[aria-checked=false] i:after{content:'';position:absolute;left:-3px;right:-3px;top:9px;height:2px;border-radius:2px;background:currentColor;transform:rotate(-45deg)}",
    ".azh-b span{max-width:0;opacity:0;overflow:hidden;line-height:20px;transition:max-width .3s,opacity .2s,margin .3s}",
    ".azh-b.open span,.azh-b:focus-visible span{max-width:190px;opacity:1;margin:0 4px 0 9px}",
    "@media(hover:hover){.azh-b:hover span{max-width:190px;opacity:1;margin:0 4px 0 9px}}",
    ".azh-calm~.azh-b span{transition:none}",
    "@media print{.azh,.azh-hi,.azh-b{display:none}}"
  ].join("");
  doc.head.appendChild(css);

  var layer = doc.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  var garland = doc.createElement("div");
  garland.className = "azh-g";
  garland.style.setProperty("--glow", "linear-gradient(90deg," + L.glow.join(",") + ")");
  layer.appendChild(garland);
  function paintTone() {
    layer.className = "azh" + (T.light ? " light" : "") + (T.counter ? " flip" : "") + (calm || !H.animate ? " azh-calm" : "");
    if (btn) { btn.classList.toggle("light", T.light); btn.classList.toggle("flip", T.counter); }
    if (hi) { hi.classList.toggle("light", T.light); hi.classList.toggle("flip", T.counter); }
  }

  /* -------------------------------------------------------------- garland */
  function nav() {
    var els = doc.querySelectorAll(".w-nav, header, [role=banner], nav"), best = null;
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      // a wide bar near the top of the page (on the dash it's narrower than the window)
      if (r.width > Math.min(innerWidth * 0.6, 560) && r.height > 30 && r.height < 220 && r.top + scrollY < 160 + scrollY && r.top < 160) {
        if (!best || r.width * r.height > best.a) best = { el: els[i], a: r.width * r.height };
      }
    }
    return best && best.el;
  }
  var navEl = null, lastY = null, queued = false;
  function place() {
    queued = false;
    if (navEl && !navEl.isConnected) navEl = nav();
    var y = navEl ? navEl.getBoundingClientRect().bottom : -scrollY;
    y = Math.round(y * 2) / 2;
    if (y === lastY) return;
    lastY = y;
    garland.style.transform = "translateY(" + y + "px)";
    garland.style.visibility = y < -120 ? "hidden" : "";
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(place); } }

  function piece(kind, color, id) {
    if (kind === "bulb") {
      return '<circle cy="2" r="15" fill="url(#azh-h' + id + ')" class="tw"/><rect x="-2.800" y="-11" width="5.600" height="4.500" rx="1" fill="#4a5a52"/><path d="' + P.bulb + '" fill="' + color + '"/><path d="M-2.600-3.500C-3.600-.5-3 2-2.200 3.500" stroke="#fff" stroke-opacity=".65" stroke-width="1.300" fill="none" stroke-linecap="round"/>';
    }
    if (kind === "pumpkin") {
      return '<circle r="16" fill="url(#azh-h' + id + ')" class="tw"/><path d="M-1-11L2-12L1.500-6L-1.500-6Z" fill="#4f8a4a"/><ellipse cx="-4.500" cy="1" rx="5.500" ry="7.500" fill="#e8721c"/><ellipse cx="4.500" cy="1" rx="5.500" ry="7.500" fill="#e8721c"/><ellipse cy="1" rx="5" ry="8" fill="' + color + '"/><path d="M-5.500-.5L-3.500-3.500L-1.500-.5ZM1.500-.5L3.500-3.500L5.500-.5ZM-5.500 2.500L-3 3.500L-1.500 2.500L0 3.500L1.500 2.500L3 3.500L5.500 2.500C4 6.500-4 6.500-5.500 2.500Z" fill="#2a1206"/>';
    }
    var out = '<path d="' + P[kind] + '" fill="' + color + '"/>';
    if (kind === "egg") out += '<path d="M-7-1.500L-3.500 1L0-1.500L3.500 1L7-1.500" stroke="#fff" stroke-width="1.500" fill="none"/><circle cx="-3" cy="5.500" r="1" fill="#fff"/><circle cx="3" cy="5.500" r="1" fill="#fff"/><circle cy="6" r="1" fill="#fff"/>';
    if (kind === "leaf") out += '<path d="M0-7L0 6M0 1L-5-2M0 1L5-2" stroke="#000" stroke-opacity=".28" stroke-width=".9" fill="none"/>';
    if (kind === "flag" && color === "#ffffff") out = '<path d="' + P.flag + '" fill="#fff" stroke="#b9c3dd" stroke-width=".6"/><path transform="translate(0 -3) scale(.45)" d="' + P.star + '" fill="#2f62e0"/>';
    return out;
  }

  var drawnW = 0;
  function drawGarland() {
    var w = html.clientWidth;
    if (!w || w === drawnW) return;
    drawnW = w;
    var small = w < 640, scale = small ? 0.72 : 0.95;
    var swag = w / Math.max(2, Math.round(w / (small ? 170 : 250)));      // one dip of the wire
    var sag = small ? 13 : 20;
    var gap = L.tight ? 21 * scale : (small ? 36 : 50);
    var n = Math.max(2, Math.round(w / gap)); gap = w / n;
    function yAt(x) { var t = (x % swag) / swag; return 4 * sag * t * (1 - t); }
    var d = "M0 0";
    for (var x = 0; x < w - 1; x += swag) d += "Q" + (x + swag / 2).toFixed(1) + " " + sag * 2 + " " + (x + swag).toFixed(1) + " 0";
    var defs = L.hang.map(function (h, i) {
      return '<radialGradient id="azh-h' + i + '"><stop offset="0" stop-color="' + h[1] + '" stop-opacity=".6"/><stop offset="1" stop-color="' + h[1] + '" stop-opacity="0"/></radialGradient>';
    }).join("");
    var out = "";
    for (var i = 0; i < n; i++) {
      var px = (i + 0.5) * gap, k = i % L.hang.length, kind = L.hang[k][0];
      var py = yAt(px) + (kind === "bulb" ? 9 : kind === "flag" ? 8.5 : 10) * scale;
      out += '<g transform="translate(' + px.toFixed(1) + " " + py.toFixed(1) + ") scale(" + scale + ')"><g class="' + (kind === "flag" ? "" : "sw") + '" style="transform-origin:0 -10px;animation-delay:-' + ((i * 1.7) % 5).toFixed(1) + 's">' +
        piece(kind, L.hang[k][1], k).replace('class="tw"', 'class="tw" style="animation-delay:-' + ((i * 0.83) % 3.2).toFixed(2) + 's"') + "</g></g>";
    }
    garland.innerHTML = '<svg width="' + w + '" height="70" viewBox="0 0 ' + w + ' 70"><defs>' + defs + '</defs><path d="' + d + '" fill="none" stroke="' + L.wire + '" stroke-width="1.600"/>' + out + "</svg>";
  }

  /* ------------------------------------------------------ drifting shapes */
  var canvas, ctx, W = 0, HH = 0, bits = [], sparks = [], sprites = {}, raf = 0, prev = 0, nextBurst = 0.8;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  // Each shape is drawn once and then stamped, which keeps every frame cheap.
  function sprite(shape, color, size) {
    var id = shape + color + Math.round(size);
    if (sprites[id]) return sprites[id];
    var dpr = 2, box = Math.ceil(size * 3), c = doc.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = box * dpr;
    g.scale(dpr, dpr); g.translate(box / 2, box / 2);
    if (shape === "dot") {
      var r = g.createRadialGradient(0, 0, 0, 0, 0, size);
      r.addColorStop(0, color); r.addColorStop(0.45, color); r.addColorStop(1, color + "00");
      g.fillStyle = r; g.beginPath(); g.arc(0, 0, size, 0, 7); g.fill();
    } else if (shape === "mark") {
      // a snowflake in the shape of the Azora logo
      var R = size * 1.05, q = size * 0.24;
      g.strokeStyle = color; g.lineWidth = Math.max(0.8, size * 0.11);
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4, cx = Math.cos(a), cy = Math.sin(a);
        g.beginPath(); g.moveTo(cx * q, cy * q); g.lineTo(cx * (R - q), cy * (R - q)); g.stroke();
        g.beginPath(); g.arc(cx * R, cy * R, q, 0, 7); g.stroke();
      }
      g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke();
    } else {
      g.scale(size / 10, size / 10); g.fillStyle = color; g.fill(new Path2D(P[shape]));
    }
    return (sprites[id] = { c: c, box: box });
  }

  function spawn(b, anywhere) {
    var D = L.drift, small = W < 640;
    b.shape = pick(D.shape);
    b.size = rnd(D.size[0], D.size[1]) * (b.shape === "mark" ? 2.3 : 1) * (small ? 0.85 : 1);
    b.sp = sprite(b.shape, pick(T.light ? D.light : D.dark), b.size);
    b.depth = rnd(0.55, 1);
    b.alpha = b.depth * (b.shape === "dot" ? 0.8 : b.shape === "mark" ? 0.75 : 0.6);
    b.t = rnd(0, 6.3); b.rot = rnd(0, 6.3); b.vr = rnd(-0.6, 0.6); b.sway = rnd(8, 26);
    b.x = rnd(0, W); b.vx = 0;
    if (D.move === "fall") { b.vy = rnd(22, 48) * b.depth; b.vr *= 0.4; }
    if (D.move === "tumble") { b.vy = rnd(26, 50) * b.depth; b.sway *= 1.6; }
    if (D.move === "rise") { b.vy = -rnd(20, 42) * b.depth; b.rot = rnd(-0.3, 0.3); b.vr = 0; }
    if (D.move === "fly") { b.dir = Math.random() < 0.5 ? -1 : 1; b.vx = b.dir * rnd(35, 75) * b.depth; b.vy = 0; b.rot = 0; b.vr = 0; }
    if (D.move === "fly") { b.x = anywhere ? rnd(0, W) : b.dir > 0 ? -40 : W + 40; b.y = rnd(HH * 0.12, HH * 0.8); }
    else b.y = anywhere ? rnd(0, HH) : b.vy > 0 ? -30 : HH + 30;
    return b;
  }

  function burst() {
    var colors = T.light && L.burstLight ? L.burstLight : L.burst;
    var x = rnd(W * 0.08, W * 0.92), y = rnd(HH * 0.28, HH * 0.6), n = W < 640 ? 22 : 34, c = pick(colors), c2 = pick(colors), v = rnd(70, 125);
    for (var i = 0; i < n; i++) {
      var a = i / n * 6.283 + rnd(-0.06, 0.06), k = v * (i % 2 ? 1 : 0.62);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, life: 0, max: rnd(1.3, 1.9), c: i % 2 ? c : c2 });
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - prev) / 1000 || 0);
    prev = now;
    ctx.clearRect(0, 0, W, HH);
    for (var i = 0; i < bits.length; i++) {
      var b = bits[i], sx = 1;
      b.t += dt; b.y += b.vy * dt; b.x += b.vx * dt; b.rot += b.vr * dt;
      if (b.y > HH + 40 || b.y < -40 || b.x > W + 60 || b.x < -60) spawn(b);
      var x = b.x + (b.vx ? 0 : Math.sin(b.t * 0.7) * b.sway), y = b.y + (b.vx ? Math.sin(b.t * 1.6) * 14 : 0), sy = 1;
      if (L.drift.move === "tumble") sx = Math.cos(b.t * 1.3) * 0.75 + (Math.cos(b.t * 1.3) < 0 ? -0.25 : 0.25);  // turning over as it falls
      if (L.drift.move === "fly") sy = 0.7 + Math.sin(b.t * 9) * 0.3;                                               // wings
      ctx.save();
      ctx.globalAlpha = b.alpha; ctx.translate(x, y); ctx.rotate(b.rot); ctx.scale(sx, sy);
      ctx.drawImage(b.sp.c, -b.sp.box / 2, -b.sp.box / 2, b.sp.box, b.sp.box);
      ctx.restore();
    }
    if (L.burst) {
      nextBurst -= dt;
      if (nextBurst < 0) { burst(); nextBurst = rnd(2.2, 4); }
      ctx.lineCap = "round"; ctx.lineWidth = 2;
      for (var j = sparks.length - 1; j >= 0; j--) {
        var s = sparks[j];
        s.life += dt;
        if (s.life > s.max) { sparks.splice(j, 1); continue; }
        var drag = Math.pow(0.22, dt);
        s.vx *= drag; s.vy = s.vy * drag + 34 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.globalAlpha = 0.8 * (1 - s.life / s.max);
        ctx.strokeStyle = s.c;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.09, s.y - s.vy * 0.09 - 0.1); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  function size() {
    if (!canvas) return;
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = innerWidth; HH = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function fill() {
    bits = [];
    if (!L.drift) return;
    var n = Math.round(L.drift.n * Math.min(1, Math.max(0.45, W / 1200)));
    for (var i = 0; i < n; i++) bits.push(spawn({}, true));
  }
  function go() { if (canvas && floating && !raf && !doc.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame); } }
  function halt() { cancelAnimationFrame(raf); raf = 0; }

  /* ------------------------------------------------------- on/off button */
  var FLOAT_KEY = "azora_holiday_float", floating = true, btn = null, folding = 0;
  try { floating = localStorage.getItem(FLOAT_KEY) !== "off"; } catch (e) {}
  function setFloating(on) {
    floating = on;
    if (on) { size(); fill(); sparks = []; nextBurst = 0.4; go(); }
    else { halt(); ctx.clearRect(0, 0, W, HH); }
    label();
  }
  function label() {
    btn.setAttribute("aria-checked", String(floating));
    btn.lastChild.textContent = "Turn " + (floating ? "off " : "on ") + L.word;
  }
  function unfold(ms) {
    btn.classList.add("open");
    clearTimeout(folding);
    folding = setTimeout(function () { btn.classList.remove("open"); }, ms);
  }
  function addButton() {
    btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "azh-b";
    btn.setAttribute("role", "switch");
    btn.setAttribute("aria-label", "Floating " + L.word);
    btn.innerHTML = '<i aria-hidden="true"></i><span aria-hidden="true"></span>';
    btn.firstChild.textContent = H.emoji;
    btn.onclick = function () {
      setFloating(!floating);
      try { localStorage.setItem(FLOAT_KEY, floating ? "on" : "off"); } catch (e) {}
      unfold(2200);
    };
    label();
    html.appendChild(btn);
    // the same choice in every open tab
    addEventListener("storage", function (e) { if (e.key === FLOAT_KEY && (e.newValue !== "off") !== floating) setFloating(!floating); });
  }
  // Sit above anything already docked in that corner, like the audio player.
  function dock() {
    var up = 0, els = doc.elementsFromPoint(40, innerHeight - 30);
    for (var i = 0; i < els.length && !up; i++) {
      var el = els[i];
      if ((btn && btn.contains(el)) || (hi && hi.contains(el))) continue;
      while (el && el !== html && getComputedStyle(el).position !== "fixed") el = el.parentElement;
      if (!el || el === html) continue;
      var r = el.getBoundingClientRect();
      if (r.height < innerHeight * 0.4) up = Math.round(innerHeight - r.top);
    }
    if (btn) btn.style.bottom = (up ? up + 12 : 20) + "px";
    if (hi) hi.style.bottom = (up ? up + 12 : 20) + (btn ? 54 : 0) + "px";
  }

  /* ------------------------------------------------------------- greeting */
  var hi = null;
  function greet() {
    var seenKey = "azora_holiday_hi", today = H.key + " " + new Date().toDateString();
    if (!H.preview) {
      if (!H.greeting) return;
      try { if (localStorage.getItem(seenKey) === today) return; localStorage.setItem(seenKey, today); } catch (e) { return; }
    }
    hi = doc.createElement("div");
    hi.className = "azh-hi out";
    hi.setAttribute("role", "status");
    hi.innerHTML = '<i aria-hidden="true"></i><span><span></span></span><button type="button" aria-label="Close">×</button>';
    hi.children[0].textContent = H.emoji;
    hi.children[1].firstChild.textContent = H.greeting || H.name;
    if (H.preview) { var s = doc.createElement("small"); s.textContent = "Preview. Only you can see this."; hi.children[1].appendChild(s); }
    function close() { hi.classList.add("out"); setTimeout(function () { hi.remove(); }, 400); }
    hi.lastChild.onclick = close;
    html.appendChild(hi);
    dock(); paintTone();
    if (btn) unfold(9000);  // spell the button out while the greeting is up
    setTimeout(function () { hi.classList.remove("out"); }, 60);
    if (!H.preview) setTimeout(close, 9000);
  }

  /* ---------------------------------------------------------------- start */
  function start() {
    T = tone();
    navEl = nav();
    paintTone();
    // on <html>, not <body>, so page zoom and layout scripts don't move it
    html.appendChild(layer);
    drawGarland(); place();
    if (H.animate && !calm) {
      canvas = doc.createElement("canvas");
      ctx = canvas.getContext("2d");
      layer.insertBefore(canvas, garland);
      size(); if (floating) fill(); go();
      addButton(); dock(); paintTone();
      doc.addEventListener("visibilitychange", function () { doc.hidden ? halt() : go(); });
    }
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", function () {
      var w = W;
      if (!navEl) navEl = nav();
      drawGarland(); lastY = null; queue(); dock();
      // phone address bars resize the height constantly; only refill on a new width
      size(); if (canvas && w !== W) fill();
    });
    // the navbar can grow or appear once fonts, logos and Memberstack load
    [400, 1500, 4000].forEach(function (ms) { setTimeout(function () { if (!navEl) navEl = nav(); drawGarland(); queue(); dock(); }, ms); });
    // follow the light/dark switch
    var check = 0;
    function recheck() {
      clearTimeout(check);
      check = setTimeout(function () {
        var t = tone();
        if (t.light === T.light && t.counter === T.counter) return;
        T = t; paintTone(); if (canvas) fill();
      }, 60);
    }
    var mo = new MutationObserver(recheck);
    [html, doc.body].forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-mode"] }); });
    doc.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("button[aria-pressed]")) { recheck(); setTimeout(recheck, 500); } });
    doc.addEventListener("click", function () { setTimeout(dock, 600); });  // the audio player may have just opened
    setTimeout(recheck, 1500);
    setTimeout(greet, 900);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
})();
