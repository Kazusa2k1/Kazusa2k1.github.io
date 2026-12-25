// Destinations → Vietnam → Hanoi. Every text is written twice, side by side: L("Tiếng Việt", "English").
(function () {
  var L = I18N.pick, box = document.querySelector('[data-view="hanoi"]');
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function now() { return new Date(Date.now() + 7 * 3600000); }   // Hanoi is always UTC+7; read it with getUTC*
  function two(n) { return String(n).padStart(2, "0"); }
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.from(box.querySelectorAll(s)); }
  function press(list, on) { list.forEach(function (b) { b.setAttribute("aria-pressed", String(on(b))); }); }

  /* ---------- Data ---------- */

  // From, to (hour), sun or moon position in the picture, name
  var SKIES = {
    dawn: { from: 5, to: 8, at: [250, 235], name: L("Bình minh", "Dawn") },
    day: { from: 8, to: 16, at: [775, 85], name: L("Ban ngày", "Day") },
    dusk: { from: 16, to: 19, at: [900, 225], name: L("Hoàng hôn", "Dusk") },
    night: { from: 19, to: 29, at: [880, 95], name: L("Đêm", "Night") }
  };

  var MONTHS = L("Th1 Th2 Th3 Th4 Th5 Th6 Th7 Th8 Th9 Th10 Th11 Th12", "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec").split(" ");
  // Name, months in bloom, colour, where the eye goes
  var FLOWERS = [
    [L("Hoa đào", "Peach blossom"), [1, 2], "#f58fb0", L("sắc hồng của Tết", "the pink of Tết")],
    [L("Hoa ban", "Bauhinia"), [2, 3], "#d9a6e8", L("tím nhạt đầu xuân", "pale purple in early spring")],
    [L("Hoa sưa", "Sưa blossom"), [3], "#ffffff", L("trắng xóa vài ngày rồi rụng", "white for a few days, then gone")],
    [L("Hoa gạo", "Red silk cotton"), [3, 4], "#ef5a3c", L("đỏ rực trên cành trụi lá", "bright red on bare branches")],
    [L("Hoa loa kèn", "Easter lily"), [4], "#f6f3d8", L("theo những gánh hàng rong xuống phố", "sold from street vendors’ baskets")],
    [L("Hoa phượng", "Flame tree"), [5, 6], "#ff4b2b", L("báo mùa thi và nghỉ hè", "exam season and summer break")],
    [L("Hoa sen", "Lotus"), [6, 7], "#ff9ec4", L("sen Tây Hồ, dùng ướp trà", "West Lake lotus, used to scent tea")],
    [L("Hoa sữa", "Milk flower"), [9, 10, 11], "#dfeec0", L("thơm nồng cả con phố về đêm", "a heavy scent down whole streets at night")],
    [L("Cúc họa mi", "Ox-eye daisy"), [10, 11], "#fff2a8", L("chớm đông, chỉ vài tuần", "just before winter, for a few weeks")],
    [L("Hoa cải vàng", "Yellow mustard"), [12], "#ffd23f", L("nở ven sông Hồng", "along the Red River")]
  ];

  // From, to (hour), name, what it is, drawing if not a bowl
  var FOODS = [
    [5, 10, L("Phở bò", "Beef phở"), L("Nước dùng trong, bánh phở mềm, thêm quẩy. Bữa sáng quen thuộc nhất của Hà Nội.", "Clear broth, soft noodles and a fried dough stick on the side. Hanoi’s most familiar breakfast.")],
    [5, 10, L("Xôi xéo", "Xôi xéo"), L("Xôi nghệ vàng, đỗ xanh thái mỏng, hành phi, gói trong lá.", "Turmeric sticky rice with shaved mung bean and fried shallots, wrapped in a leaf.")],
    [5, 10, L("Bánh cuốn Thanh Trì", "Thanh Trì rice rolls"), L("Bánh tráng mỏng tang, chấm nước mắm loãng, ăn kèm chả quế.", "Paper-thin steamed rice sheets with light fish sauce and cinnamon pork.")],
    [5, 10, L("Bún thang", "Bún thang"), L("Trứng, giò, thịt gà thái chỉ xếp đều trên bát bún. Món cầu kỳ của các bà nội trợ Hà Nội.", "Egg, ham and chicken in fine strips over noodles. A dish known for the care it takes.")],
    [10, 14, L("Bún chả", "Bún chả"), L("Thịt nướng than hoa thả trong nước chấm, ăn với bún và rau sống.", "Charcoal-grilled pork in a bowl of dipping sauce, with noodles and herbs.")],
    [10, 14, L("Bún đậu mắm tôm", "Bún đậu mắm tôm"), L("Đậu rán giòn, bún lá và bát mắm tôm đánh bông. Mùi mạnh, nghiện lâu.", "Crisp tofu, pressed noodles and whipped shrimp paste. Strong smell, hard to give up.")],
    [10, 14, L("Chả cá", "Chả cá"), L("Cá ướp nghệ, xào với thì là và hành ngay tại bàn.", "Turmeric fish fried with dill and spring onion at the table.")],
    [14, 17, L("Cà phê trứng", "Egg coffee"), L("Ra đời năm 1946, khi ông Nguyễn Văn Giảng dùng lòng đỏ trứng thay cho sữa đang khan hiếm.", "Invented in 1946, when Nguyễn Văn Giảng used egg yolk in place of milk, which was scarce."), "coffee"],
    [14, 17, L("Trà đá vỉa hè", "Pavement iced tea"), L("Một cốc trà, một chiếc ghế nhựa thấp và chuyện trên trời dưới biển.", "A glass of tea, a low plastic stool and talk about everything."), "tea"],
    [14, 17, L("Kem Tràng Tiền", "Tràng Tiền ice cream"), L("Kem que đứng ăn ngay ở cửa hàng, mùa đông vẫn đông khách.", "Ice cream on a stick, eaten standing up, popular even in winter."), "ice"],
    [17, 22, L("Bánh tôm Hồ Tây", "West Lake shrimp cakes"), L("Tôm và khoai lang rán giòn, ăn lúc còn nóng bên hồ.", "Shrimp and sweet potato fritters, eaten hot by the lake.")],
    [17, 22, L("Phở cuốn", "Phở rolls"), L("Bánh phở chưa cắt cuộn thịt bò và rau thơm, nổi tiếng ở khu Ngũ Xã.", "Uncut phở sheets around beef and herbs, a specialty of the Ngũ Xã area.")],
    [17, 22, L("Nem chua rán", "Fried nem chua"), L("Món ăn vặt buổi tối quen thuộc của học sinh, sinh viên.", "The evening snack every student knows.")],
    [22, 29, L("Phở đêm", "Late-night phở"), L("Bát phở nóng khi cả phố đã ngủ.", "A hot bowl when the street is already asleep.")],
    [22, 29, L("Xôi đêm", "Late-night xôi"), L("Xôi nóng với thịt kho, trứng, pate cho người về muộn.", "Hot sticky rice with braised pork, egg and pâté for people heading home late.")]
  ];

  // Name, latitude, longitude, text, picture
  var PLACES = [
    [L("Hồ Gươm", "Hoàn Kiếm Lake"), 21.0271, 105.8524, L("Trái tim của thành phố. Truyền thuyết kể vua Lê Lợi trả gươm báu cho rùa thần ở đây, nên hồ mang tên Hoàn Kiếm. Giữa hồ là Tháp Rùa.", "The heart of the city. Legend says King Lê Lợi gave his magic sword back to a golden turtle here, hence the name “Lake of the Returned Sword”. Turtle Tower stands in the middle."), "lake"],
    [L("Cầu Thê Húc", "Thê Húc Bridge"), 21.0312, 105.8527, L("Cầu gỗ sơn đỏ dẫn ra đền Ngọc Sơn. Tên cầu có nghĩa là nơi đậu lại của ánh mặt trời buổi sớm.", "The red wooden bridge to Ngọc Sơn Temple. Its name means the place where the morning sunlight rests."), "bridge-huc"],
    [L("Phố cổ", "Old Quarter"), 21.0352, 105.8500, L("Khu phố nghề ba mươi sáu phố phường, nhà ống san sát, dây điện chằng chịt và xe máy không ngừng.", "The old guild streets: narrow tube houses, tangled wires and motorbikes that never stop."), "old-quarter"],
    [L("Cầu Long Biên", "Long Biên Bridge"), 21.0436, 105.8590, L("Cây cầu thép xây từ năm 1899 qua sông Hồng, tàu hỏa chạy giữa, xe máy và người đi bộ hai bên.", "A steel bridge over the Red River, begun in 1899. Trains run down the middle, motorbikes and walkers on both sides."), "long-bien"],
    [L("Chùa Trấn Quốc", "Trấn Quốc Pagoda"), 21.0480, 105.8370, L("Ngôi chùa nằm trên bán đảo nhỏ của Hồ Tây, với ngọn tháp nhiều tầng soi bóng xuống nước.", "A pagoda on a small peninsula in West Lake, its many-storeyed tower mirrored in the water."), "tran-quoc"],
    [L("Quảng trường Ba Đình", "Ba Đình Square"), 21.0369, 105.8353, L("Nơi Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập ngày 2/9/1945. Lăng Bác nằm ở phía tây quảng trường.", "Where Hồ Chí Minh read the Declaration of Independence on 2 September 1945. His mausoleum stands on the west side.")],
    [L("Hoàng thành Thăng Long", "Thăng Long Imperial Citadel"), 21.0352, 105.8403, L("Trung tâm quyền lực qua nhiều triều đại. Khu trung tâm được UNESCO ghi danh Di sản Thế giới năm 2010.", "The seat of power through many dynasties. Its central sector became a UNESCO World Heritage site in 2010.")],
    [L("Văn Miếu – Quốc Tử Giám", "Temple of Literature"), 21.0293, 105.8355, L("Dựng năm 1070. 82 tấm bia tiến sĩ được UNESCO ghi danh Ký ức Thế giới; sĩ tử vẫn đến đây trước mùa thi.", "Founded in 1070. Its 82 doctoral steles are on UNESCO’s Memory of the World register, and students still visit before exams.")],
    [L("Nhà hát Lớn", "Opera House"), 21.0243, 105.8577, L("Nhà hát kiểu Pháp ở đầu phố Tràng Tiền, đi bộ vài phút là tới Hồ Gươm.", "A French-style theatre at the end of Tràng Tiền Street, a few minutes’ walk from Hoàn Kiếm Lake.")]
  ];
  var CREDITS = [["Night in Hanoi, over Hoan Kiem Lake (2005)", "David et Magalie", "CC BY 2.0"], ["Huc Bridge in Hanoi, Vietnam, 20240204 1301 5726", "Jakub Hałun", "CC BY 4.0"], ["Old Quarter street scene, Hanoi (6) (38496778801)", "Richard Mortel", "CC BY 2.0"], ["Long-bien-bridge-3371617", "Quangpraha", "CC0"], ["Tran Quoc Pagoda, Hanoi, Vietnam, 20240123 1212 3310", "Jakub Hałun", "CC BY 4.0"]];

  // Year, what happened
  var HISTORY = [
    [1010, L("Vua Lý Thái Tổ dời đô về đây và đặt tên Thăng Long, “rồng bay lên”.", "King Lý Thái Tổ moves the capital here and names it Thăng Long, “rising dragon”.")],
    [1070, L("Dựng Văn Miếu dưới thời vua Lý Thánh Tông.", "The Temple of Literature is built under King Lý Thánh Tông.")],
    [1831, L("Vua Minh Mạng lập tỉnh Hà Nội. Tên gọi có nghĩa là “phía trong sông”.", "Emperor Minh Mạng creates Hà Nội province. The name means “inside the river”.")],
    [1899, L("Khởi công cầu Long Biên, khi ấy mang tên Paul Doumer.", "Work begins on Long Biên Bridge, then called the Paul Doumer Bridge.")],
    [1945, L("Tuyên ngôn Độc lập được đọc tại quảng trường Ba Đình ngày 2/9.", "The Declaration of Independence is read at Ba Đình Square on 2 September.")],
    [1954, L("Bộ đội tiếp quản Thủ đô ngày 10/10.", "The Vietnamese army takes over the capital on 10 October.")],
    [1999, L("UNESCO trao danh hiệu “Thành phố vì hòa bình”.", "UNESCO names Hanoi a “City for Peace”.")],
    [2008, L("Hà Nội mở rộng, thêm Hà Tây và một số vùng lân cận.", "Hanoi expands to take in Hà Tây and some neighbouring areas.")],
    [2010, L("Tròn 1000 năm tuổi. Hoàng thành Thăng Long thành Di sản Thế giới.", "The city turns 1,000 and the Imperial Citadel becomes a World Heritage site.")],
    [2021, L("Tuyến metro đầu tiên, Cát Linh – Hà Đông, chạy từ ngày 6/11.", "The first metro line, Cát Linh – Hà Đông, opens on 6 November.")],
    [2025, L("Từ ngày 1/7, thành phố còn 126 phường, xã và không còn cấp quận, huyện.", "From 1 July the city has 126 wards and communes and no districts.")]
  ];

  // Street, what it sold, what it is known for now
  var STREETS = [
    ["Hàng Bạc", L("bạc", "silver"), L("trang sức", "jewelry")], ["Hàng Mã", L("đồ giấy", "paper goods"), L("đèn lồng, đồ lễ hội", "lanterns, festival goods")],
    ["Hàng Gai", L("dây gai", "hemp rope"), L("lụa", "silk")], ["Hàng Đường", L("đường", "sugar"), L("ô mai, bánh kẹo", "dried fruit, sweets")],
    ["Hàng Buồm", L("buồm", "sails"), L("bánh kẹo", "confectionery")], ["Hàng Thiếc", L("đồ thiếc", "tinware"), L("gò tôn", "sheet metal")],
    ["Hàng Quạt", L("quạt", "fans"), L("đồ thờ", "altar goods")], ["Lãn Ông", L("thuốc bắc", "herbal medicine"), L("vẫn là thuốc bắc", "still herbal medicine")]
  ];

  // Landings at Nội Bài, counted from the trips in destinations-data.js
  var landings = TRIPS.reduce(function (n, t) {
    var path = t[3].split(" ");
    return n + path.slice(1).filter(function (c) { return c === "HAN"; }).length + (t[4] && path[0] === "HAN" ? 1 : 0);
  }, 0);

  /* ---------- The lake ---------- */

  var tower = '<g><path d="M-86 0Q-60-16 0-17T86 0z" class="hn-grass"/><path d="M-46-14h92v-42h-92zM-34-60h68v-32h-68zM-22-96h44v-24h-44z" class="hn-stone"/>' +
    '<path d="M-52-54h104l-8-8h-88zM-40-90h80l-8-8h-64zM-28-118h56l-14-16h-28z" class="hn-roof"/>' +
    '<path d="M-38-16v-18a7 7 0 0 1 14 0v18zM-7-16v-20a7 7 0 0 1 14 0v20zM24-16v-18a7 7 0 0 1 14 0v18zM-24-63v-12a6 6 0 0 1 12 0v12zM-6-63v-13a6 6 0 0 1 12 0v13zM12-63v-12a6 6 0 0 1 12 0v12zM-5-99v-9a5 5 0 0 1 10 0v9z" class="hn-window"/></g>';
  var posts = "";
  for (var i = 0; i <= 12; i++) {
    var x = i * 32, y = -Math.sin(Math.PI * i / 12) * 34;
    posts += '<path d="M' + x + " " + (y - 24) + "V" + (y + 4) + (i % 2 ? "" : "M" + x + " " + y + "L" + (x - 5) + " 34M" + (x + 6) + " " + y + "L" + (x + 11) + " 34") + '"/>';
  }
  var arch = "M0 0Q192 -68 384 0", rail = "M0 -24Q192 -92 384 -24";
  var bridge = '<g class="hn-bridge">' + posts + '<path d="' + arch + '" class="hn-deck"/><path d="' + rail + '"/><path d="M0 -13Q192 -81 384 -13"/></g>';
  var stars = "";
  for (i = 0; i < 46; i++) stars += '<circle cx="' + (i * 263 % 1200) + '" cy="' + (i * 97 % 230) + '" r="' + (i % 3 ? 1.2 : 2) + '" style="--d: ' + i % 7 * -0.6 + 's"/>';
  var skyline = "", lights = "";
  for (i = 0, x = 0; x < 1200; i++) {
    var w = 34 + i * 29 % 48, h = 26 + i * 53 % 74;
    skyline += "M" + x + " 330v-" + h + "h" + w + "v" + h + "z";
    for (var k = 0; k < 4; k++) if ((i + k) % 3) lights += '<rect x="' + (x + 6 + k * 13 % (w - 10)) + '" y="' + (330 - h + 8 + k * 17 % (h - 14)) + '" width="4" height="5"/>';
    x += w + 6;
  }
  // The trees around the lake: a row of round tops
  var trees = '<g class="hn-trees"><path d="M0 312H1200V334H0z"/>';
  for (i = 0; i < 44; i++) trees += '<circle cx="' + i * 28 + '" cy="' + (314 - i * 41 % 12) + '" r="' + (18 + i * 23 % 13) + '"/>';
  trees += "</g>";
  function willow(x, flip) {
    var s = "";
    for (var i = 0; i < 9; i++) s += '<path d="M' + (i * 26) + " -20q" + (6 + i) + " " + (70 + i * 31 % 60) + " -4 " + (130 + i * 47 % 90) + '" style="--d: ' + i * -0.7 + 's"/>';
    return '<g class="hn-willow" transform="translate(' + x + " 0)" + (flip ? " scale(-1 1)" : "") + '">' + s + "</g>";
  }
  var ripples = "";
  for (i = 0; i < 16; i++) ripples += '<path d="M' + (i * 211 % 1120) + " " + (350 + i * 47 % 160) + "h" + (40 + i * 37 % 80) + '" style="--d: ' + i * -0.5 + 's"/>';

  var scene = '<svg class="hn-lake" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" role="img" aria-label="' +
    L("Tranh Hồ Gươm với Tháp Rùa và cầu Thê Húc; bầu trời theo giờ Hà Nội", "Drawing of Hoàn Kiếm Lake with Turtle Tower and Thê Húc Bridge; the sky follows Hanoi time") + '">' +
    '<g class="hn-stars">' + stars + '</g><g class="hn-orb"><circle r="70" class="hn-glow"/><circle r="34"/></g>' +
    '<path d="' + skyline + '" class="hn-city"/><g class="hn-lights">' + lights + "</g>" +
    '' + trees + '<path d="M0 330H1200V520H0z" class="hn-water"/>' +
    '<g class="hn-mirror"><g transform="translate(640 372) scale(1.25 -0.8)">' + tower + '</g><g transform="translate(816 408) scale(1 -0.7)">' + bridge + "</g></g>" +
    '<g transform="translate(640 366) scale(1.25)">' + tower + '</g><g transform="translate(816 376)">' + bridge + "</g>" +
    '<path d="M1140 520V418q0-26 26-34l34-8v144z" class="hn-grass"/><g class="hn-ripples">' + ripples + "</g>" + willow(-10) + willow(1215, true) + "</svg>";

  /* ---------- Page ---------- */

  function toMap(p) { return [(p[2] - 105.812) / 0.062 * 100, (21.062 - p[1]) / 0.047 * 100]; }
  var year = now().getUTCFullYear();

  box.innerHTML = '<section class="hn-hero">' + scene + '<div class="wrap hn-hero-text"><h2>' + L("Hà Nội, quê mình", "Hanoi, my hometown") + '</h2><p class="hn-clock"><b></b><span></span></p>' +
    '<div class="hn-skies" role="group" aria-label="' + L("Đổi bầu trời", "Change the sky") + '"><button type="button" class="chip" data-hn="sky" data-value="now">' + L("Bây giờ", "Now") + "</button>" +
    Object.keys(SKIES).map(function (k) { return '<button type="button" class="chip" data-hn="sky" data-value="' + k + '">' + SKIES[k].name + "</button>"; }).join("") + "</div></div></section>" +

    '<div class="wrap view"><section><dl class="numbers four hn-numbers">' + [
      [L("Tuổi", "Age"), year - 1010, L("năm, tính từ khi thành Thăng Long năm 1010", "years since it became Thăng Long in 1010")],
      [L("Dân số", "Population"), L("8,85 triệu", "8.85 M"), L("người, theo Niên giám thống kê 2025", "people, 2025 statistical yearbook")],
      [L("Diện tích", "Area"), "~3" + L(".", ",") + "360 km²", L("chia thành 126 phường, xã", "in 126 wards and communes")],
      [L("Mình hạ cánh ở Nội Bài", "My landings at Nội Bài"), landings, L("lần từ nước ngoài về, tính theo nhật ký bay", "times from abroad, by the flight log")]
    ].map(function (n) { return "<div><dt>" + n[0] + "</dt><dd>" + n[1] + "</dd><dd>" + n[2] + "</dd></div>"; }).join("") + "</dl></section>" +

    '<section class="hn-food"><div><h2>' + L("Giờ này ăn gì?", "What to eat right now?") + '</h2><p class="quiet">' + L("Gợi ý theo đồng hồ Hà Nội.", "Picked by the clock in Hanoi.") + '</p><button type="button" class="play" data-hn="food">' + L("Món khác", "Another dish") + '</button></div><div class="hn-dish" aria-live="polite"></div></section>' +

    "<section><h2>" + L("Đi một vòng", "A walk around town") + '</h2><div class="hn-walk"><div class="hn-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
    '<path class="hn-river" d="M58 -4C64 12 70 26 77 40S92 72 98 104"/><path class="hn-westlake" d="M2 -3C-2 12 4 24 16 27S34 33 38 26S36 6 43 -3z"/><path class="hn-westlake" d="M41 25q7-4 6 5t-7 4z"/><path class="hn-westlake" d="M64 66q4-1 3.4 7t-3.4 4t0-11z"/><path class="hn-road" d="' +
    PLACES.map(function (p, i) { var at = toMap(p); return (i ? "L" : "M") + at[0].toFixed(1) + " " + at[1].toFixed(1); }).join("") + '"/></svg><span class="hn-label" style="left: 15%; top: 10%">' + L("Hồ Tây", "West Lake") + '</span><span class="hn-label" style="left: 86%; top: 88%">' + L("Sông Hồng", "Red River") + "</span>" +
    PLACES.map(function (p, i) { var at = toMap(p); return '<button type="button" class="hn-pin" data-hn="place" data-value="' + i + '" style="left: ' + at[0] + "%; top: " + at[1] + '%" aria-label="' + p[0] + '" title="' + p[0] + '">' + (i + 1) + "</button>"; }).join("") +
    '</div><div class="hn-place" aria-live="polite"></div></div><p class="hn-walk-bar"><button type="button" class="play" data-hn="walk">' + L("Đi theo thứ tự", "Take the walk") + '</button><span class="quiet">' + L("Bản đồ phác họa: vị trí theo tọa độ gần đúng, hồ và sông chỉ vẽ minh họa.", "A sketch: pins follow approximate coordinates, the lake and river are only indicative.") + "</span></p></section>" +

    "<section><h2>" + L("Hà Nội mùa nào hoa ấy", "A flower for every season") + '</h2><p class="quiet">' + L("Thời điểm gần đúng, mỗi năm xê dịch theo thời tiết. Chọn một tháng để xem hoa đang nở.", "Approximate, as the weather shifts it every year. Pick a month to see what is in bloom.") + '</p><div class="hn-scroll"><div class="hn-year"><span></span>' +
    MONTHS.map(function (m, i) { return '<button type="button" data-hn="month" data-value="' + (i + 1) + '">' + m + "</button>"; }).join("") +
    FLOWERS.map(function (f) {
      return "<strong>" + f[0] + "</strong>" + MONTHS.map(function (m, i) { return '<i data-m="' + (i + 1) + '"' + (f[1].indexOf(i + 1) < 0 ? "" : ' class="on" style="--c: ' + f[2] + '"') + "></i>"; }).join("");
    }).join("") + '</div></div><p class="hn-bloom" aria-live="polite"></p></section>' +

    "<section><h2>" + L("Hơn một nghìn năm", "More than a thousand years") + '</h2><ol class="hn-history" tabindex="0" aria-label="' + L("Các mốc lịch sử", "Timeline") + '">' + HISTORY.map(function (h) { return "<li><b>" + h[0] + "</b><p>" + h[1] + "</p></li>"; }).join("") + "</ol></section>" +

    "<section><h2>" + L("Tên phố kể chuyện nghề", "Streets named after trades") + '</h2><p class="quiet">' + L("“Hàng” trong tên phố cổ nghĩa là mặt hàng từng bán ở đó.", "“Hàng” in an Old Quarter street name means the goods once sold there.") + '</p><ul class="hn-streets">' +
    STREETS.map(function (s) { return "<li><strong>" + s[0] + "</strong><span>" + L("Xưa: ", "Then: ") + s[1] + "</span><span>" + L("Nay: ", "Now: ") + s[2] + "</span></li>"; }).join("") + "</ul>" +
    '<details class="notes"><summary>' + L("Nguồn và ảnh", "Sources and photos") + "</summary><p>" + L("Dân số là số liệu của Niên giám thống kê được báo chí dẫn lại. Tuổi thành phố tính từ năm 1010. Phần món ăn và tên phố là hiểu biết phổ biến, không trích từ một nguồn cụ thể.", "The population is the statistical yearbook’s figure as reported in the press. The city’s age is counted from 1010. The dishes and street names are common knowledge rather than taken from one source.") + '</p><p class="sources">' + [
      ["https://hanoicapital.chinhphu.vn/english/historical-stages-of-thang-long-ha-noi-110136.htm", L("Cổng Chính phủ: các giai đoạn lịch sử", "Government portal: historical stages")],
      ["https://en.wikipedia.org/wiki/Timeline_of_Hanoi", "Wikipedia: Timeline of Hanoi"], ["https://en.wikipedia.org/wiki/Long_Bi%C3%AAn_Bridge", "Wikipedia: Long Biên Bridge"], ["https://whc.unesco.org/en/decisions/4001", L("UNESCO: Hoàng thành Thăng Long", "UNESCO: Imperial Citadel")],
      ["https://vietnamtourism.vn/en/index.php/news/items/2850", L("Bia tiến sĩ Văn Miếu", "Temple of Literature steles")], ["https://www.railwaygazette.com/urban/2021/11/08/first-metro-line-opened-in-hanoi/", L("Metro Cát Linh – Hà Đông", "First metro line")],
      ["https://vietcetera.com/en/the-history-of-egg-coffee", L("Lịch sử cà phê trứng", "The history of egg coffee")], ["https://vtcnews.vn/12-mua-hoa-ruc-ro-o-ha-noi-ar899990.html", L("12 mùa hoa Hà Nội", "Hanoi’s 12 flower seasons")]
    ].map(function (s) { return '<a href="' + s[0] + '">' + s[1] + "</a>"; }).join(" ") + "</p><p>" + L("Ảnh từ Wikimedia Commons, đã thu nhỏ:", "Photos from Wikimedia Commons, resized:") + '</p><p class="sources">' +
    CREDITS.map(function (c) { return '<a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c[0].replace(/ /g, "_")) + '.jpg">' + c[1] + ", " + c[2] + "</a>"; }).join(" ") + "</p></details></section></div>";

  /* ---------- What moves ---------- */

  var sky = "now", dish = -1, walking = 0;

  function tick() {
    var t = now(), h = t.getUTCHours(), hour = h < 5 ? h + 24 : h;
    var kind = sky !== "now" ? sky : Object.keys(SKIES).find(function (k) { return hour >= SKIES[k].from && hour < SKIES[k].to; });
    var time = two(h) + ":" + two(t.getUTCMinutes()) + ":" + two(t.getUTCSeconds());
    $(".hn-clock b").textContent = time;
    if ($(".hn-hero").dataset.sky === kind) return;
    $(".hn-hero").dataset.sky = kind;
    $(".hn-orb").style.transform = "translate(" + SKIES[kind].at.join("px, ") + "px)";
  }

  function setSky(value) {
    sky = value;
    press(all('[data-hn="sky"]'), function (b) { return b.dataset.value === value; });
    tick();
  }

  // A glass for drinks, an ice cream, or a bowl for everything else
  var STEAM = '<g class="hn-steam"><path d="M55 48q-9-11 0-21t0-21"/><path d="M80 44q-9-11 0-21t0-21"/><path d="M105 48q-9-11 0-21t0-21"/></g>';
  var DRAWINGS = {
    bowl: STEAM + '<path d="M14 58h132q-4 42-46 50H60Q18 100 14 58z" class="hn-bowl"/><path d="M24 70q56 14 112 0" class="hn-band"/><path d="M96 58l44-44M104 58l46-38" class="hn-sticks"/>',
    coffee: STEAM + '<path d="M118 66q30-2 26 18t-34 14" class="hn-ring"/><path d="M38 56h84q0 46-24 52H62Q38 102 38 56z" class="hn-bowl"/><ellipse cx="80" cy="57" rx="42" ry="8" fill="#f2c14e"/>',
    tea: '<path d="M52 16h56l-8 92H60z" class="hn-bowl"/><path d="M55 36h50l-6 68H61z" fill="#d99a3d"/><path d="M64 42h15v15H64zM82 50h15v15H82zM68 64h14v14H68z" fill="#fff" opacity="0.6"/>',
    ice: '<path d="M74 82h12v32H74z" fill="#d9a566"/><rect x="52" y="8" width="56" height="80" rx="26" class="hn-bowl"/><path d="M52 42V34a28 28 0 0 1 56 0v14q-8 12-15 1t-14 3-14-2-13-8z" fill="#7a3b1e"/>'
  };

  function showDish() {
    var h = now().getUTCHours(), hour = h < 5 ? h + 24 : h;
    var fit = FOODS.filter(function (f) { return hour >= f[0] && hour < f[1]; });
    dish = dish < 0 ? Math.floor(Math.random() * fit.length) : (dish + 1) % fit.length;
    $(".hn-dish").innerHTML = '<svg viewBox="0 0 160 120" aria-hidden="true">' + DRAWINGS[fit[dish][4] || "bowl"] + "</svg><div><h3>" + fit[dish][2] + "</h3><p>" + fit[dish][3] + "</p></div>";
  }

  function showPlace(i) {
    var p = PLACES[i];
    press(all('[data-hn="place"]'), function (b) { return +b.dataset.value === i; });
    $(".hn-place").innerHTML = (p[4] ? '<img src="assets/hanoi/' + p[4] + '.webp" width="800" height="533" alt="' + p[0] + '">' : "") + "<h3>" + (i + 1) + ". " + p[0] + "</h3><p>" + p[3] + "</p>";
  }

  function stopWalk() {
    clearInterval(walking);
    walking = 0;
    $('[data-hn="walk"]').textContent = L("Đi theo thứ tự", "Take the walk");
  }

  function walk() {
    if (walking) return stopWalk();
    var at = 0;
    showPlace(0);
    $('[data-hn="walk"]').textContent = L("Dừng", "Stop");
    walking = setInterval(function () {
      if (box.hidden || ++at >= PLACES.length) return stopWalk();
      showPlace(at);
    }, 4500);
  }

  function showMonth(m) {
    press(all('[data-hn="month"]'), function (b) { return +b.dataset.value === m; });
    all("[data-m]").forEach(function (i) { i.classList.toggle("now", +i.dataset.m === m); });
    var open = FLOWERS.filter(function (f) { return f[1].indexOf(m) >= 0; });
    $(".hn-bloom").innerHTML = "<b>" + L("Tháng " + m, MONTHS[m - 1]) + "</b> " + (open.map(function (f) { return f[0] + ", " + f[3]; }).join(". ") || L("Giữa hai mùa hoa, chờ hoa sữa đầu thu", "Between seasons, waiting for the milk flower")) + ".";
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-hn]");
    if (!b) return;
    var value = b.dataset.value;
    if (b.dataset.hn === "sky") setSky(value);
    else if (b.dataset.hn === "food") showDish();
    else if (b.dataset.hn === "place") { stopWalk(); showPlace(+value); }
    else if (b.dataset.hn === "walk") walk();
    else showMonth(+value);
  });

  $(".hn-clock span").textContent = L("giờ Hà Nội", "in Hanoi");
  if (still) box.classList.add("still");
  setSky("now");
  showDish();
  showPlace(0);
  showMonth(now().getUTCMonth() + 1);
  setInterval(function () { if (!box.hidden) tick(); }, 1000);
})();
