// The Light novels view of interests.html: a lantern festival at night. The top 20 hang as lanterns, then every title scored 7 or more (assets/novels-data.js).
// The top 20, its order and the profile drawer live in interests.html (window.favoriteReading). Styles: novels.css.
(function () {
  const L = I18N.pick, T = I18N.t, still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (n, d = 0) => Number(n).toLocaleString(I18N.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const all = window.favoriteReading.novels, top = window.favoriteDatabase.lightNovels, sum = key => all.reduce((n, w) => n + w[key], 0);
  const reading = w => w.status === "Reading", books = n => L(`${n} tập`, `${n} volume${n === 1 ? "" : "s"}`);
  let rank = new Map();

  /* ---------- The sky: top 20 as lanterns ---------- */

  const body = src => `<span class="ln-paper"><img src="${src}" alt="" width="460" height="650" decoding="async"></span>`;
  function lanterns() {
    const list = [...top].sort((a, b) => window.favoriteReading.score(b) - window.favoriteReading.score(a) || a.rank - b.rank);
    rank = new Map(list.map((w, i) => [w.id, i + 1]));
    // A rope sags like 4t(1 - t); every lantern hangs from its own point on it
    const row = (from, to, sag) => `<div class="ln-string" style="--sag:${sag}px"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 200 100 0" vector-effect="non-scaling-stroke"/></svg><ol start="${from + 1}">${list.slice(from, to).map((w, i) => {
      const k = from + i + 1, t = (i + 0.5) / (to - from);
      return `<li style="--y:${(4 * t * (1 - t)).toFixed(3)};--d:${-(k * 7 % 10) / 2}s"><button type="button" class="ln-lantern${k === 1 ? " first" : ""}" data-reading-open="${w.id}" title="${esc(w.title)}">${body(`assets/novels/top/${w.malId}.webp`)}<span class="ln-tag"><b>${k}</b></span><strong>${esc(w.shortTitle)}</strong><small>${num(window.favoriteReading.score(w), 1)}</small></button></li>`;
    }).join("")}</ol></div>`;
    $("lnLanterns").innerHTML = row(0, 3, 90) + row(3, 9, 70) + row(9, 15, 70) + row(15, 20, 60);
  }

  // A small lantern with a book from the collection rises to the sky
  let last = null;
  function release(said) {
    let w;
    do w = all[Math.floor(Math.random() * all.length)]; while (w === last);
    last = w;
    if (!still) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ln-float";
      b.tabIndex = -1;
      b.setAttribute("aria-hidden", "true");
      b.dataset.readingOpen = w.id;
      b.style.cssText = `--x:${3 + Math.random() * 88}%;--t:${13 + Math.random() * 7}s;--s:${0.7 + Math.random() * 0.5}`;
      b.innerHTML = body(w.cover);
      b.addEventListener("animationend", () => b.remove());
      $("lnFloats").append(b);
    }
    if (said) $("lnWish").innerHTML = `${L("Đèn vừa thả:", "You released:")} <button type="button" data-reading-open="${w.id}">${esc(w.shortTitle)}</button>`;
  }

  /* ---------- Numbers, moons, stars, paper strips ---------- */

  function numbers() {
    $("lnNumbers").innerHTML = [[all.length, 0, L(`bộ, trong đó ${all.filter(reading).length} bộ đang đọc`, `titles, ${all.filter(reading).length} of them still being read`)], [sum("volumes"), 0, L("tập đã đọc", "volumes read")], [sum("chapters"), 0, L("chương đã đọc", "chapters read")],
      [sum("volumes") / 365, 1, L("năm, nếu mỗi đêm đọc hết một tập", "years, at one volume a night")]].map(([n, d, text]) => `<div><dd>${num(n, d)}</dd><dt>${text}</dt></div>`).join("");
  }

  // The lit part of the moon is the part I have read
  function moon(k) {
    const r = 44, x = Math.abs(1 - 2 * k) * r;
    return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="${r}" fill="#232b55"/>${k === null ? `<circle r="${r}" fill="none" stroke="#8f9ad0" stroke-width="2" stroke-dasharray="5 7"/>` : `<path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${x} ${r} 0 0 ${k > 0.5 ? 1 : 0} 0 ${-r}Z" fill="#ffe9ad"/>`}</svg>`;
  }
  function moons() {
    const part = w => w.totalChapters ? w.chapters / w.totalChapters : w.totalVolumes ? w.volumes / w.totalVolumes : null;
    const list = all.filter(reading).map(w => [w, part(w)]), known = list.filter(x => x[1] !== null).sort((a, b) => b[1] - a[1]), open = list.filter(x => x[1] === null).sort((a, b) => b[0].volumes - a[0].volumes);
    const one = ([w, k], i) => `<button type="button" class="ln-moon" data-reading-open="${w.id}" style="--i:${i}" title="${esc(w.title)}">${moon(k)}<b>${k === null ? w.volumes : num(Math.min(k, 1) * 100) + "%"}</b><span>${esc(w.shortTitle)}</span></button>`;
    $("lnMoons").innerHTML = `<div class="ln-moons">${known.map(one).join("")}</div><h3>${L("Chưa biết bao giờ trăng tròn", "No full moon in sight")}</h3><p>${L("Những bộ này chưa ghi tổng số tập, nên mỗi vầng trăng chỉ có số tập mình đã đọc.", "These have no total on record, so each moon only shows how many volumes I have read.")}</p><div class="ln-moons">${open.map((x, i) => one(x, i + known.length)).join("")}</div>`;
  }

  function stars() {
    const m = new Map(), pairs = new Map();
    all.forEach(w => w.tags.forEach((g, i) => { m.set(g, (m.get(g) || 0) + 1); w.tags.slice(i + 1).forEach(h => { const k = [g, h].sort().join("|"); pairs.set(k, (pairs.get(k) || 0) + 1); }); }));
    const list = [...m].sort((a, b) => b[1] - a[1]), at = new Map(), narrow = $("lnStars").clientWidth < 600, n = list.length;
    // Sunflower seeds: the most frequent genre in the middle, the others around it, evenly apart
    list.forEach(([g], i) => { const a = (i - 1) * 2.39996 - 1.3, r = i && 0.3 + 0.7 * Math.sqrt(i / n); at.set(g, [50 + Math.cos(a) * r * (narrow ? 37 : 44), 48 + Math.sin(a) * r * 43]); });
    // On a phone the names are wide next to the sky: move two that would touch apart, up and down
    if (narrow) for (let k = 0; k < 30; k++) list.forEach(([g], i) => list.slice(i + 1).forEach(([h]) => {
      const p = at.get(g), q = at.get(h), d = q[1] - p[1];
      if (Math.abs(q[0] - p[0]) < 33 && Math.abs(d) < 6) { const s = (6.2 - Math.abs(d)) / 2 * (d < 0 ? -1 : 1); p[1] -= s; q[1] += s; }
    }));
    const links = [...pairs].sort((a, b) => b[1] - a[1]), drawn = new Set(links.slice(0, 12).map(x => x[0]));
    list.forEach(([g]) => { const k = links.find(x => x[0].split("|").includes(g)); if (k) drawn.add(k[0]); });
    $("lnStars").innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[...drawn].map(k => { const [a, b] = k.split("|"); return `<path data-a="${esc(a)}" data-b="${esc(b)}" d="M${at.get(a).map(v => v.toFixed(1))}L${at.get(b).map(v => v.toFixed(1))}" vector-effect="non-scaling-stroke"/>`; }).join("")}</svg>${list.map(([g, c], i) => `<button type="button" class="ln-star" data-ln="genre" data-value="${esc(g)}" aria-pressed="${ui.genre === g}" style="left:${at.get(g)[0]}%;top:${at.get(g)[1]}%;--z:${Math.round(16 + 34 * Math.sqrt(c / list[0][1]))}px;--d:${-i * 0.7}s"><i></i><span>${esc(T(g))} <b>${c}</b></span></button>`).join("")}`;
  }

  function strips() {
    const list = all.filter(w => !reading(w) && w.finished).sort((a, b) => a.finished.localeCompare(b.finished)), colors = ["#f2b5c4", "#f6dc8c", "#a9dcc3", "#a8c8f0", "#d3b8ee", "#f7f0e0"];
    $("lnStripsNote").textContent = L(`Mỗi mảnh giấy là một bộ đã đọc xong, treo theo thứ tự thời gian. ${all.length - list.length} bộ đang đọc hoặc không ghi ngày nên chưa có ở đây.`, `Each strip is a title I finished, in the order I finished them. ${all.length - list.length} are still being read or have no date, so they are not here yet.`);
    $("lnStrips").innerHTML = list.map((w, i) => `<button type="button" class="ln-strip" data-reading-open="${w.id}" title="${esc(w.title)}" style="--c:${colors[i % colors.length]};--h:${[24, 52, 12, 40, 62][i % 5]}px;--d:${-i * 0.6}s"><span>${esc(w.shortTitle)}</span><small>${I18N.date(w.finished.slice(0, 7))}</small></button>`).join("");
  }

  /* ---------- The library: paperbacks in paper bands ---------- */

  const NONE = { query: "", score: "", status: "", genre: "" }, ui = { ...NONE, sort: "score" };
  const plain = s => s.normalize("NFD").replace(/[\p{M}'’`]/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").toLowerCase();
  all.forEach(w => { w.text = plain([w.title, w.shortTitle, w.english, ...w.authors].join(" ")); });
  const SORTS = {
    score: (a, b) => b.malScore - a.malScore || (rank.get(a.id) || 99) - (rank.get(b.id) || 99) || a.title.localeCompare(b.title), volumes: (a, b) => b.volumes - a.volumes,
    finished: (a, b) => b.finished.localeCompare(a.finished) || a.title.localeCompare(b.title), released: (a, b) => b.released - a.released || a.title.localeCompare(b.title), title: (a, b) => a.title.localeCompare(b.title)
  };
  function wall() {
    const q = plain(ui.query).trim();
    const found = all.filter(w => (!q || w.text.includes(q)) && (!ui.score || w.malScore === +ui.score) && (!ui.status || w.status === ui.status) && (!ui.genre || w.tags.includes(ui.genre))).sort(SORTS[ui.sort]);
    $("lnWall").innerHTML = found.map((w, i) => `<button type="button" class="ln-book" data-reading-open="${w.id}" title="${esc(w.title)}" style="--i:${i % 20};--c:${w.color}"><span class="ln-cover"><img src="${w.cover}" alt="" width="230" height="325" loading="lazy" decoding="async"><span class="ln-band${rank.has(w.id) ? " best" : ""}"><b>${w.malScore}</b><span>${rank.has(w.id) ? `<em>Top ${rank.get(w.id)}</em>` : ""}${w.volumes ? books(w.volumes) : L("Truyện ngắn", "Short story")}</span></span></span><strong>${esc(w.shortTitle)}</strong><small>${esc(w.authors[0] || "")}</small>${reading(w) ? `<small class="ln-now">${L("Đang đọc", "Reading")}</small>` : ""}</button>`).join("") || `<p class="ln-empty">${L("Không có bộ nào khớp. Thử bỏ bớt điều kiện lọc nhé.", "Nothing matches. Try removing a filter.")}</p>`;
    $("lnCount").innerHTML = L(`<b>${found.length}</b> bộ`, `<b>${found.length}</b> title${found.length === 1 ? "" : "s"}`);
    $("lnActive").innerHTML = (ui.genre ? `<button type="button" class="ln-chip on" data-ln="genre" data-value="${esc(ui.genre)}" aria-label="${L("Bỏ lọc", "Remove filter")}: ${esc(T(ui.genre))}">${esc(T(ui.genre))} ×</button>` : "") + (Object.keys(NONE).some(k => ui[k]) ? `<button type="button" class="ln-chip" data-ln="clear">${L("Xóa hết bộ lọc", "Clear all filters")}</button>` : "");
    document.querySelectorAll("#lightNovelsView [data-ln][data-value][aria-pressed]").forEach(b => b.setAttribute("aria-pressed", String(ui[b.dataset.ln] === b.dataset.value)));
  }

  /* ---------- Everything together ---------- */

  const choices = (key, label, list) => `<div class="ln-choices" role="group" aria-label="${label}">${list.map(([v, text]) => `<button type="button" data-ln="${key}" data-value="${v}" aria-pressed="${!v}">${text}</button>`).join("")}</div>`;
  const dots = Array.from({ length: 70 }, (_, i) => `<i style="left:${(i * 61.8) % 100}%;top:${(i * 37.3 + i * i * 0.7) % 92}%;--z:${1 + i * 7 % 3}px;--d:${-(i * 13 % 40) / 10}s"></i>`).join("");
  $("lightNovelsLibrary").innerHTML = `
    <section class="ln-sky" id="lightNovelsTop" aria-labelledby="lnTopTitle">
      <div class="ln-dots" aria-hidden="true">${dots}<u></u></div><div class="ln-big-moon" aria-hidden="true"></div><div class="ln-floats" id="lnFloats"></div>
      <div class="ln-head"><h2 id="lnTopTitle">${L("Top 20 của mình", "My top 20")}</h2><p>${L("Mỗi chiếc đèn lồng là một câu chuyện. Bấm vào đèn để mở hồ sơ.", "Every lantern holds a story. Click one to open its profile.")}</p></div>
      <div id="lnLanterns"></div>
      <div class="ln-release"><button type="button" class="ln-main" data-ln="release">${L("Thả một chiếc đèn trời", "Release a sky lantern")}</button><p id="lnWish" aria-live="polite">${L("Không biết đọc gì? Để chiếc đèn chọn giúp.", "Not sure what to read? Let the lantern choose.")}</p></div>
    </section>
    <dl class="ln-numbers" id="lnNumbers"></dl>
    <section class="ln-night"><h2>${L("Trăng tròn dần", "Waxing moons")}</h2><p>${L("Những bộ mình đang đọc. Phần sáng là phần đã đọc, trăng tròn là đọc xong.", "What I am reading now. The bright part is what I have read, and a full moon means the end.")}</p><div id="lnMoons"></div></section>
    <section class="ln-night"><h2>${L("Chòm sao thể loại", "A constellation of genres")}</h2><p>${L("Sao càng sáng, mình đọc càng nhiều. Hai ngôi sao nối nhau khi hay đi cùng trong một bộ.", "The brighter the star, the more I read it. Two stars are joined when they often meet in one book.")}</p><div class="ln-stars" id="lnStars"></div></section>
    <section class="ln-night"><h2>${L("Cành tre treo giấy ước", "Wishes on the bamboo")}</h2><p id="lnStripsNote"></p><div class="ln-branch"><div class="ln-strips" id="lnStrips"></div></div></section>
    <section class="ln-night ln-library" id="lnLibrary" aria-labelledby="lnLibraryTitle">
      <h2 id="lnLibraryTitle">${L("Toàn bộ kho light novel", "The whole collection")}</h2><p>${L("Rê chuột vào một cuốn để kéo dải giấy xuống.", "Point at a book to slide its paper band down.")}</p>
      <div class="ln-tools"><input id="lightNovelsSearch" type="search" autocomplete="off" placeholder="${L("Tìm tên truyện hoặc tác giả", "Search a title or author")}" aria-label="${L("Tìm tên truyện hoặc tác giả", "Search a title or author")}">
        ${choices("score", L("Lọc theo điểm", "Filter by score"), [["", L("Mọi điểm", "Any score")], [10, 10], [9, 9], [8, 8], [7, 7]])}${choices("status", L("Lọc theo trạng thái", "Filter by status"), [["", L("Tất cả", "All")], ["Completed", L("Đọc xong", "Finished")], ["Reading", L("Đang đọc", "Reading")]])}
        <select id="lnSort" aria-label="${L("Sắp xếp", "Sort")}"><option value="score">${L("Điểm cao trước", "Highest score")}</option><option value="volumes">${L("Nhiều tập trước", "Most volumes")}</option><option value="finished">${L("Đọc xong gần đây trước", "Recently finished")}</option><option value="released">${L("Mới phát hành trước", "Newest release")}</option><option value="title">${L("Tên A đến Z", "Title A to Z")}</option></select></div>
      <div class="ln-state"><span id="lnCount" role="status"></span><span id="lnActive"></span></div><div class="ln-wall" id="lnWall"></div>
    </section>`;
  lanterns(); numbers(); moons(); strips(); wall();

  const view = $("lightNovelsView");
  view.addEventListener("click", e => {
    const b = e.target.closest("[data-ln]");
    if (!b) return;
    const key = b.dataset.ln, value = b.dataset.value, far = !b.closest("#lnLibrary");
    if (key === "release") return release(true);
    if (key === "clear") { Object.assign(ui, NONE); $("lightNovelsSearch").value = ""; }
    else ui[key] = ui[key] === value ? "" : value;
    wall();
    if (far && ui[key]) $("lnLibrary").scrollIntoView({ behavior: still ? "auto" : "smooth" });
    else if (!b.isConnected) $("lightNovelsSearch").focus({ preventScroll: true });
  });
  $("lightNovelsSearch").addEventListener("input", e => { ui.query = e.target.value; wall(); });
  $("lnSort").addEventListener("change", e => { ui.sort = e.target.value; wall(); });
  const near = e => { const s = e.target.closest(".ln-star"), g = s && s.dataset.value; $("lnStars").querySelectorAll("path").forEach(p => p.classList.toggle("lit", !!g && (p.dataset.a === g || p.dataset.b === g))); };
  ["pointerover", "focusin", "pointerleave", "focusout"].forEach(type => $("lnStars").addEventListener(type, near));

  // Everything rests while it is out of sight
  let clock = 0;
  new IntersectionObserver(([x]) => {
    clearInterval(clock);
    $("lightNovelsTop").classList.toggle("resting", !x.isIntersecting);
    if (x.isIntersecting && !still) { release(); clock = setInterval(release, 3800); }
  }).observe($("lightNovelsTop"));
  const once = new IntersectionObserver(list => list.filter(x => x.isIntersecting).forEach(x => { once.unobserve(x.target); x.target.classList.add("seen"); }), { threshold: 0.1 });
  ["lnMoons", "lnStars", "lnStrips"].forEach(id => once.observe($(id)));
  let width = 0;
  new ResizeObserver(() => { const w = $("lnStars").clientWidth; if (w && w !== width) { width = w; stars(); } }).observe($("lnStars"));

  // Called after a ranking score is changed in the drawer
  window.favoriteReading.onchange["light-novel"] = () => { lanterns(); wall(); };
})();
