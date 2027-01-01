// The Visual novels view of interests.html, made like the screens of a visual novel: the top 10 on a stage with a text window, ten save slots,
// a choice that leads to an ending, a route map by year, studios, and the gallery with the top 100 (assets/vn-data.js).
// The records and the profile drawer live in interests.html (window.favoriteLibrary). Styles: vn.css.
(function () {
  const L = I18N.pick, T = I18N.t, still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (n, d = 0) => Number(n).toLocaleString(I18N.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const all = window.favoriteLibrary.library, top = all.slice(0, 10), hours = w => Math.round(w.lengthMinutes / 60), score = w => num(w.userScore, 1);
  const count = n => L(`${n} bộ`, `${n} title${n === 1 ? "" : "s"}`), long = n => L(`${num(n)} giờ`, `${num(n)} hours`), two = n => String(n).padStart(2, "0");

  /* ---------- The stage: the top 10, told as a visual novel ---------- */

  let at = 0, line = 0, timer = 0, next = 0, typing = false, auto = false, seen = false;
  function lines(w) {
    const gap = w.vndbRating === null ? 0 : w.userScore - w.vndbRating, days = window.favoriteLibrary.calendarDays(w);
    return [
      L(`Hạng ${w.rank}: “${w.title}”. Một câu chuyện của ${w.developers[0]}, ra mắt năm ${w.released.slice(0, 4)}.`, `Number ${w.rank}: “${w.title}”. A story by ${w.developers[0]}, first released in ${w.released.slice(0, 4)}.`),
      L(`Người chơi trên VNDB mất khoảng ${hours(w)} giờ để đi hết. `, `Players on VNDB take about ${hours(w)} hours to finish it. `) + (days ? L(`Mình đọc trong ${days} ngày, xong ngày ${I18N.date(w.finished)}.`, `I read it in ${days} days and finished on ${I18N.date(w.finished)}.`) : L("Mình đã đọc xong nhưng không ghi lại ngày.", "I finished it but never wrote down the date.")),
      L(`Mình chấm ${score(w)}/10. `, `My score is ${score(w)}/10. `) + (w.vndbRating === null ? "" : Math.abs(gap) < 0.05 ? L("Đúng bằng điểm trung bình trên VNDB.", "Exactly the VNDB average.") : gap > 0 ? L(`Cao hơn điểm trung bình trên VNDB ${num(gap, 1)} điểm.`, `That is ${num(gap, 1)} above the VNDB average.`) : L(`Thấp hơn điểm trung bình trên VNDB ${num(-gap, 1)} điểm.`, `That is ${num(-gap, 1)} below the VNDB average.`))
    ];
  }
  function say(quick) {
    const text = lines(top[at])[line], box = $("vxLine");
    clearInterval(timer); clearTimeout(next);
    $("vxHeard").textContent = text;
    $("vxPage").textContent = `${line + 1}/3`;
    const done = () => { clearInterval(timer); typing = false; box.textContent = text; if (auto && seen) next = setTimeout(forward, 2600); };
    if (still || quick) return done();
    let n = 0;
    typing = true; box.textContent = "";
    timer = setInterval(() => { box.textContent = text.slice(0, n += 2); if (n >= text.length) done(); }, 34);
  }
  function forward() {
    if (typing) return say(true);
    if (line < 2) { line++; say(); } else load((at + 1) % 10);
  }
  function load(i) {
    const w = top[at = i];
    line = 0;
    const scene = document.createElement("img");
    scene.src = `assets/vn/scene/${w.id}.webp`; scene.alt = ""; scene.width = 1280; scene.height = 720;
    const old = [...$("vxScene").children];
    $("vxScene").append(scene);
    setTimeout(() => old.forEach(x => x.remove()), still ? 0 : 900);
    $("vxCast").innerHTML = `<img src="assets/vn/top/${w.id}.webp" alt="${L("Bìa", "Cover of")} ${esc(w.title)}" width="460" height="650">`;
    $("vxName").innerHTML = `<b>${w.rank}</b><span><strong>${esc(w.title)}</strong>${w.native ? `<small lang="ja">${esc(w.native)}</small>` : ""}<em>★ ${score(w)}</em></span>`;
    document.querySelectorAll("#vxSlots [data-vx]").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    say();
  }
  const slots = () => top.map((w, i) => `<li><button type="button" class="vx-slot" data-vx="load" data-value="${i}" aria-pressed="${!i}"><span class="vx-shot"><img src="assets/vn/scene/${w.id}-s.webp" alt="" width="480" height="270" loading="lazy" decoding="async"><b>${two(i + 1)}</b></span><span class="vx-info"><strong>${esc(w.title)}</strong><em>★ ${score(w)}</em><small>${w.finished ? I18N.date(w.finished) : L("Không ghi ngày", "No date")} · ${long(hours(w))}</small></span></button></li>`).join("");

  /* ---------- Numbers ---------- */

  function numbers() {
    const total = all.reduce((n, w) => n + w.lengthMinutes, 0) / 60, higher = all.filter(w => w.vndbRating !== null && w.userScore > w.vndbRating).length;
    return [[num(all.length), L("bộ điểm cao nhất trong danh sách đã đọc xong", "best titles on my finished list")], [num(total), L("giờ đọc, tính theo thời lượng trung bình trên VNDB", "hours of reading, by the average length on VNDB")],
      [num(total / 24), L("ngày, nếu đọc liền một mạch không ngủ", "days, reading without any sleep")], [num(higher), L("bộ mình chấm cao hơn người chơi VNDB", "titles I scored higher than VNDB players did")]].map(([n, text]) => `<div><dd>${n}</dd><dt>${text}</dt></div>`).join("");
  }

  /* ---------- A choice that leads to an ending ---------- */

  const has = (...names) => w => w.tags.some(t => names.includes(t.name));
  const MOODS = [
    [L("Một chuyện tình khiến mình mất ngủ", "A love story that keeps me awake"), has("Romance", "Love Overcomes All")],
    [L("Một bí ẩn phải giải cho bằng được", "A mystery I have to solve"), has("Mystery", "Detective Work", "Thriller", "Horror", "Death Game")],
    [L("Phép thuật, siêu năng lực và những trận đánh", "Magic, superpowers and battles"), has("Action", "Magic", "Superpowers", "Battle Royale", "Fantasy", "Urban Fantasy", "High Fantasy")],
    [L("Cười một chút rồi đi ngủ", "A few laughs before bed"), has("Comedy", "School Life Comedy", "Slice of Life Comedy")]
  ];
  const TIMES = [[L("Vài buổi tối, dưới 20 giờ", "A few evenings, under 20 hours"), h => h < 20], [L("Vài tuần, từ 20 đến 40 giờ", "A few weeks, 20 to 40 hours"), h => h >= 20 && h <= 40], [L("Cả mùa đông, trên 40 giờ", "All winter, over 40 hours"), h => h > 40]];
  let mood = null, ending = null;
  const fits = (m, t) => all.filter(w => MOODS[m][1](w) && TIMES[t][1](w.lengthMinutes / 60));
  function choose(focus) {
    const pick = (key, list) => `<div class="vx-choices">${list.map(([text, , off], i) => `<button type="button" data-vx="${key}" data-value="${i}"${off ? " disabled" : ""}>${text}</button>`).join("")}</div>`;
    let html;
    if (mood === null) html = `<p>${L("Tối nay bạn muốn đọc gì?", "What do you want to read tonight?")}</p>${pick("mood", MOODS)}`;
    else if (!ending) html = `<p>${L("Bạn có bao nhiêu thời gian?", "How much time do you have?")}</p>${pick("time", TIMES.map(([text, f], t) => [text, f, !fits(mood, t).length]))}`;
    else html = `<div class="vx-ending"><button type="button" data-vx="open" data-value="${ending.id}"><img src="${ending.cover}" alt="" width="230" height="325"></button><div><small>${L("Kết của bạn", "Your ending")}</small><h3>${esc(ending.title)}</h3><p>${L(`Hạng ${ending.rank} của mình, ${score(ending)} điểm, khoảng ${hours(ending)} giờ.`, `My number ${ending.rank}, scored ${score(ending)}, about ${hours(ending)} hours.`)}</p><button type="button" class="vx-main" data-vx="open" data-value="${ending.id}">${L("Mở hồ sơ", "Open profile")}</button> <button type="button" class="vx-quiet" data-vx="again">${L("Chọn lại từ đầu", "Start over")}</button></div></div>`;
    $("vxChoice").innerHTML = html;
    if (focus) $("vxChoice").querySelector(ending ? ".vx-main" : "button:not(:disabled)").focus({ preventScroll: true });
  }

  /* ---------- Route map and studios ---------- */

  const small = w => `<button type="button" class="vx-node${w.rank <= 10 ? " best" : ""}" data-vx="open" data-value="${w.id}" title="${esc(w.title)}" aria-label="${esc(w.title)}"><img src="${w.cover}" alt="" width="230" height="325" loading="lazy" decoding="async"></button>`;
  function routes() {
    const dated = all.filter(w => w.finished).sort((a, b) => a.finished.localeCompare(b.finished)), years = new Map();
    dated.forEach(w => { const y = w.finished.slice(0, 4); years.set(y, [...(years.get(y) || []), w]); });
    $("vxRoutesNote").textContent = L(`${dated.length} bộ có ghi ngày đọc xong, xếp theo thứ tự. ${all.length - dated.length} bộ còn lại không ghi ngày nên chưa có chỗ trên lưu đồ.`, `${dated.length} titles have a finish date, shown in order. The other ${all.length - dated.length} have none, so they are not on the map.`);
    $("vxRoutes").innerHTML = [...years].map(([y, list]) => `<li><h3>${y}<small>${count(list.length)}</small></h3><div>${list.map(small).join("")}</div></li>`).join("");
  }
  const made = new Map();
  all.forEach(w => w.developers.forEach(d => made.set(d, [...(made.get(d) || []), w])));
  const studios = [...made].filter(x => x[1].length > 2).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

  /* ---------- The gallery ---------- */

  const NONE = { query: "", band: "", length: "", theme: "", studio: "" }, ui = { ...NONE, sort: "rank" };
  const plain = s => s.normalize("NFD").replace(/[\p{M}'’`]/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").toLowerCase();
  const text = new Map(all.map(w => [w.id, plain([w.title, w.native, ...w.developers].join(" "))]));
  const BANDS = { 9: w => w.userScore >= 9, 8.5: w => w.userScore >= 8.5 && w.userScore < 9, 8: w => w.userScore < 8.5 };
  const themes = new Map();
  all.forEach(w => w.tags.forEach(t => themes.set(t.name, (themes.get(t.name) || 0) + 1)));
  const SORTS = { rank: (a, b) => a.rank - b.rank, finished: (a, b) => b.finished.localeCompare(a.finished) || a.rank - b.rank, released: (a, b) => b.released.localeCompare(a.released), long: (a, b) => b.lengthMinutes - a.lengthMinutes, short: (a, b) => a.lengthMinutes - b.lengthMinutes, title: (a, b) => a.title.localeCompare(b.title) };
  function wall() {
    const q = plain(ui.query).trim();
    const found = all.filter(w => (!q || text.get(w.id).includes(q)) && (!ui.band || BANDS[ui.band](w)) && (!ui.length || TIMES[ui.length][1](w.lengthMinutes / 60)) && (!ui.theme || w.tags.some(t => t.name === ui.theme)) && (!ui.studio || w.developers.includes(ui.studio))).sort(SORTS[ui.sort]);
    $("vxWall").innerHTML = found.map(w => `<button type="button" class="vx-card${w.rank <= 10 ? " best" : ""}" data-vx="open" data-value="${w.id}" title="${esc(w.title)}"><span class="vx-cover" style="--c:${w.color}"><img src="${w.cover}" alt="" width="230" height="325" loading="lazy" decoding="async"><b>${w.rank}</b></span><strong>${esc(w.title)}</strong><span class="vx-meta"><em>★ ${score(w)}</em><small>${long(hours(w))}</small></span></button>`).join("") || `<p class="vx-empty">${L("Không có bộ nào khớp. Thử bỏ bớt điều kiện lọc nhé.", "Nothing matches. Try removing a filter.")}</p>`;
    $("vxCount").textContent = count(found.length);
    $("vxClear").hidden = !Object.keys(NONE).some(k => ui[k]);
    document.querySelectorAll("#vnView [data-vx=band], #vnView [data-vx=studio]").forEach(b => b.setAttribute("aria-pressed", String(ui[b.dataset.vx] === b.dataset.value)));
    ["length", "theme", "sort"].forEach(k => { $("vx-" + k).value = ui[k]; });
  }

  /* ---------- Everything together ---------- */

  const options = (key, label, list) => `<select id="vx-${key}" data-pick="${key}" aria-label="${label}">${list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select>`;
  const control = (key, label, more = "") => `<button type="button" data-vx="${key}"${more}>${label}</button>`;
  const petals = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 61.8 + 4) % 100}%;--s:${0.6 + i * 7 % 5 / 6};--t:${9 + i * 5 % 7}s;--d:${-i * 1.7}s"></i>`).join("");
  $("vnLibrary").innerHTML = `
    <section class="vx-stage" id="vxStage" aria-labelledby="vxTopTitle">
      <div id="vxScene" class="vx-scene"></div><div class="vx-petals" aria-hidden="true">${petals}</div>
      <h2 id="vxTopTitle">${L("Top 10 của mình", "My top 10")}</h2>
      <div class="vx-play"><div id="vxName" class="vx-name"></div><div id="vxCast" class="vx-cast"></div>
        <div class="vx-say"><b>Minh</b><button type="button" class="vx-text" data-vx="next" aria-label="${L("Đọc câu tiếp theo", "Read the next line")}"><span id="vxLine" aria-hidden="true"></span><i aria-hidden="true">▼</i></button><p id="vxHeard" class="vx-hidden" aria-live="polite"></p>
          <div class="vx-menu"><span id="vxPage" aria-hidden="true"></span>${control("back", L("Bộ trước", "Previous"))}${control("skip", L("Bộ sau", "Next"))}${still ? "" : control("auto", L("Tự chạy", "Auto"), ' aria-pressed="false"')}${control("profile", L("Hồ sơ", "Profile"))}</div></div></div>
    </section>
    <section class="vx-panel vx-saves" aria-labelledby="vxSavesTitle"><h2 id="vxSavesTitle">${L("Mười ô save", "Ten save slots")}</h2><p>${L("Mỗi ô là một bộ trong top 10. Bấm vào ô để đưa bộ đó lên sân khấu.", "Each slot holds one of my top 10. Select a slot to put it on the stage.")}</p><ol class="vx-slots" id="vxSlots">${slots()}</ol></section>
    <dl class="vx-numbers">${numbers()}</dl>
    <section class="vx-panel vx-ask" aria-label="${L("Chọn một bộ để đọc", "Choose something to read")}"><div id="vxChoice" aria-live="polite"></div></section>
    <section class="vx-panel"><h2>${L("Lưu đồ những năm đọc", "Route map of my reading years")}</h2><p id="vxRoutesNote"></p><ol class="vx-routes" id="vxRoutes"></ol></section>
    <section class="vx-panel"><h2>${L("Những hãng mình hay quay lại", "Studios I keep coming back to")}</h2><p>${L("Các hãng có từ ba bộ trong top 100. Bấm để lọc phòng tranh.", "Studios with three or more titles in the top 100. Select one to filter the gallery.")}</p><div class="vx-studios">${studios.map(([d, list]) => `<button type="button" data-vx="studio" data-value="${esc(d)}" aria-pressed="false"><span class="vx-fan">${list.slice(0, 4).map(w => `<img src="${w.cover}" alt="" width="230" height="325" loading="lazy" decoding="async">`).join("")}</span><strong>${esc(d)}</strong><small>${count(list.length)}</small></button>`).join("")}</div></section>
    <section class="vx-panel vx-gallery" id="vxGallery" aria-labelledby="vxGalleryTitle"><h2 id="vxGalleryTitle">${L("Phòng tranh: top 100", "Gallery: the top 100")}</h2><p>${L("Viền vàng là top 10. Bấm vào bìa để mở hồ sơ.", "A gold frame marks the top 10. Select a cover to open its profile.")}</p>
      <div class="vx-tools"><input id="vnSearch" type="search" autocomplete="off" placeholder="${L("Tìm tên hoặc hãng", "Search a title or studio")}" aria-label="${L("Tìm tên hoặc hãng", "Search a title or studio")}">
        <div class="vx-bands" role="group" aria-label="${L("Lọc theo điểm", "Filter by score")}">${[["", L("Mọi điểm", "Any score")], ["9", L("Từ 9", "9 and up")], ["8.5", `${num(8.5, 1)}–${num(8.9, 1)}`], ["8", `${num(8, 1)}–${num(8.4, 1)}`]].map(([v, t]) => `<button type="button" data-vx="band" data-value="${v}" aria-pressed="${!v}">${t}</button>`).join("")}</div>
        ${options("length", L("Lọc theo thời lượng", "Filter by length"), [["", L("Dài ngắn đều được", "Any length")], ["0", L("Dưới 20 giờ", "Under 20 hours")], ["1", L("20 đến 40 giờ", "20 to 40 hours")], ["2", L("Trên 40 giờ", "Over 40 hours")]])}${options("theme", L("Lọc theo chủ đề", "Filter by theme"), [["", L("Mọi chủ đề", "Any theme")], ...[...themes].filter(x => x[1] > 3).sort((a, b) => b[1] - a[1]).map(([t, n]) => [t, `${T(t)} (${n})`])])}${options("sort", L("Sắp xếp", "Sort"), [["rank", L("Theo thứ hạng", "By rank")], ["finished", L("Đọc xong gần đây trước", "Recently finished")], ["released", L("Mới phát hành trước", "Newest release")], ["long", L("Dài nhất trước", "Longest first")], ["short", L("Ngắn nhất trước", "Shortest first")], ["title", L("Tên A đến Z", "Title A to Z")]])}</div>
      <div class="vx-state"><strong id="vxCount" role="status"></strong><button type="button" class="vx-quiet" id="vxClear" data-vx="clear" hidden>${L("Xóa hết bộ lọc", "Clear all filters")}</button></div><div class="vx-wall" id="vxWall"></div>
    </section>`;
  choose(); routes(); wall(); load(0);

  const go = id => $(id).scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  const acts = {
    next: forward, back: () => load((at + 9) % 10), skip: () => load((at + 1) % 10), profile: () => window.favoriteLibrary.open(top[at].id),
    auto: (v, b) => { auto = !auto; b.setAttribute("aria-pressed", String(auto)); if (!auto) clearTimeout(next); else if (!typing) forward(); },
    load: v => { load(+v); go("vxStage"); }, open: v => window.favoriteLibrary.open(v),
    mood: v => { mood = +v; choose(true); },
    time: v => { const list = fits(mood, +v).slice(0, 6); ending = list[Math.floor(Math.random() * list.length)]; choose(true); },
    again: () => { mood = ending = null; choose(true); },
    band: v => { ui.band = v; wall(); }, studio: v => { ui.studio = ui.studio === v ? "" : v; wall(); if (ui.studio) go("vxGallery"); },
    clear: () => { Object.assign(ui, NONE); $("vnSearch").value = ""; wall(); $("vnSearch").focus({ preventScroll: true }); }
  };
  $("vnLibrary").addEventListener("click", e => { const b = e.target.closest("[data-vx]"); if (b && !b.disabled) acts[b.dataset.vx](b.dataset.value, b); });
  $("vnLibrary").addEventListener("change", e => { const k = e.target.dataset.pick; if (k) { ui[k] = e.target.value; wall(); } });
  $("vnSearch").addEventListener("input", e => { ui.query = e.target.value; wall(); });

  // The stage rests while it is out of sight; the first line starts when it is first seen
  new IntersectionObserver(([x]) => {
    const first = !seen && x.isIntersecting;
    seen = x.isIntersecting;
    $("vxStage").classList.toggle("resting", !seen);
    if (!seen) { clearTimeout(next); if (typing) say(true); } else if (first) say(line > 0);
  }).observe($("vxStage"));
})();
