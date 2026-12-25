// Drawn scenes in acqua.html: a friend's board where there are no photos, and the three rooms under Family. Styles: acqua-scenes.css.
//   <div class="prints" data-scene="corridor"></div>   puts one in a page; the scenes are listed in SCENES below
// Minh is the one in the white shirt, BSIcewolf is the wolf. Scenes move only while on screen, never with reduced motion.
// Every text is written twice, side by side: L("Tiếng Việt", "English").
(function () {
  var L = I18N.pick, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Drawing ---------- */

  function rect(x, y, w, h, fill, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function path(d, fill, more) { return '<path d="' + d + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function line(d, color, width, more) { return path(d, "none", ' stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"' + (more || "")); }
  function circle(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function at(x, y, inside, size) { return '<g transform="translate(' + x + " " + y + ")" + (size ? " scale(" + size + ")" : "") + '">' + inside + "</g>"; }
  function move(cls, inside, more) { return '<g class="' + cls + '"' + (more || "") + ">" + inside + "</g>"; }
  function text(x, y, size, fill, words, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="middle" fill="' + fill + '"' + (more || "") + ">" + words + "</text>"; }
  function times(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i); return s; }

  // The two of us from the hips up; 0,0 is the middle of the hips. look: -1 left, 1 right
  function minhHead(look) {
    return circle(-25, 2, 5, "#e3b68c") + circle(25, 2, 5, "#e3b68c") + circle(0, 0, 25, "#f0c9a0") + path("M-26 2Q-32 -32 0 -32Q32 -32 26 2Q22 -10 10 -14Q-10 -8 -18 -14Q-24 -8 -26 2z", "#1d1d24") +
      at(look * 6, 0, move("iw-eyes", circle(-9, 2, 2.8, "#1d1d24") + circle(9, 2, 2.8, "#1d1d24")) + line("M-6 12Q0 17 6 12", "#8a3b2a", 2.5) + circle(-15, 9, 4, "#e88f7a", ' opacity="0.5"') + circle(15, 9, 4, "#e88f7a", ' opacity="0.5"'));
  }
  function wolfHead(look) {
    return move("iw-ear", path("M-27 -10L-28 -46L-4 -26z", "#7fb6d6") + path("M-22 -18L-24 -37L-10 -25z", "#f3c6cf")) + path("M27 -10L28 -46L4 -26z", "#7fb6d6") + path("M22 -18L24 -37L10 -25z", "#f3c6cf") +
      path("M-28 -10Q-22 -30 0 -30Q22 -30 28 -10L37 8L27 10L28 20L16 20Q8 29 0 29Q-8 29 -16 20L-28 20L-27 10L-37 8z", "#a5d3ec") + at(look * 5, 0, path("M-25 6Q-14 -8 0 4Q14 -8 25 6Q22 18 12 21Q6 28 0 28Q-6 28 -12 21Q-22 18 -25 6z", "#f6fcff") +
      move("iw-eyes", circle(-11, 0, 3.6, "#17324a") + circle(11, 0, 3.6, "#17324a") + circle(-10, -1.500, 1.2, "#fff") + circle(12, -1.500, 1.2, "#fff")) + '<ellipse cx="0" cy="10" rx="5" ry="3.6" fill="#17324a"/>' + line("M-7 16Q-3 20 0 15Q3 20 7 16", "#17324a", 2.2)) + path("M-7 -29L0 -14L7 -29z", "#7fb6d6");
  }
  function minh(look) { return rect(-7, -80, 14, 14, "#e3b68c") + path("M-29 2V-46Q-27 -68 0 -70Q27 -68 29 -46V2z", "#f7f3ea") + line("M-9 -69L0 -58L9 -69", "#cfc6b4", 3) + at(0, -99, minhHead(look)); }
  function wolf(look) { return path("M-30 2V-46Q-28 -68 0 -70Q28 -68 30 -46V2z", "#24507d") + path("M-22 -64Q0 -44 22 -64Q14 -76 0 -76Q-14 -76 -22 -64z", "#1a3c60") + line("M-6 -54V-38M6 -54V-38", "#d8ecf5", 2.5) + at(0, -99, wolfHead(look)); }
  function arm(d, who) { var end = d.match(/(-?[\d.]+) (-?[\d.]+)$/); return line(d, who === "wolf" ? "#1f4770" : "#e4ddce", 14) + circle(end[1], end[2], 8, who === "wolf" ? "#a5d3ec" : "#f0c9a0"); }
  function legs(h, color, shoe) { return line("M-13 0V" + h + "M13 0V" + h, color, 17) + path("M-24 " + (h + 10) + "q0 -14 14 -12h6v12zM24 " + (h + 10) + "q0 -14 -14 -12h-6v12z", shoe); }
  var tail = move("iw-tail", path("M0 0Q34 8 46 -18Q54 -44 40 -58Q38 -34 24 -26Q10 -20 0 -14z", "#7fb6d6") + path("M46 -18Q54 -44 40 -58Q39 -42 32 -32z", "#f6fcff"));

  function cup(x, y, color, late) { return at(x, y, move("iw-steam" + (late ? " late" : ""), line("M-5 -26q-6 -8 0 -15t0 -14M6 -26q-6 -8 0 -15t0 -14", "#fff", 3, ' opacity="0.75"')) + path("M-15 -20H15L11 0H-11z", color) + line("M15 -16q11 1 -2 12", color, 4) + path("M-13 -20H13L12.500 -16H-12.500z", "#5a3420") + path("M-20 0H20L15 5H-15z", "#efe3cf")); }
  function bubble(x, y, side, inside) { return at(x, y, path("M-38 -26H38Q48 -26 48 -16V10Q48 20 38 20H" + (side * 22 + 9) + "L" + side * 30 + " 34L" + (side * 22 - 9) + " 20H-38Q-48 20 -48 10V-16Q-48 -26 -38 -26z", "#fffdf8") + at(0, -3, inside)); }
  function star(r, fill) { return path("M0 " + -r + "Q" + r * 0.18 + " " + -r * 0.18 + " " + r + " 0Q" + r * 0.18 + " " + r * 0.18 + " 0 " + r + "Q" + -r * 0.18 + " " + r * 0.18 + " " + -r + " 0Q" + -r * 0.18 + " " + -r * 0.18 + " 0 " + -r + "z", fill); }
  function paw(fill) { return '<ellipse cy="4" rx="8" ry="6.500" fill="' + fill + '"/>' + [[-9, -5], [-3.500, -10], [3.500, -10], [9, -5]].map(function (p) { return circle(p[0], p[1], 3.2, fill); }).join(""); }
  function frame(inside, label) { return '<svg class="iw" viewBox="0 0 560 400" role="img" aria-label="' + label + '">' + inside + "</svg>"; }

  /* ---------- The scenes ---------- */

  // 1. The corridor at RMIT: he walks in and leans over
  function corridor() {
    return rect(0, 0, 560, 400, "#f3e9da") + rect(0, 0, 560, 34, "#d9cbb6") + [90, 280, 470].map(function (x) { return rect(x - 48, 14, 96, 10, "#fffbe0", ' rx="5"'); }).join("") +
      rect(26, 62, 238, 150, "#8fcdea") + path("M26 176q30 -26 62 -10t58 -8t54 4t64 -8V212H26z", "#5f9c57") + rect(182, 104, 44, 108, "#dfe4ee") + times(8, function (i) { return rect(188 + i % 2 * 18, 112 + (i >> 1) * 20, 12, 10, "#5b77a8"); }) + move("iw-cloud", path("M52 100a13 13 0 0 1 8 -24a19 19 0 0 1 36 -2a14 14 0 0 1 12 26z", "#fff")) + path("M26 62H264V212H26zM145 62V212", "none", ' stroke="#fff" stroke-width="8"') +
      rect(284, 48, 104, 42, "#e61e2a", ' rx="4"') + text(336, 79, 27, "#fff", "RMIT") + rect(452, 84, 88, 246, "#7a4a2a") + rect(462, 94, 68, 236, "#a8683f") + rect(476, 110, 40, 66, "#cfe6f2") + circle(472, 226, 5, "#f0c36d") +
      rect(0, 236, 560, 8, "#d0212f") + rect(0, 330, 560, 70, "#c9b79c") + path("M0 330H560M70 330L40 400M190 330L180 400M310 330V400M430 330L450 400", "none", ' stroke="#ae9a7d" stroke-width="3"') +
      rect(52, 282, 214, 14, "#8a5330", ' rx="4"') + path("M70 296V350M248 296V350", "none", ' stroke="#4a2c1a" stroke-width="10"') + at(98, 282, path("M-24 0V-42Q-22 -58 0 -58Q22 -58 24 -42V0z", "#c0261c") + rect(-15, -26, 30, 20, "#8f1a12", ' rx="4"')) +
      at(174, 284, legs(58, "#2a3350", "#fff") + minh(0) + arm("M-25 -50Q-44 -22 -25 -24", "minh") + arm("M25 -50Q44 -22 25 -24", "minh") + rect(-25, -42, 50, 30, "#1c1420", ' rx="5"') + circle(-16, -34, 3.5, "#5f7fae")) +
      times(5, function (i) { return at(138 + i * 18, 236 - i % 2 * 12, move("iw-spark", star(i % 2 ? 9 : 6, i % 2 ? "#58b8ea" : "#f0b93c"), ' style="--d: ' + i * 0.5 + 's"')); }) +
      move("iw-walk", at(368, 268, at(20, -6, tail) + move("iw-leg", line("M-13 0V60", "#38404f", 17) + path("M-26 70q0 -14 14 -12h7v12z", "#fff")) + move("iw-leg b", line("M13 0V60", "#38404f", 17) + path("M0 70q0 -14 14 -12h7v12z", "#fff")) + move("iw-lean", wolf(-1) + arm("M-26 -52Q-52 -44 -62 -62", "wolf") + arm("M26 -52Q44 -36 34 -16", "wolf")))) +
      move("iw-pop", at(446, 128, path("M-24 -26H24Q32 -26 32 -18V14Q32 22 24 22H-4L-22 38L-16 22H-24Q-32 22 -32 14V-18Q-32 -26 -24 -26z", "#fffdf8", ' stroke="#3a1a14" stroke-width="3"') + text(0, 12, 34, "#d0212f", "!?")));
  }

  // 3. Different classes, same breaks: the hand crosses two timetables, and we meet in the hall at each break
  function breaks() {
    var mine = ["#d8574a", "", "#e08a3c", "", "#8f6fc0"], his = ["#3f86b8", "", "#3f9c7c", "", "#4f5fae"];
    function row(y, colors) { return colors.map(function (c, i) { return c ? rect(112 + i * 82, y, 74, 38, c, ' rx="6"') + rect(122 + i * 82, y + 10, 44, 5, "#fff", ' opacity="0.8" rx="2"') + rect(122 + i * 82, y + 21, 28, 5, "#fff", ' opacity="0.55" rx="2"') : ""; }).join(""); }
    function door(x, color) { return rect(x, 188, 106, 162, "#c7a981") + rect(x + 16, 208, 74, 142, "#6b3f24") + rect(x + 24, 216, 58, 134, "#3a2114") + rect(x + 30, 194, 46, 10, color, ' rx="2"'); }
    return rect(0, 0, 560, 400, "#e9dcc4") + rect(30, 14, 500, 154, "#fffdf8", ' rx="8" stroke="#6b3f1f" stroke-width="6"') +
      [1, 3].map(function (i) { return rect(110 + i * 82, 26, 78, 130, "#ffe39a", ' rx="6"') + at(149 + i * 82, 104, path("M-15 -14H15L11 12H-11z", "#a8562e") + line("M15 -9q12 2 -1 13", "#a8562e", 4) + line("M-5 -22q-4 -6 0 -11M6 -22q-4 -6 0 -11", "#a8562e", 2.5)); }).join("") +
      at(74, 62, minhHead(0), 0.72) + at(74, 124, wolfHead(0), 0.72) + row(42, mine) + row(102, his) + move("iw-hand", line("M116 24V158", "#b3122b", 4) + circle(116, 24, 7, "#b3122b")) +
      rect(0, 350, 560, 50, "#b99a72") + rect(0, 346, 560, 8, "#8f6f4a") + rect(222, 200, 116, 60, "#f7f0e0", ' rx="4" stroke="#b99a72" stroke-width="4"') + times(3, function (i) { return rect(234, 212 + i * 14, [90, 64, 78][i], 6, "#d9c9ac", ' rx="3"'); }) +
      '<clipPath id="iwHall"><rect x="106" y="170" width="348" height="230"/></clipPath><g clip-path="url(#iwHall)">' +
      move("iw-meet", at(222, 306, legs(56, "#2a3350", "#fff") + minh(1) + arm("M-25 -50Q-40 -30 -32 -10", "minh") + arm("M25 -50Q46 -34 70 -46", "minh"), 0.8)) +
      move("iw-meet b", at(338, 306, at(18, -6, tail) + legs(56, "#38404f", "#fff") + wolf(-1) + arm("M26 -50Q42 -30 32 -10", "wolf") + arm("M-26 -50Q-46 -34 -70 -46", "wolf"), 0.8)) + "</g>" +
      at(280, 268, move("iw-bump", line("M0 -16V-28M-14 -11L-23 -20M14 -11L23 -20", "#d0212f", 4))) + door(0, mine[0]) + door(454, his[0]);
  }

  // 4. The café where he was a regular
  function cafe() {
    return rect(0, 0, 560, 400, "#2f6f68") + rect(0, 0, 560, 26, "#24544f") + rect(34, 62, 196, 158, "#bfe3f0") + path("M34 220V168h34v-24h30v34h26v-52h36v40h28v-20h42v74z", "#8fb7c4") + circle(74, 100, 17, "#fff0b0") + path("M34 62H230V220H34zM132 62V220M34 140H230", "none", ' stroke="#f3e3c4" stroke-width="8"') +
      rect(300, 128, 226, 9, "#8a5330") + rect(300, 208, 226, 9, "#8a5330") + times(6, function (i) { return at(324 + i * 36, 128, path("M-11 -20H11L8 0H-8z", ["#f0c36d", "#fff", "#d8574a", "#a5d3ec", "#fff", "#f0c36d"][i]) + line("M11 -16q9 1 -2 11", ["#f0c36d", "#fff", "#d8574a", "#a5d3ec", "#fff", "#f0c36d"][i], 3.5)); }) + times(5, function (i) { return at(326 + i * 32, 208, rect(-10, -36, 20, 36, "#e9f2ee", ' rx="4" opacity="0.92"') + rect(-10, -24, 20, 24, ["#5a3420", "#8a5a34", "#3b2114", "#c08a4e", "#5a3420"][i], ' rx="4"') + rect(-11, -42, 22, 8, "#8a5330", ' rx="2"')); }) + at(504, 208, path("M-15 0L-12 -20H12L15 0z", "#d9714a") + line("M0 -20Q-4 -38 -18 -42M0 -20Q2 -44 6 -52M0 -20Q8 -34 20 -38", "#7fbf6a", 6)) +
      [150, 410].map(function (x, i) { return move("iw-lamp" + (i ? " b" : ""), line("M" + x + " 0V40", "#1c2f2c", 3) + path("M" + (x - 28) + " 64Q" + (x - 26) + " 38 " + x + " 38Q" + (x + 26) + " 38 " + (x + 28) + " 64z", "#f0c36d") + circle(x, 66, 9, "#fff6cf")); }).join("") +
      rect(0, 342, 560, 58, "#6b3f24") + path("M0 362H560M0 384H560", "none", ' stroke="#5a331c" stroke-width="3"') +
      rect(98, 214, 84, 112, "#8a4b2c", ' rx="16"') + rect(378, 214, 84, 112, "#8a4b2c", ' rx="16"') +
      at(142, 304, minh(1) + arm("M-26 -50Q-44 -26 -18 -10", "minh") + arm("M26 -50Q48 -36 60 -18", "minh")) + at(418, 304, at(18, 0, tail) + wolf(-1) + arm("M26 -50Q42 -28 22 -10", "wolf") + move("iw-cheers", arm("M-26 -50Q-50 -40 -62 -52", "wolf") + at(-72, -44, path("M-13 -22H13L10 0H-10z", "#fff") + rect(-12, -22, 24, 5, "#5a3420")))) +
      '<ellipse cx="280" cy="308" rx="196" ry="22" fill="#d9a066"/><ellipse cx="280" cy="303" rx="196" ry="20" fill="#f0c08a"/>' + path("M266 324H294L300 392H260z", "#4a2c1a") + cup(206, 298, "#d8574a") +
      // His card: a paw stamp for each visit
      at(300, 302, path("M-46 10L-34 -16H54L46 10z", "#fffdf8") + times(8, function (i) { return at(-22 + i % 4 * 20 - (i > 3 ? 5 : 0), i > 3 ? 4 : -8, i === 7 ? move("iw-stamp", at(0, 0, paw("#d0212f"), 0.5)) : at(0, 0, paw("#3f86b8"), 0.42)); }));
  }

  // 5. Hanoi on the left, Ho Chi Minh City on the right, one chat between them
  function online() {
    return rect(0, 0, 278, 400, "#22315f") + rect(0, 150, 278, 250, "#33477c") + times(12, function (i) { return circle(14 + i * 67 % 250, 14 + i * 47 % 118, i % 3 ? 1.5 : 2.4, "#fff", ' class="iw-star" style="--d: ' + i % 5 * 0.6 + 's"'); }) + circle(44, 92, 18, "#f7f1d5") +
      // Turtle Tower on its lake
      path("M0 240H278V280H0z", "#3f6d8c") + '<ellipse cx="158" cy="242" rx="62" ry="10" fill="#3f6b45"/>' + at(158, 238, rect(-34, -40, 68, 40, "#c9b88f") + rect(-26, -70, 52, 30, "#d6c69e") + rect(-14, -94, 28, 24, "#c9b88f") + path("M-19 -92L0 -110L19 -92z", "#7d6f52") + [-22, 0, 22].map(function (x) { return path("M" + (x - 7) + " 0v-20a7 8 0 0 1 14 0v20z", "#ffd98c"); }).join("") + [-13, 13].map(function (x) { return path("M" + (x - 5) + " -44v-12a5 6 0 0 1 10 0v12z", "#ffd98c"); }).join("") + circle(0, -80, 5, "#ffd98c")) +
      rect(282, 0, 278, 400, "#f08a4b") + rect(282, 0, 278, 110, "#d9604a") + rect(282, 190, 278, 210, "#f7b267") + circle(320, 178, 25, "#ffe08a") +
      // Landmark 81 and its neighbours
      path("M282 280V206h30v-26h26v40h30v-24h22v84z", "#a8483c") + path("M492 280V196h28v24h40v60z", "#a8483c") + path("M414 280V136h12V94h12V58h10V36h6V58h10V94h12v42h12V280z", "#7a2c36") + times(24, function (i) { return rect(422 + i % 4 * 16, 150 + (i >> 2) * 20, 8, 10, "#ffe08a", ' class="iw-star" style="--d: ' + i % 7 * 0.5 + 's"'); }) +
      rect(0, 280, 278, 120, "#17213f") + rect(282, 280, 278, 120, "#7a3a24") +
      at(86, 346, minh(1)) + at(474, 346, at(22, -6, tail) + wolf(-1)) + rect(0, 344, 278, 56, "#6b3f24") + rect(282, 344, 278, 56, "#4a2413") +
      // Laptops, seen from behind
      at(150, 344, path("M-40 0L-34 -48H34L40 0z", "#c7cdd8") + circle(0, -24, 6, "#8d95a5")) + at(410, 344, path("M-40 0L-34 -48H34L40 0z", "#2a2f3c") + at(0, -25, star(9, "#8fd3f0"))) +
      rect(276, 0, 8, 400, "#fffdf8") + rect(12, 358, 112, 30, "#1c0808", ' rx="6"') + text(68, 379, 18, "#fff", L("Hà Nội", "Hanoi")) + rect(436, 358, 112, 30, "#1c0808", ' rx="6"') + text(492, 379, 18, "#fff", L("TP.HCM", "HCM City")) +
      move("iw-send", bubble(222, 134, -1, at(-16, 0, star(13, "#e0a63c")) + at(16, 0, star(13, "#58b8ea")))) + move("iw-send b", bubble(344, 108, 1, at(0, 2, paw("#3f86b8"), 1.1))) + move("iw-send c", bubble(218, 52, -1, times(3, function (i) { return circle(-16 + i * 16, 0, 5, "#b3122b", ' class="iw-dot" style="--d: ' + i * 0.2 + 's"'); })));
  }

  // 6. Back in Hanoi: the café on Đội Cấn Street in the evening
  function doiCan() {
    function wheel(x) { return at(x, -13, move("iw-wheel", circle(0, 0, 11, "none", ' stroke="#111" stroke-width="5"') + line("M-9 0H9M0 -9V9", "#8b8b96", 2))); }
    var bulbs = times(11, function (i) { var x = 92 + i * 38, y = 122 + Math.sin(i / 10 * Math.PI) * 18; return circle(x, y.toFixed(1), 5.5, ["#ffe08a", "#ff9a7a", "#8fd3f0"][i % 3], ' class="iw-star" style="--d: ' + i % 4 * 0.4 + 's"'); });
    return rect(0, 0, 560, 400, "#141b3c") + times(14, function (i) { return circle(10 + i * 97 % 540, 8 + i * 31 % 60, 1.6, "#fff", ' class="iw-star" style="--d: ' + i % 5 * 0.7 + 's"'); }) +
      rect(0, 48, 74, 300, "#8a6a3c") + rect(18, 78, 38, 54, "#ffd98c") + rect(18, 168, 38, 54, "#4a3a2a") + path("M12 140H62M12 230H62M18 78V132M37 78V132M56 78V132", "none", ' stroke="#3a2a1a" stroke-width="3"') + rect(486, 30, 74, 318, "#5f6f55") + rect(504, 64, 38, 54, "#3a4436") + rect(504, 154, 38, 54, "#ffd98c") + path("M498 126H548M498 216H548M523 154V208", "none", ' stroke="#2a3226" stroke-width="3"') +
      rect(74, 24, 412, 324, "#7a2a22") + rect(74, 24, 412, 12, "#5a1c16") + rect(196, 44, 168, 48, "#1c0808", ' rx="8" stroke="#f0c36d" stroke-width="3"') + at(230, 74, path("M-13 -14H13L9 8H-9z", "#f0c36d") + line("M13 -9q10 2 -1 11", "#f0c36d", 3.5)) + text(296, 76, 23, "#f0c36d", L("Cà phê", "Café"), ' class="iw-neon"') +
      line("M84 118Q280 164 476 118", "#1c0808", 2.5) + bulbs +
      // The lit window, with the two of us inside
      rect(96, 158, 266, 156, "#ffcf7a") + rect(96, 158, 266, 44, "#ffe0a0") + rect(112, 176, 60, 46, "#c9733c") + path("M112 222l18 -24 14 14 10 -10 18 20z", "#7a3a24") + rect(290, 180, 56, 6, "#8a5330") + times(4, function (i) { return rect(294 + i * 13, 164 + i % 2 * 4, 9, 16 - i % 2 * 4, ["#d8574a", "#3f86b8", "#fff", "#6a9c5a"][i]); }) +
      at(166, 318, minh(1) + arm("M26 -50Q46 -34 48 -16", "minh"), 0.82) + at(290, 318, wolf(-1) + move("iw-cheers", arm("M-26 -50Q-46 -40 -50 -26", "wolf")), 0.82) + rect(184, 288, 88, 8, "#8a5330", ' rx="3"') + rect(224, 296, 8, 18, "#8a5330") + at(0, 0, cup(212, 286, "#fff") + cup(246, 286, "#d8574a", 1)) +
      path("M96 158H362V314H96z", "none", ' stroke="#3a1610" stroke-width="9"') + path("M112 170L146 170L118 230L112 230z", "#fff", ' opacity="0.22"') + rect(88, 314, 282, 12, "#3a1610") +
      rect(392, 172, 76, 176, "#3a1610") + rect(400, 180, 60, 168, "#c98a3e") + rect(400, 180, 60, 168, "#ffe0a0", ' opacity="0.45"') + circle(450, 268, 4, "#3a1610") + path("M392 172H468", "none", ' stroke="#f0c36d" stroke-width="4"') +
      rect(0, 340, 560, 14, "#8d8a92") + rect(0, 354, 560, 46, "#35343f") + times(6, function (i) { return rect(14 + i * 100, 376, 50, 4, "#fff", ' opacity="0.5"'); }) + path("M96 354H362L392 400H66z", "#ffcf7a", ' opacity="0.22"') +
      // Street sign
      rect(516, 236, 6, 112, "#b9bcc6") + rect(462, 224, 92, 40, "#1b4fa0", ' rx="4" stroke="#fff" stroke-width="2.500"') + text(508, 239, 10, "#fff", L("PHỐ", "STREET")) + text(508, 257, 15.500, "#fff", "ĐỘI CẤN") +
      at(38, 348, path("M-17 0L-13 -26H13L17 0z", "#b5583a") + [-22, -8, 8, 22].map(function (x) { return line("M0 -26Q" + x / 2 + " -46 " + x + " -58", "#5fa05a", 7); }).join("")) +
      move("iw-ride", at(250, 392, path("M34 -40L112 -34L118 -2H70z", "#ffe9a8", ' opacity="0.25"') + wheel(-26) + wheel(30) + path("M-38 -24Q-30 -38 -6 -34L6 -22H16L24 -46L31 -43L26 -16H-14Q-26 -15 -38 -24z", "#3f86b8") + line("M-30 -36H-4", "#1d1d24", 6) + circle(31, -39, 4.5, "#ffe9a8") + line("M-10 -38L6 -26V-14", "#2a3350", 8) + path("M-20 -36Q-22 -60 -10 -64Q4 -62 2 -36z", "#d8574a") + line("M-4 -56L26 -46", "#d8574a", 6) + circle(-6, -73, 8.5, "#f0c9a0") + path("M-16 -72A10 10 0 0 1 4 -74z", "#fff")));
  }

  // 2. The roll. Each press is ten items, and never Shenhe.
  var GEAR = ["M-14 14L10 -10L16 -16L14 -8L-10 16zM-16 6L-6 16", "M-8 -18Q18 0 -8 18M-8 -18V18", "M-14 -12Q-6 -16 0 -11Q6 -16 14 -12V12Q6 8 0 13Q-6 8 -14 12zM0 -11V13", "M-13 17L6 -6M2 -14L16 -18L12 -4Q4 -2 2 -14z"];
  function wish() {
    return '<linearGradient id="iwSky" x2="0" y2="1"><stop stop-color="#131a44"/><stop offset="0.6" stop-color="#3a4d94"/><stop offset="1" stop-color="#8fb4e0"/></linearGradient><linearGradient id="iwTrail"><stop stop-color="var(--glow)" stop-opacity="0"/><stop offset="1" stop-color="var(--glow)"/></linearGradient><linearGradient id="iwFadeX"><stop offset="0.02" stop-color="#000"/><stop offset="0.3" stop-color="#fff"/></linearGradient><mask id="iwFade" maskUnits="userSpaceOnUse" x="280" y="10" width="250" height="330"><rect x="280" y="10" width="250" height="330" fill="url(#iwFadeX)"/></mask><clipPath id="iwScreen"><rect x="42" y="30" width="476" height="296" rx="14"/></clipPath>' +
      rect(0, 0, 560, 400, "#e2c9a4") + path("M0 40H560M0 130H560M0 220H560M0 310H560", "none", ' stroke="#d3b78e" stroke-width="3"') + rect(20, 14, 520, 328, "#1c1420", ' rx="30"') + '<g clip-path="url(#iwScreen)">' + rect(42, 30, 476, 296, "url(#iwSky)") +
      times(26, function (i) { return circle(50 + i * 131 % 460, 38 + i * 53 % 210, i % 3 ? 1.4 : 2.4, "#fff", ' class="iw-star" style="--d: ' + i % 6 * 0.5 + 's"'); }) +
      '<g class="iw-banner"><g mask="url(#iwFade)"><image class="iw-shenhe" href="assets/games/genshin/shenhe.webp" x="282" y="18" width="243" height="324"/></g>' + text(168, 142, 46, "#fff", "Shenhe") + times(5, function (i) { return at(112 + i * 28, 172, star(11, "#f0c36d")); }) + rect(92, 212, 152, 44, "#fff6e0", ' rx="22" stroke="#d9a94e" stroke-width="3"') + text(168, 241, 20, "#5a4a3a", L("Quay ×10", "Roll ×10")) + "</g>" +
      '<rect class="iw-dark" x="42" y="30" width="476" height="296" fill="#0b1030"/><g class="iw-meteor"><rect x="-230" y="-4" width="230" height="8" rx="4" fill="url(#iwTrail)"/><circle r="13" fill="#fff"/><circle r="26" fill="var(--glow)" opacity="0.45"/></g><circle class="iw-flash" cx="280" cy="178" r="60" fill="#fff"/><g class="iw-cards"></g></g>' +
      move("iw-paw", at(196, 262, path("M-22 22Q-30 -14 0 -16Q30 -14 22 22L42 150H-14z", "#a5d3ec") + path("M-15 84L36 84L46 150H-14z", "#24507d") + at(0, 6, paw("#e88fa0"), 1.15)));
  }
  function cards(best) {
    var lucky = best ? 7 : 3 + Math.floor(Math.random() * 6);
    return times(10, function (i) {
      var gold = best && i === lucky, purple = i === (best ? 2 : lucky);
      return at(96 + i % 5 * 92, i < 5 ? 106 : 250, '<g class="iw-card" style="--d: ' + (still ? 0 : i * 0.07) + 's">' + rect(-38, -62, 76, 124, gold ? "#c9862e" : purple ? "#7a55b0" : "#3f74a8", ' rx="8" stroke="' + (gold ? "#ffe9a8" : "#fff") + '" stroke-width="' + (gold ? 5 : 2) + '"') + rect(-32, -56, 64, 86, gold ? "#f7d48a" : purple ? "#a98ad6" : "#7fb0d8", ' rx="5"') +
        (gold ? at(0, -8, wolfHead(0), 0.8) : at(0, -14, line(GEAR[(i * 3 + lucky) % 4], "#fff", 5), 1.2)) + times(gold ? 5 : purple ? 4 : 3, function (n) { var all = gold ? 5 : purple ? 4 : 3; return at((n - (all - 1) / 2) * 13, 46, star(7, "#ffe08a")); }) + "</g>");
    });
  }
  // What he says after each roll; the last one is the five-star
  var REPLIES = [
    L("Mười món, không có Shenhe. Cậu ấy xin thêm lượt nữa.", "Ten items, no Shenhe. He asks for one more go."),
    L("Vẫn không có Shenhe. Lượt cuối, thề luôn.", "Still no Shenhe. Last one, promise."),
    L("Shenhe thì không ra, nhưng ra một người bạn 5 sao!", "No Shenhe, but one five-star friend!")
  ];

  /* ---------- Family: three rooms ---------- */

  // Someone at a desk, from the hips up. back and front: the hair behind and before the face
  function person(look, shirt, back, front) {
    return back + rect(-7, -80, 14, 14, "#e3b68c") + path("M-29 2V-46Q-27 -68 0 -70Q27 -68 29 -46V2z", shirt) + at(0, -99, circle(-25, 2, 5, "#e3b68c") + circle(25, 2, 5, "#e3b68c") + circle(0, 0, 25, "#f0c9a0") + front +
      at(look * 6, 0, move("iw-eyes", circle(-9, 2, 2.8, "#1d1d24") + circle(9, 2, 2.8, "#1d1d24")) + line("M-6 12Q0 17 6 12", "#8a3b2a", 2.5) + circle(-15, 9, 4, "#e88f7a", ' opacity="0.5"') + circle(15, 9, 4, "#e88f7a", ' opacity="0.5"')));
  }
  function sleeve(d, color) { var end = d.match(/(-?[\d.]+) (-?[\d.]+)$/); return line(d, color, 14) + circle(end[1], end[2], 8, "#f0c9a0"); }
  function books(x, y, list) { return list.map(function (b, i) { return rect(x + b[1], y - 15 * (i + 1), b[2], 14, b[0], ' rx="2"') + rect(x + b[1] + 8, y - 15 * (i + 1) + 5, 16, 4, "#fff", ' opacity="0.6"'); }).join(""); }
  function shelf(x, y, n, colors) { return times(n, function (i) { var h = 34 + i * 13 % 14; return rect(x + i * 15, y - h, 13, h, colors[i % colors.length], ' rx="1.500"') + rect(x + i * 15 + 3, y - h + 7, 7, 3, "#fff", ' opacity="0.55"'); }); }

  // Dad's study at night. Love keeps knocking while demand shifts on the blackboard
  function father() {
    var spines = ["#b3122b", "#e0a63c", "#3f86b8", "#efe3cf", "#3f7a5c"];
    return rect(0, 0, 560, 400, "#3a4a5c") + rect(0, 0, 560, 12, "#2a3644") +
      // A Đông Hồ pig on the wall: the woodblock prints come from Bắc Ninh
      rect(24, 48, 116, 92, "#6b3f1f") + rect(31, 55, 102, 78, "#f3dfb0") + path("M46 108Q42 78 74 76Q104 72 114 88L124 92L122 102L112 106Q108 116 98 114V122H90V114H66V122H58V113Q48 114 46 108z", "#c8452d") + circle(68, 95, 10, "#f3dfb0") + path("M68 85a5 5 0 0 1 0 10a5 5 0 0 0 0 10a10 10 0 0 1 0 -20z", "#2f5b46") + circle(94, 97, 8, "#f3dfb0") + path("M94 89a4 4 0 0 1 0 8a4 4 0 0 0 0 8a8 8 0 0 1 0 -16z", "#2f5b46") + circle(112, 91, 2, "#1d1d24") + line("M46 96Q36 94 40 86", "#c8452d", 3) + rect(38, 146, 88, 22, "#d9a94e", ' rx="3"') + text(82, 162, 14, "#3a1a0a", "Bắc Ninh") +
      // The blackboard: aggregate supply and demand
      rect(162, 34, 250, 166, "#8a5330", ' rx="4"') + rect(171, 43, 232, 148, "#24443a") + line("M196 58V174H384", "#e9f2ee", 3) + line("M220 164Q300 142 330 62", "#f0c36d", 4) + text(350, 72, 15, "#f0c36d", "AS") + line("M222 78L318 166", "#a5d3ec", 2.5, ' stroke-dasharray="3 7" opacity="0.7"') + move("iw-shift", line("M242 66L346 162", "#8fd3f0", 4) + text(364, 164, 15, "#8fd3f0", "AD")) + text(184, 66, 15, "#e9f2ee", "P") + text(394, 180, 15, "#e9f2ee", "Y") +
      rect(436, 96, 112, 224, "#6b3f24") + [150, 212, 274].map(function (y, i) { return rect(444, y - 50, 96, 50, "#3b2114") + shelf(447, y, i === 1 ? 4 : 6, spines.slice(i).concat(spines)); }).join("") +
      at(492, 52, circle(0, 0, 29, "#6b3f1f") + circle(0, 0, 23, "#fffdf8") + move("iw-hour", line("M0 0L9 6", "#1d1d24", 4) + circle(0, 0, 14, "none")) + move("iw-minute", line("M0 0V-18", "#b3122b", 2.5) + circle(0, 0, 18, "none")) + circle(0, 0, 3, "#1d1d24")) +
      path("M372 262L276 334H470z", "#ffe9a8", ' opacity="0.22"') + rect(0, 334, 560, 66, "#6b3f24") + rect(0, 326, 560, 14, "#8a5330") +
      at(222, 326, person(0, "#dfe8f2", "", path("M-26 -2Q-30 -31 0 -31Q30 -31 26 -2Q23 -15 14 -18Q-4 -14 -16 -18Q-23 -14 -26 -2z", "#4a4a52") + path("M-25 -2Q-26 -12 -20 -18L-18 -8zM25 -2Q26 -12 20 -18L18 -8z", "#8d8d96")) + path("M-8 -69L0 -60L8 -69L4 -30L0 -24L-4 -30z", "#8a0d1c") + at(0, -97, circle(-9, 0, 8, "none", ' stroke="#2a2a30" stroke-width="2.200"') + circle(9, 0, 8, "none", ' stroke="#2a2a30" stroke-width="2.200"') + line("M-1 0H1", "#2a2a30", 2.2)) + sleeve("M-26 -50Q-46 -26 -24 -6", "#c6d3e2") + move("iw-write", sleeve("M26 -50Q50 -30 40 -8", "#c6d3e2") + line("M42 0L54 -26", "#1d1d24", 4))) +
      path("M206 326L214 312H290L298 326z", "#fffdf8") + line("M224 318H256M222 322H250", "#b9b2a4", 2) + books(28, 326, [["#b3122b", 0, 104], ["#3f86b8", 8, 92], ["#e0a63c", -2, 98], ["#efe3cf", 10, 84], ["#3f7a5c", 4, 90], ["#8f6fc0", 12, 78]]) +
      line("M400 326V276L372 256", "#d9a94e", 5) + rect(382, 320, 36, 7, "#d9a94e", ' rx="3"') + path("M346 266Q352 240 378 244L392 262z", "#d0212f") + circle(366, 264, 7, "#fff6cf") +
      at(330, 236, move("iw-heart", path("M0 14Q-22 -2 -14 -13Q-6 -20 0 -9Q6 -20 14 -13Q22 -2 0 14z", "#ff6b81", ' stroke="#fff" stroke-width="2.500"')));
  }

  // Mom's office by the apron at Nội Bài
  function mother() {
    var hair = "#2a1c1a";
    return rect(0, 0, 560, 400, "#efe4d2") + '<clipPath id="iwApron"><rect x="26" y="28" width="508" height="222"/></clipPath><g clip-path="url(#iwApron)">' + rect(26, 28, 508, 222, "#a9d9ef") + path("M26 176q60 -34 130 -14t120 -10t130 6t128 -12V200H26z", "#8fbf9a") + move("iw-cloud", path("M96 84a15 15 0 0 1 9 -27a22 22 0 0 1 41 -2a16 16 0 0 1 14 29z", "#fff")) + path("M392 74a11 11 0 0 1 7 -20a16 16 0 0 1 30 -2a12 12 0 0 1 10 22z", "#fff", ' opacity="0.9"') +
      rect(26, 192, 508, 58, "#8f939c") + times(7, function (i) { return rect(36 + i * 76, 204, 40, 4, "#fff", ' opacity="0.7"'); }) +
      path("M462 196V112H484V196z", "#e6e2da") + path("M450 112L456 88H490L496 112z", "#37507f") + rect(452, 82, 42, 7, "#e6e2da") + rect(40, 142, 142, 58, "#d8dde6") + path("M34 144L111 120L188 144z", "#1b4f8a") + text(111, 164, 14, "#1b4f8a", "NỘI BÀI") + times(3, function (i) { return rect(52 + i * 42, 172, 34, 28, "#7d8796") + line("M" + (54 + i * 42) + " 181h30M" + (54 + i * 42) + " 190h30", "#a5adb9", 2); }) +
      move("iw-fly", at(318, 108, path("M-120 -30Q-130 -44 -112 -46H70Q116 -42 124 -22Q110 -6 60 -6H-70Q-104 -10 -120 -30z", "#fff") + path("M-112 -44L-138 -92H-112L-78 -46z", "#1b6f9c") + path("M-14 -20L-58 34H-28L38 -18z", "#cfd6e2") + path("M-118 -26H122Q112 -14 90 -10H-72Q-104 -12 -118 -26z", "#1b6f9c") + text(-20, -30, 13, "#1b6f9c", "CARGO") + path("M88 -38Q106 -34 112 -28H88z", "#37507f"), 0.72)) +
      move("iw-lift", at(300, 240, rect(26, -30, 30, 26, "#c08a4e") + path("M26 -17H56M41 -30V-4", "none", ' stroke="#8a5a2c" stroke-width="2.500"') + line("M22 -44V-2H56", "#3a3a42", 4) + path("M-24 -8V-26H-6L0 -44H14L20 -8z", "#f2b51d") + rect(2, -38, 11, 14, "#cfe6f2") + circle(-14, -5, 7, "#1d1d24") + circle(12, -5, 7, "#1d1d24"))) + "</g>" +
      path("M26 28H534V250H26zM280 28V250", "none", ' stroke="#fff" stroke-width="10"') + rect(16, 250, 528, 10, "#d3c4a8") +
      rect(0, 336, 560, 64, "#a8683f") + rect(0, 328, 560, 14, "#c98a54") +
      at(284, 326, person(0, "#8c2f5c", path("M-31 -58V-104Q-30 -134 0 -134Q30 -134 31 -104V-58Q24 -52 16 -58H-16Q-24 -52 -31 -58z", hair), path("M-26 2Q-31 -31 0 -31Q31 -31 26 2Q24 -12 4 -20Q-14 -8 -26 2z", hair)) + path("M-10 -69L0 -54L10 -69z", "#fff") + sleeve("M-26 -50Q-50 -30 -48 -8", "#74264c") + move("iw-press", sleeve("M26 -50Q56 -46 70 -34", "#74264c") + rect(61, -30, 18, 8, "#5a3420", ' rx="2"') + rect(66, -44, 8, 14, "#5a3420", ' rx="4"'))) +
      path("M326 328L334 314H392L400 328z", "#fffdf8") + move("iw-mark", at(362, 321, '<ellipse rx="13" ry="4.500" fill="none" stroke="#d0212f" stroke-width="2.500"/>')) + rect(416, 316, 74, 6, "#fffdf8") + rect(412, 322, 80, 6, "#e6dcc8") + rect(418, 310, 70, 6, "#f3ead8") +
      rect(122, 252, 108, 68, "#2a2f3c", ' rx="6"') + rect(166, 320, 20, 8, "#2a2f3c") + at(176, 286, line("M-22 8L22 -8M22 -8l-10 -2M22 -8l-6 8", "#8fd3f0", 4)) + cup(74, 326, "#3f86b8") + at(522, 328, path("M-15 0L-12 -22H12L15 0z", "#d9714a") + line("M0 -22Q-4 -44 -18 -50M0 -22Q2 -48 4 -62M0 -22Q8 -40 18 -46", "#5fa05a", 6));
  }

  // My sister in the law library
  function sister() {
    var law = ["#7a1f2b", "#24507d", "#c9963e", "#3f5f4a", "#efe3cf", "#5a3a6a"], hair = "#1d1d24";
    return rect(0, 0, 560, 400, "#4a2413") + [92, 164, 236].map(function (y, r) { return rect(16, y - 58, 528, 58, "#2f160b") + shelf(20 + r * 2, y, 34, r % 2 ? law.slice(2).concat(law) : law) + rect(10, y, 540, 10, "#7a4a2a"); }).join("") + [6, 190, 360, 544].map(function (x) { return rect(x, 20, 12, 306, "#6b3f24"); }).join("") + rect(0, 14, 560, 14, "#7a4a2a") +
      rect(0, 336, 560, 64, "#8a5330") + rect(0, 328, 560, 14, "#a8683f") +
      at(258, 326, person(0, "#f3c1cf", move("iw-pony", path("M18 -118Q52 -122 46 -82Q44 -62 34 -58Q36 -84 14 -100z", hair)) + path("M-28 -96Q-30 -132 0 -132Q30 -132 28 -96z", hair), path("M-26 2Q-31 -31 0 -31Q31 -31 26 2Q22 -13 12 -17Q6 -10 -6 -17Q-20 -12 -26 2z", hair) + circle(20, -20, 5, "#d0212f")) + sleeve("M-26 -50Q-48 -26 -34 -8", "#e39fb2") + sleeve("M26 -50Q48 -26 34 -8", "#e39fb2")) +
      path("M206 328Q232 310 258 322Q284 310 310 328z", "#fffdf8") + line("M258 322V328M220 322Q236 315 250 321M266 321Q280 315 296 322", "#b9b2a4", 2) +
      books(34, 328, [["#7a1f2b", 0, 118], ["#24507d", 8, 104], ["#3f5f4a", 2, 112]]) + move("iw-cap", at(92, 262, path("M-22 2V14Q0 26 22 14V2z", "#23233a") + path("M-44 -2L0 -20L44 -2L0 16z", "#2d2d4a") + line("M0 -2L32 6V22", "#f0c36d", 3) + circle(32, 24, 4, "#f0c36d"))) +
      // The scales
      at(432, 328, path("M-34 0Q-30 -14 0 -14Q30 -14 34 0z", "#c9963e") + rect(-5, -148, 10, 138, "#d9a94e") + circle(0, -154, 9, "#f0c36d") + at(0, -138, move("iw-tilt", line("M-66 0H66", "#f0c36d", 7) + [-66, 66].map(function (x) { return line("M" + x + " 0L" + (x - 24) + " 52M" + x + " 0L" + (x + 24) + " 52", "#f0c36d", 2) + path("M" + (x - 28) + " 52H" + (x + 28) + "Q" + (x + 20) + " 70 " + x + " 70Q" + (x - 20) + " 70 " + (x - 28) + " 52z", "#d9a94e"); }).join("")))) +
      // From the Conan days
      at(338, 316, circle(0, 0, 13, "#cfe6f2", ' stroke="#3a3a42" stroke-width="4" opacity="0.95"') + line("M10 9L22 14", "#3a3a42", 6));
  }

  // name: [drawing, caption, description for people who cannot see it]
  var SCENES = {
    father: [father, L("Phòng làm việc của bố", "Dad’s study"), L("Tranh vẽ: bố viết sách bên đèn bàn, sau lưng là bảng vẽ đường AS và AD, trên tường treo tranh lợn Đông Hồ, một trái tim đang bay lên", "Drawing: Dad writing by a desk lamp in front of a blackboard with AS and AD curves, a Đông Hồ pig print on the wall and a heart floating up")],
    mother: [mother, L("Văn phòng của mẹ", "Mom’s office"), L("Tranh vẽ: mẹ đóng dấu giấy tờ bên bàn làm việc, ngoài cửa sổ là máy bay chở hàng cất cánh ở Nội Bài", "Drawing: Mom stamping papers at a desk while a cargo plane takes off from Nội Bài outside the window")],
    sister: [sister, L("Góc thư viện của em gái", "My sister’s corner of the library"), L("Tranh vẽ: em gái đọc sách trong thư viện luật, trên bàn có cán cân công lý, mũ tốt nghiệp và kính lúp", "Drawing: my sister reading in a law library, with the scales of justice, a graduation cap and a magnifying glass on the table")],
    corridor: [corridor, L("Đang chơi thì có người sà lại", "Someone comes over"), L("Tranh vẽ: Minh ngồi chơi game trên điện thoại ở hành lang RMIT, một chú sói xanh mặc áo hoodie tò mò bước tới", "Drawing: Minh plays on a phone in a corridor at RMIT while a curious blue wolf in a hoodie walks over")],
    wish: [wish, L("Đến lượt BSIcewolf thử vận may", "BSIcewolf tries his luck"), L("Tranh vẽ: màn hình điện thoại có hình Shenhe, một bàn chân sói đang bấm nút quay", "Drawing: a phone screen showing Shenhe, with a wolf’s paw pressing the roll button")],
    breaks: [breaks, L("Khác lớp, chung giờ nghỉ", "Different classes, same breaks"), L("Tranh vẽ: hai thời khóa biểu không trùng môn nào, chỉ trùng giờ nghỉ, và hai người bạn cụng tay ngoài sảnh", "Drawing: two timetables that share only their breaks, and two friends bumping fists in the hall")],
    cafe: [cafe, L("Bàn của khách quen", "The regular’s table"), L("Tranh vẽ: Minh và chú sói ngồi uống cà phê, trên bàn là thẻ tích điểm đóng dấu chân sói", "Drawing: Minh and the wolf having coffee, with a loyalty card full of paw stamps on the table")],
    online: [online, L("Hai thành phố, một khung chat", "Two cities, one chat"), L("Tranh vẽ: Minh ở Hà Nội bên Tháp Rùa, chú sói ở TP.HCM bên Landmark 81, tin nhắn bay qua lại", "Drawing: Minh in Hanoi by the Turtle Tower, the wolf in Ho Chi Minh City by Landmark 81, messages flying between them")],
    "doi-can": [doiCan, L("Một tối ở Đội Cấn", "An evening on Đội Cấn"), L("Tranh vẽ: buổi tối trên phố Đội Cấn, Minh và chú sói ngồi sau ô cửa kính sáng đèn của quán cà phê", "Drawing: evening on Đội Cấn Street, Minh and the wolf behind the lit window of a café")]
  };

  /* ---------- In the page ---------- */

  var watcher = still ? null : new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (e.intersectionRatio >= 0.35) e.target.classList.add("on");
      else if (!e.isIntersecting) e.target.classList.remove("on");
    });
  }, { threshold: [0, 0.35] });

  document.querySelectorAll("[data-scene]").forEach(function (box) {
    var name = box.dataset.scene, scene = SCENES[name];
    box.setAttribute("translate", "no");
    box.innerHTML = '<figure class="iw-print">' + frame(scene[0](), scene[2]) + "<figcaption>" + scene[1] + "</figcaption>" +
      (name === "wish" ? '<div class="iw-roll"><button type="button" data-iw="roll">' + L("Để BSIcewolf quay", "Let BSIcewolf roll") + '</button><p aria-live="polite">' + L("Dựng lại cho vui thôi, không tốn nguyên thạch nào.", "Just a re-enactment. No primogems were spent.") + "</p></div>" : "") + "</figure>";
    if (watcher) { box.classList.add("iw-live"); watcher.observe(box); }
  });

  var rolls = 0, busy = false;
  document.addEventListener("click", function (e) {
    var button = e.target.closest('[data-iw="roll"]');
    if (!button || busy) return;
    var box = button.closest("[data-scene]"), svg = box.querySelector("svg"), turn = rolls++ % REPLIES.length, best = turn === REPLIES.length - 1;
    busy = true;
    button.setAttribute("aria-disabled", "true");
    box.querySelector(".iw-roll p").textContent = "";
    svg.classList.remove("open");
    svg.style.setProperty("--glow", best ? "#ffc94d" : "#b58af0");
    svg.classList.add("rolling");
    setTimeout(function () {
      box.querySelector(".iw-cards").innerHTML = cards(best);
      svg.classList.remove("rolling");
      svg.classList.add("open");
      box.querySelector(".iw-roll p").textContent = REPLIES[turn];
      button.textContent = best ? L("Quay lại từ đầu", "Start over") : L("Quay thêm lượt nữa", "Roll again");
      button.removeAttribute("aria-disabled");
      busy = false;
    }, still ? 0 : 1700);
  });
})();
