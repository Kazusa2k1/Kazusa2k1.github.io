// Acquaintances: the Friends and Family tabs, and the red string on each friend's board.
(function () {
  function all(s, box) { return Array.from((box || document).querySelectorAll(s)); }

  function open(view, write) {
    if (!all('[data-view="' + view + '"]').length) view = "friends";
    all("[data-view]").forEach(function (s) { s.hidden = s.dataset.view !== view; });
    all(".tabs .tab").forEach(function (b) {
      var on = b.dataset.open === view;
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (write) history.replaceState(null, "", view === "friends" ? location.pathname : "#" + view);
  }
  function route() { open(location.hash.slice(1), false); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open]");
    if (b) open(b.dataset.open, true);
  });
  window.addEventListener("hashchange", route);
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
