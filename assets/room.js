// Room page: the things in Minh's real room, on three drawn shelves. Click a figure, a poster or a book to turn it around and read about it.
// Every text is written twice, side by side: L("Tiếng Việt", "English").
(function () {
  var L = I18N.pick, box = document.getElementById("room"), still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, phone = window.matchMedia("(max-width: 860px)");
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.from(box.querySelectorAll(s)); }

  /* ---------- Drawing ---------- */

  var SKIN = "#f8d6b8", DARK = "#2a1a20";
  function rect(x, y, w, h, fill, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function path(d, fill, more) { return '<path d="' + d + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function line(d, color, width, more) { return path(d, "none", ' stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"' + (more || "")); }
  function circle(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function oval(x, y, rx, ry, fill, more) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function at(x, y, inside, more) { return '<g transform="translate(' + x + " " + y + ")" + (more ? " " + more : "") + '">' + inside + "</g>"; }
  function times(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i); return s; }
  function both(fn) { return fn(-1) + fn(1); }
  function text(x, y, size, fill, words, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="middle" fill="' + fill + '"' + (more || "") + ">" + words + "</text>"; }

  // A figure is about 115 tall with its feet at 0,0. It has a front and a back, so it can be turned around.
  // Clothes: 0,-74 is the neck, -52 the waist, -42 the hips.
  function dress(color, hem, w) { return path("M-9 -75H9L11 -53L" + w + " " + hem + "Q0 " + (hem + 6) + " " + -w + " " + hem + "L-11 -53z", color); }
  function top(color) { return path("M-10 -75H10L12 -42H-12z", color); }
  function skirt(color, hem, w) { return path("M-11 -54H11L" + w + " " + hem + "H" + -w + "z", color); }
  function coat(color, hem, w, back) { return back ? path("M-12 -75H12L" + w + " " + hem + "H" + -w + "z", color) : both(function (s) { return path("M" + s * 12 + " -75L" + s * w + " " + hem + "H" + s * 7 + "L" + s * 4 + " -75z", color); }); }
  function belt(color) { return rect(-11, -56, 22, 5, color); }
  function bow(y, color) { return path("M0 " + y + "l-9 -5v10zM0 " + y + "l9 -5v10z", color) + circle(0, y, 2, color); }

  var ARMS = { down: "L-18 -46", hip: "L-23 -58L-12 -50", up: "L-23 -80L-20 -96", out: "L-31 -62", front: "L-17 -57L-4 -54", cheek: "L-19 -58L-13 -74" };
  // An arm or a leg: through these points [x, y, width], thick at the top and thin at the end
  function limb(points, color) {
    return path(points.map(function (p, i) {
      var q = points[i + 1], r = p[2] / 2, d = "M" + (p[0] - r) + " " + p[1] + "a" + r + " " + r + " 0 1 1 " + p[2] + " 0a" + r + " " + r + " 0 1 1 " + -p[2] + " 0z";
      if (!q) return d;
      var l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (p[1] - q[1]) / l / 2, ny = (q[0] - p[0]) / l / 2;
      return d + "M" + [[p, 1], [p, -1], [q, -1], [q, 1]].map(function (c) { return (c[0][0] + nx * c[0][2] * c[1]).toFixed(1) + " " + (c[0][1] + ny * c[0][2] * c[1]).toFixed(1); }).join("L") + "z";
    }).join(""), color);
  }
  function arm(side, pose, color) {
    var p = [["-10.500", "-70"]].concat(ARMS[pose].slice(1).split("L").map(function (q) { return q.split(" "); })).map(function (q) { return [+q[0], +q[1]]; });
    if (p.length < 3) p.splice(1, 0, [(p[0][0] + p[1][0]) / 2 - 1, (p[0][1] + p[1][1]) / 2]);
    var e = p[1], h = p[2], l = Math.hypot(h[0] - e[0], h[1] - e[1]), x = (h[0] - e[0]) / l, y = (h[1] - e[1]) / l, bare = color === SKIN;
    return at(0, 0, limb([[h[0], h[1], 3.4], [h[0] + x * 2.6, h[1] + y * 2.6, 4.4], [h[0] + x * 5.6, h[1] + y * 5.6, 2.6]], SKIN) + limb([[h[0] + x, h[1] + y, 2], [h[0] + x * 3 - y * 2.6, h[1] + y * 3 + x * 2.6, 1.5]], SKIN) + limb([p[0].concat(6.6), e.concat(bare ? 5 : 5.8), h.concat(bare ? 3.7 : 5.2)], color), side > 0 ? "scale(-1 1)" : "");
  }

  // Hair that hangs behind the face; 0,0 is the neck and the middle of the head is 0,-18
  var HAIR = {
    bob: function (c) { return path("M-20 -22Q-27 2 -18 7H18Q27 2 20 -22z", c); },
    short: function (c) { return path("M-19 -24Q-23 -4 -14 -1H14Q23 -4 19 -24z", c); },
    long: function (c, tip) { return path("M-19 -22Q-31 14 -26 41L-21 36Q-19 47 -13 45L-11 38Q-6 50 0 46L2 39Q7 49 13 45L15 37Q19 45 26 41Q31 14 19 -22z", c) + (tip ? path("M-27 22Q-28 34 -26 41L-21 36Q-19 47 -13 45L-11 38Q-6 50 0 46L2 39Q7 49 13 45L15 37Q19 45 26 41Q28 34 27 22L20 31L13 24L6 33L0 25L-7 33L-13 24L-20 31z", tip) : ""); },
    twin: function (c, tip) { return both(function (s) { return path("M" + s * 14 + " -32Q" + s * 42 + " -30 " + s * 35 + " 26Q" + s * 32 + " 38 " + s * 26 + " 26Q" + s * 30 + " -8 " + s * 13 + " -18z", c) + (tip ? path("M" + s * 36 + " 10Q" + s * 36 + " 34 " + s * 30 + " 32Q" + s * 26 + " 30 " + s * 28 + " 10z", tip) : ""); }) + HAIR.bob(c); },
    braid: function (c) { return HAIR.bob(c) + both(function (s) { return circle(s * 15, -33, 8, c); }) + line("M19 -30Q38 0 31 28T35 72", c, 6) + line("M19 -30Q38 0 31 28T35 72", "#fff", 1.5, ' opacity="0.35" stroke-dasharray="1 7"'); }
  };
  // One colour moved towards another, t from 0 to 1
  function blend(a, b, t) { return "#" + [1, 3, 5].map(function (i) { return Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, "0"); }).join(""); }
  // Eyes as they are printed on a figure: an iris that gets lighter towards the bottom, with a dark ring, rays, a pupil and reflections, under the shadow of the lashes
  var eyeCount = 0;
  // clock: her left eye is a clock face (Kurumi)
  function dial() {
    return oval(-0.100, 0.200, 3.600, 4.700, "#6b3f08") + oval(-0.100, 0.200, 3.250, 4.350, "#d9971f") + oval(-0.100, 1.300, 2.700, 3.100, "#f3c548") + oval(-0.100, 2.300, 1.900, 1.900, "#ffe489") + oval(-0.100, 0.200, 2.500, 3.400, "none", ' stroke="#8a5410" stroke-width="0.180"') +
      times(12, function (i) { var a = i * Math.PI / 6, c = Math.cos(a), d = Math.sin(a); return line("M" + (c * 2.500 - 0.100).toFixed(2) + " " + (d * 3.400 + 0.200).toFixed(2) + "L" + (c * 3.050 - 0.100).toFixed(2) + " " + (d * 4.100 + 0.200).toFixed(2), "#4a2606", i % 3 ? 0.22 : 0.42); }) + line("M-0.100 0.200V-2.700", "#2a1206", 0.42) + line("M-0.100 0.200L1.500 1.300", "#2a1206", 0.5) + circle(-0.100, 0.200, 0.450, "#2a1206");
  }
  function eyes(color, hair, clock) {
    var id = "rm-eye" + ++eyeCount, lash = blend("#1d1118", hair, 0.16), deep = blend(color, "#140a1c", 0.72), glow = blend(color, "#ffffff", 0.62), white = "M-4.300 0.900Q-3.900 -3.500 0 -4.400Q3.700 -4.500 4.500 -0.600Q4.200 2.600 2.300 4Q-0.200 4.900 -2.700 3.700Q-4 2.600 -4.300 0.900z";
    return '<g class="eyes"><defs><linearGradient id="' + id + '" x2="0" y2="1"><stop offset="0.05" stop-color="' + deep + '"/><stop offset="0.45" stop-color="' + blend(color, "#140a1c", 0.18) + '"/><stop offset="0.72" stop-color="' + color + '"/><stop offset="1" stop-color="' + glow + '"/></linearGradient><radialGradient id="' + id + 'g" cx="0.5" cy="0.9" r="0.55"><stop stop-color="' + blend(color, "#ffffff", 0.8) + '" stop-opacity="0.9"/><stop offset="1" stop-color="' + glow + '" stop-opacity="0"/></radialGradient><linearGradient id="' + id + 'w" x2="0" y2="1"><stop stop-color="#a99bb4"/><stop offset="0.42" stop-color="#f1ecf3"/><stop offset="1" stop-color="#fffdfc"/></linearGradient><clipPath id="' + id + 'c"><path d="' + white + '"/></clipPath></defs>' +
      both(function (s) {
        // The light comes from the same side in both eyes, so reflections are not mirrored
        function shine(x, y, rx, ry, o) { return oval(x * s, y, rx, ry, "#fff", ' opacity="' + o + '" transform="rotate(' + s * -18 + " " + x * s + " " + y + ')"'); }
        return at(s * 7.300, -14, path(white, "url(#" + id + "w)") + '<g clip-path="url(#' + id + 'c)">' + (clock && s > 0 ? dial() : oval(-0.100, 0.200, 3.600, 4.700, blend(color, "#120818", 0.78)) + oval(-0.100, 0.200, 3.250, 4.350, "url(#" + id + ")") + oval(-0.100, 0.200, 3.250, 4.350, "url(#" + id + "g)") +
          times(13, function (i) { var a = (i / 12 * 1.2 - 0.1) * Math.PI, c = Math.cos(a), d = Math.sin(a); return line("M" + (c * 1.700 - 0.100).toFixed(2) + " " + (d * 2.400 + 0.200).toFixed(2) + "L" + (c * 3 - 0.100).toFixed(2) + " " + (d * 4 + 0.200).toFixed(2), i % 2 ? glow : deep, 0.16, ' opacity="0.5"'); }) +
          oval(-0.100, 0, 1.250, 1.950, blend(deep, "#08040c", 0.75))) + path("M-5 1.200V-6H6V0.400Q3.600 -2.500 0 -2.600Q-3.200 -2.300 -5 1.200z", "#1a0a22", ' opacity="0.38"') + "</g>" +
          shine(-1.350 * s - 0.100, -1.700, 0.900, 1.150, 0.96) + shine(1.350 * s - 0.100, 2.100, 0.500, 0.650, 0.8) +
          // Upper lashes with a wing, the fold above them, lower lashes and the brow
          path("M-4.700 0.600Q-4.100 -3.900 0 -4.850Q3.900 -5 5 -1.900L6.300 -2.700Q6 -0.900 4.700 0.700Q4.300 -2.800 0.300 -3.550Q-3.300 -3.200 -4.700 0.600z", lash) + path("M3.700 -4L5.300 -4.700L4.700 -2.700z", lash) +
          line("M-3 -5.500Q0.200 -6.700 4 -5.500", "#b57a66", 0.35, ' opacity="0.8"') + line("M4.300 1.300Q3.900 3.300 2.400 4.150Q0.600 4.850 -1.400 4.500", lash, 0.36, ' opacity="0.65"') +
          path("M-3.900 -8Q0.400 -10.300 5.100 -8.300Q0.500 -9.300 -3.900 -8z", blend(hair, "#2a1620", 0.55), ' stroke="' + blend(hair, "#2a1620", 0.55) + '" stroke-width="0.350"'), s < 0 ? "scale(-1 1)" : "") + oval(s * 10.600, -7.600, 3, 1.500, "#f08f80", ' opacity="0.3"');
      }) + "</g>";
  }
  function head(f, back) {
    var hair = f.hair, eye = f.eye || DARK;
    if (back) return circle(0, -18, 19, hair) + HAIR[f.style || "long"](hair, f.tip) + line("M0 -35V-14", "#000", 1.5, ' opacity="0.15"') + (f.on ? f.on(true) : "");
    return rect(-3, -4, 6, 9, "#eebf9c") + path("M-16.500 -20Q-17 -8 -9 -2.800Q-3 1 0 1Q3 1 9 -2.800Q17 -8 16.500 -20Q16 -35 0 -35Q-16 -35 -16.500 -20z", SKIN) +
      '<g class="flat">' + eyes(eye, hair, f.clock) + line("M-0.300 -10.200L0.300 -9.900", "#c98a72", 0.8) + line("M-2 -6.600Q0 -5.300 2 -6.600", "#a34a3c", 0.9) + "</g>" +
      path("M-18.800 -2Q-23.500 -38.500 0 -38.500Q23.500 -38.500 18.800 -2Q16.400 -6 16 -14Q15.600 -21 13.400 -25.500Q12.800 -20.500 8.800 -18.600Q9.400 -22.500 7.600 -26.500Q5.600 -20.400 1 -18.200Q2.400 -22.400 0.800 -27Q-1.800 -20.800 -6.400 -18.600Q-5 -22.600 -6.200 -26.300Q-9 -20.600 -12.800 -19.200Q-12.400 -22 -13.400 -25.500Q-15.600 -21 -16 -14Q-16.400 -6 -18.800 -2z", hair) +
      (f.cover ? path("M1 -33Q22 -34 18.500 -4Q10 -1 3 -7Q-1 -20 1 -33z", hair) : "") + (f.on ? f.on(false) : "");
  }

  // On all fours, seen from the front or from behind
  function crawler(f, back) {
    var hump = oval(0, -34, 19, 17, f.cloth), tail = line("M10 -44Q34 -52 28 -74Q26 -82 33 -84", f.hair, 5), knees = both(function (s) { return oval(s * 13, -7, 8, 7, SKIN); });
    var hands = both(function (s) { return line("M" + s * 11 + " -32L" + s * 17 + " -4", f.sleeve, 6.5) + circle(s * 17, -3, 4, SKIN); }), face = at(0, -36, head(f, back)), hair = at(0, -36, HAIR.long(f.hair), "scale(1 0.8)");
    return back ? hands + face + hump + knees + tail : tail + hump + knees + hair + hands + face;
  }

  function person(f, back) {
    if (f.crawl) return crawler(f, back);
    // An acrylic standee: small, and the same picture in reverse from behind
    if (f.flat) return at(0, 0, path("M-24 0Q-36 -40 -26 -96Q-22 -118 0 -119Q22 -118 26 -96Q36 -40 24 0z", "#e6f6fb", ' fill-opacity="0.6" stroke="#fff" stroke-width="2"') + person(Object.assign({}, f, { flat: false }), false), "scale(" + (back ? -0.62 : 0.62) + " 0.62)");
    if (!f.big) return grown(f, back);
    return build(f, back, function (body) { return body; }, function (head) { return at(0, -74, head, "scale(" + f.big + ")"); });
  }
  function grown(f, back) { return build(f, back, function (body) { return body && '<g transform="scale(0.9 1.14)">' + body + "</g>"; }, function (head) { return at(0, -84, head, "scale(0.8)"); }); }
  function build(f, back, B, T) {
    var pose = f.pose || ["down", "down"], sleeve = f.sleeve || SKIN, leg = f.leg || SKIN, shoe = f.shoe || DARK, body = f.wear(back), behind = f.behind ? f.behind(back) : "";
    var arms = arm(back ? 1 : -1, pose[0], sleeve) + arm(back ? -1 : 1, pose[1], sleeve);
    var legs = f.sit ? both(function (s) { return oval(s * 17, -27, 5, 4.500, shoe) + limb([[s * 5, -44, 9], [s * 14, -52, 7.6], [s * 15.500, -42, 6.8], [s * 16.500, -30, 4.4]], leg); }) : both(function (s) { return oval(s * 5.600, -3, 4.500, 3.900, shoe) + limb([[s * 5, -44, 9], [s * 5.400, -24, 5.8], [s * 5.600, -17, 6.4], [s * 5.200, -5, 4.2]], leg); });
    var face = T((back && f.hood ? f.hood() : "") + head(f, back)), hair = T((f.hood ? f.hood() : "") + HAIR[f.style || "long"](f.hair, f.tip));
    var all = back ? B(legs + arms + body + behind + (f.hold ? f.hold(true) : "")) + face : B(behind) + hair + B((f.sit ? body + legs : legs + body) + (f.hold ? f.hold(false) : "") + arms) + face;
    return f.sit ? at(0, f.big ? 26 : 30, all) : all;
  }
  function stand(f) { return oval(0, 4, 31, 7, "#000", ' opacity="0.22"') + path("M-26 -1V2.500A26 6.500 0 0 0 26 2.500V-1z", f.base || "#b9b6c2") + path("M-26 -1V2.500A26 6.500 0 0 0 26 2.500V-1z", "url(#rm-round)") + oval(0, -1, 26, 6.300, f.base || "#e2dfe8") + oval(0, -1, 26, 6.300, "url(#rm-gloss)") + oval(1.500, -0.500, 15, 3.400, "#000", ' opacity="0.28"'); }
  // The figure as a painted model: a picture made from the drawing by tools/render-figures.mjs
  function model(item, back) { return '<image data-figure="' + item.id + '" href="assets/room/' + item.id + (back ? "-b" : "") + '.webp" x="-70" y="-146" width="140" height="162"/>'; }

  // Things worn on the head. fn(back)
  function ears(color, inner) { return function (back) { return both(function (s) { return path("M" + s * 5 + " -35L" + s * 15 + " -52L" + s * 19 + " -28z", color) + (back ? "" : path("M" + s * 10 + " -36L" + s * 14.500 + " -46L" + s * 16 + " -32z", inner)); }); }; }
  function beret(color) { return function () { return path("M-21 -30Q-20 -46 2 -46Q24 -45 20 -29Q0 -36 -21 -30z", color) + circle(2, -46, 2.5, color); }; }
  function ribbons(color) { return function () { return both(function (s) { return at(s * 16, -34, path("M0 0l-8 -6v11zM0 0l8 -6v11z", color)); }); }; }
  function flower(x, y, r, color) { return at(x, y, times(5, function (i) { return oval(0, -r * 0.7, r * 0.42, r * 0.62, color, ' transform="rotate(' + i * 72 + ')"'); }) + circle(0, 0, r * 0.28, "#f0c36d")); }
  function butterfly(x, y, color) { return at(x, y, both(function (s) { return path("M0 0Q" + s * 4 + " -11 " + s * 10 + " -8Q" + s * 11 + " -1 0 0Q" + s * 9 + " 2 " + s * 6 + " 7Q" + s * 2 + " 7 0 0z", color); })); }
  function mix() { var list = arguments; return function (back) { return Array.from(list).map(function (f) { return f(back); }).join(""); }; }

  /* ---------- The collection ---------- */

  var SITE = { anime: L("anime mình thích", "my favorite anime"), manga: L("manga mình thích", "my favorite manga"), ln: L("light novel mình thích", "my favorite light novels"), who: L("hồ sơ nhân vật", "the character profile"), game: L("trang Genshin", "the Genshin page"), fgo: L("trang FGO", "the FGO page"), wolf: L("chuyện của BSIcewolf", "BSIcewolf’s story") };
  var OSHI = ["interests.html#manga/mal-manga-126146", SITE.manga], DAL = ["interests.html#light-novels/mal-manga-37523", SITE.ln], GI = ["interests.html#genshin", SITE.game], SAKI = ["interests.html#light-novels/mal-manga-133352", SITE.ln], WOLF = ["interests.html#light-novels/mal-manga-9115", SITE.ln];
  var KANA_VIEW = ["interests.html#kana", L("màn hình Arima Kana", "the Arima Kana page")];
  function who(id) { return ["interests.html#character=" + id, SITE.who]; }
  var LYCO = "Lycoris Recoil", ANGEL = "The Angel Next Door Spoils Me Rotten";
  var CHISATO = "#f3dda0", KURUMI = "#1d1720", KANA = "#a8202f";
  var kanaHair = { hair: KANA, style: "bob", eye: "#c23a48" };
  function kana(more) { return Object.assign({}, kanaHair, more); }

  // id, name, from: the title, note, ver: which one, when a character is here more than once, where it was bought (see TRIP), go: [page, its name] on this site. Where it stands is set in SHELVES.
  // Optional: year: 2025, and story: L("…", "…"), Minh's own memory of it. Both show on the card as soon as they are filled in.
  var FIGURES = [
    { id: "ai-pink", ver: L("bản to", "the big one"), shop: "online", price: 450000, when: "2026-10", name: "Hoshino Ai", from: "Oshi no Ko", go: OSHI, note: L("Gương mặt trung tâm của nhóm nhạc B-Komachi, với đôi mắt có sao.", "The center of the idol group B-Komachi, with stars in her eyes."),
      art: { hair: "#4a2f7a", tip: "#7a4fb8", eye: "#c23a8a", pose: ["up", "up"], sleeve: "#e0344f", leg: "#c8233f", shoe: "#c8233f", base: "#b888d8", wear: function () { return dress("#f28fb0", -34, 27) + path("M-10 -75H10L12 -52H-12z", "#d9304a") + bow(-68, "#ffd23f"); }, on: ribbons("#d9304a") } },
    { id: "ai-red", ver: L("bản ca sĩ", "singer"), buy: "my", ringgit: 100, name: "Hoshino Ai", from: "Oshi no Ko", go: OSHI, note: L("Cũng là Ai, lần này trong váy đỏ và đang tạo dáng cho fan.", "Ai again, in a red skirt this time and posing for the fans."),
      art: { hair: "#4a2f7a", tip: "#7a4fb8", eye: "#c23a8a", pose: ["cheek", "hip"], shoe: "#fff", base: "#f3a8c0", wear: function () { return top("#fff") + skirt("#e2354e", -32, 24) + belt(DARK); }, on: function () { return at(-16, -32, path("M0 0l-8 -6v11zM0 0l8 -6v11z", "#5b8fe0")); } } },
    { id: "kana-apron", ver: L("bản nội trợ", "apron"), shop: "m", price: 600000, when: "2026-09", name: "Arima Kana", from: "Oshi no Ko", go: KANA_VIEW, note: L("Cựu sao nhí khóc được chỉ trong mười giây. Đây là bản đeo tạp dề vàng.", "The former child star who can cry in ten seconds. This is the one in a yellow apron."),
      art: kana({ pose: ["out", "front"], leg: DARK, base: "#f0c36d", wear: function (back) { return dress("#fff3d8", -36, 20) + (back ? bow(-54, "#e9b23a") : path("M-8 -68H8L15 -38H-15z", "#f3bf3f") + rect(-6, -50, 12, 8, "#5f9c57")); }, on: beret("#fff") }) },
    { id: "kana-beret", ver: L("bản giơ tay chữ V", "peace sign"), buy: "my", ringgit: 120, name: "Arima Kana", from: "Oshi no Ko", go: KANA_VIEW, note: L("Mũ nồi trắng, váy đỏ: Kana trong bộ đồ đi chơi.", "White beret, red skirt: Kana dressed for a day out."),
      art: kana({ pose: ["cheek", "down"], sleeve: "#5b3a2c", leg: DARK, base: "#c8233f", wear: function () { return top("#5b3a2c") + skirt("#c8233f", -34, 20); }, on: beret("#f7f1e6") }) },
    { id: "kana-white", ver: L("váy trắng", "white dress"), shop: "shopee", price: 550000, when: "2026-07", name: "Arima Kana", from: "Oshi no Ko", go: KANA_VIEW, note: L("Kana trong váy trắng dài, trang trọng nhất trong các bản trên kệ này.", "Kana in a long white dress, the most formal one on this shelf."),
      art: kana({ pose: ["out", "down"], base: "#e9e4ee", wear: function () { return dress("#fbf8ff", -5, 25) + belt("#e3dcec") + bow(-53, "#d9d0e6"); } }) },
    { id: "elaina", ver: L("áo choàng đen", "black coat"), shop: "m", price: 500000, when: "2026-07", name: "Elaina", from: "Wandering Witch: The Journey of Elaina", note: L("Phù thủy Tro tàn, đi hết đất nước này tới đất nước khác và ghi lại mọi chuyện.", "The Ashen Witch, who travels from country to country and writes it all down."),
      art: { hair: "#dcdbe6", eye: "#5b7fc4", pose: ["cheek", "down"], sleeve: "#2f3346", shoe: "#2a3f7a", wear: function (back) { return (back ? "" : top("#fff") + skirt("#a8202f", -26, 20) + bow(-70, "#c8a24a")) + coat("#2f3346", -18, 27, back); } } },
    { id: "kana-cat", ver: L("áo mèo", "cat hoodie"), shop: "shopee", price: 650000, when: "2026-05", name: "Arima Kana", from: "Oshi no Ko", go: KANA_VIEW, note: L("Kana trùm áo mèo xám, ngồi thả chân ở mép kệ.", "Kana in a gray cat hoodie, sitting at the edge of the shelf."),
      art: kana({ sit: true, pose: ["cheek", "cheek"], sleeve: "#8f949c", shoe: SKIN, base: "#e9d94f", behind: function () { return line("M10 -40Q32 -36 28 -26", "#8f949c", 5); }, hood: function () { return path("M-21 -4Q-27 -38 0 -41Q27 -38 21 -4Q24 6 0 8Q-24 6 -21 -4z", "#8f949c"); }, wear: function (back) { return dress("#8f949c", -38, 19) + path("M-19 -40Q0 -34 19 -40L19 -36Q0 -30 -19 -36z", "#fff") + (back ? "" : bow(-68, "#c8233f")); }, on: function (back) { return ears("#8f949c", "#fff")(back) + (back ? circle(0, -19, 20, "#8f949c") + path("M-19 -14Q-23 6 -12 8H12Q23 6 19 -14z", "#8f949c") : line("M-20 -10Q-25 -40 0 -40Q25 -40 20 -10", "#fff", 4.5)); } }) },
    { id: "kana-idol", ver: L("bản idol", "idol"), gift: L("Tuấn Minh tặng", "A gift from Tuấn Minh"), when: "2026-02", name: "Arima Kana", from: "Oshi no Ko", go: KANA_VIEW, note: L("Kana trên sân khấu, trong trang phục idol của B-Komachi.", "Kana on stage, in her B-Komachi idol outfit."),
      art: kana({ pose: ["up", "out"], sleeve: "#c8233f", leg: "#fff", shoe: "#c8233f", base: "#e6a8c8", wear: function (back) { return dress("#fffaf0", -34, 26) + path("M-23 -40Q0 -32 23 -40L25 -35Q0 -27 -25 -35z", "#f0c93f") + (back ? "" : bow(-68, "#c8233f")) + belt("#c8233f"); }, on: function () { return at(-13, -35, path("M0 0l-9 -6v12zM0 0l9 -6v12z", "#c8233f")); } }) },
    { id: "elaina-sit", ver: L("bản ngồi", "sitting"), shop: "joker", price: 500000, when: "2026-07", name: "Elaina", from: "Wandering Witch: The Journey of Elaina", note: L("Elaina ngồi nghỉ chân giữa hai chuyến đi, khoác áo xám.", "Elaina in a gray cardigan, resting between two journeys."),
      art: { hair: "#cfd3e6", eye: "#5b7fc4", sit: true, pose: ["front", "cheek"], sleeve: "#a39e98", leg: SKIN, shoe: "#4a464c", base: "#c9b79c", wear: function (back) { return top("#fff") + skirt("#22222a", -38, 18) + coat("#a39e98", -44, 15, back); } } },
    { id: "elaina-white", ver: L("váy trắng", "white dress"), shop: "joker", price: 500000, when: "2026-07", name: "Elaina", from: "Wandering Witch: The Journey of Elaina", note: L("Cất mũ phù thủy đi, lần này là váy trắng và một bó hoa tím.", "No witch’s hat this time: a white dress and a bunch of purple flowers."),
      art: { hair: "#c9d6ea", eye: "#5b7fc4", pose: ["front", "out"], shoe: "#f3efe6", base: "#dfe6ee", wear: function () { return dress("#fbfaf6", -30, 26) + path("M-24 -36Q0 -27 24 -36L26 -31Q0 -22 -26 -31z", "#e6e2ea") + belt("#ece4d0"); }, hold: function (back) { return back ? "" : flower(-7, -62, 6, "#9a7cc8") + flower(1, -65, 6, "#b59ade") + flower(-1, -57, 6, "#8a6ac0"); } } },
    { id: "columbina-fig", shop: "m", price: 1800000, when: "2026-10", name: "Columbina", from: "Genshin Impact", go: who("columbina"), note: L("Bản figure của Columbina: áo choàng trắng, lót đỏ sẫm. Tranh của cô dán ngay phía trên tủ.", "Columbina as a figure, in a white cloak lined with dark red. Her poster is on the wall above."),
      art: { hair: "#2a2230", tip: "#8a3048", pose: ["front", "front"], sleeve: "#f3f3f7", base: "#e9e6ee", wear: function (back) { return (back ? "" : path("M-12 -75H12L30 -6H-30z", "#7a2440") + dress("#f6f6fa", -14, 15) + bow(-66, "#a8324f")) + coat("#f3f3f7", -4, 34, back); }, on: function (back) { return both(function (s) { return path("M" + s * 15 + " -32L" + s * 34 + " -44L" + s * 28 + " -33L" + s * 36 + " -30L" + s * 19 + " -24z", "#4a4456"); }) + (back ? "" : path("M-16 -20Q0 -15 16 -20L15 -11Q0 -6 -15 -11z", "#f6f6fb") + times(5, function (i) { return circle(-10 + i * 5, -13.500, 1.3, "#b8bcd8"); })); } } },
    { id: "chinatsu", shop: "shopee", price: 500000, when: "2026-06", name: "Kano Chinatsu", from: "Blue Box", go: ["interests.html#manga/mal-manga-135545", SITE.manga], note: L("Thú bông đàn chị câu lạc bộ bóng rổ. Trên bàn thật chị nấp sau chồng sách, chỉ ló đôi mắt.", "A plush of the older girl from the basketball club. On the real table she hides behind the books, with only her eyes showing."),
      art: { hair: "#c79a5f", style: "bob", eye: "#b8903a", big: 1.5, sit: true, base: "#e6ecf5", sleeve: "#f6f6fa", shoe: "#f6f6fa", wear: function () { return top("#f6f6fa") + skirt("#4a5a7c", -40, 16) + bow(-66, "#4a7fc0"); } } },
    { id: "holo", shop: "m", price: 1500000, when: "2025-11", name: "Holo", from: "Spice and Wolf", go: WOLF, note: L("Sói hiền từ Yoitsu: thông thái, thích trêu người và mê táo.", "The wise wolf of Yoitsu: clever, teasing and very fond of apples."),
      art: { hair: "#a8683a", eye: "#c2502c", pose: ["front", "hip"], sleeve: "#3a4256", base: "#b7ada0", behind: function () { return path("M8 -44Q42 -44 38 -18Q36 -6 26 -8Q30 -24 6 -36z", "#a8683a") + path("M38 -18Q36 -6 26 -8Q29 -14 29 -18z", "#fff"); }, wear: function () { return dress("#3a4256", -14, 21) + skirt("#b04a44", -36, 16) + belt("#e6d6bd"); }, on: ears("#a8683a", "#f6e3cf") } },
    { id: "ereshkigal", shop: "m", price: 600000, when: "2026-02", name: "Ereshkigal", from: "Fate/Grand Order", go: ["interests.html#fgo", SITE.fgo], note: L("Nữ thần cai quản cõi âm Lưỡng Hà, làm việc chăm chỉ và hay ngượng.", "The goddess who rules the Mesopotamian underworld, hard-working and easily embarrassed."),
      art: { hair: "#f0d98a", eye: "#c2402f", pose: ["front", "front"], leg: DARK, base: "#4a2c1a", wear: function () { return dress("#b81f3a", -34, 23) + belt("#8a1228"); }, on: function () { return at(-16, -28, path("M0 0l-7 -5v10zM0 0l7 -5v10z", "#d0212f")); } } },
    { id: "castorice", ver: L("đánh đàn hạc", "playing the harp"), shop: "shopee", price: 1800000, when: "2026-08", name: "Castorice", from: "Honkai: Star Rail", go: who("castorice"), note: L("Bản Star Rail LIVE: Castorice ngồi trên vòng vàng, gảy đàn hạc giữa những cánh bướm tím.", "The Star Rail LIVE version: Castorice sits on a golden ring and plays a harp among purple butterflies."),
      art: { hair: "#cdb6e4", tip: "#a884cc", eye: "#b24fd0", sit: true, pose: ["out", "front"], shoe: "#7a62c0", base: "#c9a24a", behind: function () { return oval(0, -46, 31, 17, "none", ' stroke="#c9a24a" stroke-width="5"') + path("M8 -68L42 -40L30 -28L2 -48z", "#8a4fb0") + path("M-8 -66L-34 -30L-18 -32L0 -48z", "#6f57b8"); }, wear: function (back) { return dress("#f8f4fd", -37, 21) + path("M-20 -40q5 7 10 0q5 7 10 0q5 7 10 0q5 7 10 0l2 5q-22 9 -44 0z", "#e6dcf3") + (back ? bow(-54, "#9a86d8") : bow(-68, "#8a6fd0")); },
        hold: function (back) { var x = back ? -1 : 1; return at(0, 0, times(5, function (i) { return line("M" + (-39 + i * 4.500) + " " + (-93 + i * 4) + "V" + (-53 - i * 3), "#c9a24a", 1); }) + line("M-43 -100L-37 -48", "#f3eefa", 5) + line("M-43 -100Q-32 -98 -28 -86T-15 -76L-37 -48", "#e3d8f2", 4) + butterfly(-44, -103, "#8a3fb8"), "scale(" + x + " 1)"); },
        on: function (back) { return (back ? "" : path("M-14 -34Q0 -43 14 -34L13 -31Q0 -39 -13 -31z", "#c9c6d6") + circle(0, -38, 2, "#9a5fd0")) + butterfly(19, -28, "#8a3fb8"); } } },
    { id: "kafka", ver: L("đánh violin", "playing the violin"), shop: "shopee", price: 1500000, when: "2026-03", name: "Kafka", from: "Honkai: Star Rail", go: who("kafka-hsr"), note: L("Bản Star Rail LIVE: Kafka kéo violin trong váy dạ hội màu rượu vang, tà váy có mạng nhện.", "The Star Rail LIVE version: Kafka plays the violin in a wine-red gown with a spider’s web on its train."),
      art: { hair: "#93295f", style: "bob", eye: "#d0506f", pose: ["out", "front"], shoe: "#1d1720", base: "#5a2350", behind: function () { return path("M-10 -70L-44 -34L-30 -30L-26 -22L-8 -46zM10 -70L44 -34L30 -30L26 -22L8 -46z", "#c23a86") + path("M-10 -72L-46 -38L-38 -38L-8 -54zM10 -72L46 -38L38 -38L8 -54z", "#221a26") + path("M-8 -50L-34 -4Q-16 -14 0 -8Q16 -14 34 -4L8 -50z", "#6a2a72") + line("M-26 -9L-6 -40M26 -9L6 -40M-23 -22Q-14 -26 -8 -20M23 -22Q14 -26 8 -20", "#c9a0cc", 1) + path("M12 -90Q30 -84 28 -56Q20 -66 10 -78z", "#93295f"); }, wear: function () { return path("M-9 -75H9L11 -53L16 -30L4 -36L-14 -22L-11 -53z", "#b8327c") + path("M-9 -75H9L10 -54Q0 -48 -10 -54z", "#221a26") + both(function (d) { return path("M" + d * 9 + " -75l" + d * 10 + " 6l" + d * -3 + " 8l" + d * -7 + " -4z", "#fff"); }); },
        hold: function (back) { return back ? "" : at(1, -61, oval(-6, 0, 7, 6, "#b0502a") + oval(4, 0, 6, 5, "#b0502a") + line("M-6 0H-24", "#2a1a20", 2.5) + line("M-8 0H6", "#2a1a20", 1.2), "rotate(-32)") + line("M-32 -56L27 -72", "#e8dcc4", 2) + line("M-32 -58L27 -74", "#8a3a1c", 1.6); } } },
    { id: "saber-alter", ver: L("đứng giữ kiếm", "standing with her sword"), shop: "shopee", price: 200000, when: "2022-01", name: "Saber Alter", from: "Fate/stay night", go: ["interests.html#fgo", SITE.fgo], note: L("Vua Arthur ở phía bóng tối, hai tay chống thanh Excalibur đen xuống đất.", "King Arthur’s dark side, resting both hands on her black Excalibur."),
      art: { hair: "#efe6c4", style: "bob", eye: "#d9ac2f", pose: ["front", "front"], sleeve: "#26222e", leg: "#26222e", base: "#2a2630", wear: function () { return dress("#26222e", -8, 27) + path("M-8 -52H8L13 -9Q0 -4 -13 -9z", "#3a3346") + line("M-9 -50L-19 -9M9 -50L19 -9M-6 -73L0 -60L6 -73", "#a8202f", 1.6) + belt("#4a4258"); }, hold: function (back) { return back ? "" : path("M-3 -50H3L2.500 -8L0 -2L-2.500 -8z", "#15121a") + line("M0 -47V-12", "#d0303f", 1.4) + rect(-10, -54, 20, 4, "#4a4258", ' rx="1.500"') + line("M0 -54V-64", "#15121a", 3.5); }, on: function (back) { return back ? circle(0, -20, 9, "#e0d4a8") + bow(-30, "#1d1720") : line("M-17 -30Q0 -41 17 -30", "#1d1720", 2.5); } } },
    { id: "ereshkigal-2", ver: L("đứng, choàng áo", "standing, with her cloak"), shop: "shopee", price: 600000, when: "2022-05", name: "Ereshkigal", from: "Fate/Grand Order", go: ["interests.html#fgo", SITE.fgo], note: L("Bản Ereshkigal thứ hai: áo choàng đỏ viền vàng, tay cầm chiếc đèn lồng nhốt linh hồn.", "The second Ereshkigal, in a red cloak trimmed with gold, holding a lantern for souls."),
      art: { hair: "#f0d98a", style: "twin", eye: "#c2402f", pose: ["out", "hip"], sleeve: "#22202a", base: "#33283a", wear: function (back) { return (back ? "" : dress("#22202a", -32, 18) + belt("#d9b45a")) + coat("#a8202f", -6, 30, back) + (back ? line("M-28 -8H28", "#d9b45a", 2.5) : line("M-29 -7L-12 -74M29 -7L12 -74", "#d9b45a", 1.8)); }, hold: function (back) { var x = back ? 31 : -31; return line("M" + x + " -62V-54", "#d9b45a", 2) + rect(x - 6, -54, 12, 17, "#6fc0f0", ' rx="3" stroke="#d9b45a" stroke-width="2"') + circle(x, -45, 3, "#fff"); }, on: function (back) { return back ? "" : path("M-13 -34L-9 -43L-4 -37L0 -46L4 -37L9 -43L13 -34Q0 -40 -13 -34z", "#d9b45a"); } } },
    { id: "jalter", ver: L("váy dạ tiệc tím", "purple party dress"), shop: "shopee", price: 800000, when: "2022-09", name: "Jeanne d’Arc Alter", from: "Fate/Grand Order", go: ["interests.html#fgo", SITE.fgo], note: L("Bỏ giáp và cờ ở nhà, Jalter đi dự tiệc trong váy tím xẻ tà, cài hoa trên tóc.", "No armor and no banner tonight: Jalter goes to the ball in a purple dress, with a flower in her hair."),
      art: { hair: "#dcd3de", eye: "#dba82f", pose: ["front", "out"], sleeve: "#22202a", shoe: "#22202a", base: "#3a3048", wear: function (back) { return path("M-9 -72H9L11 -53L27 -7Q14 -2 5 -8L3 -42L-9 -12L-20 -16L-11 -53z", "#4a35b0") + path("M3 -42L5 -8L-1 -9z", "#33248a") + (back ? "" : line("M-9 -72Q-4 -62 0 -70Q4 -62 9 -72", "#33248a", 1.8)) + rect(-6, -79, 12, 4, "#22202a") + bow(-73, "#c8233f"); }, on: function () { return flower(15, -35, 9, "#6a4fd0") + line("M20 -26L23 -14", "#4a35b0", 2) + line("M2 -38Q8 -50 14 -43", "#dcd3de", 2); } } },
    { id: "skadi", ver: L("váy tím", "purple dress"), shop: "shopee", price: 600000, when: "2022-04", name: "Scathach-Skadi", from: "Fate/Grand Order", go: ["interests.html#fgo", SITE.fgo], note: L("Nữ thần băng tuyết phương Bắc, váy tím chỉ bạc và cổ áo lông vũ đen.", "The northern goddess of ice and snow, in a purple dress with silver lines and black feathers on her shoulders."),
      art: { hair: "#55247a", eye: "#c23a50", pose: ["out", "out"], sleeve: "#5a3fb0", base: "#dfe6f3", wear: function (back) { return dress("#5a3fb0", -4, 31) + line("M-8 -52Q-18 -28 -22 -6M8 -52Q18 -28 22 -6M0 -50V-6M-25 -14Q0 -4 25 -14", "#cfd3e6", 1.2) + both(function (d) { return path("M" + d * 5 + " -76l" + d * 9 + " -5l" + d * 1 + " 4l" + d * 8 + " 0l" + d * -2 + " 5l" + d * 5 + " 4l" + d * -10 + " 2z", "#1d1a24"); }) + (back ? "" : bow(-68, "#3a2880")); }, on: function (back) { return back ? "" : path("M-13 -34L-10 -42L-5 -36L0 -47L5 -36L10 -42L13 -34Q0 -40 -13 -34z", "#d6d9e6") + circle(0, -38, 1.8, "#c8233f"); } } },
    { id: "akiha", buy: "jp", label: "Standee", name: "Tohno Akiha", from: "Tsukihime", go: who("akiha-tohno"), note: L("Tấm standee nhỏ của tiểu thư nhà Tohno, đứng lọt giữa hai figure FGO.", "A small acrylic standee of the head of the Tohno family, tucked between the two FGO figures."),
      art: { flat: true, hair: "#22202c", eye: "#4f6fb0", pose: ["cheek", "down"], sleeve: "#f6f6fa", shoe: "#22202c", base: "#cfe6ee", wear: function () { return top("#f6f6fa") + skirt("#2a2630", -10, 17) + bow(-68, "#22202c"); } } },
    { id: "yang-guifei", shop: "m", price: 550000, when: "2026-03", name: L("Dương Quý Phi", "Yang Guifei"), from: "Fate/Grand Order", go: ["interests.html#fgo", SITE.fgo], note: L("Một Foreigner trong FGO, lấy từ một trong tứ đại mỹ nhân Trung Hoa. Bím tóc của nàng dài chạm đế.", "A Foreigner in FGO, based on one of the Four Beauties of ancient China. Her braid reaches down to the stand."),
      art: { hair: "#4b3a7c", style: "braid", eye: "#7a5fc0", pose: ["hip", "out"], base: "#1f3fa0", wear: function (back) { return top("#eef3fb") + skirt("#2b4f86", -30, 22) + (back ? "" : path("M-8 -75H-4V-52H-8zM4 -75H8V-52H4z", "#2b4f86")) + circle(-7, -40, 2.5, "#6fc0f0") + circle(8, -38, 2.5, "#6fc0f0"); } } },
    { id: "mahiru-bear", ver: L("tóc trắng, gấu bông", "pale hair, teddy bear"), shop: "shopee", price: 600000, when: "2026-04", name: "Shiina Mahiru", from: ANGEL, note: L("Ngồi nghỉ trên gối, bên cạnh là một bé gấu bông.", "Taking a rest on a pillow, with a teddy bear beside her."),
      art: { hair: "#e6dcbc", style: "twin", eye: "#c79a4a", sit: true, pose: ["front", "front"], leg: "#2b3f6e", shoe: "#2b3f6e", base: "#f3f3f7", wear: function () { return dress("#2b3f6e", -38, 20) + bow(-66, "#9fc4ee"); }, behind: function () { return rect(-28, -66, 56, 38, "#fff", ' rx="9"'); }, hold: function () { return at(33, -36, circle(0, 0, 8, "#c58a55") + circle(0, -12, 6.500, "#c58a55") + circle(-5, -17, 2.6, "#a86f3f") + circle(5, -17, 2.6, "#a86f3f") + circle(-2, -13, 1, DARK) + circle(2, -13, 1, DARK) + path("M0 -5l-5 -3v6zM0 -5l5 -3v6z", "#4a78c4")); } } },
    { id: "mahiru-tee", ver: L("bản ngồi", "sitting"), shop: "m", price: 500000, when: "2026-04", name: "Shiina Mahiru", from: ANGEL, note: L("Mahiru ở nhà: áo phông trắng, ngồi ôm gối. Cô bạn nhà bên được cả trường gọi là “thiên sứ”.", "Mahiru at home, in a white T-shirt with her arms around her knees. At school they call the girl next door “the angel”."),
      art: { hair: "#e3bf7a", eye: "#c79a4a", sit: true, pose: ["front", "front"], sleeve: "#fbfaf6", base: "#f3f3f7", shoe: SKIN, wear: function () { return top("#fbfaf6") + skirt("#efeae0", -40, 15); } } },
    { id: "mio", shop: "m", price: 2300000, when: "2026-11", name: "Takamiya Mio", from: "Date A Live", go: DAL, note: L("Nhân vật giữ bí mật lớn nhất của Date A Live, ở đây đeo tai mèo và mặc váy trắng.", "The one who holds the biggest secret in Date A Live, here with cat ears and a white dress."),
      art: { hair: "#a9b2dc", eye: "#7a8fd0", pose: ["out", "up"], shoe: SKIN, base: "#f3f3f7", wear: function () { return dress("#fdfdff", -36, 25) + rect(-11, -75, 22, 9, "#bfe0f2", ' rx="3"') + bow(-66, "#6fc0d8"); }, on: ears("#a9b2dc", "#fff") } },
    { id: "takina", ver: L("váy đỏ", "red dress"), shop: "m", price: 2600000, when: "2026-12", name: "Inoue Takina", from: LYCO, note: L("Đồng đội nghiêm túc của Chisato ở quán LycoReco, trong váy đỏ dự tiệc. Bản đi biển ở ngay bên cạnh.", "Chisato’s serious partner at Café LycoReco, in a red party dress. The beach version is right beside her."),
      art: { hair: "#1f1a26", style: "twin", eye: "#6a4f9c", pose: ["down", "down"], base: "#e6e2ea", wear: function () { return path("M-9 -75H9L11 -53L16 -38L27 -14L6 -32L-15 -36L-11 -53z", "#d0212f"); }, hold: function () { return rect(14, -48, 11, 8, "#3f56b0", ' rx="2"'); } } },
    { id: "keqing", shop: "shopee", price: 500000, when: "2022-05", name: "Keqing", from: "Genshin Impact", go: GI, note: L("Sao Ngọc Hành trong Thất Tinh Liyue: làm nhiều, tin vào sức người hơn thần thánh.", "The Yuheng of the Liyue Qixing: hard-working, and more sure of people than of gods."),
      art: { hair: "#9a7cc8", style: "twin", tip: "#c79ae0", eye: "#a04fb8", pose: ["hip", "down"], sleeve: "#3a2c40", base: "#6b5a7a", wear: function () { return dress("#3a2c40", -4, 24) + path("M-6 -53H6L10 -6H-4z", "#6b4f8c") + belt("#d9b45a"); }, on: function () { return both(function (s) { return path("M" + s * 8 + " -35L" + s * 17 + " -48L" + s * 19 + " -30z", "#9a7cc8"); }); } } },
    { id: "miyabi", shop: "m", price: 1500000, when: "2026-11", name: "Hoshimi Miyabi", from: "Zenless Zone Zero", note: L("Trưởng Section 6 với đôi tai cáo dễ nhầm thành tai mèo. Bản này đổi kiếm lấy đàn keytar.", "The chief of Section 6, with fox ears that are easily taken for cat ears. Here she swaps her sword for a keytar."),
      art: { hair: "#22222e", eye: "#c2402f", pose: ["front", "front"], sleeve: "#1f8a94", leg: "#33304a", shoe: "#f3f3f7", base: "#22222a", wear: function () { return top("#1f8a94") + times(3, function (i) { return rect(-11, -70 + i * 8, 22, 3, "#17323c"); }) + path("M-12 -46H12L14 -10H1L0 -34L-1 -10H-14z", "#33304a"); }, hold: function (back) { return back ? line("M-10 -72L10 -48", "#8fd3f0", 3) : line("M-9 -74L20 -50", "#8fd3f0", 3) + at(0, -48, rect(-29, -7, 58, 14, "#f7f7fa", ' rx="3"') + times(8, function (i) { return rect(-24 + i * 6, -6, 3, 8, DARK); }), "rotate(-9)"); }, on: ears("#22222e", "#5a5a72") } },
    { id: "shenhe", shop: "shopee", price: 600000, when: "2023-10", name: "Shenhe", from: "Genshin Impact", go: ["acqua.html#bsicewolf", SITE.wolf], note: L("Bản bông mềm của đệ tử Lưu Vân Tá Phong Chân Quân.", "A soft plush of Cloud Retainer’s disciple."), story: L("Hồi trước mình nhờ BSIcewolf quay hộ Shenhe trong game mà không ra.", "I once let BSIcewolf roll for Shenhe for me in the game. We did not get her."),
      art: { hair: "#cfd9ea", style: "bob", eye: "#6fa8d8", big: 1.75, cover: true, sleeve: "#e9edf5", leg: "#3a4056", shoe: "#22222e", base: "#c9b79c", wear: function () { return top("#e9edf5") + rect(-13, -56, 26, 18, "#3a4056", ' rx="3"') + both(function (s) { return path("M" + s * 11 + " -54l" + s * 5 + " 3v9l" + s * -5 + " -3z", "#d0212f"); }); } } },
    { id: "hu-tao", shop: "shopee", price: 1000000, when: "2022-04", name: "Hu Tao", from: "Genshin Impact", go: ["interests/games/genshin/hutao.html", L("bài viết về Hu Tao", "my Hu Tao story")], note: L("Đường chủ đời thứ 77 của Vãng Sinh Đường, ngồi trên tảng đá với chiếc mũ đen.", "The 77th director of the Wangsheng Funeral Parlor, on a rock in her black hat."),
      art: { hair: "#4a2c2a", style: "twin", tip: "#a83232", eye: "#d0412f", sit: true, pose: ["cheek", "hip"], sleeve: "#2e1f22", leg: SKIN, shoe: "#f3ede6", base: "#c9a24a", behind: function () { return path("M-26 -28Q-24 -48 -6 -46Q18 -52 26 -28z", "#5a6a7c"); }, wear: function () { return dress("#2e1f22", -40, 17) + belt("#c8233f"); }, on: function () { return path("M-22 -31Q0 -42 22 -31L20 -26Q0 -34 -20 -26z", "#22161a") + path("M-15 -34L-13 -51H13L15 -34Q0 -40 -15 -34z", "#33211f") + flower(13, -39, 6, "#d0302f"); } } },
    { id: "ganyu", shop: "shopee", price: 700000, when: "2022-10", name: "Ganyu", from: "Genshin Impact", go: GI, note: L("Thư ký của Thất Tinh Liyue, mang nửa dòng máu kỳ lân và làm việc không biết mệt.", "Secretary to the Liyue Qixing, half qilin and never off duty."),
      art: { hair: "#7cc0ea", eye: "#8f6fd0", pose: ["front", "out"], sleeve: "#f3f3fa", leg: "#2a2436", base: "#e6ecf5", wear: function (back) { return dress("#f6f8ff", -8, 27) + path("M-7 -70H7L6 -46H-6z", back ? "#e3e8f5" : "#2a2436") + belt("#c8403f"); }, on: function () { return both(function (s) { return line("M" + s * 9 + " -36Q" + s * 24 + " -42 " + s * 20 + " -27", "#33202e", 5); }); } } },
    { id: "makima", shop: "shopee", price: 550000, when: "2026-05", name: "Makima", from: "Chainsaw Man", go: who("makima"), note: L("Thợ săn quỷ của Công an. Nói càng nhẹ càng đáng sợ.", "A Public Safety devil hunter. The softer she speaks, the more frightening she is."),
      art: { hair: "#c8705c", eye: "#d9a03a", pose: ["front", "down"], sleeve: "#24202a", leg: "#24202a", base: "#6b4a3a", wear: function (back) { return top("#fff") + rect(-12, -46, 24, 8, "#24202a") + (back ? "" : line("M0 -73V-52", "#17141c", 4)) + coat("#24202a", -14, 24, back); } } },
    { id: "senjougahara", shop: "shopee", price: 450000, when: "2026-07", name: "Senjougahara Hitagi", from: "Monogatari", go: who("hitagi-senjougahara"), note: L("Ngồi buộc giày trên một cuốn sách. Đồ văn phòng phẩm trong tay cô ấy là vũ khí.", "Sitting on a book, seeing to her shoe. In her hands, stationery is a weapon."),
      art: { hair: "#5a3f7a", eye: "#6a5fc0", sit: true, pose: ["cheek", "front"], sleeve: "#c25a9c", leg: "#2a2430", shoe: "#1d1720", base: "#5b5f68", wear: function () { return top("#c25a9c") + skirt("#3f4a78", -40, 17); }, hold: function (back) { return back ? "" : line("M-17 -78L-30 -86", "#d9dde6", 2.5); } } },
    { id: "sumi", shop: "shopee", price: 500000, when: "2026-06", name: "Sakurasawa Sumi", from: "Rent-a-Girlfriend", go: who("sumi-sakurasawa"), note: L("Cô bạn gái cho thuê rất nhút nhát, xách chiếc túi xanh lá.", "The very shy rental girlfriend, carrying a green bag."),
      art: { hair: "#e8806f", style: "bob", eye: "#4f9c7c", pose: ["front", "down"], sleeve: "#f4f1ec", leg: "#f4f1ec", shoe: "#6b3f2a", wear: function () { return top("#f4f1ec") + skirt("#8f2438", -32, 18); }, hold: function () { return line("M-4 -53q-6 6 -7 14M-4 -53q6 6 5 14", "#3f8a3f", 2) + rect(-13, -40, 16, 14, "#5fb84f", ' rx="2"'); } } },
    { id: "shiki", shop: "shopee", price: 400000, when: "2022-07", name: "Ryougi Shiki", from: "Kara no Kyoukai", go: ["interests.html#anime/mal-5205", SITE.anime], note: L("Đôi mắt của cô nhìn thấy đường chết của mọi vật. Bản này mặc kimono trắng.", "Her eyes see the lines of death in all things. This one wears a white kimono."),
      art: { hair: "#1d1a22", style: "bob", eye: "#5f8fe0", pose: ["down", "out"], sleeve: "#f1eee8", base: "#8c2a2a", wear: function (back) { return path("M-11 -75H11L13 -52L22 -4H-22L-13 -52z", "#f6f3ec") + (back ? rect(-10, -62, 20, 14, "#2f4a86", ' rx="2"') : line("M-6 -75L2 -58M6 -75L-3 -58", "#c9c2b4", 2)) + rect(-13, -58, 26, 9, "#2f4a86") + path("M-28 -62h14v18h-10zM28 -68h-14v20h10z", "#f1eee8"); } } },
    { id: "kato", shop: "shopee", price: 500000, when: "2023-05", name: "Kato Megumi", from: "Saekano", note: L("Cô bạn cùng lớp ít ai để ý, được chọn làm hình mẫu cho nữ chính của một visual novel.", "The classmate nobody notices, picked as the model for the heroine of a visual novel."),
      art: { hair: "#4a332c", style: "bob", eye: "#8a5a4a", pose: ["down", "front"], sleeve: "#f0b8c4", shoe: "#fff", base: "#f3e3e8", wear: function (back) { return dress("#fffdf8", -26, 22) + coat("#f0b8c4", -44, 15, back) + (back ? "" : bow(-68, "#33262a")); } } },
    { id: "yukino", shop: "shopee", price: 400000, when: "2023-02", name: "Yukinoshita Yukino", from: "My Teen Romantic Comedy SNAFU", go: ["interests.html#light-novels/mal-manga-40171", SITE.ln], note: L("Chủ tịch câu lạc bộ Tình nguyện, trong bộ đồ thủy thủ. Cô cũng ở trên bìa artbook Oregairu.", "The president of the Service Club, in a sailor uniform. She is on the cover of the Oregairu art book too."),
      art: { hair: "#22222e", eye: "#5f7fb0", pose: ["down", "front"], sleeve: "#2b3566", leg: "#1d1a22", base: "#f3dfe6", wear: function (back) { return dress("#2b3566", -34, 20) + path("M-20 -37H20L20.500 -33H-20.500z", "#fff") + (back ? path("M-11 -75H11V-60H-11z", "#3a477f") + line("M-11 -61H11", "#fff", 1.5) : path("M-10 -75L0 -61L10 -75z", "#3a477f") + bow(-60, "#d0304f")); } } },
    { id: "frieren-maid", shop: "shopee", price: 600000, when: "2025-11", name: "Frieren", from: "Frieren: Beyond Journey’s End", go: ["interests.html#manga/mal-manga-126287", SITE.manga], note: L("Pháp sư elf sống hơn nghìn năm, lần này mặc đồ hầu gái. Sách tô màu của cô nằm bên giá artbook.", "The elf mage who has lived for over a thousand years, dressed as a maid. Her coloring book is on the art book rack."),
      art: { hair: "#e3e3ee", style: "twin", eye: "#4f9c8c", pose: ["down", "down"], sleeve: "#22222a", base: "#3a2c2a", wear: function (back) { return dress("#22222a", -12, 30) + path("M-29 -14Q0 -4 29 -14L30 -9Q0 1 -30 -9z", "#fff") + (back ? bow(-54, "#fff") : path("M-7 -72H7L9 -53L18 -20Q0 -14 -18 -20L-9 -53z", "#fff")); }, on: function (back) { return both(function (s) { return path("M" + s * 17 + " -20L" + s * 31 + " -26L" + s * 18 + " -12z", SKIN); }) + (back ? "" : path("M-15 -34Q0 -44 15 -34L14 -30Q0 -39 -14 -30z", "#fff")); } } },
    { id: "alya", shop: "shopee", price: 500000, when: "2025-12", name: "Alya", from: "Alya Sometimes Hides Her Feelings in Russian", note: L("Đeo tai mèo và bò như mèo. Cô còn có cả một cuốn artbook bên giá kia.", "In cat ears and on all fours like a cat. She has an art book of her own on the other rack."),
      art: { hair: "#c9d0ea", eye: "#5fa8e0", crawl: true, cloth: "#a8683a", sleeve: "#a8683a", base: "#d9b98a", wear: function () { return top("#a8683a"); }, on: ears("#c9d0ea", "#f3c6cf") } },
    { id: "takina-beach", ver: L("phao bơi", "swim ring"), shop: "shopee", price: 600000, when: "2026-06", name: "Inoue Takina", from: LYCO, note: L("Takina đi biển: mũ rơm, phao xanh. Chisato đứng ngay bên cạnh.", "Takina at the beach, with a straw hat and a blue swim ring. Chisato is right beside her."),
      art: { hair: "#1f1a26", eye: "#6a4f9c", sit: true, pose: ["cheek", "cheek"], shoe: SKIN, base: "#e9dcc0", behind: function () { return oval(0, -32, 35, 15, "#2f62c8") + oval(0, -35, 30, 9, "#5f8fe6"); }, wear: function () { return dress("#26408c", -40, 16) + bow(-68, "#fff"); }, on: function () { return oval(0, -30, 31, 7, "#e6c98a") + path("M-17 -31Q-16 -50 0 -50Q16 -50 17 -31Q0 -26 -17 -31z", "#f0d9a0") + path("M-17 -34Q0 -28 17 -34V-30Q0 -24 -17 -30z", "#4a3a5c"); } } },
    { id: "seele", shop: "shopee", price: 700000, when: "2022-08", name: "Seele Vollerei", from: "Honkai Impact 3rd", note: L("Tóc ngắn, váy trắng, tà xanh dài phía sau. Trên giá sách có truyện Honkai Impact 3rd.", "Short hair and a white dress with a long blue train. The Honkai Impact 3rd comic is on the bookshelf."),
      art: { hair: "#2f2a4e", style: "bob", eye: "#5f7fd0", pose: ["down", "down"], shoe: "#22222a", base: "#c9cfe0", behind: function () { return path("M-10 -54L-30 -8Q-14 -16 0 -8Q14 -16 30 -8L10 -54z", "#4a5fb8"); }, wear: function () { return dress("#f3f3f7", -36, 19) + belt("#2f2a4e") + bow(-68, "#4a5fb8"); }, on: function () { return line("M-17 -29Q0 -42 17 -29", "#f3f3f7", 3); } } },
    { id: "chisato", shop: "fahasa", price: 1300000, when: "2025-12", name: "Nishikigi Chisato", from: LYCO, note: L("Đặc vụ kiêm nhân viên quán LycoReco. Cô chỉ dùng đạn không gây chết người.", "An agent who also works at Café LycoReco. She only fires non-lethal rounds."),
      art: { hair: CHISATO, style: "bob", eye: "#c2402f", pose: ["up", "hip"], sleeve: "#a8202f", leg: DARK, shoe: "#6b3f2a", base: "#24202a", wear: function () { return dress("#a8202f", -34, 19) + belt("#5b1420") + bow(-70, "#2f4f96"); }, hold: function (back) { return at(back ? 20 : -20, -101, path("M-3 0V-10H11V-6H3V0z", "#22222a"), back ? "scale(-1 1)" : "scale(-1 1)"); }, on: function () { return at(17, -28, path("M0 0l-7 -5v10zM0 0l7 -5v10z", "#d0212f")); } } },
    { id: "kurumi-black", ver: L("bản cầm súng", "with a gun"), shop: "shopee", price: 550000, when: "2023-01", name: "Tokisaki Kurumi", from: "Date A Live", go: DAL, note: L("Tinh linh điều khiển thời gian. Mắt trái của cô là một mặt đồng hồ.", "The Spirit who controls time. Her left eye is a clock face."),
      art: { hair: KURUMI, style: "twin", eye: "#c23a3a", clock: true, pose: ["out", "hip"], sleeve: "#2c2834", leg: "#2c2834", base: "#1d1a22", wear: function () { return dress("#2c2834", -24, 32) + path("M-30 -27Q-20 -20 -10 -26T10 -26T30 -27L32 -22Q0 -12 -32 -22z", "#8fa4c4") + bow(-68, "#d9dde6"); }, on: function (back) { return ribbons("#c8233f")() + ""; } } },
    { id: "kurumi-red", ver: L("kimono đỏ", "red kimono"), shop: "m", price: 550000, when: "2025-12", name: "Tokisaki Kurumi", from: "Date A Live", go: DAL, note: L("Kurumi trong kimono đỏ viền ren, nơ vàng.", "Kurumi in a red, lace-trimmed kimono with a yellow bow."),
      art: { hair: KURUMI, style: "twin", eye: "#c23a3a", clock: true, pose: ["cheek", "down"], sleeve: "#b81f2a", leg: "#e6e2ea", base: "#4a4038", wear: function () { return dress("#b81f2a", -28, 26) + path("M-24 -32Q0 -22 24 -32L26 -27Q0 -16 -26 -27z", "#1d1720") + belt("#1d1720") + bow(-52, "#f0c93f"); }, on: function (back) { return flower(-15, -32, 7, "#d0302f") + ""; } } }
  ];

  var POSTERS = [
    { id: "othinus", name: "Othinus", from: "Toaru Majutsu no Index", w: 103, h: 168, go: ["interests.html#light-novels/mal-manga-24875", SITE.ln], note: L("Ma thần một mắt của phần New Testament, thử mặc đồng phục nữ sinh.", "The one-eyed Magic God of New Testament, trying on a school uniform.") },
    { id: "furina", name: "Furina", from: "Genshin Impact", w: 114, h: 204, go: who("furina"), note: L("Ngôi sao sân khấu của Fontaine. Trên tấm tranh thật có ghi tên Focalors.", "The star of Fontaine’s stage. The real poster has the name Focalors on it.") },
    { id: "skirk", name: "Skirk", from: "Genshin Impact", w: 156, h: 124, go: GI, note: L("Sư phụ của Childe, kiếm sĩ đến từ Vực Sâu.", "Childe’s master, a swordswoman from the Abyss.") },
    { id: "itsumi", name: "Seno Itsumi", from: "Ninki Seiyuu no Tsukurikata", w: 95, h: 160, note: L("Nữ chính của một visual novel về nghề diễn viên lồng tiếng.", "The heroine of a visual novel about voice actors.") },
    { id: "tohka", name: "Shishigaya Tohka", from: "Grisaia: Phantom Trigger", w: 124, h: 176, note: L("Tay súng bắn tỉa của SORD. Tranh vẽ hai cô gái trước ngọn tháp sáng đèn trong đêm.", "SORD’s sniper. The poster shows two girls in front of a tower lit up at night.") },
    { id: "holo-field", name: "Holo", from: "Spice and Wolf", w: 138, h: 124, go: WOLF, note: L("Holo cười giữa cánh đồng lúa mì. Bản figure của nàng ở tủ bên phải.", "Holo laughing in the wheat fields. Her figure is in the case on the right.") },
    { id: "raiden", name: "Raiden Shogun", from: "Genshin Impact", w: 100, h: 156, go: GI, note: L("Lôi Thần của Inazuma, mặc kimono và cài mặt nạ cáo.", "The Electro Archon of Inazuma, in a kimono with a fox mask.") },
    { id: "saki", name: "Ayase Saki", from: "Days with My Stepsister", w: 70, h: 196, go: SAKI, note: L("Saki giữa trời tuyết, khăn đỏ và áo khoác dài. Bộ truyện nằm ngay dưới giá sách.", "Saki in the snow, in a red scarf and a long coat. The novels are just below, on the bookshelf.") },
    { id: "meltryllis", name: "Meltryllis", from: "Fate", w: 121, h: 118, go: ["interests.html#fgo", SITE.fgo], note: L("Alter Ego có mặt từ Fate/EXTRA CCC, chiến đấu như múa ba lê.", "An Alter Ego first seen in Fate/EXTRA CCC, who fights as if dancing ballet.") },
    { id: "vodyanitsa", name: "Vodyanitsa", from: "Genshin Impact", w: 97, h: 160, go: who("vodyanitsa"), note: L("Giọng ca chính của đoàn hát Korolevskiy ở Snezhnaya, hệ Thủy.", "The prima donna of Snezhnaya’s Korolevskiy Troupe, and a Hydro character.") },
    { id: "columbina", name: "Columbina", from: "Genshin Impact", w: 121, h: 150, go: who("columbina"), note: L("Quan Chấp Hành thứ ba của Fatui, luôn che mắt bằng dải ren.", "Third of the Fatui Harbingers, always with lace over her eyes.") }
  ];

  // Books and boxes. The cover is assets/room/covers/ID.webp, and w and h are its proportions; pics: 2 when there is also an ID-2.webp.
  // n: a whole series, lying in a stack, or standing in a row if it has sw, the width of one spine; c, ink and t are the colours and the title of the spines. box: a visual novel in its box.
  function art(id) { return FIGURES.find(function (f) { return f.id === id; }).art; }
  var ARTBOOK = L("artbook", "art book"), MANGA = L("bộ manga", "manga series"), NOVELS = L("bộ light novel", "light novel series"), NOVEL = "light novel", COMIC = L("truyện tranh", "comic");
  var BOX = L("visual novel, bản hộp", "visual novel, boxed"), FAN = L("sách fan visual", "visual fan book"), VN = L("visual novel mình thích", "my favorite visual novels");
  var BOOKS = [
    { id: "koichoco", name: "Koi to Senkyo to Chocolate", from: "sprite", type: BOX, box: true, buy: "jp", yen: 2000, w: 151, h: 104, note: L("Cả câu lạc bộ ra tranh cử hội học sinh để khỏi bị giải tán.", "A school club runs in the student election so that it will not be shut down.") },
    { id: "meteor", name: "Meteor World Actor", from: "Heliodor", type: BOX, box: true, buy: "jp", yen: 2500, w: 142, h: 98, note: L("Kịch bản của Kinugasa Shougo, cũng là người viết Akatsuki no Goei và Classroom of the Elite.", "Written by Shougo Kinugasa, who also wrote Akatsuki no Goei and Classroom of the Elite.") },
    { id: "akatsuki", name: "Akatsuki no Goei", from: "Shougo Kinugasa", type: BOX, box: true, buy: "jp", yen: 2500, w: 90, h: 130, go: ["interests.html#visual-novels/v3271", VN], note: L("Chuyện một vệ sĩ học đường. Có cả cuốn visual book tặng kèm bản đầu. Phần Tsumibukaki Shuumatsuron nằm trong danh sách mình thích.", "The story of a bodyguard in training, with the visual book that came with the first edition. Its sequel, Tsumibukaki Shuumatsuron, is on my favorites list.") },
    { id: "grisaia-rakuen", name: "Grisaia no Rakuen", from: "Frontwing", type: BOX, box: true, buy: "jp", yen: 3000, w: 91, h: 124, note: L("Phần khép lại bộ ba Grisaia.", "The end of the Grisaia trilogy.") },
    { id: "mahoyo", name: "Mahoutsukai no Yoru", from: "Type-Moon", type: BOX, box: true, buy: "jp", yen: 3600, w: 94, h: 114, go: ["interests.html#visual-novels/v777", VN], note: L("Aozaki Aoko tập làm phù thủy trong một dinh thự trên đồi. Alice trong bộ này cũng là nhân vật mình thích.", "Aoko Aozaki learns to be a magician in a mansion on a hill. Alice, from the same story, is one of my favorite characters.") },
    { id: "phantom-trigger", name: "Grisaia: Phantom Trigger Vol. 3", from: "Frontwing", type: BOX, box: true, buy: "jp", yen: 1800, w: 63, h: 94, note: L("Phần tiếp theo của thế giới Grisaia, với một lớp học sinh cầm súng.", "The next chapter in the world of Grisaia, with a class of armed students.") },
    { id: "aokana", shop: "fahasa", price: 1100000, name: L("Sách fan visual Aokana", "Aokana visual fan book"), from: "Ao no Kanata no Four Rhythm", type: FAN, w: 90, h: 128, note: L("Visual novel của sprite về Flying Circus, môn thể thao bay trên trời.", "A visual novel by sprite about Flying Circus, a sport played in the sky.") },
    { id: "juliet", each: 35000, name: L("Nàng Juliet ở trường nội trú, tập 16", "Boarding School Juliet, vol. 16"), from: "Kaneda Yousuke", type: COMIC, w: 61, h: 102, go: ["interests.html#manga/mal-manga-91514", SITE.manga], note: L("Tập cuối, Persia mặc váy cưới ngay trên bìa.", "The last volume, with Persia in a wedding dress on the cover.") },
    { id: "ikusa", each: 1485, inYen: true, name: "Ikusamonogatari", from: "Nisio Isin", type: NOVEL, w: 92, h: 108, go: ["interests.html#anime/mal-5081", SITE.anime], note: L("Chuyến trăng mật của Araragi và Senjougahara. Figure Senjougahara ngồi bên tủ figure.", "Araragi and Senjougahara’s honeymoon. The Senjougahara figure sits in the figure case.") },
    { id: "bloom-2", each: 814, inYen: true, name: L("Bloom Into You, tập 2", "Bloom Into You, vol. 2"), from: "Nakatani Nio", type: COMIC, buy: "my", w: 51, h: 72, go: ["interests.html#manga/mal-manga-88660", SITE.manga], note: L("Bản tiếng Nhật. Yuu và Touko nắm tay nhau trên bìa.", "The Japanese edition, with Yuu and Touko holding hands on the cover.") },
    { id: "bloom-5", each: 814, inYen: true, name: L("Bloom Into You, tập 5", "Bloom Into You, vol. 5"), from: "Nakatani Nio", type: COMIC, buy: "my", w: 51, h: 72, go: ["interests.html#manga/mal-manga-88660", SITE.manga], note: L("Bản tiếng Nhật, bìa là buổi đi thủy cung.", "The Japanese edition, with a trip to the aquarium on the cover.") },
    { id: "adachi", each: 924, inYen: true, name: L("Adachi to Shimamura, tập 3", "Adachi to Shimamura, vol. 3"), from: "Iruma Hitoma", type: COMIC, buy: "my", w: 51, h: 72, note: L("Hai cô bạn trốn tiết gặp nhau trên tầng hai nhà thể chất.", "Two girls who skip class meet on the upper floor of the school gym.") },
    { id: "rent-12", each: 594, inYen: true, name: L("Rent-a-Girlfriend, tập 12", "Rent-a-Girlfriend, vol. 12"), from: "Miyajima Reiji", type: COMIC, buy: "my", w: 48, h: 72, go: who("sumi-sakurasawa"), note: L("Bản tiếng Nhật có Sumi trên bìa. Figure của Sumi đứng bên tủ figure.", "The Japanese edition with Sumi on the cover. Her figure stands in the figure case.") },
    { id: "utsuro", each: 100000, guess: true, name: "Utsuro no Hako to Zero no Maria", from: "Mikage Eiji", type: NOVELS, n: 7, sw: 15, h: 104, c: ["#f0eee8", "#e6e3da"], ink: "#22222a", t: ["空ろの箱と零のマリア"], go: ["interests.html#light-novels/mal-manga-55215", SITE.ln], note: L("Trọn bộ bảy tập tiếng Nhật, ở ngăn cao nhất của giá sách.", "All seven volumes in Japanese, on the top shelf.") },
    { id: "new-world", each: 130000, name: L("Từ tân thế giới", "From the New World"), from: "Kishi Yusuke", go: ["interests.html#anime/mal-13125", SITE.anime], type: NOVELS, n: 2, sw: 24, h: 108, c: ["#2f4a5c", "#7a2f3a"], ink: "#f0e6cf", t: ["TỪ TÂN THẾ GIỚI"], note: L("Nghìn năm sau, loài người có siêu năng lực sống trong những ngôi làng yên bình đến đáng ngờ. Hai tập bản tiếng Việt.", "A thousand years from now, people with psychic powers live in villages that are a little too peaceful. Two volumes in Vietnamese.") },
    { id: "azur-lane", shop: "fahasa", price: 1200000, name: L("Sách kỷ niệm 4 năm Azur Lane", "Azur Lane Fourth Anniversary"), from: "Azur Lane", type: L("sách kỷ niệm", "anniversary book"), w: 130, h: 100, tall: 100, note: L("Ngoài đời cuốn này nằm khuất sau chiếc quạt.", "In the real room this one hides behind the fan.") },
    { id: "code-geass", each: 30000, guess: true, name: "Code Geass", from: "Majiko!", type: MANGA, n: 8, sw: 15, h: 106, c: ["#f6f6f8", "#e9e9ee"], ink: "#22222a", t: ["CODE GEASS"], go: ["interests.html#anime/mal-2904", SITE.anime], note: L("Bản manga “Định mệnh của Lelouch”, tám tập tiếng Việt.", "The manga version, eight volumes in Vietnamese.") },
    { id: "bungo", each: 50000, name: L("Văn hào lưu lạc", "Bungo Stray Dogs"), from: "Asagiri Kafka, Harukawa Sango", type: MANGA, n: 13, sw: 10.5, h: 98, c: ["#f3f3f3", "#22222a"], inks: ["#22222a", "#fff"], ink: "#22222a", t: ["VĂN HÀO LƯU LẠC"], note: L("Các nhà văn nổi tiếng thành thám tử và mafia có siêu năng lực.", "Famous writers as detectives and mafiosi with supernatural powers.") },
    { id: "aobuta", each: 100000, guess: true, name: L("Hội chứng tuổi thanh xuân", "Rascal Does Not Dream"), from: "Kamoshida Hajime", type: NOVELS, n: 5, sw: 13, h: 106, c: ["#eaf5ea", "#fbeaec", "#e6f3f3", "#fbeee4", "#fbe6e8"], ink: "#b8303f", t: ["TUỔI THANH XUÂN"], go: ["interests.html#anime/mal-37450", SITE.anime], note: L("Bộ có Sakurajima Mai, một nhân vật mình thích.", "The series with Mai Sakurajima, one of my favorite characters.") },
    { id: "sukasuka", each: 100000, guess: true, name: L("Tận thế nếu không bận, anh cứu chúng em nhé?", "SukaSuka"), from: "Kareno Akira", type: NOVELS, n: 5, sw: 13, h: 98, c: ["#f3f1ec", "#e9e6df"], ink: "#4a5f7a", t: ["TẬN THẾ"], go: ["interests.html#light-novels/mal-manga-81211", SITE.ln], note: L("Trọn bộ năm tập về người lính cuối cùng và những cô bé tiên tộc.", "All five volumes about the last human soldier and the young fairies in his care.") },
    { id: "date-a-live", pics: 2, each: 100000, guess: true, name: "Date A Live", from: "Tachibana Koushi", type: NOVELS, n: 11, sw: 12, h: 106, c: ["#2f8fd8", "#5fb03f", "#5b3f9c", "#e6822f", "#6f5fc0", "#22222a", "#d0302f", "#3a2456", "#6fa8e0", "#33333c", "#7f8cb0"], ink: "#fff", t: ["DATE A LIVE"], go: DAL, note: L("Muốn cứu thế giới thì phải hẹn hò với Tinh linh. Figure Kurumi và Mio cũng từ bộ này.", "To save the world, take the Spirits on a date. The Kurumi and Mio figures come from this series.") },
    { id: "grimgar", pics: 2, each: 85000, name: L("Grimgar: Ảo ảnh và tro tàn", "Grimgar of Fantasy and Ash"), from: "Jyumonji Ao", type: NOVELS, n: 11, sw: 12, h: 106, c: ["#e9a82f", "#a8303a", "#e6702f", "#2b3560", "#33242a", "#4f2f7a", "#3fa0c8", "#d9608f", "#2b3f8c", "#2f7a5c", "#2b3f9c"], ink: "#fff", t: ["GRIMGAR"], go: ["interests.html#light-novels/mal-manga-56755", SITE.ln], note: L("Mười một tập, từ Level 1 tới Level 11.", "Eleven volumes, from Level 1 to Level 11.") },
    { id: "seraph", each: 22000, name: L("Thiên thần diệt thế", "Seraph of the End"), from: "Kagami Takaya, Yamamoto Yamato", type: MANGA, n: 20, sw: 8.5, h: 102, c: ["#f4f4f6", "#e8e9ee"], ink: "#22222a", t: ["SERAPH OF THE END"], note: L("Tập 1 đến 20. Yuuichirou gia nhập Nguyệt Quỷ để đánh ma cà rồng và cứu Mikaela.", "Volumes 1 to 20. Yuichiro joins the Moon Demon Company to fight vampires and save Mikaela.") },
    { id: "relife", pics: 2, each: 75000, name: "ReLIFE", from: "Yayoiso", type: MANGA, n: 15, sw: 9, h: 102, c: ["#fbfbfb", "#ecedf2"], ink: "#5f7f94", t: ["ReLIFE"], go: ["interests.html#manga/mal-manga-78523", SITE.manga], note: L("Một người 27 tuổi được trở lại làm học sinh cấp 3 trong một năm. Trọn bộ.", "A 27-year-old gets to be a high school student again for one year. The full series.") },
    { id: "haibara", shop: "fahasa", price: 200000, name: L("Hồ sơ tuyệt mật Haibara Ai", "Ai Haibara Secret Archives"), from: L("Thám tử lừng danh Conan", "Detective Conan"), type: L("sách hồ sơ nhân vật", "character book"), w: 52, h: 74, go: ["interests/anime.html", L("bài viết về anime", "my anime story")], note: L("Cuốn riêng về Haibara, từ bộ đầu tiên đưa mình tới anime.", "A whole book about Haibara, from the series that first got me into anime.") },
    { id: "spy-family", pics: 2, each: 30000, name: "SPY×FAMILY", from: "Endo Tatsuya", type: MANGA, n: 5, sw: 12, h: 92, c: ["#8fb8a8", "#7fa898"], ink: "#22222a", t: ["SPY×FAMILY"], note: L("Điệp viên, sát thủ và cô bé đọc được suy nghĩ giả làm một gia đình.", "A spy, an assassin and a mind-reading girl pretend to be a family.") },
    { id: "conan", pics: 2, each: 60000, name: L("Thám tử lừng danh Conan", "Detective Conan"), from: "Aoyama Gosho", type: MANGA, n: 52, sw: 3.6, h: 100, c: ["#22283f", "#22283f", "#b8562f", "#b8562f", "#2f6fb0", "#2f6fb0", "#a8303a", "#a8303a", "#e0b04a", "#e0b04a", "#3f7a5c", "#3f7a5c"], ink: "#fff", t: ["CONAN"], go: ["interests/anime.html", L("bài viết về anime", "my anime story")], note: L("Đủ truyện màu của các phim điện ảnh, mỗi phim hai tập. Conan là bộ anime đầu tiên mình xem.", "The color comics of all the films, two volumes for each. Conan was the first anime I ever watched.") },
    { id: "arifureta", each: 100000, guess: true, name: "Arifureta", from: "Shirakome Ryo", type: NOVELS, w: 100, n: 5, c: ["#e9b23a", "#c8303a", "#2f7fd0", "#5f9c3f", "#7a4fa8"], ink: "#fff", t: ["ARIFURETA"], note: L("Từ kẻ yếu nhất lớp tới người mạnh nhất dị giới.", "From the weakest in class to the strongest in another world.") },
    { id: "fortune-arterial", name: "Fortune Arterial", from: "August", type: BOX, box: true, buy: "jp", yen: 1500, w: 76, h: 104, note: L("Visual novel của August, ra năm 2008.", "A visual novel by August, from 2008.") },
    { id: "riddle-joker", series: "Riddle Joker", buy: "jp", yen: 3300, name: "Riddle Joker", from: "Yuzusoft", type: ARTBOOK, w: 100, h: 130, note: L("Artbook của visual novel ra năm 2018.", "The art book of a visual novel from 2018.") },
    { id: "frieren", shop: "fahasa", price: 600000, name: L("Sách tô màu Frieren", "Frieren coloring book"), from: "Frieren: Beyond Journey’s End", type: L("sách tô màu", "coloring book"), w: 84, h: 118, go: ["interests.html#manga/mal-manga-126287", SITE.manga], note: L("Bản tiếng Nhật, đủ nét vẽ để tự tô màu hành trình của Frieren.", "The Japanese edition, full of line art for coloring in Frieren’s journey.") },
    { id: "unordinary", each: 349000, name: "unOrdinary", from: "uru-chan", type: COMIC, w: 70, h: 106, note: L("Webtoon về một trường học nơi ai cũng có siêu năng lực, có vẻ chỉ trừ John.", "A webtoon about a school where everyone has powers, except, it seems, John.") },
    { id: "alya-book", shop: "fahasa", price: 1000000, name: L("Artbook Alya của Momoco", "Momoco’s Alya art book"), from: "Alya Sometimes Hides Her Feelings in Russian", type: ARTBOOK, w: 88, h: 124, note: L("Tranh của Momoco, họa sĩ minh họa light novel về Alya.", "Pictures by Momoco, who illustrates the light novels about Alya.") },
    { id: "lycoris", shop: "fahasa", price: 1300000, name: "Lycoris Recoil Heroine Archive", from: LYCO, type: ARTBOOK, w: 98, h: 124, note: L("Chisato và Takina trên bìa. Figure của cả hai ở tủ bên cạnh.", "Chisato and Takina are on the cover. Figures of both are in the case next to it.") },
    { id: "link-click", buy: "my", ringgit: 180, name: "The Art of Link Click: Moments", from: "Link Click", type: ARTBOOK, w: 95, h: 128, note: L("Hoạt hình Trung Quốc về hai người bạn bước vào trong những tấm ảnh.", "A Chinese animated series about two friends who step into photographs.") },
    { id: "kurumi-book", series: "Date A Live", each: 100000, guess: true, buy: "my", name: L("Hồ sơ thám tử Tokisaki Kurumi", "Detective Tokisaki Kurumi’s casebook"), from: "Date A Live", type: NOVEL, w: 75, h: 108, go: DAL, note: L("Ngoại truyện cho Kurumi làm thám tử, bản tiếng Trung.", "A spin-off where Kurumi plays detective, in Chinese.") },
    { id: "honkai", each: 30000, guess: true, name: L("Honkai Impact 3rd, 绀海篇", "Honkai Impact 3rd, 绀海篇"), from: "Honkai Impact 3rd", type: COMIC, w: 84, h: 112, note: L("Một ngoại truyện của game, bản tiếng Trung.", "A side story from the game, in Chinese.") },
    { id: "oregairu", series: "Oregairu", buy: "my", ringgit: 200, name: L("Artbook Oregairu của Ponkan⑧", "Ponkan⑧’s Oregairu art book"), from: "My Teen Romantic Comedy SNAFU", type: ARTBOOK, w: 69, h: 112, go: ["interests.html#light-novels/mal-manga-40171", SITE.ln], note: L("Tranh minh họa của Ponkan⑧, bản tiếng Trung, Yukino ở bìa.", "Ponkan⑧’s illustrations in Chinese, with Yukino on the cover.") },
    { id: "alchemy-stars", shop: "fahasa", price: 1000000, name: "Alchemy Stars", from: "Alchemy Stars", type: ARTBOOK, w: 79, h: 112, note: L("Artbook của game chiến thuật trên điện thoại.", "The art book of a tactical mobile game.") },
    { id: "stepsister", pics: 2, each: 105000, name: L("Chung một mái nhà", "Days with My Stepsister"), from: "Mikawa Ghost", type: NOVELS, w: 92, n: 9, japanese: [814, "義妹生活 17", "義妹生活 16"], also: "my", c: ["#efe6dc", "#e6ecf0", "#2f8f9c", "#7a4fa8", "#3f5fb0", "#c2456a", "#c2402f", "#d9702a", "#5f9c3f"], t: ["CHUNG MỘT MÁI NHÀ"], go: SAKI, note: L("Hai người xa lạ thành anh em khi bố mẹ tái hôn. Bảy tập đầu là bản tiếng Việt, tập 16 và 17 là bản tiếng Nhật mua ở Malaysia.", "Two strangers become brother and sister when their parents remarry. The first seven are in Vietnamese; volumes 16 and 17 are in Japanese, from Malaysia.") },
    { id: "fate-stay-night", each: 30000, guess: true, name: "Fate/stay night", from: "Type-Moon", type: MANGA, n: 20, sw: 8.5, h: 102, c: ["#22222a", "#2b2f3a", "#1f3f6b", "#22222a", "#6b5a1f", "#22222a", "#4a2f7a", "#8a2f3a", "#22222a", "#1f5f6b"], t: ["Fate/stay night"], go: ["interests.html#anime/mal-28701", SITE.anime], note: L("Bảy Master, bảy Servant và một cuộc chiến giành Chén Thánh.", "Seven Masters, seven Servants and one war for the Holy Grail.") },
    { id: "fate-zero", each: 100000, guess: true, name: "Fate/Zero", from: "Type-Moon", type: NOVELS, w: 72, n: 6, c: ["#e6e8ee", "#dfe3ea"], ink: "#33343c", t: ["Fate/Zero"], note: L("Cuộc chiến Chén Thánh lần trước, mười năm trước Fate/stay night.", "The previous Holy Grail War, ten years before Fate/stay night.") },
    { id: "spice-and-wolf", pics: 2, each: 100000, name: "Spice and Wolf", from: "Hasekura Isuna", type: NOVELS, n: 17, sw: 9, h: 98, c: ["#efe9dc", "#e6dfcf"], ink: "#6b3f2a", t: ["Spice &amp; Wolf"], go: WOLF, note: L("Thương nhân Lawrence và nàng sói Holo trên đường về phương Bắc. Trọn bộ. Holo đứng bên tủ figure.", "The merchant Lawrence and Holo the wolf on the road north. The full series. Holo stands in the figure case.") },
    { id: "erased", pics: 2, each: 58000, name: L("Thị trấn vắng mình tôi", "Erased"), from: "Sanbe Kei", type: MANGA, n: 9, sw: 9.5, h: 102, c: ["#f8f6f2", "#ece8e1"], ink: "#a3262f", t: ["THỊ TRẤN VẮNG MÌNH TÔI"], go: ["interests.html#manga/mal-manga-39325", SITE.manga], note: L("Satoru quay về thời tiểu học để cứu Kayo và những người bạn khỏi một kẻ bắt cóc. Trọn bộ chín tập.", "Satoru goes back to primary school to save Kayo and his friends from a kidnapper. All nine volumes.") },
    { id: "fma-18", each: 99000, name: L("Fullmetal Alchemist, tập cuối", "Fullmetal Alchemist, the last volume"), from: "Arakawa Hiromu", type: COMIC, w: 76, h: 108, note: L("Tập 18 của bản Fullmetal Edition, Edward ở bìa.", "Volume 18 of the Fullmetal Edition, with Edward on the cover.") },
    { id: "csm-10", each: 45000, name: L("Chainsaw Man, tập 10", "Chainsaw Man, vol. 10"), from: "Fujimoto Tatsuki", type: COMIC, w: 69, h: 108, go: ["interests.html#manga/mal-manga-116778", SITE.manga], note: L("Tập có Makima trên bìa. Figure của cô đứng ở tủ figure.", "The one with Makima on the cover. Her figure stands in the figure case.") },
    { id: "bokuben-11", each: 484, inYen: true, guess: true, name: L("Bokuben, tập 11", "We Never Learn, vol. 11"), from: "Tsutsui Taishi", type: COMIC, w: 69, h: 108, note: L("Furuhashi Fumino dưới bầu trời đêm. Cô giỏi văn nhưng lại muốn học về các vì sao.", "Fumino Furuhashi under the night sky. She is brilliant at literature, but what she wants to study is the stars.") },
    { id: "domestic-22", each: 495, inYen: true, guess: true, name: L("Domestic Girlfriend, tập 22", "Domestic Girlfriend, vol. 22"), from: "Sasuga Kei", type: COMIC, w: 72, h: 108, note: L("Tập có Rui cười trên bìa.", "The one with Rui grinning on the cover.") },
    { id: "charlotte-6", each: 660, inYen: true, guess: true, name: L("Charlotte, tập cuối", "Charlotte, the last volume"), from: "Maeda Jun, Ikezawa Makoto, Tsurusaki Yu", type: COMIC, w: 71, h: 108, note: L("Tập 6 của bản manga, Yuu và Nao ngồi nắm tay nhau trên bìa. Cùng tác giả kịch bản với Angel Beats!", "Volume 6 of the manga, with Yuu and Nao holding hands on the cover. From the writer of Angel Beats!") },
    { id: "cop-craft-1", each: 118000, name: L("Cop Craft, tập 1", "Cop Craft, vol. 1"), from: "Gatoh Shoji, Murata Range", type: NOVEL, w: 79, h: 108, note: L("Cảnh sát Matoba bắt cặp với Tilarna, nữ hiệp sĩ đến từ một thế giới khác.", "Detective Matoba is paired with Tilarna, a knight from another world.") },
    { id: "cop-craft-2", each: 116000, name: L("Cop Craft, tập 2", "Cop Craft, vol. 2"), from: "Gatoh Shoji, Murata Range", type: NOVEL, w: 78, h: 108, note: L("Vẫn hai người ấy, thêm một con mèo đen trên bìa.", "The same two partners, now with a black cat on the cover.") },
    { id: "angel-beats", buy: "us", price: 600000, name: L("Artbook Angel Beats!", "Angel Beats! art book"), from: "Angel Beats!", type: ARTBOOK, w: 90, h: 128, note: L("Kanade xòe đôi cánh trên bìa. Anime của Key, với kịch bản của Maeda Jun.", "Kanade spreads her wings on the cover. An anime by Key, written by Jun Maeda.") },
    { id: "death-note", shop: "amazon", usd: 10, name: L("Quyển sổ Death Note", "The Death Note"), from: "Death Note", type: L("sổ tay", "notebook"), w: 79, h: 108, note: L("Quyển sổ y như trong anime. Ai bị ghi tên vào đây sẽ chết.", "The notebook, just as it looks in the anime. The human whose name is written in it shall die.") },
    { id: "aot", each: 48000, name: "Attack on Titan", from: "Isayama Hajime", type: MANGA, n: 15, sw: 8, h: 102, c: ["#4a2f26", "#6b3a2a", "#3a3f47", "#7a5a3a"], ink: "#f3e6cf", t: ["ATTACK ON TITAN"], note: L("Tập 1 đến 15, bản tiếng Việt. Loài người trốn sau ba lớp tường thành, cho tới ngày bức tường ngoài cùng bị phá.", "Volumes 1 to 15 in Vietnamese. Humanity hides behind three walls, until the day the outer one is broken.") },
    { id: "astra-5", each: 9.99, inUsd: true, name: L("Astra Lost in Space, tập cuối", "Astra Lost in Space, the last volume"), from: "Shinohara Kenta", type: COMIC, w: 70, h: 108, note: L("Tập 5, bản tiếng Anh. Nhóm học sinh lạc giữa vũ trụ đi nốt chặng cuối để về nhà.", "Volume 5, in English. The students lost in space make the last leg of the journey home.") },
    { id: "cote-9-5", each: 814, inYen: true, name: L("Classroom of the Elite, năm hai, tập 9.5", "Classroom of the Elite: Year 2, vol. 9.5"), from: "Kinugasa Shougo", type: NOVEL, w: 76, h: 108, go: who("arisu-sakayanagi"), note: L("Tập có Sakayanagi Arisu một mình trên bìa, bản tiếng Nhật.", "The one with Arisu Sakayanagi alone on the cover, in Japanese.") },
    { id: "haruhi-1", each: 565, inYen: true, name: L("Suzumiya Haruhi, tập 1", "Haruhi Suzumiya, vol. 1"), from: "Tanigawa Nagaru", type: NOVEL, w: 76, h: 108, note: L("Nỗi u sầu của Suzumiya Haruhi, bản tiếng Nhật. Cô chỉ muốn gặp người ngoài hành tinh, người đến từ tương lai và người có siêu năng lực.", "The Melancholy of Haruhi Suzumiya, in Japanese. All she wants is to meet aliens, time travelers and people with psychic powers.") },
    { id: "just-because", each: 90000, name: "Just Because!", from: "Kamoshida Hajime", type: NOVEL, w: 78, h: 108, note: L("Những tháng cuối cấp 3 của một nhóm bạn. Cùng tác giả với Hội chứng tuổi thanh xuân.", "A group of friends in their last months of high school, by the author of Rascal Does Not Dream.") },
    { id: "kaguya-1", each: 40000, name: L("Kaguya-sama, tập 1", "Kaguya-sama: Love Is War, vol. 1"), from: "Akasaka Aka", type: COMIC, w: 78, h: 108, go: ["interests.html#manga/mal-manga-90125", SITE.manga], note: L("Hai người thích nhau, nhưng ai tỏ tình trước là thua.", "Two people in love, and whoever confesses first loses.") },
    { id: "kaguya-4", each: 40000, name: L("Kaguya-sama, tập 4", "Kaguya-sama: Love Is War, vol. 4"), from: "Akasaka Aka", type: COMIC, w: 78, h: 108, go: ["interests.html#manga/mal-manga-90125", SITE.manga], note: L("Bìa xanh, có Shirogane Kei, em gái của hội trưởng.", "The blue cover, with Kei Shirogane, the president’s little sister.") },
    { id: "kaguya-7", each: 40000, name: L("Kaguya-sama, tập 7", "Kaguya-sama: Love Is War, vol. 7"), from: "Akasaka Aka", type: COMIC, w: 78, h: 108, go: ["interests.html#manga/mal-manga-90125", SITE.manga], note: L("Bìa cam, có Iino Miko của ban kỷ luật.", "The orange cover, with Miko Iino of the disciplinary committee.") },
    { id: "kaguya-28", each: 40000, name: L("Kaguya-sama, tập 28", "Kaguya-sama: Love Is War, vol. 28"), from: "Akasaka Aka", type: COMIC, w: 78, h: 108, go: ["interests.html#manga/mal-manga-90125", SITE.manga], note: L("Tập cuối, các cô gái cùng lên bìa.", "The last volume, with the girls together on the cover.") },
    { id: "kara-1", each: 660, inYen: true, name: L("Kara no Kyoukai, tập 1", "Kara no Kyoukai, vol. 1"), from: "Nasu Kinoko, Tenkuu Sphere", type: COMIC, w: 76, h: 108, go: ["interests.html#anime/mal-5205", SITE.anime], note: L("Bản manga tiếng Nhật. Figure Ryougi Shiki đứng ở tủ figure.", "The manga, in Japanese. The Shiki Ryougi figure stands in the figure case.") },
    { id: "konosuba-2", each: 16, inUsd: true, name: L("Konosuba, tập 2", "Konosuba, vol. 2"), from: "Akatsuki Natsume", type: NOVEL, w: 72, h: 108, note: L("Tập có Megumin trên bìa, bản tiếng Anh. Mỗi ngày cô chỉ dùng được đúng một phép nổ.", "The one with Megumin on the cover, in English. She can cast exactly one explosion a day.") },
    { id: "lycoris-manga", each: 55000, name: "Lycoris Recoil", from: "Spider Lily, Bizen Yasunori", type: MANGA, n: 7, sw: 11, h: 104, c: ["#c8303a", "#22283f"], ink: "#fff", t: ["LYCORIS RECOIL"], note: L("Bản manga tiếng Việt, tập 1 đến 7. Artbook và figure của Chisato với Takina ở hai kệ bên cạnh.", "The manga in Vietnamese, volumes 1 to 7. Chisato and Takina’s art book and figures are on the other shelves.") },
    { id: "madoka-1", each: 13, inUsd: true, name: L("Madoka Magica, tập 1", "Madoka Magica, vol. 1"), from: "Magica Quartet, Hanokage", type: COMIC, w: 72, h: 108, go: ["interests.html#anime/mal-9756", SITE.anime], note: L("Bản manga tiếng Anh. Có một điều ước, và cái giá phải trả để thành ma pháp thiếu nữ.", "The manga, in English. One wish, and the price of becoming a magical girl.") },
    { id: "magic-kaito", each: 35000, name: "Magic Kaito", from: "Aoyama Gosho", type: MANGA, n: 5, sw: 12, h: 102, c: ["#f4f6fa", "#dfe8f4"], ink: "#1f5fa8", t: ["MAGIC KAITO"], note: L("Tập 1 đến 5, bản tiếng Việt. Siêu đạo chích Kid trong Conan bước ra từ bộ này.", "Volumes 1 to 5 in Vietnamese. This is where Kaito Kid of Detective Conan comes from.") },
    { id: "mahouka", pics: 2, whole: 588000, name: L("Kẻ dị biệt tại trường học phép thuật", "The Irregular at Magic High School"), from: "Satou Tsutomu", type: NOVELS, n: 5, sw: 15, h: 106, c: ["#e6f1f3", "#d3e6ea"], ink: "#1f5f6b", t: ["KẺ DỊ BIỆT"], go: ["interests.html#light-novels/mal-manga-34127", SITE.ln], note: L("Mahouka, tập 1 đến 5 bản tiếng Việt. Hai anh em Tatsuya và Miyuki vào trường phép thuật, em ở lớp trên, anh ở lớp dưới.", "Mahouka, volumes 1 to 5 in Vietnamese. Tatsuya and Miyuki enter magic high school, she in the top course and he in the lower one.") },
    { id: "nisekoi-25", each: 9.99, inUsd: true, name: L("Nisekoi, tập 25", "Nisekoi, vol. 25"), from: "Komi Naoshi", type: COMIC, w: 70, h: 108, note: L("Tập cuối, bản tiếng Anh. Chitoge hay Onodera, câu trả lời nằm ở đây.", "The last volume, in English. Chitoge or Onodera: the answer is in here.") },
    { id: "ngnl-1", each: 14, inUsd: true, name: L("No Game No Life, tập 1", "No Game No Life, vol. 1"), from: "Kamiya Yuu", type: NOVEL, w: 72, h: 108, note: L("Bản tiếng Anh. Hai anh em chưa thua ván nào tới một thế giới mà mọi chuyện đều quyết định bằng trò chơi.", "In English. A brother and sister who never lose land in a world where games decide everything.") },
    { id: "noragami", each: 22000, guess: true, name: L("Vị thần lang thang", "Noragami"), from: "Adachitoka", type: MANGA, n: 27, sw: 6.2, h: 98, c: ["#1f2230", "#2a2438", "#1f2230", "#33243a"], ink: "#d8c9ee", t: ["NORAGAMI"], note: L("Noragami, trọn bộ 27 tập bản tiếng Việt. Yato là vị thần không có lấy một ngôi đền, nhận mọi việc với giá năm yên.", "All 27 volumes in Vietnamese. Yato, a god without a single shrine, takes any job for five yen.") },
    { id: "oregairu-ln", pics: 2, japanese: [935, "俺ガイル 14"], each: 110000, guess: true, name: "Oregairu", from: "Watari Wataru", type: NOVELS, n: 17, sw: 9.5, h: 104, c: ["#fbfbfb", "#f0f1f3"], ink: "#c2303a", t: ["OREGAIRU"], go: ["interests.html#light-novels/mal-manga-40171", SITE.ln], note: L("Chuyện tình thanh xuân bi hài của tôi quả nhiên là sai lầm, trọn bộ. Riêng tập 14 là bản tiếng Nhật, Yukino ở bìa.", "My Youth Romantic Comedy Is Wrong, As I Expected, the full series in Vietnamese, except volume 14, which is in Japanese with Yukino on the cover.") },
    { id: "oshi-4", each: 693, inYen: true, name: L("Oshi no Ko, tập 4", "Oshi no Ko, vol. 4"), from: "Akasaka Aka, Yokoyari Mengo", type: COMIC, w: 76, h: 108, go: KANA_VIEW, note: L("Bìa trắng, có Arima Kana. Bản tiếng Nhật.", "The white cover, with Kana Arima. In Japanese.") },
    { id: "oshi-11", each: 715, inYen: true, name: L("Oshi no Ko, tập 11", "Oshi no Ko, vol. 11"), from: "Akasaka Aka, Yokoyari Mengo", type: COMIC, w: 76, h: 108, go: KANA_VIEW, note: L("Bìa đen, lại là Arima Kana. Bản tiếng Nhật.", "The black cover, with Kana Arima again. In Japanese.") },
    { id: "re-zero", pics: 2, each: 95000, name: "Re:Zero", from: "Nagatsuki Tappei", type: NOVELS, n: 10, sw: 12, h: 106, c: ["#f3f0f6", "#e4def0"], ink: "#5b3f8c", t: ["Re:ZERO"], go: ["interests.html#light-novels/mal-manga-74697", SITE.ln], note: L("Tập 1 đến 10, bản tiếng Việt. Mỗi lần chết, Subaru lại quay về một thời điểm trước đó.", "Volumes 1 to 10 in Vietnamese. Every time Subaru dies, he goes back to an earlier moment.") },
    { id: "sao", pics: 2, whole: 2430000, name: "Sword Art Online", from: "Kawahara Reki", type: NOVELS, n: 22, sw: 9, h: 104, c: ["#22222a", "#2f5f9c"], ink: "#dbe8f6", t: ["SWORD ART ONLINE"], go: ["interests.html#light-novels/mal-manga-21479", SITE.ln], note: L("Tập 1 đến 21 và tập 27, bản tiếng Việt. Trò chơi thực tế ảo mà thua là chết thật.", "Volumes 1 to 21 and volume 27 in Vietnamese. A virtual reality game where losing means dying for real.") },
    { id: "tokyo-ghoul-re-2", each: 594, inYen: true, name: L("Tokyo Ghoul:re, tập 2", "Tokyo Ghoul:re, vol. 2"), from: "Ishida Sui", type: COMIC, w: 76, h: 108, go: ["interests.html#manga/mal-manga-81117", SITE.manga], note: L("Bản tiếng Nhật. Phần tiếp theo của Tokyo Ghoul, với Sasaki Haise và nhóm Quinx.", "In Japanese. The sequel to Tokyo Ghoul, with Haise Sasaki and the Quinx Squad.") },
    { id: "white-album-1", each: 770, inYen: true, name: L("White Album 2, tập 1", "White Album 2, vol. 1"), from: "Tsukishima Masaya", type: NOVEL, w: 76, h: 108, go: ["interests.html#anime/mal-18245", SITE.anime], note: L("Light novel tiếng Nhật, Ogiso Setsuna ở bìa.", "The light novel, in Japanese, with Setsuna Ogiso on the cover.") },
    { id: "white-album-2", each: 770, inYen: true, name: L("White Album 2, tập 2", "White Album 2, vol. 2"), from: "Tsukishima Masaya", type: NOVEL, w: 76, h: 108, go: who("kazusa-touma"), note: L("Light novel tiếng Nhật, Touma Kazusa ở bìa.", "The light novel, in Japanese, with Kazusa Touma on the cover.") },
    { id: "blue-box-4", each: 40000, name: L("Blue Box, tập 4", "Blue Box, vol. 4"), from: "Miura Kouji", type: COMIC, w: 70, h: 108, go: ["interests.html#manga/mal-manga-135545", SITE.manga], note: L("Bìa chỉ có Kano Chinatsu, giữa giàn lá xanh. Figure của chị đứng ở tủ figure.", "Only Chinatsu Kano on the cover, among green leaves. Her figure stands in the figure case.") },
    { id: "blue-box-9", each: 40000, name: L("Blue Box, tập 9", "Blue Box, vol. 9"), from: "Miura Kouji", type: COMIC, w: 69, h: 108, go: ["interests.html#manga/mal-manga-135545", SITE.manga], note: L("Lại là một mình Chinatsu, dưới nền trời xanh.", "Chinatsu alone again, against a blue sky.") },
    { id: "blue-box-17", each: 40000, name: L("Blue Box, tập 17", "Blue Box, vol. 17"), from: "Miura Kouji", type: COMIC, w: 69, h: 108, go: ["interests.html#manga/mal-manga-135545", SITE.manga], note: L("Gương mặt Chinatsu thật gần, giữa đàn cá vàng.", "Chinatsu’s face up close, among goldfish.") },
    { id: "shinyaku-9", each: 924, inYen: true, name: L("Shinyaku Toaru Majutsu no Index, tập 9", "A Certain Magical Index: New Testament, vol. 9"), from: "Kamachi Kazuma, Haimura Kiyotaka", type: NOVEL, w: 76, h: 108, go: ["interests.html#light-novels/mal-manga-24875", SITE.ln], note: L("Tập có Othinus một mình trên bìa, bản tiếng Nhật. Cô còn có một tấm tranh trên tường.", "The one with Othinus alone on the cover, in Japanese. She also has a poster on the wall.") },
    { id: "tomorrow", each: 109000, name: L("Ngày mai, tôi biến mất, cậu sẽ hồi sinh", "Tomorrow, I Will Die. You Will Revive."), from: "Fujimaru, H2SO4", type: NOVELS, n: 3, sw: 15, h: 104, c: ["#f6f1e6", "#ece4d3"], ink: "#3f3a6b", t: ["NGÀY MAI, TÔI BIẾN MẤT"], go: ["interests.html#light-novels/mal-manga-58753", SITE.ln], note: L("Trọn bộ ba tập tiếng Việt. Sakamoto chia nửa quãng đời còn lại để cứu một cô gái, rồi hai người thay phiên nhau sống trong một cơ thể, mỗi người một ngày.", "All three volumes in Vietnamese. Sakamoto gives half of his remaining life to save a girl, and the two then take turns living in one body, a day each.") },
    { id: "hikaru", pics: 2, whole: 1088000, name: L("Khi Hikaru còn trên thế gian này", "When Hikaru Was on the Earth"), from: "Nomura Mizuki, Takeoka Miho", type: NOVELS, n: 10, sw: 9.5, h: 104, c: ["#e3f1ec", "#d6e6f2", "#efe3f2", "#f6e6ea"], ink: "#2f5f9c", t: ["KHI HIKARU CÒN TRÊN THẾ GIAN NÀY"], go: ["interests.html#light-novels/mal-manga-26201", SITE.ln], note: L("Trọn bộ mười tập tiếng Việt. Koremitsu bị hồn ma của Hikaru bám theo, và giúp cậu ấy giữ những lời hứa còn dang dở với các cô gái.", "All ten volumes in Vietnamese. Hikaru’s ghost follows Koremitsu around, and Koremitsu helps him keep the promises he left behind to the girls he knew.") },
    { id: "pancreas", each: 125000, name: L("Tớ muốn ăn tụy của cậu", "I Want to Eat Your Pancreas"), from: "Sumino Yoru", type: NOVEL, w: 73, h: 108, go: ["interests.html#light-novels/mal-manga-117077", SITE.ln], note: L("Tiểu thuyết một tập, bản tiếng Việt. Một cậu bạn ít nói tình cờ đọc được cuốn nhật ký về căn bệnh mà Sakura giấu cả lớp.", "A novel in one volume, in Vietnamese. A quiet boy happens to read the diary about the illness Sakura hides from her class.") },
    { id: "silent-voice-7", each: 10.99, inUsd: true, name: L("A Silent Voice, tập cuối", "A Silent Voice, the last volume"), from: "Ooima Yoshitoki", type: COMIC, w: 72, h: 108, go: ["interests.html#manga/mal-manga-56805", SITE.manga], note: L("Koe no Katachi, tập 7, bản tiếng Anh. Shouya và Shouko đứng cạnh nhau trên bìa.", "Koe no Katachi, volume 7, in English. Shoya and Shoko stand side by side on the cover.") },
    { id: "love-and-lies-1", each: 12.99, inUsd: true, name: L("Love and Lies, tập 1", "Love and Lies, vol. 1"), from: "Musawo", type: COMIC, w: 76, h: 108, note: L("Koi to Uso, bản tiếng Anh. Ở đất nước này, nhà nước chọn sẵn người bạn sẽ cưới.", "Koi to Uso, in English. In this country, the government chooses the person you will marry.") },
    { id: "april-11", each: 10.99, inUsd: true, guess: true, name: L("Your Lie in April, tập cuối", "Your Lie in April, the last volume"), from: "Arakawa Naoshi", type: COMIC, w: 72, h: 108, note: L("Tập 11, bản tiếng Anh. Lời nói dối trong tháng tư được nói ra ở đây.", "Volume 11, in English, where the lie told in April comes out.") },
    { id: "guilty-crown", price: 500000, when: "2022-08", name: L("Artbook Guilty Crown", "Guilty Crown art book"), from: "Guilty Crown", type: ARTBOOK, w: 75, h: 108, note: L("Cuốn Complete Book của anime, có Yuzuriha Inori trên bìa.", "The Complete Book of the anime, with Inori Yuzuriha on the cover.") },
    { id: "shikimori", each: 1980, inYen: true, name: L("Artbook Shikimori", "Shikimori art book"), from: "Shikimori’s Not Just a Cutie", type: ARTBOOK, w: 77, h: 108, note: L("Fanbook chính thức của anime, bản tiếng Nhật.", "The official fan book of the anime, in Japanese.") }
  ];

  FIGURES.forEach(function (f) { f.kind = "figure"; });
  POSTERS.forEach(function (f) { f.kind = "poster"; });
  BOOKS.forEach(function (f) { f.kind = "book"; });
  // Months the owner does not remember and asked to have filled in: about when, never before the book came out. A when of its own on the entry wins.
  var ABOUT = [
    ["2020-02", "love-and-lies-1"], ["2020-03", "astra-5"], ["2020-04", "nisekoi-25"], ["2020-05", "domestic-22"], ["2020-06", "tomorrow"], ["2020-07", "tokyo-ghoul-re-2"], ["2020-08", "pancreas silent-voice-7"], ["2020-09", "madoka-1"], ["2020-10", "erased"], ["2020-11", "fate-stay-night"], ["2020-12", "fate-zero april-11"],
    ["2021-01", "utsuro"], ["2021-02", "re-zero"], ["2021-03", "just-because"], ["2021-04", "honkai"], ["2021-05", "white-album-1 white-album-2"], ["2021-06", "date-a-live"], ["2021-07", "arifureta bokuben-11"], ["2021-08", "grimgar"], ["2021-09", "ngnl-1 konosuba-2"], ["2021-10", "sukasuka"], ["2021-11", "shinyaku-9"], ["2021-12", "charlotte-6 code-geass"],
    ["2022-01", "hikaru"], ["2022-02", "oshi-4"], ["2022-03", "bungo"], ["2022-04", "magic-kaito"], ["2022-05", "conan"], ["2022-06", "haruhi-1"], ["2022-07", "kara-1"], ["2022-08", "cop-craft-1 cop-craft-2"], ["2022-09", "kaguya-1"], ["2022-10", "seraph"], ["2022-11", "new-world"], ["2022-12", "spy-family kaguya-4"],
    ["2023-01", "fma-18"], ["2023-03", "cote-9-5 kaguya-7"], ["2023-04", "oshi-11"], ["2023-05", "spice-and-wolf"], ["2023-06", "ikusa"], ["2023-07", "oregairu-ln"], ["2023-08", "mahouka"], ["2023-09", "juliet"], ["2023-10", "aobuta"], ["2023-11", "csm-10"], ["2023-12", "unordinary"],
    // Out in Vietnamese only after 2023
    ["2024-06", "kaguya-28"], ["2024-10", "aot"], ["2024-12", "sao"], ["2025-02", "relife"], ["2025-04", "noragami blue-box-4"], ["2025-07", "blue-box-9"], ["2026-07", "blue-box-17 stepsister"], ["2026-09", "lycoris-manga"],
    // Art books
    ["2025-03", "aokana"], ["2025-05", "lycoris"], ["2025-06", "azur-lane"], ["2025-08", "haibara"], ["2025-09", "shikimori"], ["2025-10", "frieren"], ["2025-11", "death-note"], ["2026-01", "alya-book"], ["2026-02", "alchemy-stars"]
  ];
  ABOUT.forEach(function (a) { a[1].split(" ").forEach(function (id) { var b = BOOKS.find(function (b) { return b.id === id; }); if (!b.when) { b.when = a[0]; b.about = true; } }); });

  // The four shelves, from left to right, and what stands on each board from top to bottom. x and w: the outside of the shelf.
  // Things on a board share its width. pack: they stand side by side from the left, and the rest of the board stays free. tall: the height of a cover. step: from one board to the next, if not STEP. top: the inside top of a shelf, if not TOP.
  var LEFT = -740, WIDTH = 4340, TOP = 268, STEP = 155;
  var SHELVES = [
    { id: "tall", name: L("Manga &amp; light novel, tủ cao", "Manga &amp; light novels, tall case"), x: -700, w: 700, pack: true, tall: 104, top: 132, step: 136, wall: [], rows: [
      ["aot", "astra-5", "cote-9-5", "haruhi-1", "just-because", "kaguya-1"],
      ["kaguya-4", "kaguya-7", "kaguya-28", "kara-1", "konosuba-2", "lycoris-manga"],
      ["madoka-1", "magic-kaito", "mahouka", "nisekoi-25", "ngnl-1", "tomorrow"],
      ["noragami", "oregairu-ln", "oshi-4", "oshi-11"],
      ["re-zero", "sao", "hikaru"],
      ["tokyo-ghoul-re-2", "white-album-1", "white-album-2", "april-11", "blue-box-4", "blue-box-9", "blue-box-17", "shinyaku-9"]] },
    { id: "books", name: L("Manga &amp; light novel", "Manga &amp; light novels"), x: 50, w: 1080, pack: true, tall: 104, step: 136, wall: ["saki", "holo-field", "othinus"], rows: [
      ["utsuro", "sukasuka", "aobuta", "date-a-live", "kurumi-book", "grimgar"],
      ["spice-and-wolf", "stepsister", "ikusa", "arifureta", "fate-zero", "unordinary", "new-world"],
      ["code-geass", "bungo", "spy-family", "relife", "conan"],
      ["fate-stay-night", "seraph", "juliet", "bloom-2", "bloom-5", "adachi", "rent-12", "honkai"],
      ["erased", "fma-18", "csm-10", "bokuben-11", "domestic-22", "charlotte-6", "cop-craft-1", "cop-craft-2", "pancreas", "silent-voice-7", "love-and-lies-1"]] },
    { id: "artbooks", name: L("Artbook &amp; visual novel", "Art books &amp; visual novels"), x: 1510, w: 760, tall: 136, wall: ["itsumi", "tohka", "meltryllis", "vodyanitsa"], rows: [
      ["lycoris", "alya-book", "oregairu", "guilty-crown", "link-click", "frieren"],
      ["riddle-joker", "aokana", "shikimori", "alchemy-stars", "azur-lane", "haibara"],
      ["koichoco", "meteor", "akatsuki", "grisaia-rakuen"],
      ["mahoyo", "phantom-trigger", "fortune-arterial", "angel-beats", "death-note"]] },
    { id: "figures", name: L("Figure", "Figures"), x: 2550, w: 1000, wall: ["columbina", "raiden", "furina", "skirk"], rows: [
      ["columbina-fig", "keqing", "ganyu", "hu-tao", "castorice", "kafka", "seele", "miyabi", "frieren-maid", "shenhe"],
      ["ereshkigal", "ereshkigal-2", "akiha", "yang-guifei", "saber-alter", "jalter", "skadi", "shiki", "holo", "senjougahara", "yukino"],
      ["ai-pink", "ai-red", "kana-apron", "kana-beret", "kana-white", "kana-cat", "kana-idol", "elaina", "elaina-sit", "elaina-white", "sumi"],
      ["mio", "kurumi-black", "kurumi-red", "takina", "takina-beach", "chisato", "mahiru-bear", "mahiru-tee", "chinatsu", "kato", "alya", "makima"]] }
  ];
  function floor(s, row) { return (s.top || TOP) + (s.step || STEP) * (row + 1) - 12; }
  // A set shows one cover beside its spines: this is how much room it takes
  function front(b) { return b.n ? 66 : 0; }
  function lineUp(ids, x, w, pack, y) {
    var list = ids.map(function (id) { return FIGURES.concat(POSTERS, BOOKS).find(function (i) { return i.id === id; }); });
    var widths = list.map(function (i) { return i.kind === "figure" ? 56 : (i.sw ? i.n * i.sw : i.w * (i.scale || 1)) + front(i); });
    var gap = pack ? 12 : (w - widths.reduce(function (a, b) { return a + b; }, 0)) / (list.length + 1);
    x += gap;
    list.forEach(function (i, n) { i.x = Math.round(i.kind === "poster" ? x : x + widths[n] / 2); i.y = i.kind === "poster" ? Math.round(114 - i.h / 2) : y; x += widths[n] + gap; });
    return list;
  }
  // Every thing in the order it stands, which is also the order of the arrows on the card
  SHELVES.forEach(function (s) {
    BOOKS.forEach(function (b) { if (!b.n && s.rows.some(function (r) { return r.indexOf(b.id) >= 0; })) b.scale = (b.box ? 118 : b.tall || s.tall) / b.h; });
    s.boards = s.rows.map(function (ids, row) { return lineUp(ids, s.x + 14, s.w - 28, s.pack, floor(s, row)); });
    s.posters = lineUp(s.wall, s.x, s.w);
    s.items = [].concat.apply([], s.boards);
  });
  var ITEMS = [].concat.apply([], SHELVES.map(function (s) { return s.items; }).concat(SHELVES.map(function (s) { return s.posters; })));
  // Where a thing came from. buy: a trip; shop, price in dong (or yen or ringgit) and when: "2026-05", or "2018" when the month is forgotten; or gift. Each part may be missing.
  // Books: each is the cover price of one volume (inYen: yen, inUsd: dollars), or whole: the cover price of a set whose volumes differ. guess: true when no shop lists it and it is only the usual price. japanese: [yen for one, titles] of the Japanese volumes in a set.
  var TRIP = { my: [L("Malaysia", "Malaysia"), "2026-07", L("Mua ở Malaysia, chuyến Kuala Lumpur tháng 7/2026", "Bought in Malaysia, on the Kuala Lumpur trip of July 2026")], jp: [L("Nhật Bản", "Japan"), "2025-09", L("Mua ở Nhật, chuyến Tokyo tháng 9/2025", "Bought in Japan, on the Tokyo trip of September 2025")], us: [L("Mỹ", "United States"), "2018", L("Mua ở Mỹ năm 2018", "Bought in the United States in 2018")] };
  var SHOPS = { shopee: "Shopee", m: "M Figure", joker: "Joker Face", fahasa: "Fahasa", amazon: "Amazon" };
  // Dong for one ringgit and one yen in the month of each trip (July 2026, September 2025), and for one dollar in 2026
  var RATE = { ringgit: 6440, yen: 179, usd: 26300 };
  function number(n) { return n.toLocaleString(I18N.locale); }
  function dong(n) { return number(n) + L("đ", " VND"); }
  function value(i) {
    var far = i.japanese ? i.japanese.length - 1 : 0;
    if (i.whole) return i.whole;
    if (i.each) return Math.round((i.each * (i.inYen ? RATE.yen : i.inUsd ? RATE.usd : 1) * ((i.n || 1) - far) + (far ? i.japanese[0] * far * RATE.yen : 0)) / 1000) * 1000;
    return i.price || Math.round(((i.ringgit || 0) * RATE.ringgit + (i.yen || 0) * RATE.yen + (i.usd || 0) * RATE.usd) / 1000) * 1000;
  }
  function rough(i) { return !!(i.guess || i.inYen || i.inUsd || i.japanese || i.yen || i.usd || i.ringgit); }
  // A book counted at its cover price
  function listed(i) { return i.each || i.whole; }
  function cost(i) { return listed(i) ? (rough(i) ? "≈ " : "") + dong(value(i)) : i.price ? dong(i.price) : value(i) ? (i.yen ? number(i.yen) + L(" yên", " yen") : i.usd ? "$" + number(i.usd) : i.ringgit + " ringgit") + " (≈ " + dong(value(i)) + ")" : ""; }
  function month(when, long) { var d = when.split("-"); if (!d[1]) return long ? L("năm " + d[0], d[0]) : d[0]; return L((long ? "tháng " : "") + +d[1] + "/" + d[0], new Date(+d[0], d[1] - 1, 1).toLocaleDateString("en-US", { month: long ? "long" : "short", year: "numeric" })); }
  function bought(i) {
    var day = i.when && (i.about ? L("khoảng ", "about ") : "") + month(i.when, true), first = day && !i.buy ? L("Mua " + day + ". ", "Bought in " + day + ". ").replace("in about", "around") : "";
    if (i.gift) return i.gift + ", " + month(i.when, true) + ".";
    if (i.whole) return first + L("Giá bìa cả bộ ", "Cover price of the set: ") + cost(i) + ".";
    if (i.each) {
      var one = i.inYen ? number(i.each) + L(" yên", " yen") : i.inUsd ? "$" + number(i.each) : dong(i.each), all = i.n ? L(" một tập, tất cả ", " a volume, in all ") + cost(i) : i.inYen || i.inUsd ? " (" + cost(i) + ")" : "";
      return (i.buy ? TRIP[i.buy][2] + ". " : first) + (i.guess ? L("Giá ước chừng ", "Estimated price: ") : L("Giá bìa ", "Cover price: ")) + one + all + ".";
    }
    if (!i.buy && !i.shop) return i.price ? L("Mua " + month(i.when, true) + ", giá ", "Bought in " + month(i.when, true) + " for ") + cost(i) + "." : "";
    var place = i.buy ? TRIP[i.buy][2] : i.shop === "online" ? L("Mua trên mạng", "Bought online") : L("Mua ở ", "Bought from ") + SHOPS[i.shop];
    return place + (i.when ? L(", ", i.about ? " " : " in ") + day.replace("about", "around") : "") + (cost(i) ? L(", giá ", " for ") + cost(i) : "") + ".";
  }
  function monthOf(i) { return i.when || (i.buy && TRIP[i.buy][1]); }
  // The same in short, for the lists: shop · month, next to the price
  function origin(i) {
    var when = monthOf(i), place = i.gift || (i.buy ? TRIP[i.buy][0] : i.shop === "online" ? L("Trên mạng", "Online") : SHOPS[i.shop]);
    return [place, when && month(when)].filter(Boolean).join(" · ");
  }
  var KINDS = { figure: "Figure", poster: L("Tranh", "Poster") };

  /* ---------- Posters and books ---------- */

  // How many letters wide a text is; Japanese and Chinese letters are wider
  function wide(t) { return Array.from(t.replace("&amp;", "&")).reduce(function (sum, c) { return sum + (/[\u2e80-\uffef⑧]/.test(c) ? 1.04 : 0.64); }, 0); }
  // A print on the wall, from assets/room/wall/, with a strip of tape
  function poster(p) {
    return rect(-3, -1, p.w + 10, p.h + 9, "#000", ' opacity="0.2" rx="2"') + rect(-5, -5, p.w + 10, p.h + 10, "#fbfaf6") + '<image href="assets/room/wall/' + p.id + '.webp" width="' + p.w + '" height="' + p.h + '" preserveAspectRatio="none"/>' + rect(-5, -5, p.w + 10, p.h + 10, "url(#rm-sheet)") + rect(p.w / 2 - 14, -12, 28, 11, "#efe6c4", ' opacity="0.8"');
  }
  // The real cover, from assets/room/covers/. Light falls on it from the left, and it has pages or a box behind it
  function cover(b, w, h, number) {
    return rect(-1, h - 2, w + 7, 5, "#000", ' opacity="0.35" rx="2"') + (b.box ? path("M" + (w - 1) + " 0l11 5v" + (h - 8) + "l-11 3z", "#aeb3c0") + path("M" + (w + 5) + " 3l5 2v" + (h - 8) + "l-5 1.500z", "#878d9c") : rect(w - 1, 1.500, 4, h - 2.500, "#efe7d6") + rect(w + 0.500, 1.500, 0.700, h - 2.500, "#c9bfa8") + rect(w + 2, 1.500, 0.500, h - 2.500, "#c9bfa8")) +
      '<image href="assets/room/covers/' + b.id + (number > 1 ? "-" + number : "") + '.webp" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid slice"/>' + rect(0, 0, w, h, "url(#rm-gloss)") + rect(0, 0, w, h, "none", ' stroke="#000" stroke-opacity="0.25" stroke-width="0.600"');
  }
  function stack(b) {
    return times(b.n, function (i) {
      var y = -(b.n - i) * 12, x = i * 7 % 5 - 2, foreign = b.japanese && b.japanese[i + 1];
      return rect(x - b.w / 2, y, b.w, 11.500, b.c[i % b.c.length], ' rx="1.500"') + rect(x - b.w / 2, y, b.w, 11.500, "url(#rm-lying)", ' rx="1.500"') + text(x, y + 8.600, Math.min(8.5, (b.w - 6) / wide(b.t[0])).toFixed(1), foreign ? "#2f4a7a" : b.ink || "#fff", foreign || b.t[0]);
    });
  }
  function row(b) {
    var size = Math.min(b.sw * 0.72, (b.h - 12) / wide(b.t[0]));
    return times(b.n, function (i) {
      var x = (i - b.n / 2) * b.sw, h = b.h - i * 5 % 3 * 2, foreign = b.japanese && b.japanese[b.n - i];
      // Too thin for a title: only a label
      if (b.sw < 5) return rect(x, -h, b.sw - 0.5, h, b.c[i % b.c.length]) + rect(x + 0.5, -h + 10, b.sw - 1.500, 34, "#f6f3ec") + rect(x + 0.5, -20, b.sw - 1.500, 6, "#d0212f") + rect(x, -h, b.sw - 0.5, h, "url(#rm-spine)");
      return rect(x, -h, b.sw - 0.8, h, b.c[i % b.c.length], ' rx="1"') + rect(x, -h, b.sw - 0.8, h, "url(#rm-spine)", ' rx="1"') + at(x + b.sw / 2 - size * 0.36, -h / 2, text(0, 0, size.toFixed(1), foreign ? "#2f4a7a" : b.inks ? b.inks[i % 2] : b.ink || "#fff", foreign || b.t[0]), "rotate(90)");
    });
  }

  function thing(item) {
    var inside, x = item.x, y = item.y, tag;
    if (item.kind === "figure") { inside = stand(item.art) + '<g class="rm-turn">' + model(item) + "</g>"; tag = -128 - (item.art.big ? 14 : 0) + (item.art.sit ? 26 : 0) + (item.art.flat ? 46 : 0); }
    else if (item.kind === "poster") { inside = '<g class="rm-paper">' + poster(item) + "</g>"; tag = -16; }
    else if (item.n) { inside = '<g class="rm-paper">' + at(-front(item) / 2, 0, item.sw ? row(item) : stack(item)) + at((item.sw ? item.n * item.sw : item.w) / 2 - 31, -92, cover(item, 63, 92)) + "</g>"; tag = -Math.max(item.sw ? item.h : item.n * 12, 108) - 10; }
    else { inside = '<g class="rm-paper">' + at(-item.w / 2 * item.scale, -item.h * item.scale, cover(item, item.w, item.h), "scale(" + item.scale.toFixed(3) + ")") + "</g>"; tag = -item.h * item.scale - 10; }
    // The name shows on hover; keep it inside the picture
    var middle = item.kind === "poster" ? item.w / 2 : 0, size = item.name.length * 9.5 + 20, shift = Math.max(LEFT + size / 2 + 6 - x - middle, 0) + Math.min(LEFT + WIDTH - 6 - size / 2 - x - middle, 0);
    return '<g class="rm-thing" data-rm="open" data-value="' + item.id + '" role="button" tabindex="0" aria-label="' + item.name + ", " + item.from + '" transform="translate(' + x + " " + y + ')">' + inside + '<g class="rm-tag" transform="translate(' + (middle + shift) + " " + Math.max(tag, 26 - y) + ')">' + rect(-size / 2, -19, size, 26, "#1c0808", ' rx="5"') + text(0, 0, 16, "#f0c36d", item.name) + "</g></g>";
  }
  function other(action, name, inside) { return '<g class="rm-other" data-rm="' + action + '" data-value="" role="button" tabindex="0" aria-label="' + name + '">' + inside + "</g>"; }

  /* ---------- The room, 4340 × 1000: two bookcases, window, art book rack, photos, figure case ---------- */


  // Photos on the wall [id, width, height]: small copies of photos that are already on the other pages. Never cropped
  var WALL = [["orme-2", 65, 86], ["orme-3", 65, 86], ["orme-4", 65, 86], ["orme-5", 65, 86], ["orme-1", 66, 66], ["brian-orme", 66, 67], ["brian-1", 65, 86], ["brian-cafe", 66, 66], ["brian-2", 66, 50]];
  function photo(x, y, p) { return at(x - p[1] / 2, y - p[2] / 2, rect(-2, 0, p[1] + 7, p[2] + 6, "#000", ' opacity="0.2"') + rect(-3, -3, p[1] + 6, p[2] + 6, "#fbfaf6") + '<image href="assets/room/wall/photo-' + p[0] + '.webp" width="' + p[1] + '" height="' + p[2] + '" preserveAspectRatio="none"/>' + rect(p[1] / 2 - 7, -7, 14, 7, "#efe6c4", ' opacity="0.8"')); }

  // Colours of the shelves: frame, its edge, the back, the front of a board, the words on top
  var LOOK = { tall: ["#5b2c1a", "#341409", "#43200f", "#84482a", "#f0c36d"], books: ["#7a3f22", "#4a2115", "#4f2717", "#9c5832", "#f0c36d"], artbooks: ["#c98f5a", "#9a6536", "#f3e3c4", "#dba873", "#3a180f"], figures: ["#262a36", "#14161e", "#7488ad", "#aebcd6", "#f3f6fb"] };
  function shelf(s) {
    var c = LOOK[s.id], x = s.x, w = s.w, end = floor(s, s.rows.length - 1) + 12, step = s.step || STEP, top = s.top || TOP, glass = s.id === "figures";
    return oval(x + w / 2, end + 24, w / 2 + 14, 13, "#000", ' opacity="0.28"') + rect(x, top - 8, w, end - top + 32, c[0]) + rect(x + 14, top, w - 28, end - top, c[2]) +
      rect(x - 8, top - 40, w + 16, 40, c[0], ' rx="4"') + rect(x - 8, top - 6, w + 16, 6, c[1]) + text(x + w / 2, top - 14, 22, c[4], s.name) + rect(x + 14, end + 8, w - 28, 16, c[1]) +
      s.boards.map(function (list, row) {
        var y = floor(s, row), up = y - step + 24;
        return (glass ? rect(x + 14, up - 12, w - 28, 4, "#fff6d6") + path("M" + (x + 14) + " " + (up - 8) + "H" + (x + w - 14) + "V" + (up + 44) + "H" + (x + 14) + "z", "url(#rm-led)") : rect(x + 14, up - 12, w - 28, step - 24, "url(#rm-shade)")) + rect(x + 14, up - 12, w - 28, step - 24, "url(#rm-side)") +
          rect(x + 14, y - 7, w - 28, 10, c[3]) + list.map(thing).join("") + rect(x + 14, y + 3, w - 28, 9, s.id === "artbooks" ? c[0] : c[1]) + (s.id === "artbooks" ? rect(x + 14, y - 5, w - 28, 8, c[3]) : "") + rect(x + 14, y + 3, w - 28, 9, "url(#rm-lying)");
      }).join("") + (glass ? '<g pointer-events="none">' + [0.08, 0.56].map(function (p) { return path("M" + (x + w * p + 150) + " " + top + "h70L" + (x + w * p + 60) + " " + end + "h-70z", "#fff", ' opacity="0.07"'); }).join("") + rect(x + w / 2 - 2, top, 4, end - top, c[1], ' opacity="0.35"') + "</g>" : "");
  }

  function room() {
    var wall = '<g class="rm-wall">' + rect(LEFT, 0, WIDTH, 790, "#f0dcae") + rect(LEFT, 768, WIDTH, 22, "#c9ab78") + rect(LEFT, 790, WIDTH, 210, "#8f4a2a") + times(5, function (i) { return rect(LEFT, 790 + i * 42, WIDTH, 2, "#743819"); }) + times(30, function (i) { return rect(LEFT + i * 173 % WIDTH, 790 + i % 5 * 42, 2, 42, "#743819"); }) + rect(LEFT, 0, WIDTH, 790, "url(#rm-day)") + rect(LEFT, 790, WIDTH, 210, "url(#rm-floor)") + "</g>";
    var pane = function (x) { return rect(x, 48, 122, 420, "url(#rm-sky)") + '<g class="rm-stars">' + times(12, function (i) { return circle(x + 8 + i * 47 % 108, 60 + i * 71 % 300, i % 3 ? 1.4 : 2.2, "#fff"); }) + "</g>" + path("M" + x + " 468v-60h22v-34h28v50h22v-70h26v84h24v30z", "#5b6a8c", ' class="rm-city"'); };
    var window_ = at(300, 0, rect(860, 24, 320, 466, "#3a180f") + rect(872, 36, 296, 446, "#5e2c1b") + pane(886) + pane(1032) + rect(1008, 36, 24, 446, "#5e2c1b") + rect(1016, 260, 8, 50, "#d9d2c4", ' rx="3"') + rect(848, 488, 344, 16, "#4a2115"));
    var fan = other("fan", L("Quạt", "Fan"), at(1412, 640, line("M0 30V262", "#5b5f6a", 9) + oval(0, 266, 44, 9, "#22242c") + circle(0, 0, 74, "#22242c", ' fill-opacity="0.25" stroke="#22242c" stroke-width="5"') + '<g class="rm-fan">' + circle(0, 0, 66, "#000", ' opacity="0"') + times(3, function (i) { return path("M0 0q-34 -26 -14 -60q34 -4 38 30q-6 20 -24 30z", "#6f7684", ' opacity="0.8" transform="rotate(' + i * 120 + ')"'); }) + "</g>" + circle(0, 0, 50, "none", ' stroke="#22242c" stroke-width="2"') + circle(0, 0, 26, "none", ' stroke="#22242c" stroke-width="2"') + circle(0, 0, 12, "#33353f")));
    // The suitcase that came back from Kuala Lumpur
    var suitcase = other("suitcase", L("Vali từ Malaysia", "The suitcase from Malaysia"), at(1168, 676, oval(76, 230, 86, 10, "#000", ' opacity="0.25"') + line("M50 4V-46H102V4", "#8a8f9a", 6) + rect(0, 0, 152, 218, "#f0922f", ' rx="16"') + times(5, function (i) { return rect(20 + i * 26, 12, 8, 194, "#c9640f", ' rx="4"'); }) + rect(0, 0, 152, 218, "none", ' stroke="#c9450f" stroke-width="5" rx="16"') + rect(56, -4, 40, 12, "#22222a", ' rx="4"') + both(function (d) { return circle(76 + d * 52, 222, 9, "#22222a"); }) + at(76, 118, rect(-37, -21, 74, 42, "#fff8ec", ' rx="5"') + text(0, 9, 25, "#8a0d1c", "KUL"), "rotate(-8)")));
    var photos = other("wall", L("Ảnh hồi đi học trên tường", "School photos on the wall"), WALL.map(function (p, i) { return photo(2334 + i % 3 * 78, 62 + Math.floor(i / 3) * 102, p); }).join(""));
    var bracket = other("light", L("Công tắc đèn", "Light switch"), at(2332, 360, rect(0, 0, 156, 86, "#17141a", ' rx="4"') + rect(16, 16, 124, 54, "#f0dcae") + rect(44, 26, 66, 34, "#fbfaf6", ' rx="4" stroke="#c9c2b4"') + rect(70, 31, 14, 24, "#e6e2da", ' rx="2" stroke="#b8b0a2"') + '<rect class="rm-switch" x="72" y="33" width="10" height="10" fill="#f0c36d" rx="1.500"/>'));
    var table = at(300, 0, path("M2098 700Q2101 820 2088 890H2132Q2119 820 2122 700z", "#e2e2e6") + oval(2110, 900, 78, 15, "#c9c9d0") + oval(2110, 896, 78, 14, "#f3f3f6") + oval(2110, 702, 116, 17, "#c9c9d0") + oval(2110, 697, 116, 16, "#fafafc"));
    var plane = other("plane", L("Máy bay mô hình", "Model airplane"), at(2406, 672, oval(0, 20, 34, 6, "#22222a") + line("M0 18V4", "#8a8f9a", 4) + at(0, 0, path("M-60 6Q-68 -4 -50 -8L44 -10L62 -30H72L66 -4Q30 10 -40 10z", "#1f6f9c") + path("M-8 -2L22 20H36L18 -4z", "#e6e8ee") + path("M-46 -6h8v5h-10z", "#cfe6f2") + times(7, function (i) { return circle(-28 + i * 10, -3, 1.8, "#fff"); }) + oval(12, 14, 8, 4, "#d9dde6"), "rotate(-8)")));
    return '<svg class="rm-room" viewBox="' + [LEFT, 0, WIDTH, 1000].join(" ") + '" role="group" aria-label="' + L("Phòng của Minh", "Minh’s room") + '"><defs><linearGradient id="rm-sky" x2="0" y2="1"><stop class="rm-sky-a"/><stop class="rm-sky-b" offset="1"/></linearGradient><linearGradient id="rm-led" x2="0" y2="1"><stop stop-color="#fff6d6" stop-opacity="0.45"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></linearGradient>' +
      // Light on covers, on spines (standing and lying), on round bases, and the shadow at the top of a shelf
      '<linearGradient id="rm-gloss" x2="1" y2="0.6"><stop stop-color="#000" stop-opacity="0.3"/><stop offset="0.035" stop-color="#fff" stop-opacity="0.3"/><stop offset="0.07" stop-color="#000" stop-opacity="0.12"/><stop offset="0.12" stop-color="#fff" stop-opacity="0"/><stop offset="0.36" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.16"/></linearGradient>' +
      '<linearGradient id="rm-spine"><stop stop-color="#000" stop-opacity="0.38"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.22"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.42"/></linearGradient><linearGradient id="rm-lying" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0.3"/><stop offset="0.4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.42"/></linearGradient>' +
      '<linearGradient id="rm-round"><stop stop-color="#000" stop-opacity="0.45"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.6" stop-color="#000" stop-opacity="0.1"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></linearGradient><linearGradient id="rm-shade" x2="0" y2="1"><stop stop-color="#000" stop-opacity="0.5"/><stop offset="0.45" stop-color="#000" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.04"/></linearGradient><linearGradient id="rm-side"><stop stop-color="#000" stop-opacity="0.35"/><stop offset="0.05" stop-color="#000" stop-opacity="0"/><stop offset="0.95" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>' +
      '<linearGradient id="rm-sheet" x2="1" y2="1"><stop stop-color="#fff" stop-opacity="0.22"/><stop offset="0.35" stop-color="#fff" stop-opacity="0"/><stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.16"/></linearGradient>' +
      '<radialGradient id="rm-day" gradientUnits="userSpaceOnUse" cx="1320" cy="300" r="1" gradientTransform="translate(1320 300) scale(2100 900) translate(-1320 -300)"><stop stop-color="#fffbe8" stop-opacity="0.55"/><stop offset="0.5" stop-color="#8a5a20" stop-opacity="0.06"/><stop offset="1" stop-color="#5a3510" stop-opacity="0.3"/></radialGradient><linearGradient id="rm-floor" x2="0" y2="1"><stop stop-color="#1c0808" stop-opacity="0.45"/><stop offset="0.35" stop-color="#ffcf9a" stop-opacity="0.14"/><stop offset="1" stop-color="#1c0808" stop-opacity="0.3"/></linearGradient>' +
      '<radialGradient id="rm-torch" gradientUnits="userSpaceOnUse" cx="440" cy="560" r="330"><stop offset="0.25" stop-color="#ffdf9a" stop-opacity="0.1"/><stop offset="1" stop-color="#05040f" stop-opacity="0.86"/></radialGradient></defs>' +
      wall + window_ + photos + bracket + SHELVES.map(function (s) { return s.posters.map(thing).join("") + shelf(s); }).join("") + suitcase + fan + table + plane +
      '<rect class="rm-dark" x="' + LEFT + '" width="' + WIDTH + '" height="1000" fill="url(#rm-torch)"/></svg>';
  }

  /* ---------- Page ---------- */

  function button(action, value, words, cls, more) { return '<button type="button" data-rm="' + action + '" data-value="' + value + '" class="' + cls + '"' + (more || "") + ">" + words + "</button>"; }
  function volumes(i) { return i.n + L(" tập", " volumes"); }
  // One line per thing: its name and which one it is on the left, the price and where it was bought on the right
  function line_(i, grouped) {
    var which = [grouped ? "" : i.from, i.ver].filter(Boolean).join(", "), left = "<span><strong>" + i.name + "</strong>" + (which ? "<small>" + which + "</small>" : "") + "</span>";
    return button("open", i.id, left + (origin(i) || i.n || listed(i) ? '<span class="rm-paid">' + (cost(i) ? "<b>" + cost(i) + "</b>" : "") + "<small>" + [i.n && volumes(i), listed(i) && (i.guess ? L("giá ước chừng", "estimate") : L("giá bìa", "cover price")), origin(i)].filter(Boolean).join(" · ") + "</small></span>" : ""), "rm-row");
  }
  function rows(items, grouped) { return '<div class="rm-list">' + items.map(function (i) { return line_(i, grouped); }).join("") + "</div>"; }
  // The series a book belongs to: series, or its name without the number of the volume
  function setOf(i) { return i.series || i.name.split(/, (?=tập |vol\. )/)[0]; }
  // Books of one series share a line: a button for each, and what they cost together
  function setLine(name, items) {
    var by = items.find(function (i) { return i.from !== name; }) || items[0], n = items.reduce(function (sum, i) { return sum + (i.n || 1); }, 0);
    // Where and when, if it is the same for all of them
    var place = items.every(function (i) { return origin(i) === origin(items[0]); }) && origin(items[0]);
    return '<div class="rm-row rm-set"><span><strong>' + name + "</strong><small>" + by.from + '</small><span class="rm-vols">' + items.map(function (i) {
      var part = i.name.indexOf(name + ", ") === 0 ? i.name.slice(name.length + 2) : i.name === name && i.n ? volumes(i) : i.name;
      return button("open", i.id, part.charAt(0).toUpperCase() + part.slice(1), "rm-vol", ' aria-label="' + i.name + '"');
    }).join("") + '</span></span><span class="rm-paid"><b>' + total(items) + "</b><small>" + volumes({ n: n }) + " · " + (items.some(function (i) { return i.guess; }) ? L("giá ước chừng", "estimate") : L("giá bìa", "cover price")) + (place ? " · " + place : "") + "</small></span></div>";
  }
  function sets(items) {
    var all = {};
    items.forEach(function (i) { var s = setOf(i); (all[s] = all[s] || []).push(i); });
    return '<div class="rm-list">' + Object.keys(all).map(function (s) { return all[s].length > 1 ? setLine(s, all[s]) : line_(all[s][0]); }).join("") + "</div>";
  }
  function group(title, items, grouped, lines) { return '<section class="rm-group' + (items.length > 8 ? " long" : "") + '"><h3>' + title + " <small>" + [items.length, total(items)].filter(Boolean).join(" · ") + "</small></h3>" + (lines || rows)(items, grouped) + "</section>"; }
  // In alphabetical order, by name or (title) by the title it is from. series: what to sort by instead, for a book that belongs next to another one with a different name
  function abc(items, title) { function key(i) { return i.series || (title ? i.from : i.name); } return items.slice().sort(function (a, b) { return key(a).localeCompare(key(b), I18N.locale, { numeric: true }) || a.name.localeCompare(b.name, I18N.locale, { numeric: true }); }); }
  // Figures and posters by title, in alphabetical order; titles with only one share the last group
  function byTitle(items) {
    var titles = {}, single = [];
    abc(items).forEach(function (i) { (titles[i.from] = titles[i.from] || []).push(i); });
    var groups = Object.keys(titles).filter(function (t) { if (titles[t].length > 1) return true; single.push(titles[t][0]); return false; });
    return groups.sort(function (a, b) { return a.localeCompare(b, I18N.locale); }).map(function (t) { return group(t, titles[t], true); }).join("") + group(L("Các bộ khác", "Other titles"), single);
  }
  function on(id) { return SHELVES.find(function (s) { return s.id === id; }).items; }
  var READ = abc(on("tall").concat(on("books"))), ART = abc(on("artbooks").filter(function (b) { return !b.box; }), true), BOXES = abc(BOOKS.filter(function (b) { return b.box; }));
  function books(title, test) { return group(title, READ.filter(test), false, sets); }
  var LISTS = [[L("Manga &amp; light novel", "Manga &amp; light novels"), READ.length, books(L("Manga và truyện tranh", "Manga and comics"), function (b) { return b.type === MANGA || b.type === COMIC; }) + books("Light novel", function (b) { return b.type === NOVELS || b.type === NOVEL; }), " side"],
    [L("Artbook", "Art books"), ART.length, rows(ART)], [L("Figure", "Figures"), FIGURES.length, byTitle(FIGURES)], [L("Visual novel", "Visual novels"), BOXES.length, rows(BOXES)], [L("Tranh", "Posters"), POSTERS.length, byTitle(POSTERS)]];

  /* ---------- The numbers: money, shops, years and the timeline ---------- */

  function sum(items) { return items.reduce(function (total, i) { return total + value(i); }, 0); }
  function count(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function things(n) { return count(n, L("món", "item"), L("món", "items")); }
  function total(items) { return sum(items) ? (items.some(rough) ? "≈ " : "") + dong(sum(items)) : ""; }
  function bars(title, list) {
    var most = Math.max.apply(null, list.map(function (l) { return sum(l[1]); }));
    return '<section class="rm-bars"><h3>' + title + "</h3><ul>" + list.map(function (l) { var d = sum(l[1]); return "<li><span>" + l[0] + " <small>" + things(l[1].length) + '</small></span><i style="--size: ' + (d / most * 100).toFixed(1) + '%"></i><b>' + dong(d) + "</b></li>"; }).join("") + "</ul></section>";
  }
  function mini(i) {
    var W = i.n ? 71 : i.w, H = i.n ? 104 : i.h, scale = i.n ? 1 : i.scale || 1, w = W * scale, h = H * scale; // a set shows its first cover
    return i.kind === "figure" ? '<svg viewBox="-46 -146 92 156" aria-hidden="true">' + stand(i.art) + model(i) + "</svg>" : '<svg viewBox="' + [-46, h * 0.98 - 146, 92, 156].join(" ") + '" aria-hidden="true">' + at(-Math.min(w, 86) / 2, h - Math.min(1, 86 / w) * h, cover(i, W, H), "scale(" + (scale * Math.min(1, 86 / w)).toFixed(3) + ")") + "</svg>";
  }
  function stats() {
    var paid = ITEMS.filter(value), dated = ITEMS.filter(monthOf);
    var figures = paid.filter(function (i) { return i.kind === "figure"; }).sort(function (a, b) { return value(b) - value(a); }), unknown = paid.filter(function (i) { return !monthOf(i); }), known = paid.filter(monthOf);
    var shops = Object.keys(SHOPS).concat("online").map(function (s) { return [s === "online" ? L("Trên mạng, chỗ khác", "Elsewhere online") : SHOPS[s], paid.filter(function (i) { return i.shop === s; })]; }).concat(Object.keys(TRIP).map(function (t) { return [TRIP[t][0], paid.filter(function (i) { return i.buy === t; })]; }), [[L("Sách truyện, giá bìa", "Books, cover price"), paid.filter(function (i) { return listed(i) && !i.buy; })], [L("Chưa ghi nơi mua", "Shop not noted"), paid.filter(function (i) { return !listed(i) && !i.buy && !i.shop; })]]).filter(function (s) { return s[1].length; }).sort(function (a, b) { return sum(b[1]) - sum(a[1]); });
    function yearOf(i) { return +monthOf(i).slice(0, 4); }
    var years = [], all_ = known.map(yearOf);
    for (var y = Math.min.apply(null, all_); y <= Math.max.apply(null, all_); y++) years.push([y, known.filter(function (i) { return yearOf(i) === y; })]);
    if (unknown.length) years.push([L("Không nhớ ngày", "Date forgotten"), unknown]);
    var months = {};
    // A trip has a stop of its own, next to what was bought at home that month
    dated.forEach(function (i) { var key = monthOf(i) + (i.buy || ""); (months[key] = months[key] || []).push(i); });
    var last = "", stops = Object.keys(months).sort().map(function (m) {
      var year = m.slice(0, 4), first = year !== last, list = months[m], trip = list[0].buy;
      last = year;
      return '<li class="rm-stop">' + (first ? '<strong class="rm-year">' + year + "</strong>" : "") + '<div class="rm-buys">' + list.map(function (i) { return button("open", i.id, mini(i) + "<span>" + i.name + "</span>", "rm-buy", ' title="' + i.name + '"'); }).join("") + '</div><p><b>' + month(monthOf(list[0])) + "</b>" + (trip ? " · " + TRIP[trip][0] : "") + "<small>" + [things(list.length), total(list)].filter(Boolean).join(", ") + "</small></p></li>";
    }).join("");
    return '<div class="wrap rm-stats"><h2>' + L("Sổ chi tiêu", "The ledger") + '</h2><div class="records">' +
      "<div><span>" + L("Tổng giá trị", "Total value") + '</span><strong class="rm-total">' + dong(sum(paid)) + "</strong><small>" + L("Từ ", "From ") + things(paid.length) + L(". Manga và light novel tính theo giá bìa, yên và ringgit theo tỷ giá tháng đi, đô la theo tỷ giá năm 2026", ". Manga and light novels at their cover price, yen and ringgit at the rate of the month of the trip, dollars at the rate of 2026") + "</small></div>" +
      "<div><span>" + L("Trung bình một figure", "Average figure") + "</span><strong>" + dong(Math.round(sum(figures) / figures.length / 1000) * 1000) + "</strong><small>" + L("Rẻ nhất ", "Cheapest: ") + dong(value(figures[figures.length - 1])) + "</small></div>" +
      button("open", figures[0].id, "<span>" + L("Figure đắt nhất", "Most expensive figure") + "</span><strong>" + dong(value(figures[0])) + "</strong><small>" + figures[0].name + (figures[0].ver ? ", " + figures[0].ver : "") + "</small>", "") +
      "<div><span>" + L("Cả phòng", "In the room") + "</span><strong>" + things(ITEMS.length) + "</strong><small>" + LISTS.map(function (l) { return l[1] + " " + l[0].charAt(0).toLowerCase() + l[0].slice(1); }).join(", ") + "</small></div></div>" +
      '<div class="rm-charts">' + bars(L("Theo năm", "By year"), years) + bars(L("Theo nơi mua", "By shop"), shops) + "</div>" +
      '<h3 class="rm-when">' + L("Dòng thời gian mua", "Timeline") + "</h3>" + (unknown.length ? '<p class="quiet">' + L(unknown.length + " món không nhớ ngày mua nên không có ở đây.", unknown.length + " items are left out, because I forgot when I bought them.") + "</p>" : "") +
      '<ol class="rm-time" tabindex="0" aria-label="' + L("Dòng thời gian mua", "Timeline") + '">' + stops + "</ol></div>";
  }

  box.innerHTML = '<div class="wrap rm-head"><h1>' + L("Phòng của mình", "My room") + "</h1><p>" + L("Đồ trong phòng thật của mình, xếp lên bốn chiếc kệ: hai kệ manga và light novel, một kệ artbook và visual novel, một tủ figure. Bấm vào từng món để cầm lên xem.", "The things in my real room, on four shelves: two of manga and light novels, one of art books and visual novels, and a case of figures. Click anything to pick it up.") + "</p>" + button("light", "", "", "play", ' id="rm-light"') +
    '<div class="rm-jump">' + SHELVES.map(function (s, n) { return button("shelf", n, s.name, "chip"); }).join("") + "</div></div>" +
    '<div class="rm-stage"><div class="rm-pan">' + room() + '</div>' + button("look", -1, "‹", "rm-look", ' aria-label="' + L("Nhìn sang trái", "Look left") + '"') + button("look", 1, "›", "rm-look right", ' aria-label="' + L("Nhìn sang phải", "Look right") + '"') + '<aside class="rm-card" aria-live="polite" hidden></aside></div>' + stats() +
    '<div class="wrap rm-lists"><h2>' + L("Danh sách đồ", "Everything in the room") + '</h2><div class="tabs"><div class="tab-row">' + LISTS.map(function (l, i) { return button("tab", i, l[0] + " <small>" + l[1] + "</small>", "tab"); }).join("") + "</div></div>" + LISTS.map(function (l) { return '<div class="rm-panel' + (l[3] || "") + '">' + l[2] + "</div>"; }).join("") + "</div>";

  // For tools/render-figures.mjs, which paints the figures in assets/room/
  window.ROOM = { figures: FIGURES.map(function (f) { return f.id; }), figure: function (id, back) { var a = art(id); return { svg: person(a, back), hair: [a.hair, a.tip].filter(Boolean), skin: [SKIN, "#eebf9c"], crown: a.crawl ? [0, -70] : [0, (a.big ? -74 - 36 * a.big : -113) + (a.sit ? a.big ? 26 : 30 : 0)] }; } };

  var svg = $(".rm-room"), pan = $(".rm-pan"), card = $(".rm-card"), open = null, from = null, angle = 0, spin = 0;

  function light(dark) {
    svg.classList.toggle("dark", dark);
    $("#rm-light").textContent = dark ? L("Bật đèn", "Lights on") : L("Tắt đèn, soi đèn pin", "Lights off, torch on");
  }
  function tab(n) {
    all(".rm-lists .tab").forEach(function (b, i) { b.classList.toggle("active", i === n); b.setAttribute("aria-pressed", i === n); });
    all(".rm-panel").forEach(function (p, i) { p.hidden = i !== n; });
  }
  function torch(e) {
    if (!svg.classList.contains("dark")) return;
    var r = svg.getBoundingClientRect();
    aim(LEFT + (e.clientX - r.left) / r.width * WIDTH, (e.clientY - r.top) / r.height * 1000);
  }
  function aim(x, y) { var g = document.getElementById("rm-torch"); g.setAttribute("cx", Math.round(x)); g.setAttribute("cy", Math.round(y)); }

  // Turning: a figure is as wide as cos(angle), and past a quarter turn we see its back
  function turn(a) {
    angle = ((a + 180) % 360 + 360) % 360 - 180;
    var c = Math.cos(angle * Math.PI / 180), back = c < 0, g = card.querySelector(".rm-model");
    if (!g) return;
    g.setAttribute("transform", "scale(" + Math.max(Math.abs(c), 0.06).toFixed(3) + " 1)");
    g.firstChild.style.display = back ? "none" : ""; g.lastChild.style.display = back ? "" : "none";
    var range = card.querySelector("input"); if (+range.value !== Math.round(angle)) range.value = Math.round(angle);
  }
  function whirl() {
    cancelAnimationFrame(spin);
    if (still) return turn(0);
    var start = performance.now();
    (function step(now) { var t = Math.min((now - start) / 1500, 1); turn(360 * (1 - Math.pow(1 - t, 3))); if (t < 1) spin = requestAnimationFrame(step); })(start);
  }

  function picture(item) {
    if (item.kind === "figure") return '<svg class="rm-show" viewBox="-70 -146 140 162" aria-hidden="true">' + oval(0, 5, 42, 8, "#1c0808", ' opacity="0.22"') + stand(item.art) + '<g class="rm-model"><g>' + model(item) + '</g><g style="display: none">' + model(item, true) + "</g></g></svg>" +
      '<label class="rm-range">' + L("Xoay", "Turn") + '<input type="range" min="-180" max="180" value="0"></label>';
    if (item.kind === "poster") return '<svg class="rm-show flat" viewBox="-12 -14 ' + (item.w + 24) + " " + (item.h + 26) + '" aria-hidden="true">' + poster(item) + "</svg>";
    if (!item.n) return '<svg class="rm-show flat" viewBox="-8 -8 ' + (item.w + 18) + " " + (item.h + 18) + '" aria-hidden="true">' + cover(item, item.w, item.h) + "</svg>";
    return '<svg class="rm-show flat" viewBox="' + (item.pics > 1 ? "-10 -12 190 146" : "-8 -8 104 142") + '" aria-hidden="true">' + (item.pics > 1 ? at(82, 4, cover(item, 84, 122, 2), "rotate(5)") + at(4, 6, cover(item, 84, 122, 1), "rotate(-4)") : cover(item, 88, 126, 1)) + "</svg>";
  }

  // From a place in the picture to a place in the scrolling box
  function across(x) { return (x - LEFT) / WIDTH * pan.scrollWidth; }
  function put_(html, x, scroll) {
    cancelAnimationFrame(spin);
    all(".rm-thing.on").forEach(function (t) { t.classList.remove("on"); });
    card.classList.toggle("left", across(x) - scroll > pan.clientWidth / 2 - 1);
    card.innerHTML = html + button("close", "", "×", "rm-close", ' aria-label="' + L("Đóng", "Close") + '"');
    card.hidden = false;
  }
  function show(id) {
    var i = ITEMS.findIndex(function (x) { return x.id === id; }), item = ITEMS[i], el = $('.rm-thing[data-value="' + id + '"]');
    var x = item.x + (item.kind === "poster" ? item.w / 2 : 0), y = item.y + (item.kind === "poster" ? item.h / 2 : -55), how = still ? "auto" : "smooth";
    var to = Math.max(0, Math.min(across(x) - pan.clientWidth / 2, pan.scrollWidth - pan.clientWidth)), memory = [item.story, bought(item)].filter(Boolean).join(" ");
    open = id;
    put_('<div class="rm-pic">' + picture(item) + '</div><div class="rm-words"><h2>' + item.name + '</h2><p class="rm-from">' + (item.label || KINDS[item.kind] || item.type.charAt(0).toUpperCase() + item.type.slice(1)) + (item.n ? ", " + volumes(item) : "") + " · " + item.from + (item.year ? " · " + item.year : "") + "</p><p>" + item.note + "</p>" + (memory ? '<p class="rm-story">' + memory + "</p>" : "") +
      (item.go ? '<p><a href="' + item.go[0] + '">' + L("Xem ", "See ") + item.go[1] + "</a></p>" : "") + '<div class="rm-step">' + button("step", -1, "‹", "", ' aria-label="' + L("Món trước", "Previous item") + '"') + "<span>" + (i + 1) + "/" + ITEMS.length + "</span>" + button("step", 1, "›", "", ' aria-label="' + L("Món tiếp theo", "Next item") + '"') + "</div></div>", x, to);
    el.classList.add("on");
    aim(x, y);
    pan.scrollTo({ left: to, behavior: how });
    // On a phone the card covers the lower half of the screen, so bring the item into the upper half
    if (phone.matches) window.scrollTo({ top: window.scrollY + svg.getBoundingClientRect().top + y / 1000 * svg.clientHeight - window.innerHeight * 0.24, behavior: how });
    if (item.kind === "figure") whirl();
  }
  function say(title, words, go, x, more) { open = null; put_('<div class="rm-words"><h2>' + title + "</h2><p>" + words + "</p>" + (more || "") + (go ? '<p><a href="' + go[0] + '">' + go[1] + "</a></p>" : "") + "</div>", x, pan.scrollLeft); }
  function close() {
    cancelAnimationFrame(spin);
    card.hidden = true; open = null;
    all(".rm-thing.on").forEach(function (t) { t.classList.remove("on"); });
    if (from && from.isConnected) from.focus({ preventScroll: true });
  }

  function act(b) {
    var action = b.dataset.rm, value = b.dataset.value;
    if (["step", "close", "look", "shelf", "tab"].indexOf(action) < 0) from = b;
    if (action === "open") { show(value); if (b.closest(".rm-lists, .rm-stats") && !phone.matches) $(".rm-stage").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); }
    else if (action === "step") { var i = ITEMS.findIndex(function (x) { return x.id === open; }); show(ITEMS[(i + +value + ITEMS.length) % ITEMS.length].id); card.querySelector('[data-rm="step"][data-value="' + value + '"]').focus({ preventScroll: true }); }
    else if (action === "close") close();
    else if (action === "light") light(!svg.classList.contains("dark"));
    else if (action === "tab") tab(+value);
    else if (action === "fan") b.classList.toggle("on");
    else if (action === "wall") say(L("Ảnh trên tường", "Photos on the wall"), L("Phần lớn là ảnh hồi ở trường Orme, Arizona. Có cả vài tấm chụp với Brian.", "Most of them are from my time at Orme, in Arizona. A few are with Brian."), ["education.html", L("Xem chuyện đi học", "See my school years")], 2410);
    else if (action === "plane") say(L("Máy bay mô hình", "Model airplane"), L("Đậu trên bàn, chờ chuyến tiếp theo.", "Parked on the table until the next trip."), ["destinations.html", L("Xem các chuyến bay của mình", "See my flights")], 2410);
    else if (action === "look") pan.scrollBy({ left: value * pan.clientWidth * 0.7, behavior: still ? "auto" : "smooth" });
    else if (action === "shelf") { var s = SHELVES[value]; pan.scrollTo({ left: across(s.x + s.w / 2) - pan.clientWidth / 2, behavior: still ? "auto" : "smooth" }); }
    else if (action === "suitcase") say(L("Vali từ Malaysia", "The suitcase from Malaysia"), L("Những món theo mình về từ Kuala Lumpur, tháng 7/2026.", "What came home with me from Kuala Lumpur in July 2026."), ["destinations.html#stays", L("Xem chuyến đi", "See the trip")], 1244, rows(ITEMS.filter(function (i) { return i.buy === "my" || i.also === "my"; })));
  }

  // A figure without a picture yet shows its drawing
  box.addEventListener("error", function (e) { var id = e.target.dataset && e.target.dataset.figure; if (id) e.target.outerHTML = person(art(id), /-b\.webp$/.test(e.target.getAttribute("href"))); }, true);
  box.addEventListener("click", function (e) { var b = e.target.closest("[data-rm]"); if (b) act(b); });
  box.addEventListener("keydown", function (e) {
    var b = e.target.closest("g[data-rm]");
    if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act(b); }
    if (e.key === "Escape" && !card.hidden) close();
  });
  svg.addEventListener("pointermove", torch);
  svg.addEventListener("pointerdown", torch);
  card.addEventListener("input", function (e) { cancelAnimationFrame(spin); turn(+e.target.value); });
  card.addEventListener("pointerdown", function (e) {
    var model = e.target.closest(".rm-show"), x = e.clientX, a = angle;
    if (!model || !card.querySelector(".rm-model")) return;
    cancelAnimationFrame(spin);
    model.setPointerCapture(e.pointerId);
    model.onpointermove = function (m) { turn(a + (m.clientX - x) * 1.2); };
    model.onpointerup = model.onpointercancel = function () { model.onpointermove = null; };
  });

  // The arrows go away at the two ends of the room
  function ends() { $(".rm-look").hidden = pan.scrollLeft < 4; $(".rm-look.right").hidden = pan.scrollLeft > pan.scrollWidth - pan.clientWidth - 4; }
  pan.addEventListener("scroll", ends);
  window.addEventListener("resize", ends);

  light(false);
  tab(0);
  ends();

  // room.html#ID opens the card of that thing, room.html#suitcase the suitcase
  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id === "suitcase") act($('[data-rm="suitcase"]'));
    else if (ITEMS.some(function (i) { return i.id === id; })) { $(".rm-stage").scrollIntoView({ block: "start" }); show(id); }
  }
  route();
  window.addEventListener("hashchange", route);
})();
