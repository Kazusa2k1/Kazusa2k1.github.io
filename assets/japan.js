// Destinations → Abroad → Japan: the trip of 31 August to 4 September 2025. Every text is written twice: L("Tiếng Việt", "English").
// Drawings are made here; the photos in assets/japan/ come from Wikimedia Commons (CREDITS) and are not the owner's own.
(function () {
  var L = I18N.pick, box = document.querySelector('[data-view="japan"]');
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.from(box.querySelectorAll(s)); }
  function press(list, on) { list.forEach(function (b) { b.setAttribute("aria-pressed", String(on(b))); }); }

  /* ---------- Data ---------- */

  // Photo, Japanese name, name, line on the screen, part of the photo to show
  var STOPS = [
    ["shinjuku", "新宿", "Shinjuku", L("Ba đứa thuê chung một căn Airbnb ở đây.", "The three of us shared an Airbnb here."), "50% 60%"],
    ["metro", "地下鉄", "Metro", L("Vé ba ngày, đi bao nhiêu chuyến cũng được.", "Three-day passes, as many rides as we liked."), "50% 50%"],
    ["akiba-night", "秋葉原", "Akihabara", L("Ngày nào mình cũng ra đây.", "I came here every single day."), "50% 55%"],
    ["yokohama", "横浜", "Yokohama", L("Ngày 4, cả ba cùng đi.", "Day 4, all three of us."), "50% 70%"]
  ];

  // Date, text, drawing
  var EMA = [
    [L("Tháng 4", "April"), L('Một lần mình sang nhà <a href="acqua.html">Tào</a> chơi, nó rủ tháng 9 đi Nhật.', 'I was over at <a href="acqua.html">Tào</a>’s place when the idea came up: Japan, in September.'), "house"],
    [L("Ngay tối hôm đó", "That same evening"), L('<a href="acqua.html#family">Bố</a> đồng ý cho đi, và chi trả hết 15 triệu tiền ở và vé máy bay.', '<a href="acqua.html#family">Dad</a> said yes, and paid for it all: 15 million dong for the stay and the flights.'), "yes"],
    [L("Thêm một người", "One more"), L("Khôi cũng đi cùng. Thế là đủ ba đứa.", "Khôi came along too. That made three of us."), "three"],
    [L("Cuối tháng 7", "End of July"), L("Làm xong visa.", "Our visas were ready."), "visa"],
    [L("Ngày 31/8", "31 August"), L("Lên đường.", "Off we went."), "plane"]
  ];

  // The Toei Shinjuku Line from Shinjuku to the stop beside Akihabara
  var LINE = [["新宿", "Shinjuku"], ["新宿三丁目", "Shinjuku-sanchōme"], ["曙橋", "Akebonobashi"], ["市ヶ谷", "Ichigaya"], ["九段下", "Kudanshita"], ["神保町", "Jimbōchō"], ["小川町", "Ogawamachi"], ["岩本町", "Iwamotochō"]];
  var ELSEWHERE = [["渋谷", "Shibuya"], ["上野", "Ueno"], ["六本木", "Roppongi"], ["浅草", "Asakusa"], ["銀座", "Ginza"], ["池袋", "Ikebukuro"]];

  // Brought home: id, name, price in yen. The same things, prices and covers as buy: "jp" in room.js.
  var HAUL = [["koichoco", "Koi to Senkyo to Chocolate", 2000], ["meteor", "Meteor World Actor", 2500], ["akatsuki", "Akatsuki no Goei", 2500], ["grisaia-rakuen", "Grisaia no Rakuen", 3000], ["mahoyo", "Mahoutsukai no Yoru", 3600],
    ["phantom-trigger", "Grisaia: Phantom Trigger Vol. 3", 1800], ["fortune-arterial", "Fortune Arterial", 1500], ["riddle-joker", "Riddle Joker", 3300]];

  // File on Wikimedia Commons, author, license
  var CREDITS = [
    ["Buildings with colorful neon street signs at blue hour, Shinjuku, Tokyo.jpg", "Basile Morin", "CC BY-SA 4.0"],
    ["Iwamotocho Station platforms - April 12 2021 various.jpeg", "Nesnad", "CC BY-SA 4.0"], ["Akihabara Night.jpg", "ElHeineken", "CC BY 4.0"], ["Akihabara Electric Town, Tokyo, 20240823 1617 5580.jpg", "Jakub Hałun", "CC BY 4.0"],
    ["Akihabara Main Street with Onari-kaidō Overpass at night - 秋葉原 Akihabara (uploaded on 2024-05-26 by Alek 龍道家 @Flickr 53748443690).jpg", "Alek 龍道家", "CC BY 2.0"],
    ["Akihabara Station at night 2.JPG", "そらみみ", "CC BY-SA 3.0"], ["Minato Mirai In Blue.jpg", "akumach", "CC BY 2.0"]
  ];

  function photo(id, alt, attributes) {
    return '<img src="assets/japan/' + id + '-s.webp" srcset="assets/japan/' + id + "-s.webp 800w, assets/japan/" + id + '.webp 1600w" alt="' + alt + '" loading="lazy" ' + (attributes || 'sizes="(max-width: 700px) 100vw, 600px"') + ">";
  }

  /* ---------- Drawings ---------- */

  // Somebody seen from behind, 300 tall, feet at 0,0
  function person(x, y, size, shirt, pack, trousers, hair) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + size + ')">' +
      '<ellipse cx="0" cy="0" rx="52" ry="8" fill="#000" opacity="0.28"/>' +
      '<path d="M-30-4v-122h60V-4H6l-6-96-6 96z" fill="' + trousers + '"/><path d="M-36 2q0-13 12-13h17V2zM36 2q0-13-12-13H7V2z" fill="#f4f1ea"/>' +
      '<path d="M-38-214q-20 8-22 42l-4 58q8 7 15 0l12-48zM38-214q20 8 22 42l4 58q-8 7-15 0l-12-48z" fill="' + shirt + '"/><circle cx="-57" cy="-108" r="9" fill="#e9b98f"/><circle cx="57" cy="-108" r="9" fill="#e9b98f"/>' +
      '<path d="M-40-214q40-20 80 0l4 102q-44 10-88 0z" fill="' + shirt + '"/><path d="M-11-240h22v24q-11 8-22 0z" fill="#dca87c"/>' +
      (pack ? '<rect x="-31" y="-210" width="62" height="82" rx="17" fill="' + pack + '"/><path d="M-22-162h44v26h-44z" fill="#000" opacity="0.18"/><path d="M-9-210q9-13 18 0" fill="none" stroke="' + pack + '" stroke-width="5"/>' : "") +
      '<circle cx="-29" cy="-258" r="6" fill="#dca87c"/><circle cx="29" cy="-258" r="6" fill="#dca87c"/><path d="' + hair + '" fill="#17131a"/></g>';
  }
  var HAIR = ["M-29-246q-7-52 29-54 36 2 29 54-10 12-29 11-19 1-29-11z", "M-31-242q-8-40 4-52l6 3 7-11 9 6 10-8 8 10 11-2 1 11q10 14 4 43l-9 4-9-4-11 6-11-6-9 4z", "M-29-252q-5-46 29-46 34 0 29 46l-6 14q-23 8-46 0z"];
  function friends(places, y, size) {
    return person(places[0], y, size * 1.02, "#2f7f8c", "#1d3440", "#3a3f52", HAIR[0]) + person(places[1], y + 8, size * 0.98, "#b3232f", "#26202c", "#2b3350", HAIR[1]) + person(places[2], y, size, "#e0a63c", "#5b3a26", "#4b4a48", HAIR[2]);
  }

  // A train seen from inside. The photo is behind it and shows through the windows and the doors.
  function train() {
    var straps = "", seats = "";
    [80, 150, 220, 290, 360, 430, 1010, 1080, 1150, 1220, 1290, 1360].forEach(function (x, i) {
      straps += '<g class="jp-strap" style="--d: ' + (-i * 0.23).toFixed(2) + 's"><path d="M' + x + ' 24v46" stroke="#a89f8c" stroke-width="7"/><path d="M' + (x - 14) + " 96a14 14 0 1 1 28 0 14 14 0 1 1-28 0" + '" fill="none" stroke="#857c6a" stroke-width="6"/></g>';
    });
    [40, 1000].forEach(function (x) {
      seats += '<rect x="' + x + '" y="372" width="400" height="98" rx="14" fill="#9c2a36"/><rect x="' + x + '" y="452" width="400" height="44" rx="12" fill="#b93a45"/><path d="M' + (x + 10) + ' 496h380v38H' + (x + 10) + 'z" fill="#5d5a59"/>';
      for (var i = 1; i < 6; i++) seats += '<path d="M' + (x + i * 66.6) + ' 380v110" stroke="#7d1d29" stroke-width="3"/>';
    });
    function leaf(x, side) {
      return '<g class="jp-leaf ' + side + '"><path fill-rule="evenodd" d="M' + x + " 70h210v480h-210zM" + (x + 34) + " 130v230q0 14 14 14h114q14 0 14-14v-230q0-14-14-14h-114q-14 0-14 14z" + '" fill="#d4d8da"/><path d="M' + (side === "left" ? x + 206 : x + 4) + ' 70v480" stroke="#50565c" stroke-width="7"/><path d="M' + (x + 20) + ' 470h170" stroke="#f0c36d" stroke-width="12"/><path d="M' + (x + 60) + " 124l-20 90M" + (x + 90) + ' 124l-46 200" stroke="#fff" stroke-width="7" opacity="0.28"/></g>';
    }
    return '<svg class="jp-inside" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" role="img" aria-label="' + L("Hình vẽ ba người bạn đứng trước cửa tàu, bên ngoài là ảnh thật của nơi đang tới", "Drawing of three friends at the doors of a train, with a real photo of the stop outside") + '">' +
      '<defs><clipPath id="jp-door"><path d="M510 70h420v480H510z"/></clipPath><linearGradient id="jp-wall" x2="0" y2="1"><stop stop-color="#f6f1e5"/><stop offset="1" stop-color="#d9d2c2"/></linearGradient></defs>' +
      '<g clip-path="url(#jp-door)">' + leaf(510, "left") + leaf(720, "right") + "</g>" +
      '<path fill-rule="evenodd" d="M-600-400h2640v1100H-600zM510 70v480h420V70zM64 128v196q0 18 18 18h316q18 0 18-18V128q0-18-18-18H82q-18 0-18 18zM1024 128v196q0 18 18 18h316q18 0 18-18V128q0-18-18-18h-316q-18 0-18 18z" fill="url(#jp-wall)"/>' +
      '<path d="M64 128v196q0 18 18 18h316q18 0 18-18V128q0-18-18-18H82q-18 0-18 18zM1024 128v196q0 18 18 18h316q18 0 18-18V128q0-18-18-18h-316q-18 0-18 18z" fill="none" stroke="#8d9297" stroke-width="9"/><path d="M505 552V65h430v487" fill="none" stroke="#8d9297" stroke-width="10"/>' +
      '<path d="M-600 550h2640v150H-600z" fill="#6f6c6b"/><path d="M500 550h440v16H500z" fill="#f0c36d"/>' + seats +
      '<path d="M-600 24h2640" stroke="#b9bec2" stroke-width="8"/><path d="M462 0v550M978 0v550" stroke="#c6cbcf" stroke-width="11"/>' + straps +
      friends([612, 722, 832], 566, 1) +
      '<g class="jp-names" text-anchor="middle"><text x="612" y="592">Tào</text><text x="722" y="592">' + L("Mình", "Me") + '</text><text x="832" y="592">Khôi</text></g></svg>';
  }

  var PICTURES = {
    house: '<circle cx="24" cy="24" r="10" fill="#fff2c4"/><path d="M26 62l46-32 46 32v48H26z" fill="#f3d9a8"/><path d="M18 66l54-40 54 40" fill="none" stroke="#a3322d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 72h24v20H42z" fill="#ffd25e"/><path d="M82 74h20v36H82z" fill="#7a4a2a"/><path d="M122 46q0-10 10-10h44q10 0 10 10v22q0 10-10 10h-34l-14 10 3-11q-9-1-9-9z" fill="#fff"/><circle cx="154" cy="57" r="11" fill="#d3222a"/>',
    yes: '<path d="M30 34h120v70H30z" fill="#b3232f"/><path d="M30 34l60 40 60-40" fill="none" stroke="#f0c36d" stroke-width="4"/><path d="M52 14h76v44l-38 26-38-26z" fill="#e8f0d8"/><text x="90" y="46" font-size="25" font-weight="700" text-anchor="middle" fill="#2f6b46">15 ' + L("tr", "M") + '</text><g transform="rotate(-14 156 84)"><circle cx="156" cy="84" r="24" fill="#fff8ec" stroke="#d3222a" stroke-width="5"/><path d="M144 84l9 10 17-20" fill="none" stroke="#d3222a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>',
    three: '<path d="M0 104h200v16H0z" fill="#c8884e"/>' + friends([52, 100, 148], 108, 0.31),
    visa: '<rect x="22" y="14" width="74" height="96" rx="7" fill="#2f5d3a"/><circle cx="59" cy="52" r="17" fill="none" stroke="#f0c36d" stroke-width="4"/><path d="M59 41l3.500 7.500 8 1-6 5.500 1.500 8-7-4-7 4 1.500-8-6-5.500 8-1zM40 86h38" fill="#f0c36d" stroke="#f0c36d" stroke-width="3"/><g transform="rotate(7 140 62)"><rect x="92" y="28" width="94" height="68" rx="5" fill="#f9f1f4" stroke="#d9a3b5" stroke-width="3"/><path d="M102 42h22v28h-22z" fill="#d7c3cb"/><path d="M134 44h40M134 54h32M102 82h72" stroke="#a87c8d" stroke-width="4"/>' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="160" cy="62" rx="5" ry="8" fill="#ef86a8" transform="rotate(' + a + ' 160 70)"/>'; }).join("") + '<circle cx="160" cy="70" r="3" fill="#fff"/></g>',
    plane: '<circle cx="100" cy="58" r="38" fill="#d3222a"/><path d="M14 112l62-62q8-7 16 0l8 7 8-7q8-7 16 0l62 62z" fill="#3c557f"/><path d="M76 50q8-7 16 0l8 7 8-7q8-7 16 0l17 17-13 7-10-8-10 11-9-10-9 9-10-9-9 7-12-7z" fill="#fff"/><g transform="translate(148 28) rotate(-16)"><path d="M-32-4h52q14 1 18 6-4 6-18 6h-46z" fill="#fff"/><path d="M-32-4l-8-15h9l13 15zM0 3l-15 23h11L18 3zM2-4l-9-14h8L16-4z" fill="#dfe8f2"/></g>'
  };

  /* ---------- The page ---------- */

  var total = HAUL.reduce(function (n, h) { return n + h[2]; }, 0);
  function yen(n) { return n.toLocaleString(I18N.locale) + " " + L("yên", "yen"); }
  function dots(list) { return list.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8"/>'; }).join(""); }

  // Only Shinjuku, Akihabara and Yokohama are real stops here; the small dots have no names on purpose
  var MAP = '<svg class="jp-map" viewBox="0 0 760 560" data-who="me" role="img" aria-label="' + L("Bản đồ vẽ tay: Shinjuku ở phía tây, Akihabara ở phía đông, Yokohama ở phía nam", "Hand-drawn map: Shinjuku in the west, Akihabara in the east, Yokohama in the south") + '">' +
    '<rect width="760" height="560" rx="14" fill="#f7efdd"/><path d="M760 300q-120-30-190 20-70 46-120 60-60 20-70 80-20 60-50 100h416q14 0 14-14z" fill="#a9d3e0"/><path d="M560 430q20-10 40 0t40 0M610 480q20-10 40 0t40 0M500 510q20-10 40 0t40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
    '<text x="742" y="400" text-anchor="end" class="jp-sea">' + L("Vịnh Tokyo", "Tokyo Bay") + '</text><path d="M250 90h170q70 0 70 70v110q0 60-60 60H270q-80 0-80-80V150q0-60 60-60z" fill="none" stroke="#8cc152" stroke-width="7" stroke-dasharray="16 9" opacity="0.75"/>' +
    '<g class="jp-route them" fill="none"><path d="M190 200L130 130 120 70M190 200l-80 60-40 90M190 200l80 50 60 80 90 60M190 200l70-80 110-70 170 30 110 70" stroke="#1f7f95"/><path d="M190 214l60 70 120 10 110-60 100 30 70-70M190 200l-100-20" stroke="#d98a17"/><g class="jp-dots">' + dots([[130, 130], [120, 70], [110, 260], [70, 350], [270, 250], [330, 330], [420, 390], [260, 120], [370, 50], [540, 80], [650, 150], [250, 284], [370, 294], [580, 264], [650, 194], [90, 180]]) + "</g></g>" +
    '<g class="jp-route me" fill="none"><path d="M190 200h90l50-30h160" stroke="#c0202c"/></g>' +
    '<g class="jp-route all" fill="none"><path d="M178 200v130l70 90v62" stroke="#1f7f95"/><path d="M190 200v126l70 90v66" stroke="#c0202c"/><path d="M202 200v122l70 90v70" stroke="#d98a17"/></g>' +
    '<g class="jp-car me"><rect x="-24" y="-12" width="48" height="24" rx="7" fill="#c0202c"/><path d="M-16-6h9v8h-9zM-4-6H5v8h-9zM9-6h8v8H9z" fill="#fff"/></g><g class="jp-car all"><rect x="-24" y="-12" width="48" height="24" rx="7" fill="#4a0a0a"/><path d="M-16-6h9v8h-9zM-4-6H5v8h-9zM9-6h8v8H9z" fill="#fff"/></g>' +
    '<g class="jp-station"><circle cx="190" cy="200" r="15"/><text x="168" y="206" text-anchor="end">Shinjuku</text><circle cx="490" cy="170" r="15"/><text x="514" y="164">Akihabara</text><circle cx="260" cy="488" r="15"/><text x="236" y="495" text-anchor="end">Yokohama</text></g></svg>';
  var WHO = {
    me: [L("Mình", "Me"), L("Ngày nào mình cũng ra Akihabara, nhiều đến mức thuộc luôn chuyến tàu đến đó.", "I went to Akihabara every day, so often that I knew the train there by heart.")],
    them: [L("Tào và Khôi", "Tào and Khôi"), L("Hai đứa kia đi được nhiều nơi hơn mình. Các chấm không tên trên bản đồ chỉ để minh họa.", "The other two saw far more of the city than I did. The unnamed dots on the map are only for show.")],
    all: [L("Ngày 4, cả ba", "Day 4, all three"), L("Ngày 4, ba đứa cùng nhau ra Yokohama.", "On day 4 the three of us went to Yokohama together.")]
  };

  function ticket(n) {
    return '<div class="jp-ticket"><small>' + L("Vé metro", "Metro pass") + "</small><b>" + L("3 ngày", "3 days") + "</b><span>" + L("Lần mua thứ " + n, n === 1 ? "First one" : "Second one") + "</span></div>";
  }

  box.innerHTML =
    '<section class="jp-hero" aria-label="' + L("Chuyến tàu qua bốn điểm dừng", "A train ride through four stops") + '"><div class="jp-lcd"><div class="wrap"><div class="jp-title"><h2>' + L("Nhật Bản", "Japan") + "</h2><p>" + L("31/8 – 4/9/2025, cùng Tào và Khôi", "31 August – 4 September 2025, with Tào and Khôi") + "</p></div>" +
      '<div class="jp-next" aria-live="polite"><b lang="ja"></b><p><strong></strong><span></span></p></div><div class="jp-stops">' + STOPS.map(function (s, i) { return '<button type="button" data-jp="stop" data-value="' + i + '" aria-pressed="false"><i></i>' + s[2] + "</button>"; }).join("") + "</div></div></div>" +
      '<div class="jp-train"><div class="jp-outside">' + STOPS.map(function (s) { return photo(s[0], "", 'sizes="100vw" style="object-position: ' + s[4] + '"'); }).join("") + "</div>" + train() + "</div></section>" +

    '<div class="wrap view"><section><h2>' + L("Từ một lời rủ tới sân bay", "From an idea to the airport") + '</h2><ol class="jp-ema">' + EMA.map(function (e, i) {
      return '<li style="--d: ' + -i * 0.7 + 's"><div><svg viewBox="0 0 200 120" aria-hidden="true">' + PICTURES[e[2]] + "</svg><h3>" + e[0] + "</h3><p>" + e[1] + "</p></div></li>";
    }).join("") + "</ol></section>" +

    '<section class="jp-days"><div><h2>' + L("Ở Shinjuku, đi quanh Tokyo", "Based in Shinjuku, out across Tokyo") + "</h2><p>" + L("Ba đứa thuê Airbnb ở Shinjuku và hầu như chỉ đi quanh Tokyo. Ai cũng có vé metro ba ngày, đi thoải mái, và mua hai lần là đủ cho cả chuyến.", "We rented an Airbnb in Shinjuku and mostly stayed around Tokyo. Each of us had a three-day metro pass with unlimited rides, and buying it twice covered the whole trip.") + "</p>" +
      '<div class="jp-tickets">' + ticket(1) + ticket(2) + '</div><div class="jp-who">' + Object.keys(WHO).map(function (k) { return '<button type="button" class="chip" data-jp="who" data-value="' + k + '" aria-pressed="false">' + WHO[k][0] + "</button>"; }).join("") + '</div><p class="jp-said" aria-live="polite"></p></div>' + MAP + "</section>" +

    '<section><div class="jp-akiba"><div class="station" aria-hidden="true"><div class="station-name"><b>JY<i>03</i></b><span lang="ja">秋葉原</span><small lang="ja">あきはばら</small></div><div class="station-line"></div><div class="station-next"><span>Okachimachi</span><strong>Akihabara</strong><span>Kanda</span></div></div>' +
      "<div><h2>" + L("Akihabara, ngày nào cũng tới", "Akihabara, every single day") + "</h2><p>" + L("Tào và Khôi đi nhiều nơi khác, còn mình ngày nào cũng quay lại Akihabara, tới mức thuộc luôn chuyến tàu đến đó.", "Tào and Khôi saw many other places. I went back to Akihabara every day, until I knew the train there by heart.") + "</p></div></div>" +
      '<div class="jp-photos"><figure>' + photo("akiba-day", L("Phố Akihabara ban ngày với các tòa nhà phủ kín biển quảng cáo", "A street in Akihabara by day, its buildings covered in signs")) + "<figcaption>" + L("Phố điện tử, ban ngày", "Electric Town by day") + "</figcaption></figure><figure>" + photo("akiba-station", L("Cửa ga Akihabara buổi tối", "The entrance of Akihabara Station in the evening")) + "<figcaption>" + L("Cửa ga Akihabara", "Akihabara Station") + "</figcaption></figure><figure>" + photo("akiba-train", L("Tàu chạy trên cây cầu xanh bắc qua phố chính Akihabara ban đêm", "A train on the green bridge over Akihabara’s main street at night")) + "<figcaption>" + L("Tàu chạy ngang phố chính", "A train over the main street") + "</figcaption></figure></div>" +
      '<div class="jp-game"></div></section></div>' +

    '<section class="jp-yokohama" data-jp-sky>' + photo("yokohama", L("Vịnh Yokohama lúc chập tối với vòng đu quay và các tòa nhà sáng đèn", "Yokohama’s waterfront at dusk, with its Ferris wheel and lit-up towers"), 'sizes="100vw"') + '<div class="jp-sky" aria-hidden="true"></div>' +
      '<svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-600 232h2640v60H-600z" fill="#2b2230"/><path d="M-600 150h2640M-600 182h2640M-600 210h2640" stroke="#4b4152" stroke-width="5"/><path d="M-600 140h2640" stroke="#6a5d70" stroke-width="12"/>' + Array.from({ length: 24 }, function (x, i) { return '<path d="M' + (i * 110 - 560) + ' 140v96" stroke="#6a5d70" stroke-width="9"/>'; }).join("") + friends([620, 720, 820], 244, 0.78) + "</svg>" +
      '<div class="wrap"><h2>' + L("Ngày 4, Yokohama", "Day 4, Yokohama") + "</h2><p>" + L("Ngày cả ba đứa đi cùng nhau.", "The day all three of us went out together.") + '</p><button type="button" class="chip" data-jp="fireworks">' + L("Bắn pháo hoa", "Set off fireworks") + "</button></div></section>" +

    '<div class="wrap view"><section class="jp-haul"><div><h2>' + L("Trong vali lúc về", "In the suitcase home") + "</h2><p>" + L("Mấy hộp visual novel và một artbook, tổng cộng " + yen(total) + ".", "Boxed visual novels and an art book, " + yen(total) + " in all.") + " " + L('Thêm một tấm <a class="jp-link" href="room.html#akiha">standee Tohno Akiha</a>.', 'And a small <a class="jp-link" href="room.html#akiha">standee of Akiha Tohno</a>.') + '</p><a class="jp-link" href="room.html">' + L("Xem chúng trên kệ trong phòng mình", "See them on the shelves in my room") + '</a></div><ul class="jp-case">' +
      HAUL.map(function (h, i) { return '<li style="--r: ' + [-3, 2, -1, 3, -2, 1, -3, 2][i] + 'deg"><img src="assets/room/covers/' + h[0] + '.webp" alt="" loading="lazy"><strong><a href="room.html#' + h[0] + '">' + h[1] + "</a></strong><small>" + yen(h[2]) + "</small></li>"; }).join("") + "</ul></section>" +
    '<section><details class="notes"><summary>' + L("Nguồn ảnh", "Photo credits") + "</summary><p>" + L("Ảnh phong cảnh là ảnh tư liệu từ Wikimedia Commons, đã thu nhỏ, không phải ảnh chụp trong chuyến đi.", "The photos of places come from Wikimedia Commons, scaled down. They were not taken on this trip.") + '</p><p class="sources">' +
      CREDITS.map(function (c) { return '<a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c[0].replace(/ /g, "_")) + '">' + c[1] + ", " + c[2] + "</a>"; }).join(" ") + "</p></details></section></div>";

  /* ---------- The train ---------- */

  var timers = [];
  function arrive(i) {
    var s = STOPS[i];
    press(all('[data-jp="stop"]'), function (b) { return +b.dataset.value === i; });
    $(".jp-next b").textContent = s[1];
    $(".jp-next strong").textContent = s[2];
    $(".jp-next span").textContent = s[3];
  }
  function look(i) { all(".jp-outside img").forEach(function (img, n) { img.classList.toggle("on", n === i); }); }
  function ride(i) {
    timers.forEach(clearTimeout);
    arrive(i);
    if (still) return look(i);
    $(".jp-train").classList.add("moving");
    timers = [setTimeout(function () { look(i); }, 900), setTimeout(function () { $(".jp-train").classList.remove("moving"); }, 1900)];
  }

  /* ---------- The way to Akihabara ---------- */

  var at = 0, wrong = 0, said = "", choices = [];
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = list[i]; list[i] = list[j]; list[j] = x; }
    return list;
  }
  function deal() {
    if (at < LINE.length - 1) choices = shuffle([LINE[at + 1]].concat(shuffle(LINE.slice(at + 2).concat(ELSEWHERE)).slice(0, 2)));
  }
  function drawGame() {
    var end = at === LINE.length - 1;
    $(".jp-game").innerHTML = "<h3>" + L("Bạn có thuộc đường tới Akihabara không?", "Do you know the way to Akihabara?") + "</h3><p>" + L("Tuyến Toei Shinjuku chạy từ Shinjuku tới Iwamotochō, cách Akihabara vài phút đi bộ. Chọn đúng ga tiếp theo.", "The Toei Shinjuku Line runs from Shinjuku to Iwamotochō, a few minutes’ walk from Akihabara. Pick the next stop each time.") + "</p>" +
      '<ol class="jp-line">' + LINE.map(function (s, i) { return '<li class="' + (i < at ? "past" : i === at ? "here" : "") + '"><i></i><span>' + (i <= at ? '<b lang="ja">' + s[0] + "</b>" + s[1] : "?") + "</span></li>"; }).join("") + "</ol>" +
      '<p class="jp-tell" aria-live="polite">' + (end ? (wrong ? L("Tới nơi rồi, nhầm " + wrong + " lần. Mình cũng phải đi nhiều mới thuộc.", "You made it, with " + wrong + (wrong === 1 ? " wrong turn" : " wrong turns") + ". It took me a few rides too.") : L("Tới nơi, không nhầm ga nào! Bạn cũng thuộc như mình.", "You made it without a single mistake. You know it as well as I do.")) : said || L("Đang ở " + LINE[at][1] + ". Ga tiếp theo là?", "Now at " + LINE[at][1] + ". What comes next?")) + "</p>" +
      '<div class="jp-choices">' + (end ? '<button type="button" class="chip" data-jp="again">' + L("Đi lại từ đầu", "Ride again") + "</button>" : choices.map(function (c) { return '<button type="button" class="chip" data-jp="pick" data-value="' + c[1] + '"><b lang="ja">' + c[0] + "</b> " + c[1] + "</button>"; }).join("")) + "</div>";
  }
  function pick(name) {
    var right = name === LINE[at + 1][1];
    if (right) { at++; said = ""; deal(); }
    else { wrong++; said = L("Không phải " + name + ". Thử lại nhé.", "Not " + name + ". Try again."); }
    drawGame();
    var next = right ? $(".jp-choices button") : $('.jp-choices [data-value="' + name + '"]');
    if (next) next.focus({ preventScroll: true });
  }

  /* ---------- Fireworks ---------- */

  function burst(x, y) {
    var sky = $(".jp-sky"), color = ["#ffd25e", "#ff7d8a", "#8fe3ff", "#c9f07c", "#ffb3ec"][Math.floor(Math.random() * 5)], rays = "";
    for (var i = 0; i < 48; i++) {
      var a = i * (i < 28 ? 360 / 28 : 18), far = i < 28 ? 90 : 52;
      rays += '<path pathLength="1" d="M0 0L' + (Math.cos(a * Math.PI / 180) * far).toFixed(1) + " " + (Math.sin(a * Math.PI / 180) * far).toFixed(1) + '"/>';
    }
    sky.insertAdjacentHTML("beforeend", '<svg viewBox="-100 -100 200 200" style="left: ' + x + "%; top: " + y + "%; --size: " + (200 + Math.random() * 160).toFixed(0) + 'px" stroke="' + color + '">' + rays + "</svg>");
    var made = sky.lastElementChild;
    setTimeout(function () { made.remove(); }, 1900);
  }
  function show() {
    for (var i = 0; i < 6; i++) setTimeout(function () { burst(12 + Math.random() * 76, 8 + Math.random() * 36); }, still ? 0 : i * 260);
  }

  /* ---------- Start ---------- */

  function who(k) {
    $(".jp-map").dataset.who = k;
    $(".jp-said").textContent = WHO[k][1];
    press(all('[data-jp="who"]'), function (b) { return b.dataset.value === k; });
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-jp]"), sky = e.target.closest("[data-jp-sky]");
    if (b) {
      var d = b.dataset;
      if (d.jp === "stop") ride(+d.value);
      else if (d.jp === "who") who(d.value);
      else if (d.jp === "pick") pick(d.value);
      else if (d.jp === "again") { at = wrong = 0; said = ""; deal(); drawGame(); $(".jp-choices button").focus({ preventScroll: true }); }
      else if (d.jp === "fireworks") show();
    } else if (sky) {
      var r = sky.getBoundingClientRect();
      burst((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
    }
  });

  arrive(0);
  look(0);
  who("me");
  deal();
  drawGame();
})();
