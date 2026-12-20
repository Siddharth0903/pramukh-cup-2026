/* Pramukh Cup 2026 placeholder avatars. Cup.avatar(seed, color) -> inline <svg> of a cartoon
 * cricketer in the team colour. Deterministic, flat colour, no ids/gradients/filters/text. */
(function () {
  "use strict";
  var Cup = window.Cup;
  if (!Cup) return;

  // mulberry32 PRNG -> [0, 1)
  function prng(a) {
    a = a >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // colour maths: mix a towards b by t; dk = shade, lt = tint
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) {
    var x = rgb(a), y = rgb(b), o = "#", i, v;
    for (i = 0; i < 3; i++) { v = Math.round(x[i] + (y[i] - x[i]) * t); o += (v < 16 ? "0" : "") + v.toString(16); }
    return o;
  }
  function dk(h, t) { return mix(h, "#000000", t); }
  function lt(h, t) { return mix(h, "#ffffff", t); }
  function num(v) { return Math.round(v * 10) / 10; }

  // path template: each # takes the next argument (rounded)
  function D(t) {
    var a = arguments, i = 1;
    return t.replace(/#/g, function () { return num(a[i++]); });
  }
  function ell(cx, cy, rx, ry) { return D("M# #a# # 0 1 0 # 0a# # 0 1 0 # 0Z", cx - rx, cy, rx, ry, rx * 2, rx, ry, -rx * 2); }
  function pair(f) { return f(-1) + f(1); }  // left + right

  // P = fill + outline (default a darker fill), F = flat fill, L = stroke
  function P(d, fill, stroke, sw) {
    return '<path d="' + d + '" fill="' + fill + '" stroke="' + (stroke || dk(fill, .38)) + '"' + (sw ? ' stroke-width="' + num(sw) + '"' : "") + "/>";
  }
  function F(d, fill, op) { return '<path d="' + d + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : "") + "/>"; }
  function L(d, col, w, extra) { return '<path d="' + d + '" stroke="' + col + '" stroke-width="' + num(w) + '"' + (extra || "") + "/>"; }
  function dots(pts, col, size) {  // zero-length round strokes
    for (var d = "", i = 0; i < pts.length; i += 2) d += D("M# #h0", pts[i], pts[i + 1]);
    return L(d, col, size);
  }

  // One warm, light-brown skin tone for every avatar (owner's request, Dec 2026).
  var SKIN = ["#d29a6a"];
  var GREY = "#7c7873";
  var HAIR = ("#16110f #16110f #16110f #1f1612 #1f1612 #2b1d15 #3a2619 #4b3121 " + GREY).split(" ");
  // consecutive seeds walk these lists so squad neighbours differ
  var HEAD = "helmet cap bare helmet sweatband sunhat cap sweatband bare".split(" ");  // no turban (owner's request)
  var PROPS = "bat none ball none gloves none bat none ball".split(" ");
  var EXPR = "smile grin focused smirk smile clench grin".split(" ");
  var HAIRSTYLE = "crop swept spiky curly crop swept shaved".split(" ");

  var CX = 60, CY = 54, BOT = 83, EY = 58;  // head centre, chin, eye line

  // face: half-ellipse crown + soft jaw
  function faceD(cx, cy, w, top, bot, chin) {
    return D("M# #A# # 0 0 1 # #C# # # # # #S# # # #Z", cx - w, cy, w, cy - top, cx + w, cy, cx + w, cy + 17, cx + chin, bot, cx, bot, cx - w, cy + 17, cx - w, cy);
  }

  function hair(style, w, col, R) {
    var hl = 35.5 + R() * 3, ol = dk(col, .5), d;
    if (style === "shaved") {  // buzz cut: scalp tint + shine
      var sx = w * .97;
      return F(D("M# 47A# 30 0 0 1 # 47C# 41 # # 60 #S# 41 # 47Z", CX - sx, w, CX + sx, CX + w - 5, CX + 12, hl, hl, CX - w + 5, CX - sx), col, .5) +
        L("M44.5 34Q49 27.5 56 26.5", "#fff", 2.4, ' opacity=".55"');
    }
    var curly = style === "curly", rx = w + (curly ? 2.6 : 1.4), ry = 31.5 + (curly ? 3 : 1);
    var a0 = 3, a1 = 6.42, i, n, q, r;  // crown angles
    function at(k, rr) { return [CX + rx * rr * Math.cos(k), CY + ry * rr * Math.sin(k)]; }
    var xL = at(a0, 1)[0], yE = at(a0, 1)[1], xR = at(a1, 1)[0], tR = xR - 4, tL = xL + 4;

    d = D("M# #", xL, yE);
    if (style === "spiky") {  // zig-zag crown
      for (i = 1, n = 14; i <= n; i++) { q = at(a0 + (a1 - a0) * i / n - .06, i % 2 && i < n ? 1.15 : 1); d += D("L# #", q[0], q[1]); }
    } else if (curly || style === "crop") {  // tight curls / soft scallops
      for (i = 1, n = curly ? 9 : 6, r = curly ? 4.6 : 15; i <= n; i++) { q = at(a0 + (a1 - a0) * i / n, 1); d += D("A# # 0 0 1 # #", r, r, q[0], q[1]); }
    } else d += D("A# # 0 1 1 # #", rx, ry, xR, yE);  // smooth dome

    // hairline: side fringe or straight
    d += D("L# #", tR, yE) + (style === "swept"
      ? D("C# # 69 # 58 #C51 # # # # #Z", tR, hl - 1, hl - 4, hl + 1, hl + 4, tL + 2, hl + 7, xL + 2.6, yE - 3)
      : D("C# # 72 # 60 #S# # # #Z", tR, hl + 2, hl, hl, tL, hl + 2, tL, yE));
    d = P(d, col, ol);

    if (!curly) d += L("M58 25Q63 29 63 34M70 26q5 3 7 9", ol, 1.1);
    return d + (curly ? L("M46 25a3 3 0 0 1 5-3", lt(col, .28), 2) : L("M44 31.5Q49 25 57 24.4", lt(col, .28), 2.2));
  }

  // shell + ear guards, shade, gloss, badge, peak, face grille
  function helmet(c) {
    var g = "M36 63Q60 71 84 63M38.5 74Q60 92 81.5 74M50 66.6L51.5 81.6M70 66.6L68.5 81.6";
    return P("M29 73C25 50 30 13 60 13S95 50 91 73H82C84 62 84 52 81 46H39C36 52 36 62 38 73Z", c, dk(c, .45)) +
      F("M60 14.2C86 15 92 46 89.8 71.8H84C86 48 80 22 60 14.2Z", dk(c, .22)) + L("M35 37Q38 22 51 17", lt(c, .45), 2.6) +
      P(ell(60, 26.5, 4.2, 4.2), lt(c, .78), dk(c, .3), 1.4) + dots([60, 26.5], c, 3.2) +
      P("M27 44Q60 32 93 44Q95 49 90 50.5Q60 43.5 30 50.5Q25 49 27 44Z", dk(c, .18), dk(c, .5)) +
      L(g, dk(c, .5), 3.8) + L(g, lt(c, .3), 1.9);
  }

  // crown, shade, seams, badge, button, long peak
  function cap(c) {
    return P("M32 46C31 27 44 19 60 19S89 27 88 46Z", c, dk(c, .45)) + F("M60 20.2C75 20.5 87.5 28 86.8 44.8H79C79 32 72 23 60 20.2Z", dk(c, .2)) +
      L("M60 20V44M60 20Q47 28 44.5 45M60 20Q73 28 75.5 45", dk(c, .32), 1.1) +
      P(ell(60, 35, 4.2, 4.2), lt(c, .78), dk(c, .3), 1.4) + dots([60, 19.4], lt(c, .6), 4.4) +
      P("M26 45.5Q60 34 94 45.5Q97 51 91 52Q60 44.5 29 52Q23 51 26 45.5Z", dk(c, .3), dk(c, .55));
  }

  // white sun hat with a team band
  function sunhat(c, skinS) {
    var hat = "#f2eee3", ol = "#a8a294";
    return F("M35 47Q60 58 85 47V45H35Z", skinS) + P(ell(60, 41.5, 41, 8.6), hat, ol) + F("M60 49.5C80 49.5 99 46 100.5 42.5C99 46.5 86 50.2 60 50.1Z", "#d9d3c4") +
      P("M36.5 43C35 23 46 15 60 15S85 23 83.5 43Q60 48 36.5 43Z", hat, ol) + F("M37 42.5Q60 47.5 83 42.5L83.4 35.5Q60 40 36.6 35.5Z", c) +
      F("M71 16.5C80 20 85 28 83.8 35.8L77.6 36.8C77.6 28 75 21 71 16.5Z", "#e2ddd0");
  }

  function sweatband(c, white) {
    var b = white ? "#f6f5f1" : c;
    return P("M32.5 47.5Q60 37.5 87.5 47.5V40Q60 30 32.5 40Z", b, dk(b, .4)) + L("M33 43.8Q60 34.3 87 43.8", white ? c : lt(c, .7), 2.2);
  }

  // bat behind the head, held by a gloved fist
  function bat(c) {
    return '<g transform="translate(0 4) rotate(7 90 110)">' + P("M82 26Q82 21 87 21H93Q98 21 98 26V76Q98 80 93 82H87Q82 80 82 76Z", "#efcf93", "#a9793f") +
      F("M95.2 22.2Q97 23 97 26V76Q97 79 94.5 80.6Z", "#d7ad6b") + F("M83.5 64H96V70H83.5ZM83.5 27H96V31H83.5Z", c) +
      L("M87.5 81.5L90 74.5L92.5 81.5", "#a9793f", 1.2) + P("M87.2 81H92.8V112H87.2Z", "#2a2a2e", "#111114", 1.4) +
      P("M85 95.5H95Q100 95.5 100 101V107Q100 112 95 112H85Q82.6 112 82.6 109V98.5Q82.6 95.5 85 95.5Z", "#f7f6f2", "#9c9b96") +
      L("M85 99.6h4M85 103.7h4.5M85 107.8h4", "#c4c2bb", 1.2) + P(ell(94.5, 99.4, 5.2, 3.3), lt(c, .5), dk(c, .3), 1.4) +
      P("M81.5 111H99V117H81.5Z", c, dk(c, .45), 1.4) + "</g>";
  }

  // hand holding up a red ball (left side)
  function ball(skin, skinO) {
    var seam = "#f4e7c9", arm = "M12 122L22 97";
    return L(arm, skinO, 13.5) + L(arm, skin, 10.5) + P(ell(22.5, 92.5, 7.6, 6.8), skin, skinO) +
      P(ell(23, 80, 8.6, 8.6), "#c51f33", "#7c1220") + L("M18.6 75.8q1.4-1.2 2.8-1.4", "#e7656d", 1.8) +
      L("M20.6 71.8Q24.8 80 20.6 88.2M23.9 71.6Q28.1 80 23.9 88.4", seam, 1.1) + L("M22.2 73.4Q25.9 80 22.2 86.6", seam, 1.6, ' stroke-dasharray=".6 1.5"') +
      P(ell(17.4, 87.6, 3.1, 4) + ell(23, 88.8, 3.1, 4) + ell(28.6, 87.4, 3, 3.9) + ell(14.4, 82.4, 2.6, 3.6), skin, skinO, 1.4);
  }

  // keeper gloves, palms out
  function gloves(c) {
    return pair(function (s) {
      return '<g transform="translate(' + (60 + 33 * s) + ' 101) scale(' + -s + ' 1) rotate(-8)">' +
        P("M10 4Q19 1 18.5-6.5Q18-11 13.5-9.5L10-3Z", lt(c, .45), dk(c, .35), 1.5) +
        P("M-11 16V-6A3.65 7.5 0 0 1-3.7-6A3.65 8 0 0 1 3.6-6A3.7 7.5 0 0 1 11-6V16Z", "#f7f6f2", "#9c9b96") +
        L("M-3.7-6V0M3.6-6V0", "#c4c2bb", 1.2) + F("M-7.6 .5H7.6V7.5Q0 10-7.6 7.5Z", lt(c, .78)) +
        P("M-12 9.5H12V18H-12Z", c, dk(c, .45), 1.5) + L("M-11 13H11", "#fff", 1.6) + "</g>";
    });
  }

  /* True for the avatars drawn as the wicket keeper (keeper gloves). Keep in
     step with the head / prop choice in Cup.avatar below. Used to keep the
     keeper off the captains (owner's request, Dec 2026). */
  Cup.avatarIsKeeper = function (seed) {
    seed = Math.abs(Math.floor(Number(seed))) % 1e6 || 0;
    var blk = Math.floor(seed / 9);
    var head = HEAD[(seed + blk) % 9], prop = PROPS[(seed + blk * 2) % 9];
    return prop === "gloves" || (prop === "ball" && head === "helmet");
  };

  Cup.avatar = function (seed, color) {
    seed = Math.abs(Math.floor(Number(seed))) % 1e6 || 0;
    var c = /^#[0-9a-f]{6}$/i.test(color) ? String(color).toLowerCase() : "#04346c";
    var R = prng(seed * 7919 + 104729), blk = Math.floor(seed / 9);
    function pick(a) { return a[Math.floor(R() * a.length)]; }

    // visible traits cycle; the rest is random. t = head turn
    var head = HEAD[(seed + blk) % 9], prop = PROPS[(seed + blk * 2) % 9];
    var expr = EXPR[(seed + blk * 3) % 7], skin = SKIN[(seed * 5 + 2 + blk) % SKIN.length];
    var hc = pick(HAIR), hs = pick(HAIRSTYLE);
    var w = 24.6 + R() * 2.4, l = CX - w, r = CX + w, chin = 9 + R() * 6, t = Math.floor(R() * 5) - 2;
    var fh = R(), fhair = fh < .36 ? "none" : fh < .56 ? "stubble" : fh < .74 ? "moustache" : "beard";
    var flip = R() < .5;  // prop side
    if (hc === GREY) {  // older player
      if (hs !== "shaved") hs = "swept";
      if (fhair === "beard") fhair = "moustache";
    }
    if (prop === "ball" && head === "helmet") prop = "gloves";  // keeper

    var skinS = mix(skin, "#5a2a1a", .22), skinO = dk(skin, .45), hd = dk(hc, .5), fx = CX + t;
    // one kit per team: polo / crew / vee collar, chest band if kit > 2
    var k = rgb(c), kit = (k[0] + k[1] + k[2] * 5) % 6, collar = kit % 3, trim = lt(c, .62);
    var mir = flip ? '<g transform="matrix(-1 0 0 1 120 0)">' : "<g>";

    // background: tint, mowing stripes, stumps away from the prop
    var o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
      '<g fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="120" height="120" fill="' + lt(c, .88) + '"/>' +
      F("M0 0H20V120H0ZM40 0H60V120H40ZM80 0H100V120H80Z", lt(c, .83));
    if (prop !== "gloves") {
      var sx = (prop === "none" ? seed % 2 : (prop === "bat") !== flip) ? 14 : 94, mo = lt(c, .72);
      o += L("M" + sx + " 32v64m6-64v64m6-64v64", mo, 3.6) + L("M" + (sx - 1) + " 28.4h6m2 0h6", mo, 2.2);
    }

    // neck, jersey, band, shade, piping, collar, crest
    var jd = "M5 122C7 104 21 94 41 90" + (collar === 1 ? "H48Q60 99 72 90H79" : "L49 89L60 101L71 89L79 90") + "C99 94 113 104 115 122Z";
    o += P("M51 72V100H69V72Z", skin, skinO) + F("M52 74H68V88Q60 93 52 88Z", skinS) + P(jd, c, dk(c, .45)) +
      (kit > 2 ? F("M7.2 113H112.8L113.9 116.5H6.1Z", trim) : "") +
      F("M79 90C99 94 113 104 115 122H91C93 108 89 97 79 90Z", "#000", .2) + L("M5 122C7 104 21 94 41 90M79 90C99 94 113 104 115 122", dk(c, .45), 2);
    if (collar) o += L("M41 90C31 96 25 106 23 122M79 90C89 96 95 106 97 122", trim, 2.2);
    o += (collar === 1 ? L("M48 90.5Q60 99.5 72 90.5", trim, 3.4) : collar === 2 ? L("M48.5 89L60 101.5L71.5 89", trim, 3.2)
      : P("M47 87.5L60 100L53 103L44.5 92ZM73 87.5L60 100L67 103L75.5 92Z", trim, dk(c, .3), 1.5)) + P("M71 104.5H79V110Q75 113 71 110Z", trim, dk(c, .3), 1.2);

    if (prop === "bat") o += mir + bat(c) + "</g>";

    // ears; face = shade with the lit area nudged up-left
    if (head !== "helmet") o += P(ell(l, 57, 4.6, 6.4), skin, skinO) + P(ell(r, 57, 4.6, 6.4), skinS, skinO);
    o += P(faceD(CX, CY, w, 24, BOT, chin), skinS, skinO) + F(faceD(CX - 2.6, CY - .5, w - 3.6, 25.3, BOT - 2.6, chin - 2), skin);

    // stubble / beard with a gap for the mouth
    if (fhair === "stubble" || fhair === "beard") {
      var e = fhair === "beard" ? 1.4 : 0, bd = D("M# 55L# 55C# 67 # 70 # 76.5Q# 81 # 76.5C# 70 # 67 # 55L# 55C# 72 # # 60 #S# 72 # 55Z",
        l - e * .4, l + 4, l + 5, fx - 10, fx - 7, fx, fx + 7, fx + 10, r - 5, r - 4, r + e * .4, r + e, CX + chin + e, BOT + e * 1.5, BOT + e * 1.5, l - e, l - e * .4);
      o += e ? P(bd, hc, hd) : F(bd, hc, .26);
    }

    // eyes follow the head turn
    var sp = 10 + R() * 1.4, es = .9 + R() * .2, erx = 4.9 * es, ery = (R() < .3 ? 4.9 : 5.7) * es, ix = t * .3, lash = dk(skin, .62);
    var stern = expr === "focused" || expr === "clench";
    function eyes(f) { return f(CX - sp, -1) + f(CX + sp, 1); }
    function ed(dx, dy, col, size) { return dots([CX - sp + ix + dx, EY + dy, CX + sp + ix + dx, EY + dy], col, size); }
    o += '<g transform="translate(' + t + ' 0)">' + P(eyes(function (x) { return ell(x, EY, erx, ery); }), "#fff", skinO, 1.2) +
      ed(0, .6, "#3a2315", 7.2 * es) + ed(0, .7, "#120b08", 3.6 * es) + ed(1.3, -.8, "#fff", 2.6) + ed(-1.2, 2.2, "#fff", 1.2);
    if (expr === "focused") {  // lowered lids
      o += F(eyes(function (x, s) { return D("M# 51H#V57L# 54.4Z", x + 6 * s, x - 6 * s, x + 6 * s); }), skin) +
        L(eyes(function (x, s) { return D("M# 54.8L# 56.8", x + 5 * s, x - 5 * s); }), lash, 1.8);
    } else o += L(eyes(function (x) { return D("M# 57.4Q# # # 57.4", x - erx - .5, x, EY - ery * 1.45, x + erx + .5); }), lash, 1.8);

    // brows carry most of the expression
    var bw = 2.5 + R(), up = expr === "grin" ? 1.4 : 0;  // brow line y = 49
    o += L(eyes(function (x, s) {
      if (stern) return D("M# 48.5Q# 47.4 # 51.2", x + 5 * s, x, x - 5 * s);
      var u = up + (expr === "smirk" && s > 0 ? 1.8 : 0);
      return D("M# #Q# # # #", x + 5 * s, 50 - u, x, 46.4 - u, x - 4.6 * s, 49.4 - u);
    }), hc, bw);

    // nose, cheeks, moustache
    o += F(ell(61, 64.4, 2.8, 2.4), skinS) + L("M56.8 65.6Q60 68.6 63.2 65.6", skinO, 1.5);
    if (!stern) o += L("M43.5 67.5h3M73.5 67.5h3", mix(skin, "#e0503f", .3), 4.4);
    if (fhair === "moustache" || fhair === "beard") o += P("M52.5 71Q56 66.4 60 68.4Q64 66.4 67.5 71Q60 69.4 52.5 71Z", hc, hd, 1.4);

    // mouth: grin, gritted teeth or a line
    var lip = mix(dk(skin, .5), "#7a2328", .4);
    o += (expr === "grin" ? P("M53 72Q60 74.6 67 72Q65.6 81.4 60 81.4T53 72Z", "#6a2027", lip, 1.5) +
      F("M54 72.8Q60 75.2 66 72.8L65.2 75.6Q60 77.6 54.8 75.6Z", "#fff") + L("M58.4 79.3h3.2", "#c9545a", 3)
      : expr === "clench" ? P("M52.8 72Q60 73.6 67.2 72Q67.8 75.6 66 78.4Q60 80 54 78.4Q52.2 75.6 52.8 72Z", "#fff", lip, 1.5) + L("M53.4 75.4Q60 76.8 66.6 75.4M57.4 73V79.2M62.6 73V79.2", "#b9aba4", 1)
      : L(expr === "smile" ? "M53.8 72.4Q60 78.4 66.2 72.4" : expr === "smirk" ? "M55 74.8Q61 76.8 66 71.8" : "M55.6 74.6Q60 75.6 64.4 74.2", lip, 2)) + "</g>";

    // headgear, then props in front
    if (head === "bare" || head === "sweatband") o += hair(hs, w, hc, R) + (head === "bare" ? "" : sweatband(c, R() < .5));
    else if (head === "cap" || head === "sunhat") {  // sideburns under caps and hats
      o += P(pair(function (s) { return D("M# 44H#L# 58H#Z", CX + s * (w + 1.4), CX + s * (w - 4), CX + s * (w - 3.4), CX + s * (w - .2)); }), hc, hd) +
        (head === "cap" ? cap(c) : sunhat(c, skinS));
    } else o += helmet(c);
    if (prop === "ball") o += mir + ball(skin, skinO) + "</g>";
    else if (prop === "gloves") o += gloves(c);
    return o + "</g></svg>";
  };
})();
