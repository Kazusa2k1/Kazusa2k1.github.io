// Education page. Every text is written twice, side by side: L("Tiếng Việt", "English").
(function () {
  var L = I18N.pick, box = document.getElementById("education");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.from(box.querySelectorAll(s)); }
  function two(n) { return String(n).padStart(2, "0"); }

  /* ---------- Data ---------- */

  // The stops, in order. id: education.html#ID opens it. links: what other pages tell about that time. x: where the school stands in the long picture. ride: how to get there (over the sea it is always the plane).
  var STOPS = [
    { id: "doan-thi-diem", x: 0, sky: "dawn", ride: "bike", cover: "#2f7fc1", name: L("Tiểu học Đoàn Thị Điểm", "Đoàn Thị Điểm Primary School"), short: "Đoàn Thị Điểm", level: L("Cấp 1", "Primary school"),
      years: "~2007–2012", grade: "1–5", place: L("Mỹ Đình, Hà Nội", "Mỹ Đình, Hanoi"),
      text: L("Nơi bắt đầu của mọi thứ. Trường mang tên nữ sĩ Đoàn Thị Điểm và là trường đầu tiên của Hà Nội xây dựng theo mô hình song ngữ.", "Where it all began. The school is named after the poet Đoàn Thị Điểm and was Hanoi’s first to be built on a bilingual model."),
      facts: [[L("Thành lập", "Founded"), 1997]], tap: L("Đánh trống vào lớp", "Beat the school drum"), links: [["destinations.html#hanoi", L("Hà Nội, quê mình", "Hanoi, my hometown")]] },
    { id: "giang-vo", x: 1200, sky: "day", ride: "bike", cover: "#c2452d", name: L("THCS Giảng Võ", "Giảng Võ Secondary School"), short: "Giảng Võ", level: L("Cấp 2", "Lower secondary"),
      years: "~2012–2016", grade: "6–9", place: L("Ba Đình, Hà Nội", "Ba Đình, Hanoi"),
      text: L("Bốn năm cấp 2 ở phố Trần Huy Liệu. Trường nổi tiếng về thành tích học sinh giỏi, từ cấp quận tới quốc tế.", "Four years on Trần Huy Liệu Street, at a school known for its results in academic competitions, from district level to international."),
      facts: [[L("Thành lập", "Founded"), 1989]], tap: L("Rung cây phượng", "Shake the flame tree") },
    { id: "chu-van-an", x: 2400, sky: "day", ride: "bike", cover: "#2b7a5b", name: L("THPT Chu Văn An", "Chu Văn An High School"), short: "Chu Văn An", level: L("Cấp 3, kỳ đầu tiên", "High school, first term"),
      years: "2016", grade: "10", place: L("Hồ Tây, Hà Nội", "West Lake, Hanoi"),
      text: L("Trường Bưởi năm xưa, ngay bên Hồ Tây, với nhà Bát Giác nay là thư viện. Mình chỉ học ở đây đúng một kỳ rồi lên đường sang Mỹ.", "The old “Bưởi school”, right by West Lake, with an Octagon House that is now the library. I stayed for just one term before leaving for the US."),
      facts: [[L("Thành lập", "Founded"), 1908]], tap: L("Phi máy bay giấy", "Throw a paper plane"), photo: "chu-van-an" },
    { id: "orme", x: 4800, sky: "desert", ride: "horse", cover: "#8c3b1f", name: "The Orme School", short: "The Orme School", level: L("Cấp 3", "High school"),
      years: "2017–2019", grade: "10–12", place: L("Mayer, Arizona, Mỹ", "Mayer, Arizona, USA"),
      text: L("Trường nội trú nằm giữa một trang trại ở Arizona, khởi đầu là lớp học một phòng cho con chủ trại và con người làm. Ở đây cưỡi ngựa cũng là một môn học. Trường đã đóng cửa năm 2025.", "A boarding school on an Arizona ranch that began as a one-room school for the children of the owners and the ranch hands. Horsemanship was a subject here. The school closed in 2025."),
      facts: [[L("Thành lập", "Founded"), 1929], [L("Đóng cửa", "Closed"), 2025]], tap: L("Cho ngựa nhảy", "Make the horse jump"), links: [["acqua.html#brian", L("Brian, bạn cùng phòng ở Orme", "Brian, my roommate at Orme")], ["destinations.html#stays", L("Những nơi mình từng ở", "Places I have stayed")]], photo: "orme-1 orme-2 | orme-3 orme-4 orme-5" },
    { id: "miami", x: 6600, sky: "autumn", ride: "bus", cover: "#7a1f2b", name: "Miami University", short: "Miami University", level: L("Đại học, kỳ mùa thu", "University, fall term"),
      years: "2019", grade: "", place: L("Oxford, Ohio, Mỹ", "Oxford, Ohio, USA"),
      text: L("Từ Arizona mình chuyển sang Ohio học kỳ mùa thu, rồi về Việt Nam cuối năm 2019. Trường tên Miami nhưng không ở Florida: tên lấy từ bộ tộc bản địa Miami từng sống ở vùng này.", "From Arizona I moved to Ohio for the fall term, then flew home to Vietnam at the end of 2019. It is called Miami but it is not in Florida: the name comes from the Miami Tribe, who once lived in the area."),
      facts: [[L("Thành lập", "Founded"), 1809]], tap: L("Tung lá vàng", "Throw the autumn leaves"), links: [["destinations.html#stays", L("Những nơi mình từng ở", "Places I have stayed")]] },
    { id: "rmit", x: 9000, sky: "night", ride: "motorbike", cover: "#1d2f7a", name: L("RMIT Việt Nam", "RMIT Vietnam"), short: "RMIT", level: L("Đại học, chặng một", "University, part one"),
      years: "2020–2021", grade: "", place: L("Việt Nam", "Vietnam"),
      text: L("Về nước và học tiếp đại học. RMIT là trường đại học nước ngoài đầu tiên ở Việt Nam, mở lớp ở Hà Nội từ năm 2004.", "Back in Vietnam, and on with university. RMIT was the country’s first foreign-owned university and has taught in Hanoi since 2004."),
      facts: [[L("Có mặt ở Việt Nam", "In Vietnam since"), 2000]], tap: L("Bật tắt đèn", "Flip the lights"), links: [["work.html#tvsi", L("Công việc đầu tiên, ở Tân Việt", "My first job, at Tan Viet")]] },
    { id: "rmit-2", x: 10200, sky: "dusk", ride: "motorbike", cover: "#b3122b", name: L("RMIT Việt Nam", "RMIT Vietnam"), short: "RMIT", level: L("Đại học, chặng hai", "University, part two"),
      years: "2023–2025", grade: "", place: L("Việt Nam", "Vietnam"),
      text: L("Sau một thời gian đi làm, mình quay lại học tiếp và tốt nghiệp năm 2025.", "After some time working I went back, finished what I had started and graduated in 2025."),
      facts: [[L("Tốt nghiệp", "Graduated"), 2025]], tap: L("Tung mũ tốt nghiệp", "Toss the caps"), links: [["acqua.html#bsicewolf", L("BSIcewolf, quen ở hành lang RMIT", "BSIcewolf, met in a corridor at RMIT")], ["work.html#vgbc", L("Công việc trong lúc học", "Working while studying")]] }
  ];

  // Question, number of the right school in SCHOOLS, what to say afterwards
  var SCHOOLS = [0, 1, 2, 3, 4, 5].map(function (i) { return STOPS[i].short; });
  var QUIZ = [
    [L("Trường nào khởi đầu là lớp học một phòng giữa trang trại?", "Which school began as a one-room classroom on a ranch?"), 3, L("Orme mở năm 1929, trên trang trại của nhà Orme.", "Orme opened in 1929 on the Orme family’s ranch.")],
    [L("Trường nào có nhà Bát Giác?", "Which school has an Octagon House?"), 2, L("Nhà Bát Giác của Chu Văn An nay là thư viện.", "Chu Văn An’s Octagon House is now its library.")],
    [L("Trường nào mang tên một nữ sĩ?", "Which school is named after a woman poet?"), 0, L("Đoàn Thị Điểm là nữ sĩ sống ở thế kỷ 18.", "Đoàn Thị Điểm lived in the 18th century.")],
    [L("Trường nào mở lớp đầu tiên ở Việt Nam năm 2001?", "Which school taught its first class in Vietnam in 2001?"), 5, L("RMIT được thành lập ở Việt Nam năm 2000 và khai giảng lớp đầu năm 2001.", "RMIT was established in Vietnam in 2000 and began teaching in 2001.")],
    [L("Trường nào mang tên một bộ tộc bản địa Mỹ?", "Which school is named after a Native American tribe?"), 4, L("Miami University ở Ohio, lấy tên từ bộ tộc Miami.", "Miami University, in Ohio, takes its name from the Miami Tribe.")],
    [L("Trường nào nằm trên phố Trần Huy Liệu?", "Which school is on Trần Huy Liệu Street?"), 1, L("Giảng Võ ở số 1A Trần Huy Liệu.", "Giảng Võ is at 1A Trần Huy Liệu.")]
  ];

  // From the flight log in destinations-data.js: trips between Hanoi and Phoenix, and the straight line to Orme
  var crossings = TRIPS.filter(function (t) { return / /.test(t[3]) && t[3].split(" ").indexOf("HAN") >= 0 && t[3].split(" ").indexOf("PHX") >= 0; }).length;
  function km(a, b) {
    var r = Math.PI / 180, s = Math.pow(Math.sin((b[0] - a[0]) * r / 2), 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.pow(Math.sin((b[1] - a[1]) * r / 2), 2);
    return 12742 * Math.asin(Math.sqrt(s));
  }
  var far = Math.round(km([21.03, 105.85], [34.45, -112.07]) / 100) * 100;

  /* ---------- The long picture: 1200 × 560 is on screen at a time ---------- */

  function rect(x, y, w, h, fill, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function path(d, fill, more) { return '<path d="' + d + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function circle(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function at(x, y, inside, cls) { return '<g transform="translate(' + x + " " + y + ')"' + (cls ? ' class="' + cls + '"' : "") + ">" + inside + "</g>"; }
  function grid(cols, rows, fn) { var s = ""; for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) s += fn(c, r); return s; }
  function tree(x, y, size, color) { return at(x, y, rect(-5, -46 * size, 10, 46 * size, "#6b4527") + circle(0, -70 * size, 34 * size, color) + circle(-26 * size, -54 * size, 24 * size, color) + circle(27 * size, -56 * size, 25 * size, color)); }
  var FLAG = '<g class="ed-flag"><path d="M0 0H42V28H0z" fill="#da251d"/><path d="M21 5l2.300 6.900h7.200l-5.800 4.200 2.200 6.900-5.900-4.300-5.900 4.300 2.200-6.900-5.800-4.200h7.200z" fill="#ff0"/></g>';
  function pole(x, y, h) { return at(x, y, rect(-2, -h, 4, h, "#e8e2d6") + at(2, -h + 2, FLAG)); }

  // A Vietnamese schoolhouse: rows of windows under a tiled roof
  function schoolhouse(w, floors, wall, trim) {
    var h = floors * 62, cols = Math.floor(w / 50), gap = w / cols;
    return rect(-w / 2, -h, w, h, wall) + path("M" + (-w / 2 - 16) + " " + -h + "L" + (-w / 2 + 22) + " " + (-h - 42) + "H" + (w / 2 - 22) + "L" + (w / 2 + 16) + " " + -h + "z", "#a8432b") +
      grid(cols, floors, function (c, r) {
        var x = -w / 2 + c * gap + gap / 2, y = -h + r * 62;
        if (r === floors - 1 && Math.abs(x) < gap * 0.7) return "";
        return rect(x - 13, y + 14, 26, 32, "#2f5d62", ' class="ed-pane"') + path("M" + (x - 13) + " " + (y + 30) + "h26M" + x + " " + (y + 14) + "v32", "none", ' stroke="' + trim + '" stroke-width="3"');
      }) + grid(1, floors - 1, function (c, r) { return rect(-w / 2, -h + (r + 1) * 62 - 5, w, 6, trim); }) + path("M-24 0v-34a24 20 0 0 1 48 0v34z", "#5a3420");
  }

  var drum = '<g class="ed-drum">' + path("M-26 40L-14 -8M26 40L14 -8", "none", ' stroke="#7a4a22" stroke-width="6" stroke-linecap="round"') + '<ellipse cx="0" cy="-18" rx="34" ry="30" fill="#c0261c"/><ellipse cx="0" cy="-18" rx="24" ry="22" fill="#f3dfb4"/><circle cx="0" cy="-18" r="7" fill="#c0261c"/></g>';

  var octagon = path("M-92 0V-84H92V0z", "#f0d9a0") + path("M-116 -82Q0 -108 116 -82L70 -126H-70z", "#9c3f27") + rect(-46, -160, 92, 36, "#f0d9a0") + path("M-64 -158Q0 -176 64 -158L0 -206z", "#9c3f27") + circle(0, -208, 6, "#d9a63a") +
    [-70, -35, 35, 70].map(function (x) { return path("M" + (x - 11) + " -10v-42a11 11 0 0 1 22 0v42z", "#3d5a50", ' class="ed-pane"'); }).join("") + path("M-18 0v-48a18 18 0 0 1 36 0v48z", "#5a3420") + [-28, 0, 28].map(function (x) { return rect(x - 7, -152, 14, 20, "#3d5a50", ' class="ed-pane"'); }).join("") + [-92, -53, -18, 18, 53, 92].map(function (x) { return rect(x - 3, -84, 6, 84, "#d9b970"); }).join("");

  function cactus(x, y, s) { return at(x, y, '<g transform="scale(' + s + ')"><path d="M0 0V-120M0 -50H-30V-84M0 -34H28V-72" fill="none" stroke="#4d7340" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 -6V-118" stroke="#6b9159" stroke-width="3" stroke-dasharray="9 7"/></g>'); }
  var ranch = rect(-130, -92, 200, 92, "#a5402a") + path("M-146 -90L-112 -140H-30L52 -140L86 -90z", "#5b2a1c") + rect(-66, -62, 70, 62, "#7d2c1c") + path("M-66 -62L4 0M4 -62L-66 0M-66 -62h70v62h-70z", "none", ' stroke="#f3dfc0" stroke-width="4"') + rect(-112, -66, 26, 24, "#3a1a10", ' class="ed-pane"') + rect(26, -66, 26, 24, "#3a1a10", ' class="ed-pane"') +
    path("M-236 6V-112M-154 6V-112M-250 -108H-140", "none", ' stroke="#6b3d20" stroke-width="10" stroke-linecap="round"') + rect(-228, -98, 66, 24, "#f3dfc0", ' rx="3"') + '<text x="-195" y="-80" text-anchor="middle" font-size="17" font-weight="700" fill="#5b2a1c">ORME</text>' +
    path("M92 0v-34M136 0v-34M180 0v-34M224 0v-34M86 -26h146M86 -12h146", "none", ' stroke="#8a5a34" stroke-width="6" stroke-linecap="round"');

  // Red brick, white columns and a bell tower
  var brick = rect(-190, -130, 380, 130, "#a5422f") + path("M-204 -128L-170 -172H170L204 -128z", "#4d5560") + rect(-26, -246, 52, 84, "#fff") + path("M-34 -244L0 -300L34 -244z", "#4d5560") + circle(0, -206, 15, "#f6e7b8", ' stroke="#4d5560" stroke-width="3"') + path("M0 -206V-216M0 -206L7 -202", "none", ' stroke="#4d5560" stroke-width="3" stroke-linecap="round"') + path("M-74 -128L0 -166L74 -128z", "#fff") + rect(-70, -128, 140, 10, "#fff") +
    rect(-62, -118, 124, 118, "#8c3526") + [-58, -28, 16, 46].map(function (x) { return rect(x, -118, 12, 118, "#fff"); }).join("") + path("M-14 0v-52a14 14 0 0 1 28 0v52z", "#fff") + rect(-10, -48, 20, 48, "#3b2a26") +
    grid(3, 2, function (c, r) { return [-1, 1].map(function (side) { var x = side * (92 + c * 38); return rect(x - 13, -116 + r * 60, 26, 36, "#fff") + rect(x - 9, -112 + r * 60, 18, 28, "#33475c", ' class="ed-pane"'); }).join(""); });

  var campus = path("M-190 0V-170L-60 -210V0z", "#dfe4ee") + path("M-60 0V-286L80 -258V0z", "#f6f7fb") + path("M80 0V-150H200V0z", "#cdd4e3") +
    grid(3, 5, function (c, r) { return rect(-172 + c * 36, -146 + r * 27, 26, 15, "#37507f", ' class="ed-pane" style="--d: ' + ((c * 3 + r * 5) % 7) / 10 + 's"'); }) + grid(4, 7, function (c, r) { return rect(-46 + c * 31, -206 + r * 26, 22, 14, "#37507f", ' class="ed-pane" style="--d: ' + ((c * 5 + r * 3) % 8) / 10 + 's"'); }) + grid(3, 4, function (c, r) { return rect(94 + c * 35, -132 + r * 28, 25, 15, "#37507f", ' class="ed-pane" style="--d: ' + ((c + r * 4) % 6) / 10 + 's"'); }) +
    rect(-60, -34, 140, 34, "#2a3a62") + rect(-28, -30, 76, 30, "#9fc4e8", ' class="ed-pane"') + path("M-60 -40H80V-34H-60z", "#e61e2a") + '<text x="10" y="-228" text-anchor="middle" font-size="26" font-weight="800" fill="#e61e2a">RMIT</text>';

  var student = function (color) { return path("M-13 0V-34q13-12 26 0V0z", color) + circle(0, -50, 11, "#f0c9a0") + path("M-18 -58L0 -66L18 -58L0 -50z", "#1c1c28") + path("M13 -58v11", "none", ' stroke="#f0c36d" stroke-width="2"'); };
  var party = at(-200, 0, rect(-6, -96, 212, 34, "#b3122b", ' rx="4"') + path("M0 -96V8M200 -96V8", "none", ' stroke="#8c7a5a" stroke-width="5"') + '<text x="100" y="-72" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">' + L("Tốt nghiệp 2025", "Class of 2025") + "</text>") + [-160, -118, -76, -34].map(function (x, i) { return at(x, 14, student(i % 2 ? "#23233a" : "#2d2d4a")); }).join("");

  function land(from, to, grass, road) {
    var s = rect(from, 428, to - from, 140, grass) + rect(from, 492, to - from, 76, road);
    for (var x = from + 20; x < to - 60; x += 110) s += rect(x, 528, 54, 5, "#fff", ' opacity="0.5"');
    return s;
  }
  function sea(from, to) {
    var s = rect(from, 436, to - from, 130, "#2f7fa6");
    for (var i = 0; i < 26; i++) s += path("M" + (from + 30 + i * 397 % (to - from - 100)) + " " + (456 + i * 37 % 96) + "q12-9 24 0t24 0", "none", ' stroke="#fff" stroke-width="3" opacity="0.45" stroke-linecap="round"');
    return s + at((from + to) / 2, 468, path("M-60 0H64L46 26H-44z", "#8c2b1c") + rect(-34, -22, 26, 22, "#e0a63c") + rect(-6, -22, 26, 22, "#3f7a8c") + rect(24, -34, 18, 34, "#f3efe4"), "ed-ship");
  }

  // Far away: Hanoi roofs, Arizona mesas, a city. This layer moves at 0.6 of the speed, so a stop at x shows 0.6 x to 0.6 x + 1200 of it.
  var back = "";
  function town(from, to) { for (var x = from, i = 0; x < to; i++) { var w = 34 + i * 29 % 44, h = 40 + i * 53 % 110; back += rect(x, 440 - h, w + 1, h, "var(--far)"); x += w + (i % 4 ? 0 : 18); } }
  town(-20, 2660);
  [[2790, 150, 230], [3140, 200, 150], [3400, 120, 260], [3730, 170, 110]].forEach(function (m) { var x = m[0], h = m[1]; back += path("M" + x + " 440L" + (x + 44) + " " + (440 - h) + "H" + (x + m[2]) + "L" + (x + m[2] + 60) + " 440z", "#b9643a") + path("M" + (x + 28) + " " + (440 - h * 0.6) + "H" + (x + m[2] + 24), "none", ' stroke="#d08850" stroke-width="9"'); });
  for (i = 0; i < 16; i++) back += circle(3990 + i * 82, 470, 70 + i * 37 % 40, i % 3 ? "#b98a4a" : "#c9793c");
  town(5380, 7340);

  var world = land(-20, 3680, "#6f9c57", "#5d5a60") + sea(3680, 4720) + land(4720, 6080, "#d59a5b", "#b0713f") + land(6080, 7880, "#a3a35a", "#5d5a60") + sea(7880, 8920) + land(8920, 11440, "#6f9c57", "#4c4b57") +
    // Đoàn Thị Điểm
    at(730, 446, tree(-230, 0, 1.1, "#4c8a45") + at(0, 0, schoolhouse(300, 3, "#ffd978", "#fff")) + tree(205, 0, 1.25, "#3f7d3e") + pole(-178, 8, 190)) + at(625, 462, drum) +
    // Giảng Võ
    at(1200 + 760, 446, schoolhouse(400, 4, "#f7e3a1", "#c98a3a")) + at(1200 + 515, 452, '<g class="ed-flame">' + tree(0, 0, 1.75, "#e23a26") + circle(-34, -132, 20, "#f2583a") + circle(30, -118, 17, "#f2583a") + "</g>") + tree(2215, 448, 1, "#4c8a45") +
    // Chu Văn An, by West Lake
    path("M2230 432H3640V474Q2940 500 2230 470z", "#4b9bb0") + grid(11, 2, function (c, r) { return rect(2270 + c * 118 + r * 40, 446 + r * 13, 50, 3, "#fff", ' opacity="0.5" rx="1.500"'); }) + at(2400 + 690, 446, '<path d="M-170 22Q0 -26 170 22z" fill="#6f9c57"/>' + octagon) + tree(2905, 450, 1.3, "#3f7d3e") + tree(3400, 456, 1, "#4c8a45") +
    // Orme
    cactus(4800 + 90, 462, 1.15) + cactus(4800 + 1080, 458, 1.3) + cactus(4800 + 330, 448, 0.7) + at(4800 + 745, 448, ranch) +
    // Miami University, in autumn
    tree(6330, 450, 1.1, "#c9793c") + at(6600 + 745, 448, brick) + tree(6600 + 520, 452, 1.35, "#d9582b") + tree(6600 + 980, 452, 1.5, "#e0a030") + tree(6600 + 150, 450, 1.1, "#e0a030") + tree(6600 + 1120, 454, 1, "#c9432b") +
    // RMIT, twice
    at(9000 + 700, 448, campus, "ed-first") + tree(9000 + 480, 454, 0.9, "#4c8a45") + tree(9000 + 935, 452, 1.1, "#3f7d3e") +
    at(10200 + 730, 448, campus) + at(10200 + 815, 468, party) + tree(10200 + 990, 452, 1.1, "#3f7d3e");

  /* ---------- What you ride ---------- */

  function wheel(x, r) { return at(x, -r, '<g class="ed-wheel">' + circle(0, 0, r - 2, "none", ' stroke="#1d1d24" stroke-width="5"') + path("M" + (4 - r) + " 0H" + (r - 4) + "M0 " + (4 - r) + "V" + (r - 4), "none", ' stroke="#8b8b96" stroke-width="2"') + "</g>"); }
  function rider(shirt, hat) { return path("M-12 0Q-16 -34 2 -42Q18 -38 14 0z", shirt) + rect(-24, -38, 16, 27, "#c0261c", ' rx="6"') + circle(5, -54, 12, "#f0c9a0") + hat; }
  var hair = path("M-7 -54A12 12 0 0 1 17 -57Q6 -61 -7 -54z", "#1d1d24");
  var RIDES = {
    bike: wheel(-36, 23) + wheel(40, 23) + path("M-36 -23L-12 -56H30L6 -23H-36M-12 -56L6 -23M30 -56L40 -23M26 -66H38", "none", ' stroke="#1f6fb2" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"') + at(-10, -58, path("M2 0L16 26", "none", ' stroke="#2a3350" stroke-width="11" stroke-linecap="round"') + rider("#fff", hair) + path("M8 -28L38 -10", "none", ' stroke="#fff" stroke-width="8" stroke-linecap="round"')),
    motorbike: wheel(-38, 20) + wheel(44, 20) + path("M-54 -34Q-44 -56 -8 -50L8 -34H22L34 -66L44 -62L36 -24H-20Q-38 -22 -54 -34z", "#b3122b") + path("M-44 -52H-4", "none", ' stroke="#1d1d24" stroke-width="9" stroke-linecap="round"') + circle(44, -58, 6, "#ffe9a8") + at(-14, -54, path("M2 0L22 14V28", "none", ' stroke="#2a3350" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"') + rider("#f3efe4", path("M-9 -54A14 14 0 0 1 19 -56z", "#f0c36d")) + path("M8 -28L46 -12", "none", ' stroke="#f3efe4" stroke-width="8" stroke-linecap="round"')),
    horse: '<g class="ed-horse"><path class="leg a" d="M-34 -48V0"/><path class="leg b" d="M-22 -48V0"/><path class="leg b" d="M26 -48V0"/><path class="leg a" d="M38 -48V0"/>' + path("M-48 -64Q-46 -84 0 -80Q30 -84 46 -100L62 -122L70 -128L72 -116L92 -98L86 -88L66 -94Q58 -66 44 -48Q0 -38 -40 -46Q-50 -52 -48 -64z", "#8a4b26") + path("M-47 -68Q-70 -60 -64 -22Q-54 -40 -44 -54z", "#3a1c0e") + path("M36 -94L60 -126L52 -92z", "#3a1c0e") + circle(72, -108, 2.5, "#000") + at(0, -80, path("M2 0L12 34", "none", ' stroke="#2f4f86" stroke-width="12" stroke-linecap="round"') + rider("#d9b48a", path("M-7 -60V-72Q-6 -80 5 -76Q16 -80 17 -72V-60z", "#6b3d20") + '<ellipse cx="6" cy="-60" rx="24" ry="5" fill="#59311a"/>') + path("M8 -28L38 -20", "none", ' stroke="#d9b48a" stroke-width="8" stroke-linecap="round"')) + "</g>",
    bus: path("M-92 -28V-84Q-92 -92 -84 -92H50Q58 -92 60 -84L64 -58H88Q96 -58 96 -48V-20H-92z", "#f2b51d") + path("M-92 -40H96M-92 -28H96", "none", ' stroke="#1d1d24" stroke-width="4"') + [-82, -56, -30, -4, 22].map(function (x) { return rect(x, -82, 21, 24, "#cfe6f2", ' rx="3"'); }).join("") + circle(-20, -66, 8, "#f0c9a0") + path("M-28 -67A8 8 0 0 1 -12 -69z", "#1d1d24") + rect(48, -82, 9, 34, "#cfe6f2") + circle(92, -36, 5, "#fff3bf") + wheel(-54, 20) + wheel(60, 20),
    plane: path("M-120 -30Q-130 -44 -112 -46H70Q116 -42 124 -22Q110 -6 60 -6H-70Q-104 -10 -120 -30z", "#fff") + path("M-112 -44L-138 -92H-112L-78 -46z", "#b3122b") + path("M-14 -20L-58 34H-28L38 -18z", "#cfd6e2") + path("M4 -44L-22 -74H-2L34 -46z", "#cfd6e2") + path("M-118 -26H122Q112 -14 90 -10H-72Q-104 -12 -118 -26z", "#b3122b") + [-70, -48, -26, -4, 18, 40, 62].map(function (x) { return circle(x, -33, 5, "#37507f"); }).join("") + path("M88 -38Q106 -34 112 -28H88z", "#37507f")
  };

  var clouds = [[620, 100, 0.8], [900, 140, 1], [1390, 105, 0.9], [1800, 130, 1], [2250, 100, 0.8], [2750, 125, 0.9], [3150, 105, 0.8]].map(function (c) { return at(c[0], c[1], '<g transform="scale(' + c[2] + ')"><path d="M-60 0a26 26 0 0 1 12-46a40 40 0 0 1 74-8a30 30 0 0 1 40 54z" fill="#fff"/></g>'); }).join("");
  var stars = ""; for (var i = 0; i < 40; i++) stars += circle(i * 263 % 1200, i * 97 % 260, i % 3 ? 1.3 : 2.2, "#fff");

  var scene = '<svg class="ed-scene" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" role="img" aria-label="' + L("Tranh vẽ đường đi học, chạy ngang qua từng ngôi trường", "Drawing of the way to school, moving past each school in turn") + '">' +
    '<g class="ed-stars">' + stars + '</g><g class="ed-sun"><circle r="66" opacity="0.25"/><circle r="36"/></g><g data-layer="0.25" class="ed-clouds">' + clouds + '</g><g data-layer="0.6">' + back + '</g><g data-layer="1">' + world + '</g><g class="ed-ride"><g class="ed-hop">' +
    Object.keys(RIDES).map(function (k) { return '<g data-ride="' + k + '">' + RIDES[k] + "</g>"; }).join("") + "</g></g></svg>";

  /* ---------- Page ---------- */

  function button(action, value, text, cls) { return '<button type="button" data-edu="' + action + '" data-value="' + value + '" class="' + cls + '">' + text + "</button>"; }

  box.innerHTML = '<section class="ed-hero">' + scene + '<div class="ed-fx" aria-hidden="true"></div><div class="wrap ed-hero-text"><h1>' + L("Đường đi học", "The way to school") + '</h1><p class="ed-now" aria-live="polite"></p></div></section>' +
    '<nav class="ed-steps" aria-label="' + L("Các trường đã học", "Schools") + '"><div class="wrap"><ol>' + STOPS.map(function (s, i) { return "<li>" + button("stop", i, "<b>" + s.years + "</b><span>" + s.short + "</span>", "") + "</li>"; }).join("") + "</ol></div></nav>" +

    '<div class="wrap view"><section class="ed-card"></section>' +

    '<section><dl class="numbers four ed-numbers">' + [
      [L("Trường", "Schools"), SCHOOLS.length, L("từ lớp 1 tới đại học", "from first grade to university")],
      [L("Hà Nội tới Orme", "Hanoi to Orme"), far.toLocaleString(I18N.locale) + " km", L("theo đường thẳng", "in a straight line")],
      [L("Bay Hà Nội – Phoenix", "Hanoi – Phoenix flights"), crossings, L('lượt trong thời gian học ở Orme, theo <a href="destinations.html">nhật ký bay</a>', 'one-way journeys while at Orme, by the <a href="destinations.html">flight log</a>')],
      [L("Tốt nghiệp", "Graduated"), 2025, "RMIT"]
    ].map(function (n) { return "<div><dt>" + n[0] + "</dt><dd>" + n[1] + "</dd><dd>" + n[2] + "</dd></div>"; }).join("") + "</dl></section>" +

    '<section class="ed-time"><h2>' + L("Lệch nhau 14 tiếng", "Fourteen hours apart") + '</h2><p class="quiet">' + L("Kéo thanh trượt để xem khi ở nhà là mấy giờ thì ở trường Orme là mấy giờ.", "Drag the slider to see what time it was at Orme for each hour at home.") + '</p><div class="ed-skies">' +
    ["home", "orme"].map(function (k) { return '<div class="ed-sky" data-place="' + k + '"><i></i><strong>' + (k === "home" ? L("Hà Nội", "Hanoi") : "Orme, Arizona") + "</strong><b></b><span></span></div>"; }).join("") + '</div><div class="ed-slide"><input type="range" min="0" max="1425" step="15" aria-label="' + L("Giờ Hà Nội", "Time in Hanoi") + '">' + button("now", "", L("Bây giờ", "Now"), "chip") + "</div></section>" +

    '<section><h2>' + L("Kiểm tra 15 phút", "Pop quiz") + '</h2><div class="ed-paper"></div></section>' +

    '<section><details class="notes"><summary>' + L("Ghi chú và nguồn", "Notes and sources") + "</summary><p>" +
    L("Năm học cấp 1 và cấp 2 được tính ngược từ kỳ đầu cấp 3 (2016) theo hệ 5 + 4 năm. Tranh chỉ mang tính minh họa, không vẽ theo kiến trúc thật của các trường.", "The primary and lower secondary years are counted back from the first term of high school (2016), at 5 + 4 years. The drawings are illustrations and do not follow the schools’ real architecture.") + '</p><p class="sources">' + [
      ["https://tapchitoaan.vn/ha-noi-truong-tieu-hoc-doan-thi-diem-ngoi-truong-cua-uoc-mo-va-long-nhan-ai12139.html", "Đoàn Thị Điểm"], ["https://daimo.namtuliem.hanoi.gov.vn/documents/2171496/9590992/Tr%C3%ADch+ngang+Anh+h%C3%B9ng+Lao+%C4%91%E1%BB%99ng.pdf/ac8ac2c0-c294-4236-b99a-8f632ad7661f", L("Đoàn Thị Điểm: năm thành lập", "Đoàn Thị Điểm: founding year")],
      ["https://daibieunhandan.vn/ha-noi-tach-truong-thcs-giang-vo-thanh-2-truong-voi-mo-hinh-chat-luong-cao-10334406.html", "Giảng Võ"], ["https://en.wikipedia.org/wiki/Chu_V%C4%83n_An_High_School,_Hanoi", "Chu Văn An"], ["https://en.wikipedia.org/wiki/The_Orme_School", "The Orme School"], ["https://miamioh.edu/about-miami/history-traditions/index.html", "Miami University"], ["https://en.wikipedia.org/wiki/Miami_University", "Miami University (Wikipedia)"], ["https://www.rmit.edu.vn/about-us/why-choose-rmit/our-heritage", "RMIT"]
    ].map(function (s) { return '<a href="' + s[0] + '">' + s[1] + "</a>"; }).join(" ") + "</p></details></section></div>";

  /* ---------- Travelling ---------- */

  var layers = all("[data-layer]"), wheels = all(".ed-wheel"), ride = $(".ed-ride"), hero = $(".ed-hero");
  var here = 0, camera = 0, frame = 0, touring = 0;

  function overSea(x) { return (x > 2760 && x < 4560) || (x > 6960 && x < 8760); }

  // Puts the picture at x. lift is 0 on the ground and 1 high in the air.
  function draw(x) {
    camera = x;
    layers.forEach(function (g) { g.setAttribute("transform", "translate(" + -x * +g.dataset.layer + " 0)"); });
    wheels.forEach(function (w) { w.setAttribute("transform", "rotate(" + x * 2.6 % 360 + ")"); });
    var from = x < 4800 ? 2760 : 6960, lift = overSea(x) ? Math.sin(Math.PI * (x - from) / 1800) : 0;
    ride.setAttribute("transform", "translate(500 " + (526 - Math.min(1, lift * 1.5) * 250) + ") rotate(" + (overSea(x) ? -12 * Math.cos(Math.PI * (x - from) / 1800) : 0) + ")");
    var land = STOPS.reduce(function (a, s) { return Math.abs(s.x - x) < Math.abs(a.x - x) ? s : a; });
    ride.dataset.now = overSea(x) ? "plane" : land.ride;
  }

  function travel(to, done) {
    cancelAnimationFrame(frame);
    var start = camera, length = to - start, time = still ? 0 : Math.min(4200, 900 + Math.abs(length) * 1.1), begun = performance.now();
    ride.classList.toggle("back", length < 0);
    hero.classList.add("moving");
    (function step(t) {
      var p = time ? Math.max(0, Math.min(1, (t - begun) / time)) : 1, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2;
      draw(start + length * e);
      if (p < 1) { frame = requestAnimationFrame(step); return; }
      hero.classList.remove("moving");
      ride.classList.remove("back");
      if (done) done();
    })(begun);
  }

  function field(name, value) { return value ? "<div><dt>" + name + "</dt><dd>" + value + "</dd></div>" : ""; }

  function open(i, done) {
    here = i;
    var s = STOPS[i];
    hero.dataset.sky = s.sky;
    all('[data-edu="stop"]').forEach(function (b, k) {
      if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      b.parentElement.classList.toggle("past", k < i);
    });
    var step = $('[aria-current="step"]').parentElement, row = step.parentElement;
    row.scrollLeft = step.offsetLeft - row.offsetLeft - (row.clientWidth - step.clientWidth) / 2;
    $(".ed-now").innerHTML = "<strong>" + s.name + "</strong><span>" + s.level + ", " + s.years.replace("~", L("khoảng ", "about ")) + "</span>";
    $(".ed-card").innerHTML = '<div class="ed-book" style="--cover: ' + s.cover + '"><dl><dt class="ed-label">' + L("Nhãn vở", "Notebook") + "</dt>" +
      field(L("Họ tên", "Name"), "Minh Nguyen") + field(L("Trường", "School"), s.short) + field(L("Lớp", "Grade"), s.grade) + field(L("Năm", "Years"), s.years) + "</dl></div>" +
      "<div><h2>" + s.name + '</h2><p class="ed-place">' + s.place + "</p><p>" + s.text + '</p><dl class="numbers">' + s.facts.map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>"; }).join("") + "</dl>" + (s.links ? '<p class="see-also">' + L("Xem thêm: ", "See also: ") + s.links.map(function (l) { return '<a href="' + l[0] + '">' + l[1] + "</a>"; }).join(", ") + "</p>" : "") + '<div class="ed-actions">' +
      (still && i !== 0 && i !== 5 ? "" : button("tap", i, s.tap, "play")) + (i ? button("stop", i - 1, L("Trường trước", "Previous"), "chip") : "") + (i < STOPS.length - 1 ? button("stop", i + 1, L("Trường tiếp theo", "Next school"), "chip") : "") + button("tour", "", touring ? L("Dừng", "Stop") : L("Đi cả chặng đường", "Take the whole trip"), "chip") + "</div></div>" + (s.photo ? '<div class="ed-photo prints">' + Photos.rows(s.photo, 870) + "</div>" : "");
    travel(s.x, done);
  }

  function stopTour() { clearTimeout(touring); touring = 0; var b = $('[data-edu="tour"]'); if (b) b.textContent = L("Đi cả chặng đường", "Take the whole trip"); }

  function tour(i) {
    touring = -1;
    open(i, function () {
      if (!touring) return;
      if (i === STOPS.length - 1) { stopTour(); tap(i); return; }
      touring = setTimeout(function () { tour(i + 1); }, 2200);
    });
  }

  /* ---------- One small thing to do at each school ---------- */

  var audio;
  function boom(when, loud) {
    var o = audio.createOscillator(), g = audio.createGain();
    o.frequency.setValueAtTime(150, when);
    o.frequency.exponentialRampToValueAtTime(48, when + 0.3);
    g.gain.setValueAtTime(loud, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.5);
    o.connect(g).connect(audio.destination);
    o.start(when);
    o.stop(when + 0.55);
  }

  function replay(el, name) {
    if (!el) return;
    el.classList.remove(name);
    el.getBoundingClientRect();
    el.classList.add(name);
  }

  // Small pieces that fly or fall over the picture, then go away
  function throwIn(kind, count) {
    var colors = kind === "petal" ? ["#e23a26", "#f2583a", "#ff8a5c"] : kind === "leaf" ? ["#d9582b", "#e0a030", "#c9432b", "#f2c14e"] : ["#f0c36d", "#e61e2a", "#8fd3f0", "#fff"];
    for (var i = 0; i < count; i++) {
      var p = document.createElement("i");
      p.className = kind;
      p.style.cssText = "--x: " + Math.random() + "; --y: " + Math.random() + "; --turn: " + Math.round(Math.random() * 720 - 360) + "deg; --wait: " + (Math.random() * 0.6).toFixed(2) + "s; --c: " + colors[i % colors.length];
      p.addEventListener("animationend", function () { this.remove(); });
      $(".ed-fx").appendChild(p);
    }
  }

  function tap(i) {
    if (i === 0) {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        audio.resume();
        [0, 0.42, 0.84].forEach(function (t, k) { boom(audio.currentTime + 0.02 + t, k === 2 ? 0.7 : 0.45); });
      } catch (e) { /* no sound here */ }
      replay($(".ed-drum"), "hit");
    }
    if (i === 1) { replay($(".ed-flame"), "shake"); throwIn("petal", 34); }
    if (i === 2) throwIn("paper", 1);
    if (i === 3) replay($(".ed-hop"), "jump");
    if (i === 4) throwIn("leaf", 40);
    if (i === 5) hero.classList.toggle("lights-off");
    if (i === 6 && !still) { throwIn("cap", 7); throwIn("bit", 44); }
  }

  /* ---------- Two clocks ---------- */

  function part(h) { return h < 5 || h >= 19 ? "night" : h < 8 ? "dawn" : h < 16 ? "day" : "dusk"; }
  function doing(h) {
    return h < 6 || h >= 23 ? L("giờ ngủ", "asleep") : h < 7 ? L("dậy đi học", "getting up for school") : h < 11 ? L("đang trong lớp", "in class") : h < 13 ? L("nghỉ trưa", "lunch break") : h < 17 ? L("học buổi chiều", "afternoon classes") : h < 19 ? L("tan học, ăn tối", "after school, dinner") : L("làm bài tập", "homework");
  }
  function clocks(minutes) {
    [["home", minutes], ["orme", minutes - 14 * 60]].forEach(function (c) {
      var m = (c[1] + 1440) % 1440, h = Math.floor(m / 60), el = $('[data-place="' + c[0] + '"]');
      el.dataset.sky = part(h);
      el.querySelector("b").textContent = two(h) + ":" + two(m % 60);
      el.querySelector("span").textContent = doing(h) + (c[1] < 0 ? L(" (hôm trước)", " (the day before)") : "");
      el.style.setProperty("--p", (m / 1440).toFixed(3));
    });
    $(".ed-slide input").setAttribute("aria-valuetext", two(Math.floor(minutes / 60)) + ":" + two(minutes % 60));
  }
  function clockNow() {
    var t = new Date(Date.now() + 7 * 3600000), m = t.getUTCHours() * 60 + t.getUTCMinutes();
    $(".ed-slide input").value = m;
    clocks(m);
  }

  /* ---------- Quiz, on squared paper ---------- */

  var asked = 0, right = 0;
  function ask() {
    if (asked === QUIZ.length) {
      var mark = Math.round(right / QUIZ.length * 10);
      $(".ed-paper").innerHTML = '<div class="ed-mark"><b>' + mark + "</b></div><h3>" + (mark === 10 ? L("Điểm mười! Bạn thuộc đường đi học của mình rồi đấy.", "Full marks! You know my way to school.") : mark >= 6 ? L("Khá lắm! Xem lại chặng đường phía trên một chút nữa nhé.", "Well done! One more look at the trip above and you have it.") : L("Phải học lại bài rồi. Lên đầu trang ôn một vòng nhé!", "Time to revise. Take the trip at the top once more!")) + "</h3><p>" + L("Đúng " + right + " trên " + QUIZ.length + " câu, thang điểm 10.", right + " of " + QUIZ.length + " right, marked out of 10.") + '</p><div class="ed-options">' + button("retry", "", L("Làm lại", "Try again"), "ed-option") + "</div>";
      return;
    }
    $(".ed-paper").innerHTML = "<p>" + L("Câu ", "Question ") + (asked + 1) + "/" + QUIZ.length + "</p><h3>" + QUIZ[asked][0] + '</h3><div class="ed-options">' + SCHOOLS.map(function (s, i) { return button("answer", i, s, "ed-option"); }).join("") + '</div><p class="ed-reply" aria-live="polite"></p>';
  }
  function answer(b) {
    var q = QUIZ[asked], ok = +b.dataset.value === q[1];
    if (ok) right++;
    all('[data-edu="answer"]').forEach(function (o, i) { o.disabled = true; if (i === q[1]) o.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    $(".ed-reply").innerHTML = "<b>" + (ok ? L("Đúng rồi!", "Correct!") : L("Chưa đúng.", "Not quite.")) + "</b> " + q[2] + " ";
    asked++;
    $(".ed-reply").insertAdjacentHTML("beforeend", button("question", "", asked < QUIZ.length ? L("Câu tiếp", "Next question") : L("Nộp bài", "Hand it in"), "ed-option"));
    $('[data-edu="question"]').focus({ preventScroll: true });
  }

  /* ---------- Clicks ---------- */

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-edu]");
    if (!b) return;
    var action = b.dataset.edu, value = +b.dataset.value, inCard = b.closest(".ed-card");
    if (action === "stop") { stopTour(); open(value); }
    else if (action === "tour") { if (touring) stopTour(); else { hero.scrollIntoView({ block: "center" }); tour(0); } }
    else if (action === "tap") tap(value);
    else if (action === "now") clockNow();
    else if (action === "answer") answer(b);
    else if (action === "question") ask();
    else if (action === "retry") { asked = right = 0; ask(); }
    // The card was rebuilt: keep the keyboard where it was
    if (inCard && !b.isConnected) (all(".ed-card button").find(function (o) { return o.textContent === b.textContent; }) || $(".ed-card button")).focus({ preventScroll: true });
  });
  $(".ed-slide input").addEventListener("input", function () { clocks(+this.value); });

  if (still) box.classList.add("still");
  function route() { var i = STOPS.findIndex(function (s) { return s.id === location.hash.slice(1); }); stopTour(); open(Math.max(0, i)); if (i >= 0) $(".ed-card").scrollIntoView({ block: "start" }); }
  route();
  window.addEventListener("hashchange", route);
  clockNow();
  ask();
})();
