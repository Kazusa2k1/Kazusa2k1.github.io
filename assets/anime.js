// The Anime view of interests.html: the top 20 on a stage, then every anime scored 7 or more (assets/anime-data.js).
// The top 20, its order and the profile drawer live in interests.html (window.favoriteAnime). Styles: anime.css.
(function () {
  const L = I18N.pick, T = I18N.t, still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (n, d = 0) => Number(n).toLocaleString(I18N.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const all = window.favoriteAnime.library, top = window.favoriteDatabase.anime, colors = new Map(all.map(a => [a.id, a.color]));
  const count = key => { const m = new Map(); all.forEach(a => [].concat(a[key]).forEach(v => v && m.set(v, (m.get(v) || 0) + 1))); return [...m].sort((a, b) => b[1] - a[1]); };
  const SOURCES = { Manga: "#f0c36d", "Light novel": "#ff9f7a", "Tác phẩm gốc": "#ff82c8", "Visual novel": "#b9a5ff", Game: "#6bdfff", "Khác": "#a98d86" };
  const source = s => s === "Tác phẩm gốc" ? L("Kịch bản gốc", "Original story") : s === "Khác" ? L("Nguồn khác", "Other sources") : s;
  let rank = new Map();

  /* ---------- The stage ---------- */

  const banner = a => `assets/anime/banner/${a.malId}.webp`, big = a => `assets/anime/top/${a.malId}.webp`, points = a => num(window.favoriteAnime.score(a), 1);
  let shown = 0, lit = null;

  function stage() {
    const list = window.favoriteAnime.ranked(top);
    rank = new Map(list.map((a, i) => [a.id, i + 1]));
    const open = (a, cls, inside) => `<button type="button" class="${cls}" data-anime-open="${a.id}" data-light="${a.id}" style="--c:${colors.get(a.id)}" title="${esc(a.title)}">${inside}</button>`;
    const pic = a => `<span class="an-pic"><img src="${big(a)}" alt="" width="460" height="650" decoding="async"></span>`;
    $("anPodium").innerHTML = list.slice(0, 3).map((a, i) => `<li class="an-place-${i + 1}">${open(a, "an-champ", `${i ? "" : '<svg class="an-crown" viewBox="0 0 64 44" aria-hidden="true"><path d="M5 38L2 10l16 13L32 2l14 21 16-13-3 28z" fill="#f7cf72" stroke="#8a5a12" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="29" r="4" fill="#c8303a"/><circle cx="16" cy="31" r="3" fill="#3f8fb0"/><circle cx="48" cy="31" r="3" fill="#3f8fb0"/></svg>'}${pic(a)}<span class="an-step"><b class="an-number">${i + 1}</b><strong>${esc(a.shortTitle || a.title)}</strong><small>${esc(a.studios.join(", "))}, ${a.released.slice(0, 4)}</small><span class="an-points">${points(a)}</span></span>`)}</li>`).join("");
    $("anRest").innerHTML = list.slice(3).map((a, i) => `<li>${open(a, "an-rank", `<span class="an-duo">${pic(a)}<b class="an-number">${i + 4}</b></span><span class="an-rank-text"><strong>${esc(a.shortTitle || a.title)}</strong><span class="an-points">${points(a)}</span></span>`)}</li>`).join("");
    light(list[0].id);
  }

  // The banner of the anime under the pointer fills the back of the stage
  function light(id) {
    if (lit === id) return;
    const a = top.find(x => x.id === id), layers = document.querySelectorAll(".an-back img"), next = layers[shown = 1 - shown];
    lit = id;
    next.onload = () => { if (lit === id) layers.forEach(x => x.classList.toggle("on", x === next)); };
    next.src = banner(a);
    document.querySelector(".an-stage").style.setProperty("--light", colors.get(id));
  }

  /* ---------- Numbers ---------- */

  function numbers() {
    const episodes = all.reduce((n, a) => n + a.episodes, 0), minutes = all.reduce((n, a) => n + a.episodes * a.minutes, 0);
    const items = [[all.length, 0, L("bộ từ 7 điểm trở lên", "anime scored 7 or more")], [episodes, 0, L("tập đã xem", "episodes watched")],
      [Math.round(minutes / 60), 0, L(`giờ xem, tức ${num(minutes / 1440)} ngày liền không ngủ`, `hours, or ${num(minutes / 1440)} days without sleep`)], [all.reduce((n, a) => n + a.malScore, 0) / all.length, 2, L("điểm trung bình", "average score")]];
    $("anNumbers").innerHTML = items.map(([n, d, text]) => `<div><dd data-to="${n}" data-digits="${d}">${num(n, d)}</dd><dt>${text}</dt></div>`).join("");
  }
  function countUp(box) {
    const start = performance.now(), list = [...box.querySelectorAll("[data-to]")];
    (function step(now) {
      const t = Math.min(1, Math.max(0, now - start) / 1400), k = 1 - (1 - t) ** 4;
      list.forEach(x => { x.textContent = num(x.dataset.to * k, +x.dataset.digits); });
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }

  /* ---------- One square per anime, by the year I finished it ---------- */

  function years() {
    const dated = all.filter(a => a.finished), by = new Map();
    dated.forEach(a => { const y = a.finished.slice(0, 4); by.set(y, [...(by.get(y) || []), a]); });
    const list = [...by].sort((a, b) => a[0] - b[0]), best = list.reduce((a, b) => b[1].length > a[1].length ? b : a);
    $("anYearsNote").textContent = L(`Mỗi ô là một bộ, mang màu của ảnh bìa. Nhiều nhất là năm ${best[0]} với ${best[1].length} bộ. Bấm vào một năm để xem riêng năm đó. ${all.length - dated.length} bộ không ghi ngày xem xong nên không có ở đây.`,
      `Each square is one anime, in the color of its cover. The record is ${best[0]}, with ${best[1].length}. Click a year to see only that year. ${all.length - dated.length} have no finish date, so they are not here.`);
    let before = 0, i = 0;
    $("anYears").innerHTML = list.map(([y, items]) => {
      const gap = before && y - before > 1 ? '<span class="an-gap" aria-hidden="true">…</span>' : "";
      before = +y;
      return `${gap}<button type="button" class="an-year" data-an="year" data-value="${y}" aria-pressed="false" aria-label="${L(`Năm ${y}: ${items.length} bộ`, `${y}: ${items.length} anime`)}"><b>${items.length}</b><span class="an-cells">${items.sort((a, b) => b.malScore - a.malScore).map(a => `<i data-peek="${a.id}" style="--c:${a.color};--i:${i++ % 90}"></i>`).join("")}</span><span>${y}</span></button>`;
    }).join("");
  }

  // A small cover follows the pointer over the squares
  const peek = document.createElement("div");
  peek.className = "an-peek";
  peek.hidden = true;
  peek.setAttribute("aria-hidden", "true");
  function peekAt(e) {
    const cell = e.pointerType === "mouse" && e.target.closest("[data-peek]");
    peek.hidden = !cell;
    if (!cell) return;
    if (peek.dataset.id !== cell.dataset.peek) {
      const a = window.favoriteAnime.find(peek.dataset.id = cell.dataset.peek);
      peek.innerHTML = `<img src="${a.small || a.cover}" alt="" width="120" height="170"><strong>${esc(a.title)}</strong><span>${a.malScore}/10</span>`;
    }
    peek.style.translate = `${Math.min(e.clientX + 18, innerWidth - 160)}px ${Math.max(8, Math.min(e.clientY - 120, innerHeight - 270))}px`;
  }

  /* ---------- Genres as bubbles, studios as bars ---------- */

  function bubbles() {
    const box = $("anGenres"), W = box.clientWidth;
    if (!W) return;
    const placed = [], wide = W > 480, squash = wide ? 0.85 : 1.5;
    count("genres").filter(g => g[1] >= 20).forEach(([name, n]) => {
      const r = (wide ? 5.7 : 5) * Math.sqrt(n);
      for (let t = 0; ; t += 0.12) {
        const x = Math.cos(t) * t * 2.4, y = Math.sin(t) * t * 2.4 * squash;
        if ((Math.abs(x) + r > W / 2 && t < 900) || placed.some(p => Math.hypot(p.x - x, p.y - y) < p.r + r + 4)) continue;
        placed.push({ name, n, r, x, y });
        break;
      }
    });
    const high = Math.min(...placed.map(p => p.y - p.r)), low = Math.max(...placed.map(p => p.y + p.r));
    box.style.height = low - high + 12 + "px";
    box.innerHTML = placed.map((p, i) => `<button type="button" class="an-bubble" data-an="genre" data-value="${esc(p.name)}" aria-pressed="${ui.genre === p.name}" style="--i:${i};left:${W / 2 + p.x - p.r}px;top:${p.y - p.r - high + 6}px;width:${p.r * 2}px;height:${p.r * 2}px;font-size:${Math.max(12, Math.min(20, p.r / 3.8))}px"><span>${esc(T(p.name))}</span><b>${p.n}</b></button>`).join("");
  }

  function studios() {
    const list = count("studios").slice(0, 8), max = list[0][1];
    $("anStudios").innerHTML = list.map(([name, n]) => `<button type="button" class="an-bar" data-an="studio" data-value="${esc(name)}" aria-pressed="false"><span>${esc(name)}</span><i><u style="width:${n / max * 100}%"></u></i><b>${n}</b></button>`).join("");
    const from = count("source");
    $("anSources").innerHTML = `<div class="an-split" aria-hidden="true">${from.map(([s, n]) => `<i style="flex:${n};background:${SOURCES[s]}"></i>`).join("")}</div><div class="an-chips">${from.map(([s, n]) => `<button type="button" class="an-chip" data-an="source" data-value="${esc(s)}" aria-pressed="false"><i style="background:${SOURCES[s]}"></i>${source(s)} <b>${n}</b></button>`).join("")}</div>`;
  }

  /* ---------- The wall ---------- */

  const NONE = { query: "", score: "", genre: "", format: "", year: "", studio: "", source: "" }, ui = { ...NONE, sort: "score" }, PAGE = 72;
  const plain = s => s.normalize("NFD").replace(/[\p{M}'’`]/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").toLowerCase();
  all.forEach(a => { a.text = plain([a.title, a.english, a.short, ...a.studios].join(" ")); });
  let found = [], drawn = 0, group = null;

  const SORTS = {
    score: [(a, b) => b.malScore - a.malScore || (rank.get(a.id) || 99) - (rank.get(b.id) || 99) || a.title.localeCompare(b.title), a => L(`${a.malScore} điểm`, `Scored ${a.malScore}`)],
    finished: [(a, b) => b.finished.localeCompare(a.finished) || a.title.localeCompare(b.title), a => a.finished ? L("Xem xong năm ", "Finished in ") + a.finished.slice(0, 4) : L("Không ghi ngày", "No date")],
    released: [(a, b) => b.released - a.released || a.title.localeCompare(b.title), a => L("Phát hành năm ", "Released in ") + a.released],
    title: [(a, b) => a.title.localeCompare(b.title), a => /^[a-z]/i.test(a.title) ? a.title[0].toUpperCase() : "#"]
  };

  const card = (a, i) => `<button type="button" class="an-card${rank.has(a.id) ? " best" : ""}" data-anime-open="${a.id}" title="${esc(a.title)}" style="--c:${a.color};--i:${i % PAGE % 24}"><span class="an-pic"><img src="${a.small}" alt="" width="230" height="325" loading="lazy" decoding="async"><b class="an-score">${a.malScore}</b>${rank.has(a.id) ? `<em>Top ${rank.get(a.id)}</em>` : ""}</span><strong>${esc(a.title)}</strong><small>${a.released}, ${esc(T(a.format))}</small></button>`;

  function more() {
    const name = SORTS[ui.sort][1];
    $("anWall").insertAdjacentHTML("beforeend", found.slice(drawn, drawn + PAGE).map((a, i) => {
      const g = name(a), head = g === group ? "" : `<h3>${g} <span>${found.filter(x => name(x) === g).length}</span></h3>`;
      group = g;
      return head + card(a, i);
    }).join(""));
    drawn = Math.min(found.length, drawn + PAGE);
    $("anMore").hidden = drawn >= found.length;
  }

  function wall() {
    const q = plain(ui.query).trim();
    found = all.filter(a => (!q || a.text.includes(q)) && (!ui.score || a.malScore === +ui.score) && (!ui.genre || a.genres.includes(ui.genre)) && (!ui.format || a.format === ui.format) &&
      (!ui.year || a.finished.startsWith(ui.year)) && (!ui.studio || a.studios.includes(ui.studio)) && (!ui.source || a.source === ui.source)).sort(SORTS[ui.sort][0]);
    drawn = 0; group = null;
    $("anWall").innerHTML = found.length ? "" : `<p class="an-empty">${L("Không có bộ nào khớp. Thử bỏ bớt điều kiện lọc nhé.", "Nothing matches. Try removing a filter.")}</p>`;
    more();
    $("anCount").innerHTML = L(`<b>${found.length}</b> bộ`, `<b>${found.length}</b> anime`);
    const on = [["genre", T(ui.genre)], ["year", L("Xem năm ", "Watched in ") + ui.year], ["studio", ui.studio], ["source", source(ui.source)]].filter(([k]) => ui[k]);
    $("anActive").innerHTML = on.map(([k, text]) => `<button type="button" class="an-chip on" data-an="${k}" data-value="${esc(ui[k])}" aria-label="${L("Bỏ lọc", "Remove filter")}: ${esc(text)}">${esc(text)} ×</button>`).join("") +
      (Object.keys(NONE).some(k => ui[k]) ? `<button type="button" class="an-chip" data-an="clear">${L("Xóa hết bộ lọc", "Clear all filters")}</button>` : "");
    document.querySelectorAll("#animeView [data-an][aria-pressed]").forEach(b => b.setAttribute("aria-pressed", String(ui[b.dataset.an] === b.dataset.value)));
    $("anFormat").value = ui.format;
  }

  /* ---------- The page ---------- */

  function draw() {
    const petals = still ? "" : Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37 + 9) % 100}%;--t:${9 + i * 5 % 8}s;--d:-${i * 13 % 17}s;--s:${9 + i * 7 % 9}px"></i>`).join("");
    const option = (v, text) => `<option value="${esc(v)}">${esc(text)}</option>`;
    $("animeLibrary").innerHTML = `
      <section class="an-stage" id="animeTop" aria-labelledby="anTopTitle">
        <div class="an-back" aria-hidden="true"><img alt=""><img alt=""></div><div class="an-beams" aria-hidden="true"></div><div class="an-petals" aria-hidden="true">${petals}</div>
        <div class="an-head"><h2 id="anTopTitle">${L("Top 20 của mình", "My top 20")}</h2><p>${L(`Hai mươi bộ mình thích nhất trong ${all.length} bộ. Bấm vào một bộ để xem hồ sơ.`, `My twenty favorites out of ${all.length}. Click one to open its profile.`)}</p></div>
        <ol class="an-podium" id="anPodium"></ol><ol class="an-rest" id="anRest" start="4"></ol>
      </section>
      <dl class="an-numbers" id="anNumbers"></dl>
      <section class="an-panel"><h2>${L("Mình xem nhiều nhất năm nào?", "Which year did I watch the most?")}</h2><p id="anYearsNote"></p><div class="an-years" id="anYears"></div></section>
      <div class="an-two">
        <section class="an-panel"><h2>${L("Gu của mình", "My taste")}</h2><p>${L("Bong bóng càng to, mình xem càng nhiều. Một bộ có thể thuộc nhiều thể loại.", "The bigger the bubble, the more I watched. One anime can have several genres.")}</p><div class="an-genres" id="anGenres"></div></section>
        <section class="an-panel"><h2>${L("Studio quen mặt", "Familiar studios")}</h2><p>${L("Tám studio có nhiều bộ nhất trong kho.", "The eight studios with the most titles here.")}</p><div id="anStudios"></div><h3>${L("Câu chuyện đến từ đâu", "Where the stories come from")}</h3><div id="anSources"></div></section>
      </div>
      <section class="an-library" id="anLibrary" aria-labelledby="anLibraryTitle">
        <h2 id="anLibraryTitle">${L("Toàn bộ kho anime", "The whole collection")}</h2>
        <div class="an-tools">
          <input id="animeSearch" type="search" autocomplete="off" placeholder="${L("Tìm tên anime hoặc studio", "Search a title or studio")}" aria-label="${L("Tìm tên anime hoặc studio", "Search a title or studio")}">
          <div class="an-scores" role="group" aria-label="${L("Lọc theo điểm", "Filter by score")}">${["", 10, 9, 8, 7].map(s => `<button type="button" data-an="score" data-value="${s}" aria-pressed="${!s}">${s || L("Tất cả", "All")}</button>`).join("")}</div>
          <select id="anFormat" aria-label="${L("Định dạng", "Format")}">${option("", L("Mọi định dạng", "Any format"))}${count("format").map(([f, n]) => option(f, `${T(f)} (${n})`)).join("")}</select>
          <select id="anSort" aria-label="${L("Sắp xếp", "Sort")}">${option("score", L("Điểm cao trước", "Highest score"))}${option("finished", L("Xem gần đây trước", "Recently watched"))}${option("released", L("Mới phát hành trước", "Newest release"))}${option("title", L("Tên A đến Z", "Title A to Z"))}</select>
        </div>
        <div class="an-state"><span id="anCount" role="status"></span><span id="anActive"></span></div>
        <div class="an-wall" id="anWall"></div>
        <button type="button" class="an-more" id="anMore">${L("Xem thêm", "Show more")}</button>
      </section>`;
    document.body.append(peek);
    stage(); numbers(); years(); studios(); wall();
  }
  draw();

  const view = $("animeView");
  view.addEventListener("click", e => {
    const b = e.target.closest("[data-an]");
    if (!b) return;
    const key = b.dataset.an, value = b.dataset.value, far = !b.closest("#anLibrary");
    if (key === "clear") { Object.assign(ui, NONE); $("animeSearch").value = ""; }
    else ui[key] = ui[key] === value ? "" : value;
    wall();
    if (far && ui[key]) $("anLibrary").scrollIntoView({ behavior: still ? "auto" : "smooth" });
    else if (!b.isConnected) $("animeSearch").focus({ preventScroll: true });
  });
  $("animeSearch").addEventListener("input", e => { ui.query = e.target.value; wall(); });
  $("anFormat").addEventListener("change", e => { ui.format = e.target.value; wall(); });
  $("anSort").addEventListener("change", e => { ui.sort = e.target.value; wall(); });
  $("anMore").addEventListener("click", more);
  ["pointerover", "focusin"].forEach(type => $("animeTop").addEventListener(type, e => { const b = e.target.closest("[data-light]"); if (b) light(b.dataset.light); }));
  $("anYears").addEventListener("pointermove", peekAt);
  $("anYears").addEventListener("pointerleave", () => { peek.hidden = true; });

  // Things happen when they come into sight
  new IntersectionObserver(([x]) => { if (x.isIntersecting && !$("anMore").hidden) more(); }, { rootMargin: "500px" }).observe($("anMore"));
  const once = new IntersectionObserver(list => list.filter(x => x.isIntersecting).forEach(x => {
    once.unobserve(x.target);
    x.target.classList.add("seen");
    if (x.target.id === "anNumbers" && !still) countUp(x.target);
  }), { threshold: 0.15 });
  ["anPodium", "anRest", "anNumbers", "anYears", "anGenres", "anStudios"].forEach(id => once.observe($(id)));
  new IntersectionObserver(([x]) => $("animeTop").classList.toggle("resting", !x.isIntersecting)).observe($("animeTop"));
  let width = 0;
  new ResizeObserver(() => { const w = $("anGenres").clientWidth; if (w && w !== width) { width = w; bubbles(); } }).observe($("anGenres"));

  // Called after a ranking score is changed in the drawer
  window.favoriteAnime.onchange = () => { lit = null; stage(); wall(); };
})();
