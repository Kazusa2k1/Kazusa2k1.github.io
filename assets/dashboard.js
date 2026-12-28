// Stats page, for the owner only. Every text is written twice, side by side: L("Tiếng Việt", "English").
// Reads the numbers from GoatCounter with the API key saved in this browser (see guest.js). Without a key
// the page is only a form. Paths and referrers are sent by visitors, so everything from the API goes through esc().
(function () {
  var L = I18N.pick, box = document.getElementById("stats"), DAY = 86400000;
  var FIRST = "2026-12-28";            // the day counting began
  function $(s) { return box.querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function num(n) { return n.toLocaleString(I18N.locale); }
  function iso(time) { return new Date(time).toISOString().slice(0, 10); }
  function today() { return iso(Date.now() + 7 * 3600000); }   // Hanoi time
  function back(day, n) { return iso(Date.parse(day) - n * DAY); }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  var T = {
    views: L("lượt xem", "views"), none: L("Chưa có dữ liệu trong khoảng này.", "Nothing in this period yet."),
    loading: L("Đang tải…", "Loading…"), unknown: L("Không rõ", "Unknown"), direct: L("Vào thẳng hoặc không rõ nguồn", "Direct or unknown"),
    badKey: L("GoatCounter không nhận mã này. Kiểm tra lại mã và quyền “Read statistics”.", "GoatCounter did not accept this key. Check the key and its “Read statistics” permission."),
    offline: L("Không kết nối được với GoatCounter. Hãy kiểm tra mạng, và tắt trình chặn quảng cáo cho trang này nếu có.", "Could not reach GoatCounter. Check the connection, and turn off any ad blocker for this page."),
    failed: L("GoatCounter báo lỗi. Hãy thử lại sau ít phút.", "GoatCounter returned an error. Try again in a few minutes."),
    counted: L("Thiết bị này đang được tính.", "This device is being counted."), skipped: L("Thiết bị này không được tính.", "This device is not counted."),
    skip: L("Đừng tính thiết bị này", "Do not count this device"), count: L("Tính lại thiết bị này", "Count this device again")
  };
  var PAGES = {
    "/": L("Trang chủ", "Home"), "/interests.html": L("Sở thích", "Interests"), "/room.html": L("Phòng", "Room"),
    "/destinations.html": L("Điểm đến", "Destinations"), "/acqua.html": L("Người quen", "Acquaintances"),
    "/education.html": L("Học vấn", "Education"), "/work.html": L("Công việc", "Work"), "/quiz.html": L("Đố vui", "Quiz")
  };
  var SIZES = {
    phone: L("Điện thoại", "Phones"), largephone: L("Điện thoại lớn, máy tính bảng nhỏ", "Large phones, small tablets"),
    tablet: L("Máy tính bảng, laptop nhỏ", "Tablets, small laptops"), desktop: L("Máy tính", "Computers"),
    desktophd: L("Màn hình lớn hơn HD", "Screens larger than HD"), unknown: T.unknown
  };
  var RANGES = [["7", L("7 ngày", "7 days"), 7], ["30", L("30 ngày", "30 days"), 30], ["365", L("12 tháng", "12 months"), 365], ["all", L("Từ trước tới giờ", "All time"), 0]];
  var countries = null;
  try { countries = new Intl.DisplayNames([I18N.locale], { type: "region" }); } catch (e) {}

  var LISTS = [
    ["hits", L("Trang được xem", "Pages"), function (x) {
      var name = PAGES[x.path] || String(x.title || "").replace(/ \| Minh Nguyen$/, "") || x.path;
      return esc(name) + "<small>" + esc(x.path) + "</small>";
    }],
    ["toprefs", L("Đến từ đâu", "Where they came from"), function (x) { return esc(x.name || T.direct); }],
    ["locations", L("Quốc gia", "Countries"), function (x) {
      var name = "";
      try { if (countries && /^[A-Z]{2}$/.test(x.id)) name = countries.of(x.id); } catch (e) {}
      return esc(name || (x.id && x.name) || T.unknown);
    }],
    ["sizes", L("Thiết bị", "Devices"), function (x) { return esc(SIZES[x.id] || x.name || T.unknown); }],
    ["browsers", L("Trình duyệt", "Browsers"), function (x) { return esc(x.name || T.unknown); }],
    ["systems", L("Hệ điều hành", "Systems"), function (x) { return esc(x.name || T.unknown); }]
  ];

  /* ---------- GoatCounter ---------- */

  // One request at a time, under its limit of four a second. Answers are kept for as long as the page is open.
  var line = Promise.resolve(), kept = {};
  function ask(path, key) {
    if (kept[path]) return kept[path];
    var answer = line.then(function () { return request(path, key || GUEST.key(), 3); });
    line = answer.catch(function () {}).then(function () { return wait(270); });
    kept[path] = answer;
    answer.catch(function () { delete kept[path]; });
    return answer;
  }
  function request(path, key, tries) {
    return fetch(GUEST.api + path, { headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, credentials: "omit" }).then(function (r) {
      if (r.status === 429 && tries > 1) return wait(1100).then(function () { return request(path, key, tries - 1); });
      if (!r.ok) throw { text: r.status === 401 || r.status === 403 ? T.badKey : T.failed, key: r.status === 401 || r.status === 403 };
      return r.json();
    }, function () { throw { text: T.offline }; });
  }
  function why(error) { return error && error.text || T.failed; }
  // Midnight in Hanoi to the next full hour
  function period(from) {
    return "start=" + encodeURIComponent(new Date(Date.parse(from) - 7 * 3600000).toISOString()) +
      "&end=" + encodeURIComponent(new Date(Math.ceil(Date.now() / 3600000) * 3600000).toISOString());
  }

  /* ---------- Without a key ---------- */

  function skipLine() {
    return '<p class="st-skip"><span>' + (GUEST.skipped() ? T.skipped : T.counted) + "</span>" + (GUEST.key() ? "" : ' <button class="link" type="button" data-st="skip">' + (GUEST.skipped() ? T.count : T.skip) + "</button>") + "</p>";
  }

  function form(message) {
    box.innerHTML = '<div class="wrap st-door"><h1>' + L("Thống kê", "Stats") + "</h1><p>" + L("Trang này chỉ dành cho chủ website.", "This page is for the owner of the website.") + "</p>" +
      '<form><label for="st-key">' + L("Mã API của GoatCounter", "GoatCounter API key") + '</label><div><input id="st-key" type="password" autocomplete="current-password" required>' +
      '<button class="play" type="submit">' + L("Mở", "Open") + '</button></div><p class="st-error" role="alert">' + esc(message || "") + "</p></form>" + skipLine() + "</div>";
    $("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var key = $("#st-key").value.trim(), button = $("form button");
      if (!key) return;
      button.disabled = true;
      $(".st-error").textContent = T.loading;
      ask("stats/total?" + period(FIRST), key).then(function () { GUEST.signIn(key); open(); }, function (error) {
        button.disabled = false;
        $(".st-error").textContent = why(error);
      });
    });
  }

  /* ---------- With a key ---------- */

  var range = "30", days = [], turn = 0;

  function open() {
    box.innerHTML = '<section class="stage"><div class="wrap"><h1>' + L("Thống kê", "Stats") + '</h1><dl class="numbers four" id="st-numbers"></dl>' +
      '<p class="quiet">' + L("Tính từ {0}. Một người mở lại cùng một trang trong vòng 8 giờ chỉ tính một lần.", "Counted since {0}. Someone who opens the same page again within 8 hours is counted once.").replace("{0}", I18N.date(FIRST)) + "</p></div></section>" +
      '<div class="wrap view"><section><div class="st-ranges" role="group" aria-label="' + L("Khoảng thời gian", "Period") + '">' + RANGES.map(function (r) {
        return '<button class="chip" type="button" data-st="range" data-value="' + r[0] + '">' + r[1] + "</button>";
      }).join("") + '</div><h2 id="st-sum"></h2><div id="st-days"></div></section>' +
      '<section><h2>' + L("Giờ trong ngày", "Time of day") + '</h2><div id="st-hours"></div></section>' +
      '<div class="st-lists">' + LISTS.map(function (l) { return "<section><h2>" + l[1] + '</h2><div id="st-' + l[0] + '"></div></section>'; }).join("") + "</div>" +
      '<section class="st-foot">' + skipLine() + '<p><a href="' + GUEST.site + '" target="_blank" rel="noopener">' + L("Mở GoatCounter", "Open GoatCounter") + '</a> <button class="link" type="button" data-st="out">' + L("Xóa mã khỏi thiết bị này", "Remove the key from this device") + "</button></p></section></div>";
    $("#st-numbers").innerHTML = "<div>" + T.loading + "</div>";
    ask("stats/total?" + period(FIRST)).then(function (data) {
      // Every day from the first one, with zero where nobody came
      var found = {};
      (data.stats || []).forEach(function (d) { found[d.day] = d; });
      days = [];
      for (var day = FIRST; day <= today(); day = back(day, -1)) days.push({ day: day, n: found[day] ? found[day].daily || 0 : 0, hours: found[day] && found[day].hourly || [] });
      $("#st-numbers").innerHTML = [[L("Tất cả", "All time"), 0], [L("Hôm nay", "Today"), 1], [L("7 ngày qua", "Last 7 days"), 7], [L("30 ngày qua", "Last 30 days"), 30]].map(function (x) {
        return "<div><dt>" + x[0] + "</dt><dd>" + num(sum(days.slice(-x[1]))) + "</dd><dd>" + T.views + "</dd></div>";
      }).join("");
      show();
    }, function (error) {
      if (error && error.key) { GUEST.signOut(); form(why(error)); }
      else $("#st-numbers").innerHTML = '<div class="st-error">' + esc(why(error)) + "</div>";
    });
  }

  function sum(list) { return list.reduce(function (a, d) { return a + d.n; }, 0); }

  function show() {
    var now = ++turn, length = RANGES.find(function (r) { return r[0] === range; })[2], part = days.slice(-length), total = sum(part);
    box.querySelectorAll('[data-st="range"]').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.value === range); });
    $("#st-sum").textContent = num(total) + " " + T.views;

    // By day, or by month when there are too many days to see
    var bars = part.map(function (d) { return { name: I18N.date(d.day), short: +d.day.slice(8) + "/" + +d.day.slice(5, 7), n: d.n }; });
    if (I18N.lang === "en") bars.forEach(function (b, i) { b.short = I18N.date(part[i].day).replace(/ \d+$/, ""); });
    if (part.length > 62) {
      bars = [];
      part.forEach(function (d) {
        var month = d.day.slice(0, 7), last = bars[bars.length - 1];
        if (!last || last.month !== month) bars.push(last = { month: month, name: I18N.date(month), short: I18N.month(+month.slice(5)), n: 0 });
        last.n += d.n;
      });
    }
    chart($("#st-days"), bars, part.length > 62 ? L("Tháng", "Month") : L("Ngày", "Day"));
    chart($("#st-hours"), Array.from({ length: 24 }, function (_, h) {
      return { name: h + ":00–" + h + ":59", short: h + "h", n: part.reduce(function (a, d) { return a + (d.hours[h] || 0); }, 0) };
    }), L("Giờ", "Hour"));

    var from = part.length ? part[0].day : FIRST;
    LISTS.forEach(function (l) {
      var place = $("#st-" + l[0]);
      place.innerHTML = '<p class="quiet">' + T.loading + "</p>";
      ask("stats/" + l[0] + "?" + period(from) + "&limit=" + (l[0] === "hits" ? 50 : 10)).then(function (data) {
        if (now === turn) list(place, (data.hits || data.stats || []).filter(function (x) { return x.count > 0 && !(l[0] === "toprefs" && String(x.name).indexOf(GUEST.host) === 0); }), l[2], total);
      }).catch(function (error) { if (now === turn) place.innerHTML = '<p class="st-error">' + esc(why(error)) + "</p>"; });
    });
  }

  function list(place, items, name, total) {
    if (!items.length) { place.innerHTML = '<p class="quiet">' + T.none + "</p>"; return; }
    var most = Math.max.apply(null, items.map(function (x) { return x.count; }));
    function rows(some) {
      return '<div class="bars">' + some.map(function (x) {
        return '<div class="bar"><span>' + name(x) + '</span><i style="--v:' + 100 * x.count / most + '%"></i><b>' + num(x.count) +
          (total ? "<small>" + Math.min(100, Math.round(100 * x.count / total)) + "%</small>" : "") + "</b></div>";
      }).join("") + "</div>";
    }
    place.innerHTML = rows(items.slice(0, 10)) + (items.length > 10 ? "<details><summary>" + L("Xem thêm", "Show more") + "</summary>" + rows(items.slice(10)) + "</details>" : "");
  }

  // Columns of one color; the number under the pointer shows above them, and a table holds them all.
  function chart(place, bars, head) {
    var most = Math.max.apply(null, [0].concat(bars.map(function (b) { return b.n; })));
    if (!most) { place.innerHTML = '<p class="quiet">' + T.none + "</p>"; return; }
    var unit = Math.pow(10, Math.floor(Math.log10(most))), top = [1, 2, 4, 6, 8, 10].map(function (k) { return k * unit; }).find(function (v) { return v >= most; });
    var step = Math.ceil(bars.length / 8);
    place.innerHTML = '<div class="st-chart" aria-hidden="true"><div class="st-axis"><span>' + num(top) + "</span>" + (top > 1 ? "<span>" + num(top / 2) + "</span>" : "") + "<span>0</span></div>" +
      '<div class="st-plot">' + bars.map(function (b, i) {
        return '<div class="st-col" data-i="' + i + '"><i style="height:' + 100 * b.n / top + '%"></i>' + (i % step ? "" : "<span>" + b.short + "</span>") + "</div>";
      }).join("") + '<p class="st-tip" hidden></p></div></div>' +
      "<details><summary>" + L("Xem dạng bảng", "Show as a table") + '</summary><div class="st-table"><table class="facts"><thead><tr><th>' + head + "</th><td>" + T.views + "</td></tr></thead><tbody>" +
      bars.map(function (b) { return "<tr><th>" + b.name + "</th><td>" + num(b.n) + "</td></tr>"; }).join("") + "</tbody></table></div></details>";
    var plot = place.querySelector(".st-plot"), tip = place.querySelector(".st-tip");
    function point(e) {
      var col = e.target.closest(".st-col");
      if (!col) return;
      var b = bars[+col.dataset.i], x = col.offsetLeft + col.offsetWidth / 2;
      tip.hidden = false;
      tip.innerHTML = "<b>" + num(b.n) + "</b> " + T.views + "<br>" + b.name;
      tip.style.left = Math.max(tip.offsetWidth / 2, Math.min(plot.clientWidth - tip.offsetWidth / 2, x)) + "px";
    }
    plot.addEventListener("pointerover", point);
    plot.addEventListener("pointerdown", point);
    plot.addEventListener("pointerleave", function () { tip.hidden = true; });
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-st]");
    if (!b) return;
    if (b.dataset.st === "range") { range = b.dataset.value; if (days.length) show(); }
    if (b.dataset.st === "skip") { GUEST.skip(!GUEST.skipped()); b.parentElement.outerHTML = skipLine(); }
    if (b.dataset.st === "out") { GUEST.signOut(); kept = {}; form(); }
  });

  if (GUEST.key()) open(); else form();
})();
