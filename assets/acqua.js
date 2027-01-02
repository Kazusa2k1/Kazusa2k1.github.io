// Acquaintances: the tabs, the chart of friends over time, and the red string on each friend's board.
(function () {
  var L = I18N.pick;

  // Name, the year we met, the friend's own view in acqua.html if there is one, or else a page that tells about them: [address, words]
  var FRIENDS = [
    ["Ngân Phạm", 2011], ["Mai Phạm", 2011], ["Tào", 2011, "", ["destinations.html#japan", L("cùng đi Nhật", "our Japan trip")]], ["Tuấn Minh", 2014, "", ["room.html#kana-idol", L("món quà trong phòng", "a gift in my room")]], ["Dzung", 2014], ["Brian Vu", 2017, "brian"], ["Rosie", 2017],
    ["BSIcewolf", 2023, "bsicewolf"], ["Mip", 2024], ["Hải", 2024], ["Phương Thảo", 2025], ["Đức Lý", 2025]
  ];

  function all(s, box) { return Array.from((box || document).querySelectorAll(s)); }

  function open(view, write) {
    if (!all('[data-view="' + view + '"]').length) view = "friends";
    all("[data-view]").forEach(function (s) { s.hidden = s.dataset.view !== view; });
    var row = document.querySelector('.sub [data-open="' + view + '"]'), group = row && row.closest("[data-group-row]").dataset.groupRow;
    all("[data-group-row]").forEach(function (r) { r.hidden = r.dataset.groupRow !== group; });
    all(".tabs .tab").forEach(function (b) {
      var top = b.dataset.group, on = top ? top === group : b.dataset.open === view;
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-current", top ? "true" : "page"); else b.removeAttribute("aria-current");
    });
    if (write) history.replaceState(null, "", view === "friends" ? location.pathname : "#" + view);
  }
  // One bar per friend, from the year we met until now. Only the year is known, so a bar starts on its line.
  function chart() {
    var today = new Date(Date.now() + 7 * 3600000), year = today.getUTCFullYear(), now = year + today.getUTCMonth() / 12 + today.getUTCDate() / 372;
    var friends = FRIENDS.slice().sort(function (a, b) { return a[1] - b[1]; }), first = friends[0][1], span = year + 1 - first, ticks = "";
    function left(y) { return ((y - first) / span * 100).toFixed(2) + "%"; }
    function years(n) { return n < 1 ? L("mới quen", "new") : n + L(" năm", n > 1 ? " years" : " year"); }
    for (var y = first; y <= year; y += 3) ticks += '<b style="left: ' + left(y) + '">' + y + "</b>";
    document.getElementById("friends-chart").innerHTML = "<h2>" + L("Quen nhau từ bao giờ", "How long we go back") + '</h2><p class="quiet">' +
      L(friends.length + " người bạn, lâu nhất đã " + years(year - first) + ". Mỗi thanh bắt đầu từ năm mình quen người đó và kéo tới hôm nay.", friends.length + " friends, the longest for " + years(year - first) + ". Each bar starts in the year we met and runs until today.") +
      '</p><div class="since"><div class="since-row since-years" aria-hidden="true"><span></span><div>' + ticks + "</div><span></span></div><ul>" + friends.map(function (f, i) {
        var inside = "<span><strong>" + f[0] + "</strong><small>" + L("từ ", "since ") + f[1] + (f[2] ? ", <u>" + L("xem chuyện", "our story") + "</u>" : "") + (f[3] ? ', <a href="' + f[3][0] + '">' + f[3][1] + "</a>" : "") + '</small></span><div><i style="left: ' + left(f[1]) + "; right: " + (100 - (now - first) / span * 100).toFixed(2) + "%; --i: " + i + '"><b>' + f[0].charAt(0) + "</b></i></div><span>" + years(year - f[1]) + "</span>";
        return "<li>" + (f[2] ? '<button type="button" class="since-row" data-open="' + f[2] + '">' + inside + "</button>" : '<div class="since-row">' + inside + "</div>") + "</li>";
      }).join("") + "</ul></div>";
  }

  function route() { open(location.hash.slice(1), false); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open]");
    if (!b) return;
    open(b.dataset.open, true);
    if (b.classList.contains("since-row")) { window.scrollTo(0, 0); document.querySelector('.sub [data-open="' + b.dataset.open + '"]').focus({ preventScroll: true }); }
  });
  window.addEventListener("hashchange", route);
  chart();
  route();

  // The string hangs from pin to pin, behind the paper. Drawn again whenever the board changes size.
  all(".board").forEach(function (board) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.setAttribute("class", "string");
    svg.setAttribute("aria-hidden", "true");
    svg.appendChild(line);
    board.prepend(svg);
    new ResizeObserver(function () {
      var from = svg.getBoundingClientRect(), last = null;
      line.setAttribute("d", all(".note, .prints", board).map(function (item) {
        var r = item.getBoundingClientRect(), x = Math.round(r.left + r.width / 2 - from.left), y = Math.round(r.top - from.top);
        var d = last ? "Q" + (last[0] + x) / 2 + " " + (Math.max(last[1], y) + 40) + " " + x + " " + y : "M" + x + " " + y;
        last = [x, y];
        return d;
      }).join(""));
    }).observe(board);
  });
})();
