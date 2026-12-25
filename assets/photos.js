// The owner's photos: one list for every page, and the full-screen viewer.
//   <div data-photos="family"></div>            puts photos in a page
//   Photos.rows("cis-1 | cis-2 cis-3", 900)     the same from a script: "|" starts a new row, 900 is the width of the box in px
// data-photo-group on a parent: the full-screen viewer goes through all the photos inside it.
// Photos in a row share the same height and are never cropped. Files: assets/photos/ID.webp and ID-s.webp (960 px wide).
window.Photos = (function () {
  var L = I18N.pick;

  // id: [width, height, caption, description for people who cannot see it]
  var LIST = {
    "family": [1080, 810, L("Bữa cơm cả nhà", "A meal with the whole family"), L("Cả gia đình ngồi quanh bàn ăn tròn bằng gỗ", "The family around a round wooden dining table")],
    "brian-1": [1170, 1560, L("Đi ăn tối với Brian", "Dinner out with Brian"), L("Bốn người bạn bên bàn ăn cạnh ban công, phía dưới là phố đêm", "Four friends at a table by a balcony, with the street lit up below")],
    "brian-2": [1170, 878, L("Lại một bữa nữa với Brian", "One more meal with Brian"), L("Ba người bạn quanh mâm đồ ăn, phía sau là hoa sen", "Three friends around a tray of food, with lotus flowers behind them")],
    "brian-orme": [1424, 1440, L("Với Brian ở trường Orme", "With Brian at Orme"), L("Hai người bạn khoác vai nhau trên bãi cỏ, một người mặc sơ mi trắng kín chữ ký", "Two friends arm in arm on a lawn, one in a white shirt covered in signatures")],
    "brian-cafe": [1440, 1440, L("Cà phê đêm cùng Brian", "Late-night coffee with Brian"), L("Hai người bạn ngồi cà phê trên ban công, phía dưới là phố đêm đầy xe máy", "Two friends at a café balcony, above a night street full of motorbikes")],
    "orme-1": [2010, 2015, L("Ngày tốt nghiệp ở Orme", "Graduation day at Orme"), L("Minh mặc vest cài hoa đỏ, đứng cạnh một bạn mặc áo dài trắng, đội vòng hoa", "Minh in a suit with a red boutonniere, next to a friend in a white áo dài and a flower crown")],
    "orme-2": [720, 960, L("Khoác vai một cái đã", "Arm over the shoulder"), L("Minh và một người bạn khoác vai nhau trước bức tường đá", "Minh and a friend, arm over the shoulder, in front of a stone wall")],
    "orme-3": [720, 960, L("Bên hiên trường", "By the school porch"), L("Minh và một người bạn đứng trên bãi cỏ cạnh hiên trường", "Minh and a friend on the grass beside the school porch")],
    "orme-4": [720, 960, L("Ba người, ba bộ vest", "Three people, three suits"), L("Minh và hai người nữa mặc vest, đứng trên bãi cỏ dưới tán cây", "Minh and two others in suits, on the lawn under the trees")],
    "orme-5": [720, 960, L("Selfie dưới bóng cây", "A selfie in the shade"), L("Ảnh tự chụp của Minh đội mũ Manchester United cùng một người bạn", "Selfie of Minh in a Manchester United cap with a friend")],
    "chu-van-an": [1481, 1098, L("Dưới tượng thầy Chu Văn An, trong sân trường", "By the statue of Chu Văn An, in the schoolyard"), L("Nhóm bạn đứng trên bậc thềm trước tượng Chu Văn An", "A group on the steps in front of the statue of Chu Văn An")],
    "malaysia": [2044, 2048, L("Tháp đôi Petronas, Kuala Lumpur", "Petronas Towers, Kuala Lumpur"), L("Minh đưa ngón tay lên môi, đứng trước tháp đôi Petronas", "Minh with a finger to the lips, in front of the Petronas Towers")],
    "sun-group": [2048, 1536, L("Cả phòng bên bó hoa khổng lồ", "The team and one enormous bouquet"), L("Đồng nghiệp ở Sun Group đứng thành hàng trong văn phòng, giữa là bó hoa đỏ lớn", "Sun Group colleagues in a row at the office, with a large red bouquet in the middle")],
    "kolia-1": [2048, 1536, L("Cả nhóm đi ăn", "Out for a team dinner"), L("Đồng nghiệp ở Kolia Phan trong nhà hàng, trước bức tường gạch xanh", "Kolia Phan colleagues at a restaurant, in front of a blue tiled wall")],
    "kolia-2": [2048, 1536, L("Liên hoan tại gia", "A party at home"), L("Mọi người ngồi quanh bàn hoa quả, một người ôm bó hồng", "Everyone around a table of fruit, one person holding roses")],
    "kolia-3": [2048, 1152, L("Giờ làm việc", "At work"), L("Ảnh tự chụp cả nhóm bên bàn đầy laptop", "Team selfie at a table full of laptops")],
    "cis-1": [2000, 1500, L("Liên hoan Tết 2025 ở văn phòng", "Tết 2025 lunch at the office"), L("Đồng nghiệp ở CIS quanh bàn tiệc dài, màn hình phía sau ghi 2025", "CIS colleagues around a long table of food, with 2025 on the screen behind")],
    "cis-2": [1663, 1247, L("Ảnh chung ngày Tết", "Team photo for Tết"), L("Đồng nghiệp ở CIS, nhiều người mặc áo dài, trước đồ trang trí Tết", "CIS colleagues, many in áo dài, in front of Tết decorations")],
    "cis-3": [1495, 965, L("Tiệc tối mùa Giáng sinh", "Christmas season dinner"), L("Đồng nghiệp ở CIS chụp chung buổi tối ngoài trời, trên bàn có cây thông nhỏ", "CIS colleagues outdoors in the evening, with a small Christmas tree on the table")],
    "vgbc": [2048, 1064, L("Những ngày ở VGBC, ghép thành một tấm", "My days at VGBC, in one collage"), L("Ảnh ghép: trang giới thiệu Minh trên web VGBC và tám ảnh chụp cùng đồng nghiệp", "Collage: Minh’s profile on the VGBC website and photos with colleagues")]
  };

  function one(id, width) {
    var p = LIST[id];
    return '<figure style="--ratio: ' + (p[0] / p[1]).toFixed(3) + '"><button type="button" class="photo" data-photo="' + id + '" title="' + L("Xem ảnh lớn", "See it larger") + '"><img src="assets/photos/' + id + '-s.webp" srcset="assets/photos/' + id + "-s.webp " + Math.min(960, p[0] - 1) + "w, assets/photos/" + id + ".webp " + p[0] + 'w" sizes="(max-width: 700px) 94vw, ' + Math.round(width) + 'px" width="' + p[0] + '" height="' + p[1] + '" alt="' + p[3] + '" loading="lazy"></button><figcaption>' + p[2] + "</figcaption></figure>";
  }

  function rows(text, width) {
    return '<div class="photos" translate="no">' + text.split("|").map(function (row) {
      var ids = row.trim().split(/\s+/), total = ids.reduce(function (sum, id) { return sum + LIST[id][0] / LIST[id][1]; }, 0);
      return '<div class="photo-row">' + ids.map(function (id) { return one(id, (width || 1100) * LIST[id][0] / LIST[id][1] / total); }).join("") + "</div>";
    }).join("") + "</div>";
  }

  /* ---------- Full screen ---------- */

  var viewer, group = [], at = 0;

  function build() {
    viewer = document.createElement("dialog");
    viewer.className = "photo-viewer";
    viewer.setAttribute("translate", "no");
    viewer.setAttribute("aria-label", L("Xem ảnh", "Photo viewer"));
    viewer.innerHTML = '<img alt=""><p aria-live="polite"></p><button type="button" data-step="-1" aria-label="' + L("Ảnh trước", "Previous photo") + '">‹</button><button type="button" data-step="1" aria-label="' + L("Ảnh tiếp theo", "Next photo") + '">›</button><button type="button" data-step="0" aria-label="' + L("Đóng", "Close") + '">×</button>';
    viewer.addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]");
      if (b && +b.dataset.step) show(at + +b.dataset.step);
      else if (b || e.target === viewer) viewer.close();
    });
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key === "ArrowRight") show(at + 1);
    });
    document.body.appendChild(viewer);
  }

  function show(i) {
    at = (i + group.length) % group.length;
    var p = LIST[group[at]], img = viewer.querySelector("img");
    img.width = p[0];
    img.height = p[1];
    img.src = "assets/photos/" + group[at] + ".webp";
    img.alt = p[3];
    viewer.querySelector("p").textContent = p[2] + (group.length > 1 ? " (" + (at + 1) + "/" + group.length + ")" : "");
    viewer.classList.toggle("single", group.length < 2);
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-photo]");
    if (!b) return;
    if (!viewer) build();
    group = Array.from((b.closest("[data-photo-group]") || b.closest(".photos")).querySelectorAll("[data-photo]")).map(function (x) { return x.dataset.photo; });
    show(group.indexOf(b.dataset.photo));
    if (!viewer.open) viewer.showModal();
  });

  document.querySelectorAll("[data-photos]").forEach(function (box) { box.innerHTML = rows(box.dataset.photos, +box.dataset.width); });

  return { rows: rows };
})();
