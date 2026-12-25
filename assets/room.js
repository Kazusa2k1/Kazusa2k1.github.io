// Room page: a drawing of Minh's real room. Click a figure, a poster or a book to turn it around and read about it.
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
  function arm(side, pose, color) {
    var d = ARMS[pose], end = d.match(/(-?\d+) (-?\d+)$/);
    return at(0, 0, line("M-11 -70" + d, color, 6.5) + circle(end[1], end[2], 3.6, SKIN), side > 0 ? "scale(-1 1)" : "");
  }

  // Hair that hangs behind the face; 0,0 is the neck and the middle of the head is 0,-18
  var HAIR = {
    bob: function (c) { return path("M-20 -22Q-27 2 -18 7H18Q27 2 20 -22z", c); },
    long: function (c, tip) { return path("M-19 -22Q-31 14 -25 40Q-12 48 0 41Q12 48 25 40Q31 14 19 -22z", c) + (tip ? path("M-27 24Q-28 34 -25 40Q-12 48 0 41Q12 48 25 40Q28 34 27 24Q12 34 0 28Q-12 34 -27 24z", tip) : ""); },
    twin: function (c, tip) { return both(function (s) { return path("M" + s * 14 + " -32Q" + s * 42 + " -30 " + s * 35 + " 26Q" + s * 32 + " 38 " + s * 26 + " 26Q" + s * 30 + " -8 " + s * 13 + " -18z", c) + (tip ? path("M" + s * 36 + " 10Q" + s * 36 + " 34 " + s * 30 + " 32Q" + s * 26 + " 30 " + s * 28 + " 10z", tip) : ""); }) + HAIR.bob(c); },
    braid: function (c) { return HAIR.bob(c) + both(function (s) { return circle(s * 15, -33, 8, c); }) + line("M19 -30Q38 0 31 28T35 72", c, 6) + line("M19 -30Q38 0 31 28T35 72", "#fff", 1.5, ' opacity="0.35" stroke-dasharray="1 7"'); }
  };
  function head(f, back) {
    var hair = f.hair, eye = f.eye || DARK;
    if (back) return circle(0, -18, 19, hair) + HAIR[f.style || "long"](hair, f.tip) + line("M0 -35V-14", "#000", 1.5, ' opacity="0.15"') + (f.on ? f.on(true) : "");
    return rect(-3, -4, 6, 8, "#eebf9c") + circle(0, -18, 17, SKIN) +
      both(function (s) { return oval(s * 7, -15, 2.7, 4, eye) + circle(s * 7 + 1, -16.500, 1.1, "#fff") + oval(s * 11, -9, 3, 1.8, "#f08f80", ' opacity="0.55"'); }) + line("M-2.500 -7Q0 -5 2.500 -7", "#a34a3c", 1.5) +
      path("M-18.500 -14Q-23 -38 0 -38Q23 -38 18.500 -14Q15 -22 12 -26Q10 -21 5 -21Q3 -25 1 -28Q-1 -21 -6 -21Q-10 -22 -11 -26Q-15 -22 -18.500 -14z", hair) +
      (f.cover ? path("M1 -33Q22 -34 18.500 -4Q10 -1 3 -7Q-1 -20 1 -33z", hair) : "") + (f.on ? f.on(false) : "");
  }

  function person(f, back) {
    var pose = f.pose || ["down", "down"], sleeve = f.sleeve || SKIN, leg = f.leg || SKIN, shoe = f.shoe || DARK, body = f.wear(back), behind = f.behind ? f.behind(back) : "";
    var arms = arm(back ? 1 : -1, pose[0], sleeve) + arm(back ? -1 : 1, pose[1], sleeve);
    var legs = f.sit ? both(function (s) { return line("M" + s * 5 + " -44L" + s * 14 + " -52L" + s * 16 + " -31", leg, 7.5) + oval(s * 17, -28, 6, 4, shoe); }) : both(function (s) { return line("M" + s * 5 + " -42V-6", leg, 7) + oval(s * 6, -3, 5.5, 3.6, shoe); });
    var size = f.big ? "scale(" + f.big + ")" : "", face = at(0, -74, head(f, back), size), hair = at(0, -74, HAIR[f.style || "long"](f.hair, f.tip), size);
    var all = back ? legs + arms + body + behind + (f.hold ? f.hold(true) : "") + face : behind + hair + (f.sit ? body + legs : legs + body) + (f.hold ? f.hold(false) : "") + arms + face;
    return f.sit ? at(0, 26, all) : all;
  }
  function stand(f) { return oval(0, 3, 27, 7, "#000", ' opacity="0.25"') + oval(0, 1, 26, 6.500, f.base || "#d9d6de") + oval(0, -1, 26, 6, "#fff", ' opacity="0.25"'); }

  // Things worn on the head. fn(back)
  function ears(color, inner) { return function (back) { return both(function (s) { return path("M" + s * 5 + " -35L" + s * 15 + " -52L" + s * 19 + " -28z", color) + (back ? "" : path("M" + s * 10 + " -36L" + s * 14.500 + " -46L" + s * 16 + " -32z", inner)); }); }; }
  function beret(color) { return function () { return path("M-21 -30Q-20 -46 2 -46Q24 -45 20 -29Q0 -36 -21 -30z", color) + circle(2, -46, 2.5, color); }; }
  function ribbons(color) { return function () { return both(function (s) { return at(s * 16, -34, path("M0 0l-8 -6v11zM0 0l8 -6v11z", color)); }); }; }
  function flower(x, y, r, color) { return at(x, y, times(5, function (i) { return oval(0, -r * 0.7, r * 0.42, r * 0.62, color, ' transform="rotate(' + i * 72 + ')"'); }) + circle(0, 0, r * 0.28, "#f0c36d")); }
  function mix() { var list = arguments; return function (back) { return Array.from(list).map(function (f) { return f(back); }).join(""); }; }

  /* ---------- The collection ---------- */

  var SITE = { anime: L("anime mình thích", "my favorite anime"), manga: L("manga mình thích", "my favorite manga"), ln: L("light novel mình thích", "my favorite light novels"), who: L("hồ sơ nhân vật", "the character profile"), game: L("trang Genshin", "the Genshin page"), fgo: L("trang FGO", "the FGO page"), wolf: L("chuyện của BSIcewolf", "BSIcewolf’s story") };
  var OSHI = ["interests.html#manga/mal-manga-126146", SITE.manga], DAL = ["interests.html#light-novels/mal-manga-37523", SITE.ln], GI = ["interests.html#genshin", SITE.game], SAKI = ["interests.html#light-novels/mal-manga-133352", SITE.ln], WOLF = ["interests.html#light-novels/mal-manga-9115", SITE.ln];
  function who(id) { return ["interests.html#character=" + id, SITE.who]; }
  var LYCO = "Lycoris Recoil", ANGEL = "The Angel Next Door Spoils Me Rotten";
  var CHISATO = "#f3dda0", KURUMI = "#1d1720", KANA = "#a8202f";
  var kanaHair = { hair: KANA, style: "bob", eye: "#c23a48" };
  function kana(more) { return Object.assign({}, kanaHair, more); }

  // id, name, from: the title, note, go: [page, its name] on this site, x and y: the feet (figures) or the middle of the lower edge (books), or the corner (posters).
  // Optional: year: 2025, and story: L("…", "…"), Minh's own memory of it. Both show on the card as soon as they are filled in.
  var FIGURES = [
    { id: "ai-pink", name: "Hoshino Ai", from: "Oshi no Ko", x: 716, y: 588, go: OSHI, note: L("Gương mặt trung tâm của nhóm nhạc B-Komachi, với đôi mắt có sao.", "The center of the idol group B-Komachi, with stars in her eyes."),
      art: { hair: "#4a2f7a", tip: "#7a4fb8", eye: "#c23a8a", pose: ["up", "up"], sleeve: "#e0344f", leg: "#c8233f", shoe: "#c8233f", base: "#b888d8", wear: function () { return dress("#f28fb0", -34, 27) + path("M-10 -75H10L12 -52H-12z", "#d9304a") + bow(-68, "#ffd23f"); }, on: ribbons("#d9304a") } },
    { id: "ai-red", name: "Hoshino Ai", from: "Oshi no Ko", x: 768, y: 588, go: OSHI, note: L("Cũng là Ai, lần này trong váy đỏ và đang tạo dáng cho fan.", "Ai again, in a red skirt this time and posing for the fans."),
      art: { hair: "#4a2f7a", tip: "#7a4fb8", eye: "#c23a8a", pose: ["cheek", "hip"], shoe: "#fff", base: "#f3a8c0", wear: function () { return top("#fff") + skirt("#e2354e", -32, 24) + belt(DARK); }, on: function () { return at(-16, -32, path("M0 0l-8 -6v11zM0 0l8 -6v11z", "#5b8fe0")); } } },
    { id: "kana-apron", name: "Arima Kana", from: "Oshi no Ko", x: 820, y: 588, go: who("kana-arima"), note: L("Cựu sao nhí khóc được chỉ trong mười giây. Đây là bản đeo tạp dề vàng.", "The former child star who can cry in ten seconds. This is the one in a yellow apron."),
      art: kana({ pose: ["out", "front"], leg: DARK, base: "#f0c36d", wear: function (back) { return dress("#fff3d8", -36, 20) + (back ? bow(-54, "#e9b23a") : path("M-8 -68H8L15 -38H-15z", "#f3bf3f") + rect(-6, -50, 12, 8, "#5f9c57")); }, on: beret("#fff") }) },
    { id: "kana-beret", name: "Arima Kana", from: "Oshi no Ko", x: 870, y: 588, go: who("kana-arima"), note: L("Mũ nồi trắng, váy đỏ: Kana trong bộ đồ đi chơi.", "White beret, red skirt: Kana dressed for a day out."),
      art: kana({ pose: ["cheek", "down"], sleeve: "#5b3a2c", leg: DARK, base: "#c8233f", wear: function () { return top("#5b3a2c") + skirt("#c8233f", -34, 20); }, on: beret("#f7f1e6") }) },
    { id: "kana-white", name: "Arima Kana", from: "Oshi no Ko", x: 922, y: 588, go: who("kana-arima"), note: L("Kana trong váy trắng dài, trang trọng nhất trong ba bản đứng trên kệ này.", "Kana in a long white dress, the most formal of the three on this shelf."),
      art: kana({ pose: ["out", "down"], base: "#e9e4ee", wear: function () { return dress("#fbf8ff", -5, 25) + belt("#e3dcec") + bow(-53, "#d9d0e6"); } }) },
    { id: "elaina", name: "Elaina", from: "Wandering Witch: The Journey of Elaina", x: 980, y: 588, note: L("Phù thủy Tro tàn, đi hết đất nước này tới đất nước khác và ghi lại mọi chuyện.", "The Ashen Witch, who travels from country to country and writes it all down."),
      art: { hair: "#dcdbe6", eye: "#5b7fc4", pose: ["cheek", "down"], sleeve: "#2f3346", shoe: "#2a3f7a", wear: function (back) { return (back ? "" : top("#fff") + skirt("#a8202f", -26, 20) + bow(-70, "#c8a24a")) + coat("#2f3346", -18, 27, back); } } },
    { id: "holo", name: "Holo", from: "Spice and Wolf", x: 634, y: 733, go: WOLF, note: L("Sói hiền từ Yoitsu: thông thái, thích trêu người và mê táo.", "The wise wolf of Yoitsu: clever, teasing and very fond of apples."),
      art: { hair: "#a8683a", eye: "#c2502c", pose: ["front", "hip"], sleeve: "#3a4256", base: "#b7ada0", behind: function () { return path("M8 -44Q42 -44 38 -18Q36 -6 26 -8Q30 -24 6 -36z", "#a8683a") + path("M38 -18Q36 -6 26 -8Q29 -14 29 -18z", "#fff"); }, wear: function () { return dress("#3a4256", -14, 21) + skirt("#b04a44", -36, 16) + belt("#e6d6bd"); }, on: ears("#a8683a", "#f6e3cf") } },
    { id: "chisato-red", name: "Nishikigi Chisato", from: LYCO, x: 692, y: 733, note: L("Chisato bỏ đồng phục để mặc váy đỏ dự tiệc. Takina váy đỏ đang đứng trên bậu cửa sổ.", "Chisato out of uniform, in a red party dress. Takina, in red as well, is on the window sill."),
      art: { hair: CHISATO, eye: "#c2402f", pose: ["front", "front"], leg: DARK, base: "#4a2c1a", wear: function () { return dress("#b81f3a", -34, 23) + belt("#8a1228"); }, on: function () { return at(-16, -28, path("M0 0l-7 -5v10zM0 0l7 -5v10z", "#d0212f")); } } },
    { id: "mahiru-braid", name: "Shiina Mahiru", from: ANGEL, x: 752, y: 733, note: L("Bản bím tóc tím dài chấm đế, váy xanh. Cô bạn nhà bên được cả trường gọi là “thiên sứ”.", "The one with a purple braid down to the stand and a blue dress. The girl next door is known at school as “the angel”."),
      art: { hair: "#4b3a7c", style: "braid", eye: "#7a5fc0", pose: ["hip", "out"], base: "#1f3fa0", wear: function (back) { return top("#eef3fb") + skirt("#2b4f86", -30, 22) + (back ? "" : path("M-8 -75H-4V-52H-8zM4 -75H8V-52H4z", "#2b4f86")) + circle(-7, -40, 2.5, "#6fc0f0") + circle(8, -38, 2.5, "#6fc0f0"); } } },
    { id: "mahiru-bear", name: "Shiina Mahiru", from: ANGEL, x: 490, y: 636, note: L("Ngồi nghỉ trên gối, bên cạnh là một bé gấu bông.", "Taking a rest on a pillow, with a teddy bear beside her."),
      art: { hair: "#e6dcbc", style: "twin", eye: "#c79a4a", sit: true, pose: ["front", "front"], leg: "#2b3f6e", shoe: "#2b3f6e", base: "#f3f3f7", wear: function () { return dress("#2b3f6e", -38, 20) + bow(-66, "#9fc4ee"); }, behind: function () { return rect(-28, -66, 56, 38, "#fff", ' rx="9"'); }, hold: function () { return at(33, -36, circle(0, 0, 8, "#c58a55") + circle(0, -12, 6.500, "#c58a55") + circle(-5, -17, 2.6, "#a86f3f") + circle(5, -17, 2.6, "#a86f3f") + circle(-2, -13, 1, DARK) + circle(2, -13, 1, DARK) + path("M0 -5l-5 -3v6zM0 -5l5 -3v6z", "#4a78c4")); } } },
    { id: "mio", name: "Takamiya Mio", from: "Date A Live", x: 1128, y: 488, go: DAL, note: L("Nhân vật giữ bí mật lớn nhất của Date A Live, ở đây đeo tai mèo và mặc váy trắng.", "The one who holds the biggest secret in Date A Live, here with cat ears and a white dress."),
      art: { hair: "#a9b2dc", eye: "#7a8fd0", pose: ["out", "up"], shoe: SKIN, base: "#f3f3f7", wear: function () { return dress("#fdfdff", -36, 25) + rect(-11, -75, 22, 9, "#bfe0f2", ' rx="3"') + bow(-66, "#6fc0d8"); }, on: ears("#a9b2dc", "#fff") } },
    { id: "takina", name: "Inoue Takina", from: LYCO, x: 1206, y: 488, note: L("Đồng đội nghiêm túc của Chisato ở quán LycoReco, trong váy đỏ dự tiệc.", "Chisato’s serious partner at Café LycoReco, in a red party dress."),
      art: { hair: "#1f1a26", style: "twin", eye: "#6a4f9c", pose: ["down", "down"], base: "#e6e2ea", wear: function () { return path("M-9 -75H9L11 -53L16 -38L27 -14L6 -32L-15 -36L-11 -53z", "#d0212f"); }, hold: function () { return rect(14, -48, 11, 8, "#3f56b0", ' rx="2"'); } } },
    { id: "keqing", name: "Keqing", from: "Genshin Impact", x: 1112, y: 648, go: GI, note: L("Sao Ngọc Hành trong Thất Tinh Liyue: làm nhiều, tin vào sức người hơn thần thánh.", "The Yuheng of the Liyue Qixing: hard-working, and more sure of people than of gods."),
      art: { hair: "#9a7cc8", style: "twin", tip: "#c79ae0", eye: "#a04fb8", pose: ["hip", "down"], sleeve: "#3a2c40", base: "#6b5a7a", wear: function () { return dress("#3a2c40", -4, 24) + path("M-6 -53H6L10 -6H-4z", "#6b4f8c") + belt("#d9b45a"); }, on: function () { return both(function (s) { return path("M" + s * 8 + " -35L" + s * 17 + " -48L" + s * 19 + " -30z", "#9a7cc8"); }); } } },
    { id: "miyabi", name: "Hoshimi Miyabi", from: "Zenless Zone Zero", x: 1170, y: 648, note: L("Trưởng Section 6 với đôi tai cáo dễ nhầm thành tai mèo. Bản này đổi kiếm lấy đàn keytar.", "The chief of Section 6, with fox ears that are easily taken for cat ears. Here she swaps her sword for a keytar."),
      art: { hair: "#22222e", eye: "#c2402f", pose: ["front", "front"], sleeve: "#1f8a94", leg: "#33304a", shoe: "#f3f3f7", base: "#22222a", wear: function () { return top("#1f8a94") + times(3, function (i) { return rect(-11, -70 + i * 8, 22, 3, "#17323c"); }) + path("M-12 -46H12L14 -10H1L0 -34L-1 -10H-14z", "#33304a"); }, hold: function (back) { return back ? line("M-10 -72L10 -48", "#8fd3f0", 3) : line("M-9 -74L20 -50", "#8fd3f0", 3) + at(0, -48, rect(-29, -7, 58, 14, "#f7f7fa", ' rx="3"') + times(8, function (i) { return rect(-24 + i * 6, -6, 3, 8, DARK); }), "rotate(-9)"); }, on: ears("#22222e", "#5a5a72") } },
    { id: "shenhe", name: "Shenhe", from: "Genshin Impact", x: 1238, y: 648, go: ["acqua.html#bsicewolf", SITE.wolf], note: L("Bản bông mềm của đệ tử Lưu Vân Tá Phong Chân Quân.", "A soft plush of Cloud Retainer’s disciple."), story: L("Hồi trước mình nhờ BSIcewolf quay hộ Shenhe trong game mà không ra.", "I once let BSIcewolf roll for Shenhe for me in the game. We did not get her."),
      art: { hair: "#cfd9ea", style: "bob", eye: "#6fa8d8", big: 1.75, cover: true, sleeve: "#e9edf5", leg: "#3a4056", shoe: "#22222e", base: "#c9b79c", wear: function () { return top("#e9edf5") + rect(-13, -56, 26, 18, "#3a4056", ' rx="3"') + both(function (s) { return path("M" + s * 11 + " -54l" + s * 5 + " 3v9l" + s * -5 + " -3z", "#d0212f"); }); } } },
    { id: "hu-tao", name: "Hu Tao", from: "Genshin Impact", x: 1304, y: 648, go: ["interests/games/genshin/hutao.html", L("bài viết về Hu Tao", "my Hu Tao story")], note: L("Đường chủ đời thứ 77 của Vãng Sinh Đường, ngồi trên tảng đá với chiếc mũ đen.", "The 77th director of the Wangsheng Funeral Parlor, on a rock in her black hat."),
      art: { hair: "#4a2c2a", style: "twin", tip: "#a83232", eye: "#d0412f", sit: true, pose: ["cheek", "hip"], sleeve: "#2e1f22", leg: SKIN, shoe: "#f3ede6", base: "#c9a24a", behind: function () { return path("M-26 -28Q-24 -48 -6 -46Q18 -52 26 -28z", "#5a6a7c"); }, wear: function () { return dress("#2e1f22", -40, 17) + belt("#c8233f"); }, on: function () { return path("M-22 -31Q0 -42 22 -31L20 -26Q0 -34 -20 -26z", "#22161a") + path("M-15 -34L-13 -51H13L15 -34Q0 -40 -15 -34z", "#33211f") + flower(13, -39, 6, "#d0302f"); } } },
    { id: "ganyu", name: "Ganyu", from: "Genshin Impact", x: 1358, y: 648, go: GI, note: L("Thư ký của Thất Tinh Liyue, mang nửa dòng máu kỳ lân và làm việc không biết mệt.", "Secretary to the Liyue Qixing, half qilin and never off duty."),
      art: { hair: "#7cc0ea", eye: "#8f6fd0", pose: ["front", "out"], sleeve: "#f3f3fa", leg: "#2a2436", base: "#e6ecf5", wear: function (back) { return dress("#f6f8ff", -8, 27) + path("M-7 -70H7L6 -46H-6z", back ? "#e3e8f5" : "#2a2436") + belt("#c8403f"); }, on: function () { return both(function (s) { return line("M" + s * 9 + " -36Q" + s * 24 + " -42 " + s * 20 + " -27", "#33202e", 5); }); } } },
    { id: "makima", name: "Makima", from: "Chainsaw Man", x: 1408, y: 648, go: who("makima"), note: L("Thợ săn quỷ của Công an. Nói càng nhẹ càng đáng sợ.", "A Public Safety devil hunter. The softer she speaks, the more frightening she is."),
      art: { hair: "#c8705c", eye: "#d9a03a", pose: ["front", "down"], sleeve: "#24202a", leg: "#24202a", base: "#6b4a3a", wear: function (back) { return top("#fff") + rect(-12, -46, 24, 8, "#24202a") + (back ? "" : line("M0 -73V-52", "#17141c", 4)) + coat("#24202a", -14, 24, back); } } },
    { id: "senjougahara", name: "Senjougahara Hitagi", from: "Monogatari", x: 176, y: 966, go: who("hitagi-senjougahara"), note: L("Ngồi buộc giày trên một cuốn sách. Đồ văn phòng phẩm trong tay cô ấy là vũ khí.", "Sitting on a book, seeing to her shoe. In her hands, stationery is a weapon."),
      art: { hair: "#5a3f7a", eye: "#6a5fc0", sit: true, pose: ["cheek", "front"], sleeve: "#c25a9c", leg: "#2a2430", shoe: "#1d1720", base: "#5b5f68", wear: function () { return top("#c25a9c") + skirt("#3f4a78", -40, 17); }, hold: function (back) { return back ? "" : line("M-17 -78L-30 -86", "#d9dde6", 2.5); } } },
    { id: "sumi", name: "Sakurasawa Sumi", from: "Rent-a-Girlfriend", x: 254, y: 980, go: who("sumi-sakurasawa"), note: L("Cô bạn gái cho thuê rất nhút nhát, xách chiếc túi xanh lá.", "The very shy rental girlfriend, carrying a green bag."),
      art: { hair: "#e8806f", style: "bob", eye: "#4f9c7c", pose: ["front", "down"], sleeve: "#f4f1ec", leg: "#f4f1ec", shoe: "#6b3f2a", wear: function () { return top("#f4f1ec") + skirt("#8f2438", -32, 18); }, hold: function () { return line("M-4 -53q-6 6 -7 14M-4 -53q6 6 5 14", "#3f8a3f", 2) + rect(-13, -40, 16, 14, "#5fb84f", ' rx="2"'); } } },
    { id: "shiki", name: "Ryougi Shiki", from: "Kara no Kyoukai", x: 238, y: 872, go: ["interests.html#anime/mal-5205", SITE.anime], note: L("Đôi mắt của cô nhìn thấy đường chết của mọi vật. Bản này mặc kimono trắng.", "Her eyes see the lines of death in all things. This one wears a white kimono."),
      art: { hair: "#1d1a22", style: "bob", eye: "#5f8fe0", pose: ["down", "out"], sleeve: "#f1eee8", base: "#8c2a2a", wear: function (back) { return path("M-11 -75H11L13 -52L22 -4H-22L-13 -52z", "#f6f3ec") + (back ? rect(-10, -62, 20, 14, "#2f4a86", ' rx="2"') : line("M-6 -75L2 -58M6 -75L-3 -58", "#c9c2b4", 2)) + rect(-13, -58, 26, 9, "#2f4a86") + path("M-28 -62h14v18h-10zM28 -68h-14v20h10z", "#f1eee8"); } } },
    { id: "chisato", name: "Nishikigi Chisato", from: LYCO, x: 776, y: 968, note: L("Đặc vụ kiêm nhân viên quán LycoReco. Cô chỉ dùng đạn không gây chết người.", "An agent who also works at Café LycoReco. She only fires non-lethal rounds."),
      art: { hair: CHISATO, style: "bob", eye: "#c2402f", pose: ["up", "hip"], sleeve: "#a8202f", leg: DARK, shoe: "#6b3f2a", base: "#24202a", wear: function () { return dress("#a8202f", -34, 19) + belt("#5b1420") + bow(-70, "#2f4f96"); }, hold: function (back) { return at(back ? 20 : -20, -101, path("M-3 0V-10H11V-6H3V0z", "#22222a"), back ? "scale(-1 1)" : "scale(-1 1)"); }, on: function () { return at(17, -28, path("M0 0l-7 -5v10zM0 0l7 -5v10z", "#d0212f")); } } },
    { id: "kurumi-black", name: "Tokisaki Kurumi", from: "Date A Live", x: 900, y: 964, go: DAL, note: L("Tinh linh điều khiển thời gian. Mắt trái của cô là một mặt đồng hồ.", "The Spirit who controls time. Her left eye is a clock face."),
      art: { hair: KURUMI, style: "twin", eye: "#c23a3a", pose: ["out", "hip"], sleeve: "#2c2834", leg: "#2c2834", base: "#1d1a22", wear: function () { return dress("#2c2834", -24, 32) + path("M-30 -27Q-20 -20 -10 -26T10 -26T30 -27L32 -22Q0 -12 -32 -22z", "#8fa4c4") + bow(-68, "#d9dde6"); }, on: function (back) { return ribbons("#c8233f")() + (back ? "" : circle(7, -15, 4.200, "#e9b23a") + line("M7 -15V-18M7 -15H9", DARK, 1)); } } },
    { id: "kurumi-red", name: "Tokisaki Kurumi", from: "Date A Live", x: 968, y: 984, go: DAL, note: L("Kurumi trong kimono đỏ viền ren, nơ vàng.", "Kurumi in a red, lace-trimmed kimono with a yellow bow."),
      art: { hair: KURUMI, style: "twin", eye: "#c23a3a", pose: ["cheek", "down"], sleeve: "#b81f2a", leg: "#e6e2ea", base: "#4a4038", wear: function () { return dress("#b81f2a", -28, 26) + path("M-24 -32Q0 -22 24 -32L26 -27Q0 -16 -26 -27z", "#1d1720") + belt("#1d1720") + bow(-52, "#f0c93f"); }, on: function (back) { return flower(-15, -32, 7, "#d0302f") + (back ? "" : circle(7, -15, 4.200, "#e9b23a") + line("M7 -15V-18M7 -15H9", DARK, 1)); } } }
  ];

  var POSTERS = [
    { id: "raiden", name: "Raiden Shogun", from: "Genshin Impact", x: 312, y: 326, w: 106, h: 156, go: GI, back: ["#8fb8dc", "#d9b8e0"], note: L("Lôi Thần của Inazuma, mặc kimono và cài mặt nạ cáo.", "The Electro Archon of Inazuma, in a kimono with a fox mask."),
      art: { hair: "#5a4490", tip: "#8f6fd0", eye: "#8a5fd0", sleeve: "#c9b8ea", pose: ["front", "down"], wear: function () { return dress("#c9b8ea", -4, 24) + belt("#a82f5a"); }, on: function () { return at(15, -34, path("M-8 4L-8 -9L-3 -4H3L8 -9V4Q0 12 -8 4z", "#fff") + line("M-4 1h2M2 1h2", "#c8233f", 1.6)); } } },
    { id: "saki", name: "Ayase Saki", from: "Days with My Stepsister", x: 522, y: 146, w: 98, h: 216, go: SAKI, back: ["#24405c", "#8fb0c8"], snow: true, note: L("Saki giữa trời tuyết, khăn đỏ và áo khoác dài. Bộ truyện nằm ngay trên kệ gỗ.", "Saki in the snow, in a red scarf and a long coat. The novels are just below, on the wooden shelf."),
      art: { hair: "#e3b072", eye: "#7a6fc0", sleeve: "#9fb0c4", pose: ["down", "down"], leg: DARK, wear: function () { return dress(DARK, -8, 17) + path("M-12 -75H12L18 -22H-18z", "#9fb0c4") + line("M0 -70V-24", "#6f8094", 2) + path("M-12 -77H12V-68H-12zM2 -70H9V-46H2z", "#c8584f"); }, on: beret("#dfe4ee") } },
    { id: "meltryllis", name: "Meltryllis", from: "Fate", x: 636, y: 214, w: 94, h: 138, go: ["interests.html#fgo", SITE.fgo], back: ["#f3f3fa", "#c9cfea"], note: L("Alter Ego có mặt từ Fate/EXTRA CCC, chiến đấu như múa ba lê.", "An Alter Ego first seen in Fate/EXTRA CCC, who fights as if dancing ballet."),
      art: { hair: "#6f57a8", eye: "#5f7fd0", sleeve: "#f6f6fb", wear: function () { return top("#f6f6fb") + skirt("#262a4a", -20, 20) + bow(-70, "#3a4a9c") + line("M-7 -74V-52M7 -74V-52", "#262a4a", 3); }, on: function () { return at(-15, -33, path("M0 0l-11 -8v15zM0 0l11 -8v15z", "#3a4a9c")); } } },
    { id: "vodyanitsa", name: "Vodyanitsa", from: "Genshin Impact", x: 934, y: 226, w: 108, h: 160, go: who("vodyanitsa"), back: ["#a8dff5", "#e6f7ff"], note: L("Giọng ca chính của đoàn hát Korolevskiy ở Snezhnaya, hệ Thủy.", "The prima donna of Snezhnaya’s Korolevskiy Troupe, and a Hydro character."),
      art: { hair: "#2f93b8", eye: "#3fa0e0", cover: true, sleeve: "#e6f3fb", pose: ["cheek", "front"], wear: function () { return dress("#e6f3fb", -4, 26) + belt("#2f6fa8"); }, on: function () { return flower(-16, -30, 8, "#fff") + flower(14, -34, 10, "#fff"); } } },
    { id: "columbina", name: "Columbina", from: "Genshin Impact", x: 1116, y: 168, w: 116, h: 168, go: who("columbina"), back: ["#dfe8f7", "#8f9cc8"], note: L("Quan Chấp Hành thứ ba của Fatui, luôn che mắt bằng dải ren.", "Third of the Fatui Harbingers, always with lace over her eyes."),
      art: { hair: "#2e2440", tip: "#a8324f", sleeve: "#3a3458", pose: ["cheek", "down"], wear: function () { return dress("#3a3458", -4, 24) + path("M-9 -75H9L6 -56H-6z", "#a8324f") + belt("#e6e2f2"); }, on: function (back) { return both(function (s) { return path("M" + s * 17 + " -26Q" + s * 36 + " -44 " + s * 33 + " -16Q" + s * 24 + " -14 " + s * 18 + " -20z", "#f3f3fa"); }) + (back ? "" : path("M-16 -21Q0 -16 16 -21V-12Q8 -8 0 -12Q-8 -8 -16 -12z", "#f3f3fa") + times(5, function (i) { return circle(-10 + i * 5, -15, 1.2, "#8f9cc8"); })); } } }
  ];

  // Books: cover colour, short title on the cover, and a figure's art for the picture. n: a whole series, lying in a stack.
  function art(id) { return FIGURES.concat(POSTERS).find(function (f) { return f.id === id; }).art; }
  function girl(hair, clothes, more) { return Object.assign({ hair: hair, wear: function () { return top(clothes) + skirt(clothes, -28, 20) + bow(-69, "#fff"); }, sleeve: clothes }, more); }
  var ARTBOOK = L("artbook", "art book"), SERIES = L("bộ truyện", "series"), NOVEL = "light novel", COMIC = L("truyện tranh", "comic");
  var BOOKS = [
    { id: "fortune-arterial", name: "Fortune Arterial", from: "August", type: ARTBOOK, x: 398, y: 640, w: 80, h: 104, c: "#e9d9ea", ink: "#7a2f4a", t: ["FORTUNE", "ARTERIAL"], art: girl("#f0d27a", "#a8202f"), note: L("Artbook của visual novel ra năm 2008.", "The art book of a visual novel from 2008.") },
    { id: "riddle-joker", name: "Riddle Joker", from: "Yuzusoft", type: ARTBOOK, x: 74, y: 948, w: 98, h: 130, r: -5, c: "#c2459c", t: ["RIDDLE", "JOKER"], art: girl("#f29ab8", "#4a2f3a"), note: L("Artbook của visual novel ra năm 2018.", "The art book of a visual novel from 2018.") },
    { id: "frieren", name: L("Sách tô màu Frieren", "Frieren coloring book"), from: "Frieren: Beyond Journey’s End", type: L("sách tô màu", "coloring book"), x: 318, y: 878, w: 90, h: 118, r: 2, c: "#e9eef5", ink: "#3f7f8c", t: ["ぬり絵 BOOK"], art: girl("#e9e9f2", "#f3f3f7", { style: "twin", eye: "#4f9c8c" }), go: ["interests.html#manga/mal-manga-126287", SITE.manga], note: L("Bản tiếng Nhật, đủ nét vẽ để tự tô màu hành trình của Frieren.", "The Japanese edition, full of line art for coloring in Frieren’s journey.") },
    { id: "unordinary", name: "unOrdinary", from: "uru-chan", type: COMIC, x: 512, y: 936, w: 80, h: 106, r: 5, c: "#2f7fc1", t: ["unORDINARY"], art: { hair: "#22222a", style: "bob", eye: "#d9a03a", sleeve: "#33304a", pose: ["out", "down"], wear: function () { return top("#33304a") + skirt("#33304a", -20, 14); } }, note: L("Webtoon về một trường học nơi ai cũng có siêu năng lực, có vẻ chỉ trừ John.", "A webtoon about a school where everyone has powers, except, it seems, John.") },
    { id: "alya", name: L("Artbook Alya của Momoco", "Momoco’s Alya art book"), from: "Alya Sometimes Hides Her Feelings in Russian", type: ARTBOOK, x: 652, y: 884, w: 92, h: 124, r: -3, c: "#7fb8d8", t: ["ALYA"], art: girl("#e3e0ee", "#f6f3fb", { eye: "#5fa8e0" }), note: L("Tranh của Momoco, họa sĩ minh họa light novel về Alya.", "Pictures by Momoco, who illustrates the light novels about Alya.") },
    { id: "lycoris", name: "Lycoris Recoil Heroine Archive", from: LYCO, type: ARTBOOK, x: 768, y: 880, w: 94, h: 124, r: 1, c: "#e0823f", t: ["LYCORIS RECOIL", "HEROINE ARCHIVE"], art: art("chisato"), note: L("Chisato và Takina trên bìa. Figure Chisato đứng ngay phía trước.", "Chisato and Takina are on the cover. The Chisato figure stands right in front.") },
    { id: "link-click", name: "The Art of Link Click", from: "Link Click", type: ARTBOOK, x: 884, y: 880, w: 96, h: 128, r: -1, c: "#c2185b", t: ["LINK CLICK"], art: { hair: "#f3f3f7", style: "bob", eye: "#4f8fd0", sleeve: "#9fc0dc", wear: function () { return top("#9fc0dc") + skirt("#2a3350", -20, 13); } }, note: L("Hoạt hình Trung Quốc về hai người bạn bước vào trong những tấm ảnh.", "A Chinese animated series about two friends who step into photographs.") },
    { id: "kurumi-book", name: L("Hồ sơ thám tử Tokisaki Kurumi", "Detective Tokisaki Kurumi’s casebook"), from: "Date A Live", type: NOVEL, x: 1036, y: 934, w: 80, h: 108, r: 4, c: "#2b3f86", t: ["時崎狂三", "回顧錄"], art: art("kurumi-black"), go: DAL, note: L("Ngoại truyện cho Kurumi làm thám tử, bản tiếng Trung.", "A spin-off where Kurumi plays detective, in Chinese.") },
    { id: "honkai", name: L("Honkai Impact 3rd, 绀海篇", "Honkai Impact 3rd, 绀海篇"), from: "Honkai Impact 3rd", type: COMIC, x: 1140, y: 940, w: 82, h: 112, r: -2, c: "#3a2a7a", t: ["崩坏3", "绀海篇"], art: girl("#2f2a5a", "#5a4a9c", { eye: "#8f6fd0" }), note: L("Một ngoại truyện của game, bản tiếng Trung.", "A side story from the game, in Chinese.") },
    { id: "oregairu", name: L("Artbook Oregairu của Ponkan⑧", "Ponkan⑧’s Oregairu art book"), from: "My Teen Romantic Comedy SNAFU", type: ARTBOOK, x: 1238, y: 944, w: 86, h: 112, r: 2, c: "#e6f0f5", ink: "#c2456a", t: ["Ponkan⑧"], art: girl("#22222e", "#2a2a3a", { eye: "#5f7fb0" }), go: ["interests.html#light-novels/mal-manga-40171", SITE.ln], note: L("Tranh minh họa của Ponkan⑧, bản tiếng Trung, Yukino ở bìa.", "Ponkan⑧’s illustrations in Chinese, with Yukino on the cover.") },
    { id: "alchemy-stars", name: "Alchemy Stars", from: "Alchemy Stars", type: ARTBOOK, x: 1342, y: 942, w: 90, h: 112, r: -2, c: "#e9b820", ink: DARK, t: ["ALCHEMY STARS"], art: { hair: "#e6e6ea", style: "bob", eye: "#8a8a96", sleeve: "#6b6f7a", pose: ["out", "hip"], wear: function (back) { return top("#33343c") + coat("#6b6f7a", -14, 26, back); } }, note: L("Artbook của game chiến thuật trên điện thoại.", "The art book of a tactical mobile game.") },
    { id: "stepsister", name: L("Chung một mái nhà", "Days with My Stepsister"), from: "Mikawa Ghost", type: SERIES, x: 644, y: 588, w: 92, n: 6, c: ["#7a4fa8", "#3f5fb0", "#c2456a", "#c2402f", "#d9702a", "#5f9c3f"], t: ["CHUNG MỘT MÁI NHÀ"], art: art("saki"), go: SAKI, note: L("Hai người xa lạ thành anh em khi bố mẹ tái hôn. Saki đứng trên tấm poster phía trên.", "Two strangers become brother and sister when their parents remarry. Saki is on the poster above.") },
    { id: "fate-stay-night", name: "Fate/stay night", from: "Type-Moon", type: SERIES, x: 836, y: 733, w: 84, n: 10, c: ["#22222a", "#2b2f3a", "#1f3f6b", "#22222a", "#6b5a1f", "#22222a", "#4a2f7a", "#8a2f3a", "#22222a", "#1f5f6b"], t: ["Fate/stay night"], art: girl("#f0d27a", "#2f4f96", { eye: "#4f9c6b" }), go: ["interests.html#anime/mal-28701", SITE.anime], note: L("Bảy Master, bảy Servant và một cuộc chiến giành Chén Thánh.", "Seven Masters, seven Servants and one war for the Holy Grail.") },
    { id: "fate-zero", name: "Fate/Zero", from: "Type-Moon", type: SERIES, x: 918, y: 733, w: 72, n: 6, c: ["#e6e8ee", "#dfe3ea"], ink: "#33343c", t: ["Fate/Zero"], art: girl("#f0d27a", "#22222a", { eye: "#4f9c6b" }), note: L("Cuộc chiến Chén Thánh lần trước, mười năm trước Fate/stay night.", "The previous Holy Grail War, ten years before Fate/stay night.") },
    { id: "spice-and-wolf", name: "Spice and Wolf", from: "Hasekura Isuna", type: SERIES, x: 986, y: 733, w: 56, n: 9, c: ["#efe9dc", "#e6dfcf"], ink: "#6b3f2a", t: ["Spice &amp; Wolf"], art: art("holo"), go: WOLF, note: L("Thương nhân Lawrence và nàng sói Holo trên đường về phương Bắc. Holo đứng cùng ngăn kệ.", "The merchant Lawrence and Holo the wolf on the road north. Holo stands on the same shelf.") }
  ];

  FIGURES.forEach(function (f) { f.kind = "figure"; });
  POSTERS.forEach(function (f) { f.kind = "poster"; });
  BOOKS.forEach(function (f) { f.kind = "book"; });
  var ITEMS = FIGURES.concat(POSTERS, BOOKS), clips = 0;
  var KINDS = { figure: "Figure", poster: L("Tranh", "Poster") };

  /* ---------- Posters and books ---------- */

  // Someone's portrait inside a frame w × h
  function portrait(f, w, h, tall) {
    var id = "rm-clip" + ++clips, size = tall ? h / 128 : w / 52;
    return '<clipPath id="' + id + '"><rect width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#' + id + ')">' + at(w / 2, tall ? h - 2 : h * 0.44 + 92 * size, person(f, false), "scale(" + size.toFixed(3) + ")") + "</g>";
  }
  function poster(p) {
    var id = "rm-sky" + ++clips;
    return '<linearGradient id="' + id + '" x2="0" y2="1"><stop stop-color="' + p.back[0] + '"/><stop offset="1" stop-color="' + p.back[1] + '"/></linearGradient>' + rect(-5, -5, p.w + 10, p.h + 10, "#fbfaf6") + rect(0, 0, p.w, p.h, "url(#" + id + ")") +
      portrait(p.art, p.w, p.h, p.h / p.w > 1.8) + (p.snow ? times(16, function (i) { return circle(8 + i * 37 % (p.w - 12), 8 + i * 53 % (p.h - 12), 1.8, "#fff"); }) : "") + rect(p.w / 2 - 12, -10, 24, 9, "#f0e6b8", ' opacity="0.85"');
  }
  function cover(b, w, h, number) {
    var color = [].concat(b.c), fill = color[(number || 1) - 1 & 1 && color[1] ? 1 : 0], band = 11 * b.t.length + 7, size = Math.min(11, (w - 8) / Math.max.apply(null, b.t.map(function (t) { return t.replace("&amp;", "&").length * 0.62; })));
    if (/[^\u0000-\u024f\u1e00-\u1eff⑧]/.test(b.t.join(""))) size = Math.min(12, (w - 10) / 7);
    return rect(3, 3, w, h, "#000", ' opacity="0.25"') + rect(w - 1, 2, 4, h - 2, "#f3ecdc") + rect(0, 0, w, h, fill, ' rx="1.500"') + at(0, band, portrait(Object.assign({}, b.art, { hold: null, pose: null }), w, h - band)) + b.t.map(function (t, i) { return text(w / 2, 13 + i * 11, size.toFixed(1), b.ink || "#fff", t); }).join("") + rect(0, 0, 4, h, "#000", ' opacity="0.15"');
  }
  function stack(b) {
    return times(b.n, function (i) {
      var y = -(b.n - i) * 12, x = i * 7 % 5 - 2;
      return rect(x - b.w / 2, y, b.w, 11.500, b.c[i % b.c.length], ' rx="1.500"') + text(x, y + 8.600, Math.min(8, b.w / b.t[0].replace("&amp;", "&").length / 0.62).toFixed(1), b.ink || "#fff", b.t[0]);
    });
  }

  function thing(item) {
    var inside, x = item.x, y = item.y, tag;
    if (item.kind === "figure") { inside = stand(item.art) + '<g class="rm-turn">' + person(item.art, false) + "</g>"; tag = -128 - (item.art.big ? 14 : 0) + (item.art.sit ? 26 : 0); }
    else if (item.kind === "poster") { inside = '<g class="rm-paper">' + poster(item) + "</g>"; tag = -16; }
    else if (item.n) { inside = '<g class="rm-paper">' + stack(item) + "</g>"; tag = -item.n * 12 - 8; }
    else { inside = '<g class="rm-paper">' + at(-item.w / 2, -item.h, cover(item, item.w, item.h), "rotate(" + (item.r || 0) + " " + item.w / 2 + " " + item.h + ")") + "</g>"; tag = -item.h - 10; }
    // The name shows on hover; keep it inside the picture
    var middle = item.kind === "poster" ? item.w / 2 : 0, wide = item.name.length * 9.5 + 20, shift = Math.max(wide / 2 + 6 - x - middle, 0) + Math.min(1594 - wide / 2 - x - middle, 0);
    return '<g class="rm-thing" data-rm="open" data-value="' + item.id + '" role="button" tabindex="0" aria-label="' + item.name + ", " + item.from + '" transform="translate(' + x + " " + y + ')">' + inside + '<g class="rm-tag" transform="translate(' + (middle + shift) + " " + Math.max(tag, 26 - y) + ')">' + rect(-wide / 2, -19, wide, 26, "#1c0808", ' rx="5"') + text(0, 0, 16, "#f0c36d", item.name) + "</g></g>";
  }
  function put(list) { return list.map(function (id) { return thing(ITEMS.find(function (i) { return i.id === id; })); }).join(""); }
  function other(action, name, inside) { return '<g class="rm-other" data-rm="' + action + '" data-value="" role="button" tabindex="0" aria-label="' + name + '">' + inside + "</g>"; }

  /* ---------- The room, 1600 × 1000 ---------- */

  function wood(x, y, w, h) { return rect(x, y, w, h, "#4a2115") + rect(x + 6, y + 6, w - 12, h - 12, "#5e2c1b"); }
  // People in the photos on the wall are only shapes, on purpose
  function photo(x, y, w, h, i) { return at(x, y, rect(-3, -3, w + 6, h + 6, "#fbfaf6") + rect(0, 0, w, h, ["#a8d0e6", "#c9dff0", "#b8cfa8"][i % 3]) + rect(0, h * 0.62, w, h * 0.38, ["#7cb052", "#8fc062", "#6fa04a"][i % 3]) + times(2 + i % 2, function (n) { var px = w / 2 + (n - (1 + i % 2) / 2) * 17; return circle(px, h * 0.4, 6, ["#e3b68c", "#f0c9a0", "#c98f66"][(i + n) % 3]) + path("M" + (px - 8) + " " + h * 0.86 + "V" + h * 0.58 + "q8 -9 16 0V" + h * 0.86 + "z", ["#2a3350", "#fff", "#22222a", "#c2d4e6"][(i + n * 2) % 4]); })); }
  function shirt(x, color, h) { return line("M" + x + " 236q0 -10 6 -12", "#c9b79c", 2.5) + path("M" + (x - 17) + " 252L" + x + " 238L" + (x + 17) + " 252L" + (x + 14) + " " + (252 + h) + "H" + (x - 14) + "z", color); }

  function room() {
    var wall = '<g class="rm-wall">' + rect(0, 0, 1600, 790, "#f0dcae") + rect(0, 768, 1600, 22, "#c9ab78") + rect(0, 790, 1600, 210, "#8f4a2a") + times(5, function (i) { return rect(0, 790 + i * 42, 1600, 2, "#743819"); }) + times(16, function (i) { return rect(i * 173 % 1600, 790 + i % 5 * 42, 2, 42, "#743819"); }) + "</g>";
    var wardrobe = path("M0 70Q110 70 236 150V176H0z", "#3a180f") + rect(0, 172, 226, 640, "#4a2115") + rect(96, 196, 118, 600, "#1c0c08") + line("M96 226H214", "#8a5a3a", 5) + shirt(116, "#c8233f", 130) + shirt(142, "#e9edf2", 150) + shirt(168, "#2f4a7a", 140) + shirt(194, "#aab4c4", 190) + rect(96, 560, 118, 8, "#4a2115") +
      path("M100 560q10 -34 36 -26q12 -26 38 -8q26 -8 36 34z", "#24507d") + path("M108 560q14 -20 40 -14l20 14z", "#d0412f") + wood(0, 190, 92, 606) + oval(46, 330, 26, 60, "#4a2115") + oval(46, 330, 17, 46, "#5e2c1b") + oval(46, 620, 26, 74, "#4a2115") + oval(46, 620, 17, 58, "#5e2c1b") + circle(84, 480, 5, "#d9a94a");
    var door = rect(246, 150, 238, 646, "#3a180f") + wood(258, 162, 214, 634) + rect(282, 196, 166, 112, "#4a2115") + rect(282, 324, 166, 440, "#4a2115") + rect(456, 470, 8, 56, "#c9b27a") + rect(440, 492, 24, 7, "#c9b27a", ' rx="3"') + photo(296, 202, 138, 92, 1);
    var photos = other("wall", L("Ảnh hồi đi học trên tường", "School photos on the wall"), times(7, function (i) { return photo(514 + i * 76, 20, 64, 84, i); }) + times(4, function (i) { return photo(742 + i * 76, 118, 64, 84, i + 2); }));
    var pane = function (x) { return rect(x, 48, 134, 420, "url(#rm-sky)") + '<g class="rm-stars">' + times(12, function (i) { return circle(x + 8 + i * 47 % 120, 60 + i * 71 % 300, i % 3 ? 1.4 : 2.2, "#fff"); }) + "</g>" + path("M" + x + " 468v-60h26v-34h30v50h24v-70h28v84h26v30z", "#5b6a8c", ' class="rm-city"'); };
    var window_ = rect(1076, 24, 358, 466, "#3a180f") + rect(1088, 36, 334, 446, "#5e2c1b") + pane(1104) + pane(1272) + rect(1238, 36, 34, 446, "#5e2c1b") + rect(1250, 260, 8, 50, "#d9d2c4", ' rx="3"') + rect(1060, 488, 390, 16, "#4a2115") + times(10, function (i) { return rect(1290 + i * 5 % 9, 476 - i * 12, 92, 11.500, i % 3 ? "#f3ecdc" : "#d9cfe6", ' rx="1.500"'); });
    var bracket = other("light", L("Công tắc đèn", "Light switch"), rect(748, 262, 156, 86, "#17141a", ' rx="4"') + rect(764, 278, 124, 54, "#f0dcae") + rect(792, 288, 66, 34, "#fbfaf6", ' rx="4" stroke="#c9c2b4"') + rect(818, 293, 14, 24, "#e6e2da", ' rx="2" stroke="#b8b0a2"') + '<rect class="rm-switch" x="820" y="295" width="10" height="10" fill="#f0c36d" rx="1.500"/>');
    var shelf = rect(586, 590, 446, 14, "#a8623a") + rect(590, 604, 438, 270, "#8a4a2a") + rect(604, 604, 410, 129, "#3f1f12") + rect(590, 733, 438, 10, "#a8623a") + rect(604, 750, 410, 112, "#9c5832") + rect(790, 798, 38, 7, "#d9d2c4", ' rx="3"');
    var table = path("M384 650Q388 800 372 884H428Q412 800 416 650z", "#e2e2e6") + oval(400, 896, 112, 22, "#c9c9d0") + oval(400, 892, 112, 21, "#f3f3f6") + oval(400, 646, 172, 24, "#c9c9d0") + oval(400, 641, 172, 23, "#fafafc") + times(5, function (i) { return rect(256 + i * 3 % 7, 626 - i * 12, 78, 11.500, ["#8fc062", "#f3ecdc", "#e6d9c4", "#d9a0b0", "#f3ecdc"][i], ' rx="1.500"'); });
    var desk = path("M1092 660V950M1424 660V950", "none", ' stroke="#b9bcc6" stroke-width="12"') + rect(1086, 782, 344, 10, "#c9ccd4") + rect(1076, 648, 364, 15, "#2f62b0", ' rx="5"') + rect(1076, 660, 364, 5, "#1f4686") + rect(1078, 944, 28, 12, "#22222a") + rect(1410, 944, 28, 12, "#22222a");
    var plane = other("plane", L("Máy bay mô hình", "Model airplane"), at(402, 958, oval(0, 20, 34, 6, "#22222a") + line("M0 18V4", "#8a8f9a", 4) + at(0, 0, path("M-60 6Q-68 -4 -50 -8L44 -10L62 -30H72L66 -4Q30 10 -40 10z", "#1f6f9c") + path("M-8 -2L22 20H36L18 -4z", "#e6e8ee") + path("M-46 -6h8v5h-10z", "#cfe6f2") + times(7, function (i) { return circle(-28 + i * 10, -3, 1.8, "#fff"); }) + oval(12, 14, 8, 4, "#d9dde6"), "rotate(-8)")));
    var fan = other("fan", L("Quạt", "Fan"), line("M1512 470V900", "#5b5f6a", 10) + circle(1512, 440, 80, "#22242c", ' fill-opacity="0.25" stroke="#22242c" stroke-width="5"') + '<g class="rm-fan">' + circle(1512, 440, 72, "#000", ' opacity="0"') + times(3, function (i) { return path("M1512 440q-34 -28 -14 -66q34 -4 38 34q-6 22 -24 32z", "#6f7684", ' opacity="0.8" transform="rotate(' + i * 120 + ' 1512 440)"'); }) + "</g>" + circle(1512, 440, 54, "none", ' stroke="#22242c" stroke-width="2"') + circle(1512, 440, 28, "none", ' stroke="#22242c" stroke-width="2"') + circle(1512, 440, 13, "#33353f"));
    var suitcase = other("suitcase", L("Vali cam", "Orange suitcase"), rect(1490, 676, 60, 28, "none", ' stroke="#33353f" stroke-width="7" rx="6"') + rect(1452, 696, 136, 210, "#e2571f", ' rx="16"') + times(5, function (i) { return rect(1464, 724 + i * 36, 112, 7, "#b83f10", ' rx="3"'); }) + rect(1500, 704, 40, 11, "#f3d9c4", ' rx="3"') + circle(1474, 912, 9, "#22222a") + circle(1566, 912, 9, "#22222a"));
    return '<svg class="rm-room" viewBox="0 0 1600 1000" role="group" aria-label="' + L("Phòng của Minh", "Minh’s room") + '"><defs><linearGradient id="rm-sky" x2="0" y2="1"><stop class="rm-sky-a"/><stop class="rm-sky-b" offset="1"/></linearGradient><radialGradient id="rm-torch" gradientUnits="userSpaceOnUse" cx="800" cy="560" r="330"><stop offset="0.25" stop-color="#ffdf9a" stop-opacity="0.1"/><stop offset="1" stop-color="#05040f" stop-opacity="0.86"/></radialGradient></defs>' +
      wall + wardrobe + door + photos + window_ + bracket + put(["raiden", "saki", "meltryllis", "vodyanitsa", "columbina", "mio", "takina"]) + shelf + put(["stepsister", "fate-stay-night", "fate-zero", "spice-and-wolf", "holo", "chisato-red", "mahiru-braid", "ai-pink", "ai-red", "kana-apron", "kana-beret", "kana-white", "elaina"]) +
      fan + suitcase + put(["shiki", "frieren"]) + table + put(["fortune-arterial", "mahiru-bear", "honkai", "oregairu", "alchemy-stars"]) + desk + put(["keqing", "miyabi", "shenhe", "ganyu", "hu-tao", "makima", "riddle-joker", "alya", "lycoris", "link-click", "unordinary"]) + plane + put(["senjougahara", "sumi", "kurumi-book", "chisato", "kurumi-black", "kurumi-red"]) +
      '<rect class="rm-dark" width="1600" height="1000" fill="url(#rm-torch)"/></svg>';
  }

  /* ---------- Page ---------- */

  function button(action, value, words, cls, more) { return '<button type="button" data-rm="' + action + '" data-value="' + value + '" class="' + cls + '"' + (more || "") + ">" + words + "</button>"; }
  function list(title, items) { return "<section><h2>" + title + ' <small>' + items.length + '</small></h2><div class="rm-list">' + items.map(function (i) { return button("open", i.id, "<strong>" + i.name + "</strong><small>" + i.from + "</small>", "rm-row"); }).join("") + "</div></section>"; }

  box.innerHTML = '<div class="wrap rm-head"><h1>' + L("Phòng của mình", "My room") + "</h1><p>" + L("Vẽ lại từ căn phòng thật, với figure, tranh và truyện mình sưu tầm. Bấm vào từng món để cầm lên xem.", "Drawn from my real room, with the figures, posters and books I collect. Click anything to pick it up.") + "</p>" + button("light", "", "", "play", ' id="rm-light"') + "</div>" +
    '<div class="rm-stage"><div class="rm-pan">' + room() + '</div><aside class="rm-card" aria-live="polite" hidden></aside></div>' +
    '<div class="wrap view rm-lists">' + list("Figure", FIGURES) + list(L("Tranh trên tường", "Posters"), POSTERS) + list(L("Truyện và artbook", "Books and art books"), BOOKS) + "</div>";

  var svg = $(".rm-room"), pan = $(".rm-pan"), card = $(".rm-card"), open = null, from = null, angle = 0, spin = 0;

  function light(dark) {
    svg.classList.toggle("dark", dark);
    $("#rm-light").textContent = dark ? L("Bật đèn", "Lights on") : L("Tắt đèn, soi đèn pin", "Lights off, torch on");
  }
  function torch(e) {
    if (!svg.classList.contains("dark")) return;
    var r = svg.getBoundingClientRect();
    aim((e.clientX - r.left) / r.width * 1600, (e.clientY - r.top) / r.height * 1000);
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
    if (item.kind === "figure") return '<svg class="rm-show" viewBox="-70 -146 140 162" aria-hidden="true">' + oval(0, 6, 46, 9, "#1c0808") + stand(item.art) + '<g class="rm-model"><g>' + person(item.art, false) + '</g><g style="display: none">' + person(item.art, true) + "</g></g></svg>" +
      '<label class="rm-range">' + L("Xoay", "Turn") + '<input type="range" min="-180" max="180" value="0"></label>';
    if (item.kind === "poster") return '<svg class="rm-show flat" viewBox="-12 -14 ' + (item.w + 24) + " " + (item.h + 26) + '" aria-hidden="true">' + poster(item) + "</svg>";
    if (!item.n) return '<svg class="rm-show flat" viewBox="-8 -8 ' + (item.w + 18) + " " + (item.h + 18) + '" aria-hidden="true">' + cover(item, item.w, item.h) + "</svg>";
    return '<svg class="rm-show rm-fanned" viewBox="-112 -128 224 142" aria-hidden="true">' + times(5, function (i) { return '<g style="--r: ' + (i - 2) * 15 + 'deg">' + at(-34, -112, cover(item, 68, 92, i + 1)) + "</g>"; }) + "</svg>";
  }

  function put_(html, x) {
    cancelAnimationFrame(spin);
    all(".rm-thing.on").forEach(function (t) { t.classList.remove("on"); });
    card.classList.toggle("left", x > 800);
    card.innerHTML = html + button("close", "", "×", "rm-close", ' aria-label="' + L("Đóng", "Close") + '"');
    card.hidden = false;
  }
  function show(id) {
    var i = ITEMS.findIndex(function (x) { return x.id === id; }), item = ITEMS[i], el = $('.rm-thing[data-value="' + id + '"]');
    open = id;
    put_('<div class="rm-pic">' + picture(item) + '</div><div class="rm-words"><h2>' + item.name + '</h2><p class="rm-from">' + (KINDS[item.kind] || item.type.charAt(0).toUpperCase() + item.type.slice(1)) + " · " + item.from + (item.year ? " · " + item.year : "") + "</p><p>" + item.note + "</p>" + (item.story ? '<p class="rm-story">' + item.story + "</p>" : "") +
      (item.go ? '<p><a href="' + item.go[0] + '">' + L("Xem ", "See ") + item.go[1] + "</a></p>" : "") + '<div class="rm-step">' + button("step", -1, "‹", "", ' aria-label="' + L("Món trước", "Previous item") + '"') + "<span>" + (i + 1) + "/" + ITEMS.length + "</span>" + button("step", 1, "›", "", ' aria-label="' + L("Món tiếp theo", "Next item") + '"') + "</div></div>", item.x);
    el.classList.add("on");
    var x = item.x + (item.kind === "poster" ? item.w / 2 : 0), y = item.y + (item.kind === "poster" ? item.h / 2 : -55), how = still ? "auto" : "smooth";
    aim(x, y);
    pan.scrollTo({ left: x / 1600 * pan.scrollWidth - pan.clientWidth / 2, behavior: how });
    // On a phone the card covers the lower half of the screen, so bring the item into the upper half
    if (phone.matches) window.scrollTo({ top: window.scrollY + svg.getBoundingClientRect().top + y / 1000 * svg.clientHeight - window.innerHeight * 0.24, behavior: how });
    if (item.kind === "figure") whirl();
  }
  function say(title, words, go, x) { open = null; put_('<div class="rm-words"><h2>' + title + "</h2><p>" + words + "</p>" + (go ? '<p><a href="' + go[0] + '">' + go[1] + "</a></p>" : "") + "</div>", x); }
  function close() {
    cancelAnimationFrame(spin);
    card.hidden = true; open = null;
    all(".rm-thing.on").forEach(function (t) { t.classList.remove("on"); });
    if (from && from.isConnected) from.focus({ preventScroll: true });
  }

  function act(b) {
    var action = b.dataset.rm, value = b.dataset.value;
    if (action !== "step" && action !== "close") from = b;
    if (action === "open") { show(value); if (b.classList.contains("rm-row") && !phone.matches) $(".rm-stage").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); }
    else if (action === "step") { var i = ITEMS.findIndex(function (x) { return x.id === open; }); show(ITEMS[(i + +value + ITEMS.length) % ITEMS.length].id); card.querySelector('[data-rm="step"][data-value="' + value + '"]').focus({ preventScroll: true }); }
    else if (action === "close") close();
    else if (action === "light") light(!svg.classList.contains("dark"));
    else if (action === "fan") b.classList.toggle("on");
    else if (action === "wall") say(L("Ảnh trên tường", "Photos on the wall"), L("Phần lớn là ảnh hồi ở trường Orme, Arizona. Mặt mọi người được vẽ lược đi.", "Most of them are from my time at Orme, in Arizona. The faces are left out on purpose."), ["education.html", L("Xem chuyện đi học", "See my school years")], 500);
    else if (action === "plane") say(L("Máy bay mô hình", "Model airplane"), L("Đậu dưới chân bàn, chờ chuyến tiếp theo.", "Parked under the table until the next trip."), ["destinations.html", L("Xem các chuyến bay của mình", "See my flights")], 400);
    else if (action === "suitcase") say(L("Vali cam", "Orange suitcase"), L("Chỗ này để dành cho những đĩa visual novel mình mua ở Nhật.", "This spot is saved for the visual novels I bought in Japan."), ["interests.html#visual-novels", L("Xem visual novel mình thích", "See my favorite visual novels")], 1500);
  }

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

  light(false);
  pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2;
})();
