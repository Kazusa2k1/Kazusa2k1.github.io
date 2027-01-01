// The Manga view of interests.html: the top 20 as a page of manga, then every title scored 7 or more (assets/manga-data.js).
// The top 20, its order and the profile drawer live in interests.html (window.favoriteReading). The shelf is a scene in interests-live.js. Styles: manga.css.
(function () {
  const L = I18N.pick, T = I18N.t, still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (n, d = 0) => Number(n).toLocaleString(I18N.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const all = window.favoriteReading.library, top = window.favoriteDatabase.manga, sum = key => all.reduce((n, w) => n + w[key], 0);
  const reading = w => w.status === "Reading", state = w => reading(w) ? L("Đang đọc", "Reading") : L("Đã đọc xong", "Finished");
  let rank = new Map(), all20 = false;

  /* ---------- The page: top 20 ---------- */

  const ROWS = [[3, [1.75, 1, 1]], [4, [1.2, 0.9, 1, 1.15]], [6, [1, 1.1, 0.95, 1.1, 1, 1]], [7, [1, 1, 1.1, 1, 1, 1.1, 1]]];

  function page() {
    const list = [...top].sort((a, b) => window.favoriteReading.score(b) - window.favoriteReading.score(a) || a.rank - b.rank);
    rank = new Map(list.map((w, i) => [w.id, i + 1]));
    let at = 0;
    $("mgRows").innerHTML = ROWS.map(([n, widths], r) => `<ol class="mg-row mg-row-${r + 1}" start="${at + 1}">${list.slice(at, at += n).map((w, i) => {
      const k = rank.get(w.id);
      return `<li style="flex-grow:${widths[i]}"><button type="button" class="mg-panel" data-reading-open="${w.id}" title="${esc(w.title)}"><span class="mg-art"><img src="assets/manga/top/${w.malId}.webp" alt="" width="460" height="650" decoding="async"></span>${k === 1 ? `<i class="mg-speed" aria-hidden="true"></i><span class="mg-say">${L("Số một của mình!", "My number one!")}</span><i class="mg-sound" aria-hidden="true">ドドド</i>` : ""}<b class="mg-rank">${k}</b><span class="mg-burst">${num(window.favoriteReading.score(w), 1)}</span><strong>${esc(w.shortTitle)}</strong></button></li>`;
    }).join("")}</ol>`).join("");
  }

  // One panel after another gets its colors, until someone points at the page
  let wave = 0, busy = false;
  function color() {
    const panels = [...document.querySelectorAll(".mg-panel")];
    panels.forEach((p, i) => p.classList.toggle("ink", all20 || (!busy && i === wave % panels.length)));
    wave++;
  }

  /* ---------- Numbers, genres, years, the longest ---------- */

  function numbers() {
    const open = all.filter(reading).length, metres = sum("volumes") * 0.015;
    $("mgNumbers").innerHTML = [[all.length, 0, L(`bộ, trong đó ${open} bộ đang đọc`, `titles, ${open} of them still being read`)], [sum("chapters"), 0, L("chương đã đọc", "chapters read")], [sum("volumes"), 0, L("tập đã đọc", "volumes read")],
      [metres, 1, L("mét nếu xếp thành chồng, mỗi tập dày 1,5 cm", "metres if stacked, at 1.5 cm a volume")]].map(([n, d, text]) => `<div><dd>${num(n, d)}</dd><dt>${text}</dt></div>`).join("");
  }

  function genres() {
    const m = new Map();
    all.forEach(w => w.tags.forEach(g => m.set(g, (m.get(g) || 0) + 1)));
    const list = [...m].sort((a, b) => b[1] - a[1]), max = list[0][1];
    $("mgGenres").innerHTML = list.map(([g, n], i) => `<button type="button" class="mg-balloon${i % 4 === 2 ? " loud" : ""}" data-mg="genre" data-value="${esc(g)}" aria-pressed="false" style="--i:${i};font-size:${(15 + 19 * Math.sqrt(n / max)).toFixed(1)}px"><span>${esc(T(g))}</span> <b>${n}</b></button>`).join("");
  }

  function years() {
    const dated = all.filter(w => !reading(w) && w.finished), by = new Map();
    dated.sort((a, b) => b.malScore - a.malScore).forEach(w => { const y = w.finished.slice(0, 4); by.set(y, [...(by.get(y) || []), w]); });
    $("mgYears").innerHTML = [...by].sort((a, b) => a[0] - b[0]).map(([y, list]) => `<button type="button" class="mg-year" data-mg="year" data-value="${y}" aria-pressed="false" aria-label="${L(`Năm ${y}: ${list.length} bộ`, `${y}: ${list.length} titles`)}"><b>${list.length}</b><span class="mg-pile">${list.map((w, i) => `<img src="${w.cover}" alt="" title="${esc(w.title)}" width="56" height="80" loading="lazy" style="--i:${i};--r:${(i * 47 % 9) - 4}deg">`).join("")}</span><span>${y}</span></button>`).join("");
    $("mgYearsNote").textContent = L(`Mỗi chồng là những bộ mình đọc xong trong năm đó. ${all.length - dated.length} bộ đang đọc hoặc không ghi ngày nên không có ở đây.`, `Each pile holds what I finished that year. ${all.length - dated.length} are still being read or have no date, so they are not here.`);
  }

  function longest() {
    const list = [...all].sort((a, b) => b.chapters - a.chapters).slice(0, 11), max = list[0].chapters;
    $("mgLongest").innerHTML = list.map(w => `<li><button type="button" class="mg-long" data-reading-open="${w.id}"><img src="${w.cover}" alt="" width="44" height="62" loading="lazy"><span><strong>${esc(w.shortTitle)}</strong><i><u style="width:${w.chapters / max * 100}%;--c:${w.color}"></u></i></span><b>${num(w.chapters)}</b></button></li>`).join("");
  }

  /* ---------- The library ---------- */

  const NONE = { query: "", score: "", status: "", genre: "", year: "" }, ui = { ...NONE, sort: "score" };
  const plain = s => s.normalize("NFD").replace(/[\p{M}'’`]/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").toLowerCase();
  all.forEach(w => { w.text = plain([w.title, w.shortTitle, w.english, ...w.authors].join(" ")); });
  const SORTS = {
    score: (a, b) => b.malScore - a.malScore || (rank.get(a.id) || 99) - (rank.get(b.id) || 99) || a.title.localeCompare(b.title),
    chapters: (a, b) => b.chapters - a.chapters, finished: (a, b) => b.finished.localeCompare(a.finished) || a.title.localeCompare(b.title),
    released: (a, b) => b.released - a.released || a.title.localeCompare(b.title), title: (a, b) => a.title.localeCompare(b.title)
  };
  const progress = w => !w.chapters ? L("Chưa ghi số chương", "No chapter count") : reading(w) && w.totalChapters ? L(`${w.chapters}/${w.totalChapters} chương`, `${w.chapters}/${w.totalChapters} chapters`) : L(`${w.chapters} chương`, `${w.chapters} chapter${w.chapters !== 1 ? "s" : ""}`);

  function wall() {
    const q = plain(ui.query).trim();
    const found = all.filter(w => (!q || w.text.includes(q)) && (!ui.score || w.malScore === +ui.score) && (!ui.status || w.status === ui.status) && (!ui.genre || w.tags.includes(ui.genre)) && (!ui.year || (!reading(w) && w.finished.startsWith(ui.year)))).sort(SORTS[ui.sort]);
    let group = null;
    $("mgWall").innerHTML = found.map((w, i) => {
      const head = ui.sort === "score" && group !== w.malScore ? `<h3>${L(`${w.malScore} điểm`, `Scored ${w.malScore}`)} <span>${found.filter(x => x.malScore === w.malScore).length}</span></h3>` : "";
      group = w.malScore;
      return head + `<button type="button" class="mg-book" data-reading-open="${w.id}" title="${esc(w.title)}" style="--c:${w.color};--w:${Math.round(Math.min(30, 5 + w.volumes))}px;--i:${i % 20}"><span class="mg-3d"><img src="${w.cover}" alt="" width="230" height="325" loading="lazy" decoding="async"><i></i><b>${w.malScore}</b>${rank.has(w.id) ? `<em>Top ${rank.get(w.id)}</em>` : ""}</span><strong>${esc(w.shortTitle)}</strong><small>${progress(w)}</small>${reading(w) ? `<small class="mg-now">${state(w)}</small>` : ""}</button>`;
    }).join("") || `<p class="mg-empty">${L("Không có bộ nào khớp. Thử bỏ bớt điều kiện lọc nhé.", "Nothing matches. Try removing a filter.")}</p>`;
    $("mgCount").innerHTML = L(`<b>${found.length}</b> bộ`, `<b>${found.length}</b> title${found.length === 1 ? "" : "s"}`);
    const on = [["genre", T(ui.genre)], ["year", L("Đọc xong năm ", "Finished in ") + ui.year]].filter(([k]) => ui[k]);
    $("mgActive").innerHTML = on.map(([k, text]) => `<button type="button" class="mg-chip on" data-mg="${k}" data-value="${esc(ui[k])}" aria-label="${L("Bỏ lọc", "Remove filter")}: ${esc(text)}">${esc(text)} ×</button>`).join("") + (Object.keys(NONE).some(k => ui[k]) ? `<button type="button" class="mg-chip" data-mg="clear">${L("Xóa hết bộ lọc", "Clear all filters")}</button>` : "");
    document.querySelectorAll("#mangaView [data-mg][data-value][aria-pressed]").forEach(b => b.setAttribute("aria-pressed", String(ui[b.dataset.mg] === b.dataset.value)));
  }

  /* ---------- Everything together ---------- */

  const choices = (key, label, list) => `<div class="mg-choices" role="group" aria-label="${label}">${list.map(([v, text]) => `<button type="button" data-mg="${key}" data-value="${v}" aria-pressed="${!v}">${text}</button>`).join("")}</div>`;
  $("mangaLibrary").innerHTML = `
    <section class="mg-page" id="mangaTop" aria-labelledby="mgTopTitle">
      <div class="mg-title"><h2 id="mgTopTitle">${L("Top 20 của mình", "My top 20")}</h2><p>${L("Trang truyện này chưa tô màu. Rê chuột vào một khung để lên màu, bấm vào để xem hồ sơ.", "This page has no colors yet. Point at a panel to ink it, click it to open its profile.")}</p><button type="button" class="mg-ink" data-mg="ink" aria-pressed="false">${L("Tô màu cả trang", "Color the whole page")}</button></div>
      <div id="mgRows"></div>
    </section>
    <dl class="mg-numbers" id="mgNumbers"></dl>
    <div class="mg-two">
      <section class="mg-paper"><h2>${L("Mình hay đọc gì?", "What do I read?")}</h2><p>${L("Tiếng càng to, mình đọc càng nhiều.", "The louder the balloon, the more I read.")}</p><div class="mg-balloons" id="mgGenres"></div></section>
      <section class="mg-paper"><h2>${L("Những bộ dài hơi nhất", "The long-distance reads")}</h2><p>${L("Xếp theo số chương mình đã đọc.", "By the chapters I have read.")}</p><ol class="mg-longest" id="mgLongest"></ol></section>
    </div>
    <section class="mg-paper"><h2>${L("Đọc xong năm nào?", "Finished in which year?")}</h2><p id="mgYearsNote"></p><div class="mg-years" id="mgYears"></div></section>
    <section class="mg-library" id="mgLibrary" aria-labelledby="mgLibraryTitle">
      <h2 id="mgLibraryTitle">${L("Toàn bộ kho manga", "The whole collection")}</h2><p>${L("Cuốn càng dày, mình đã đọc càng nhiều tập.", "The thicker the book, the more volumes I have read.")}</p>
      <div class="mg-tools"><input id="mangaSearch" type="search" autocomplete="off" placeholder="${L("Tìm tên truyện hoặc tác giả", "Search a title or author")}" aria-label="${L("Tìm tên truyện hoặc tác giả", "Search a title or author")}">
        ${choices("score", L("Lọc theo điểm", "Filter by score"), [["", L("Mọi điểm", "Any score")], [10, 10], [9, 9], [8, 8], [7, 7]])}${choices("status", L("Lọc theo trạng thái", "Filter by status"), [["", L("Tất cả", "All")], ["Completed", L("Đọc xong", "Finished")], ["Reading", L("Đang đọc", "Reading")]])}
        <select id="mgSort" aria-label="${L("Sắp xếp", "Sort")}"><option value="score">${L("Điểm cao trước", "Highest score")}</option><option value="chapters">${L("Nhiều chương trước", "Most chapters")}</option><option value="finished">${L("Đọc xong gần đây trước", "Recently finished")}</option><option value="released">${L("Mới phát hành trước", "Newest release")}</option><option value="title">${L("Tên A đến Z", "Title A to Z")}</option></select></div>
      <div class="mg-state"><span id="mgCount" role="status"></span><span id="mgActive"></span></div>
      <div class="mg-wall" id="mgWall"></div>
    </section>`;
  page(); numbers(); genres(); years(); longest(); wall();

  $("mangaView").addEventListener("click", e => {
    const b = e.target.closest("[data-mg]");
    if (!b) return;
    const key = b.dataset.mg, value = b.dataset.value, far = !b.closest("#mgLibrary");
    if (key === "ink") {
      all20 = !all20;
      b.setAttribute("aria-pressed", String(all20));
      b.textContent = all20 ? L("Trả về đen trắng", "Back to black and white") : L("Tô màu cả trang", "Color the whole page");
      return color();
    }
    if (key === "clear") { Object.assign(ui, NONE); $("mangaSearch").value = ""; }
    else ui[key] = ui[key] === value ? "" : value;
    wall();
    if (far && ui[key]) $("mgLibrary").scrollIntoView({ behavior: still ? "auto" : "smooth" });
    else if (!b.isConnected) $("mangaSearch").focus({ preventScroll: true });
  });
  $("mangaSearch").addEventListener("input", e => { ui.query = e.target.value; wall(); });
  $("mgSort").addEventListener("change", e => { ui.sort = e.target.value; wall(); });

  const stage = $("mgRows");
  stage.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { busy = true; color(); } });
  stage.addEventListener("pointerleave", () => { busy = false; });
  let clock = 0;
  new IntersectionObserver(([x]) => { clearInterval(clock); if (x.isIntersecting && !still) clock = setInterval(color, 1500); }).observe(stage);
  const once = new IntersectionObserver(list => list.filter(x => x.isIntersecting).forEach(x => { once.unobserve(x.target); x.target.classList.add("seen"); }), { threshold: 0.1 });
  [...document.querySelectorAll(".mg-row"), $("mgGenres"), $("mgYears"), $("mgLongest")].forEach(x => once.observe(x));

  // Called after a ranking score is changed in the drawer
  window.favoriteReading.onchange.manga = () => { page(); document.querySelectorAll(".mg-row").forEach(x => x.classList.add("seen")); wall(); };
})();
