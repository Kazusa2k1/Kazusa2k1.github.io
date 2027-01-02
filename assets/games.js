// Games tab of the Interests page. Data is in games-data.js, styles in games.css.
// interests.html calls Games.show(view) when one of these views opens: games, genshin, hsr, fgo, lol (drawn by lol.js), outlast (drawn by outlast.js), game-favorites.
window.Games = (() => {
  const $ = id => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = text => String(text).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = name => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const sum = (list, get) => list.reduce((total, x) => total + get(x), 0);
  const vn = (n, digits = 0) => n.toLocaleString(I18N.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const any = list => list[Math.floor(Math.random() * list.length)];
  const names = list => list.length ? list.map(x => x.short).join(", ") : "Không có ai";

  /* ---------- The three games ---------- */

  const TABS = { overview: "Tổng quan", roster: "Roster", map: "Bản đồ Teyvat", analysis: "Phân tích", relations: "Quan hệ", compare: "So sánh" };

  const GAMES = {
    genshin: {
      name: "Genshin Impact", who: "nhân vật", tabs: ["overview", "roster", "map", "relations", "compare"], star: "Furina", pair: ["Furina", "Navia"],
      trio: ["Raiden Shogun", "Furina", "Hu Tao"],
      colors: { Pyro: "#f0745a", Hydro: "#4b9fe6", Anemo: "#45c2a8", Electro: "#b48af0", Dendro: "#94c948", Cryo: "#62c9f0", Geo: "#e6b040", Multi: "#d8cfc0" },
      cats: ["Sword", "Claymore", "Polearm", "Bow", "Catalyst"],
      places: ["Mondstadt", "Liyue", "Inazuma", "Sumeru", "Fontaine", "Natlan", "Nod-Krai", "Snezhnaya", "Other"],
      roles: ["Main DPS", "Sub-DPS", "Support", "Healer"], stars: [5, 4], copies: [0, 1, 2, 3, 4, 5, 6], cap: 100,
      label: { el: "Nguyên tố", cat: "Vũ khí", place: "Khu vực", role: "Vai trò", copy: "Constellation", c: "C", group: "Phe", extra: "Sinh nhật" },
      read: ([name, el, cat, place, star, lv, copy, ver, role, day, group]) => ({ name, el, cat, place, star, lv, copy, ver, role, group, month: +day.slice(0, 2), day: +day.slice(3), extra: day ? +day.slice(3) + "/" + +day.slice(0, 2) : "—" }),
      levels: [["Lv 90", x => x.lv === 90], ["Lv 91–95", x => x.lv > 90 && x.lv <= 95], ["Lv 96–100", x => x.lv > 95]]
    },
    hsr: {
      name: "Honkai: Star Rail", who: "nhân vật", tabs: ["overview", "roster", "analysis", "relations", "compare"], star: "Firefly", pair: ["Firefly", "Acheron"],
      trio: ["Acheron", "Firefly", "Castorice"],
      colors: { Physical: "#aeb6c2", Fire: "#f0745a", Ice: "#62c9f0", Lightning: "#c07df0", Wind: "#45c2a8", Quantum: "#8488f5", Imaginary: "#e6c040", Multi: "#d8cfc0" },
      cats: ["Destruction", "Hunt", "Erudition", "Harmony", "Nihility", "Preservation", "Abundance", "Remembrance", "Elation"],
      places: ["Astral Express", "Space Station", "Jarilo-VI", "Xianzhou", "Penacony", "Amphoreus", "Planarcadia", "Other"],
      roles: ["Main DPS", "Sub-DPS", "Support", "Sustain"], stars: [5, 4], copies: [0, 1, 2, 3, 4, 5, 6], cap: 80,
      label: { el: "Hệ", cat: "Path", place: "Thế giới", role: "Vai trò", copy: "Eidolon", c: "E", group: "Phe", extra: "Light cone" },
      read: ([name, el, cat, place, star, lv, copy, ver, role, group, cone, coneStar]) => ({ name, el, cat, place, star, lv, copy, ver, role, group, cone, coneStar, extra: cone ? "S" + cone + ", " + coneStar + "★" : "Chưa có" }),
      levels: [["Dưới Lv 60", x => x.lv < 60], ["Lv 60–79", x => x.lv >= 60 && x.lv < 80], ["Lv 80", x => x.lv === 80]]
    },
    fgo: {
      name: "Fate/Grand Order", who: "Servant", tabs: ["overview", "roster", "analysis", "relations", "compare"], star: "Morgan", pair: ["Morgan", "Altria Pendragon"],
      trio: ["Altria Pendragon", "Morgan", "Ereshkigal"],
      colors: { Saber: "#4b9fe6", Archer: "#f0745a", Lancer: "#45c2a8", Rider: "#e6b040", Caster: "#b48af0", Assassin: "#aeb6c2", Berserker: "#e85a50", Shielder: "#d8cfc0", Ruler: "#e6cf70", Avenger: "#9a86d0", "Moon Cancer": "#62c9f0", "Alter Ego": "#e87fb8", Foreigner: "#8488f5", Beast: "#d08a58" },
      cats: ["Grailed", "Maxed", "Ascend", "Leveling", "Lv 1"], catNames: { Grailed: "Đã dùng Grail", Maxed: "Max tự nhiên", Ascend: "Chờ thăng cấp", Leveling: "Đang lên cấp", "Lv 1": "Còn Lv 1" },
      places: ["Party", "Bench"], roles: ["Knight", "Cavalry", "Extra"], stars: [5, 4, 3], copies: [0, 1, 2, 3, 4], cap: 120,
      label: { el: "Class", cat: "Tiến độ", place: "Đội hình", role: "Nhóm class", copy: "Ascension", c: "A", group: "Nhận diện", extra: "Holy Grail" },
      read: ([tile, name, el, star, lv, cap, party, guess]) => {
        const natural = { 5: 90, 4: 80, 3: 70 }[star];
        const steps = { 5: [92, 94, 96, 98, 100], 4: [85, 90, 92, 94, 96, 98, 100], 3: [75, 80, 85, 90, 92, 94, 96, 98, 100] }[star];
        const grails = cap > natural ? steps.filter(v => v <= cap).length + Math.max(0, Math.floor((cap - 100) / 2)) : 0;
        return { name, el, star, lv, limit: cap, grails, ver: "0", place: party ? "Party" : "Bench", copy: cap >= natural ? 4 : Math.max(0, Math.round((cap - natural + 40) / 10)),
          cat: grails ? "Grailed" : lv >= natural ? "Maxed" : lv === 1 ? "Lv 1" : lv === cap ? "Ascend" : "Leveling",
          role: ["Saber", "Archer", "Lancer"].includes(el) ? "Knight" : ["Rider", "Caster", "Assassin", "Berserker"].includes(el) ? "Cavalry" : "Extra",
          group: guess ? "Đoán theo ảnh" : "Đã xác nhận", extra: grails ? grails + " Grail" : "—" };
      },
      levels: [["Lv 1", x => x.lv === 1], ["Lv 2–79", x => x.lv > 1 && x.lv < 80], ["Lv 80–90", x => x.lv >= 80 && x.lv <= 90], ["Trên Lv 90", x => x.lv > 90]]
    }
  };
  const NO_FILTER = { el: "", cat: "", place: "", role: "", star: "", level: "", copy: "", month: "", extra: "", major: "", q: "" };

  Object.entries(GAMES).forEach(([id, game]) => {
    const data = GAME_DATA[id];
    Object.assign(game, { id, ties: data.ties, tab: "overview", filter: { ...NO_FILTER }, sort: id === "fgo" ? "lv" : "ver", node: game.star, region: "Inazuma" });
    game.list = data.rows.map((row, i) => {
      const x = game.read(row);
      return Object.assign(x, { game: id, i, slug: slug(x.name), short: data.short[x.name] || x.name, color: game.colors[x.el], level: (game.levels.find(l => l[1](x)) || [""])[0], major: x.ver.split(".")[0] });
    });
    game.find = name => game.list.find(x => x.name === name || x.slug === name);
    game.used = Object.keys(game.colors).filter(el => game.list.some(x => x.el === el));
    game.tiesOf = x => game.ties.filter(t => t[0] === x.name || t[1] === x.name).map(t => ({ to: game.find(t[0] === x.name ? t[1] : t[0]), how: t[2] }));
  });
  const everyone = Object.values(GAMES).flatMap(g => g.list);
  I18N.keep([...everyone.flatMap(x => [x.name, x.short, x.group]), ...GAME_FAVORITES.flatMap(x => [x[0], x[1], x[7]])]);

  /* ---------- Pieces ---------- */

  const art = x => `assets/games/${x.game}/${x.slug}.webp`;
  const catName = (game, cat) => (game.catNames || {})[cat] || cat;

  function face(x, extra = "") {
    const lines = Math.ceil(GAMES[x.game].list.length / 10);
    return `<span class="gv-face ${extra}" style="--c:${x.color};background-image:url(assets/games/${x.game}-faces.webp);background-size:1000% ${lines * 100}%;background-position:${x.i % 10 / 9 * 100}% ${Math.floor(x.i / 10) / (lines - 1) * 100}%"></span>`;
  }

  function picture(x, lazy = true) {
    return `<img src="${art(x)}" alt="" width="360" height="480" ${lazy ? 'loading="lazy"' : ""} onerror="this.hidden=true">`;
  }

  const stars = n => `<span class="gv-stars s${n}" aria-label="${n} sao">${"★".repeat(n)}</span>`;

  function facts(x) {
    const game = GAMES[x.game], l = game.label;
    const list = [[l.el, x.el], [l.cat, catName(game, x.cat)], [l.place, x.place], [l.role, x.role], ["Level", x.limit ? x.lv + " / " + x.limit : x.lv], [l.copy, l.c + x.copy], [l.extra, x.extra], [l.group, x.group]];
    if (x.ver !== "0") list.push(["Ra mắt", x.ver]);
    return list;
  }

  // One bar per group. The row is a button that opens the roster with that filter.
  function bars(game, key, groups, options = {}) {
    const rows = groups.map(name => ({ name, list: game.list.filter(x => String(x[key]) === String(name)) }));
    const top = Math.max(1, ...rows.map(r => r.list.length));
    return `<div class="gv-bars">${rows.map((r, i) => `<button type="button" class="gv-bar" data-filter="${key}:${esc(r.name)}" data-tip="${esc(names(r.list))}" style="--w:${r.list.length / top};--c:${options.colors ? options.colors[r.name] : "var(--nav-accent)"};--d:${i * 45}ms">
      <span>${options.colors ? '<i class="gv-dot"></i>' : ""}${esc(options.names ? options.names[r.name] || r.name : r.name)}</span><i class="gv-track"><i></i></i><b>${r.list.length}</b></button>`).join("")}</div>`;
  }

  function columns(items) {
    const top = Math.max(1, ...items.map(x => x.list.length));
    return `<div class="gv-columns">${items.map((x, i) => `<${x.filter ? `button type="button" data-filter="${x.filter}"` : "div"} class="gv-column${x.hot ? " hot" : ""}" data-tip="${esc(x.full + ": " + names(x.list))}" style="--h:${x.list.length / top};--d:${i * 35}ms"><b>${x.list.length || ""}</b><i></i><span>${x.name}</span></${x.filter ? "button" : "div"}>`).join("")}</div>`;
  }

  // Counts in a grid; darker gold means more. pick(row, column) gives the filter for a cell.
  function heat(caption, rows, cols, inside, pick, short = x => x) {
    const cells = rows.map(r => cols.map(c => inside(r, c)));
    const top = Math.max(1, ...cells.flat().map(l => l.length));
    return `<div class="gv-scroll"><table class="gv-heat"><caption>${caption}</caption><thead><tr><td></td>${cols.map(c => `<th scope="col" title="${esc(short(c))}">${esc(short(c))}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) =>
      `<tr><th scope="row">${esc(r)}</th>${cols.map((c, j) => {
        const list = cells[i][j], n = list.length;
        return `<td>${n ? `<button type="button" ${pick(r, c)} data-tip="${esc(r + " × " + short(c) + ": " + names(list))}" style="--v:${n / top};--d:${(i + j) * 25}ms"${n / top > 0.45 ? ' class="full"' : ""}>${n}</button>` : "<span>·</span>"}</td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  const panel = (title, note, body, size = "") => `<article class="panel gv-panel ${size}"><h2>${title}</h2>${note ? `<p>${note}</p>` : ""}${body}</article>`;
  const kpi = (label, value, note, digits = 0) => `<div class="gv-kpi"><small>${label}</small><strong data-count="${value}" data-digits="${digits}">${vn(value, digits)}</strong><span>${note}</span></div>`;

  function countUp(box) {
    if (calm) return;
    box.querySelectorAll("[data-count]").forEach(el => {
      const end = +el.dataset.count, digits = +el.dataset.digits, start = performance.now();
      requestAnimationFrame(function step(now) {
        const t = Math.min(1, Math.max(0, now - start) / 900);
        el.textContent = vn(end * (1 - Math.pow(1 - t, 3)), digits);
        if (t < 1 && el.isConnected) requestAnimationFrame(step);
      });
    });
  }

  /* ---------- Drifting lights behind the pictures ---------- */

  function sparks(canvas, kind) {
    const ctx = canvas.getContext("2d");
    let list = [], w = 0, h = 0, seen = false, frame = 0, last = 0;
    const make = anywhere => ({ x: Math.random() * w, y: anywhere ? Math.random() * h : h + 10, r: 1 + Math.random() * 2.6, v: 12 + Math.random() * 26, sway: Math.random() * 6.3, a: 0.25 + Math.random() * 0.6 });
    function size() {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
      if (!box.width) return;
      w = box.width; h = box.height;
      canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      list = Array.from({ length: Math.round(Math.min(54, w / 16)) }, () => make(true));
      draw(0);
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ctx.strokeStyle = getComputedStyle(canvas).color;
      list.forEach((p, i) => {
        if (kind === "hsr") { p.x += p.v * 3.2 * dt; p.y -= p.v * 0.9 * dt; }          // shooting stars
        else { p.y -= p.v * dt; p.sway += dt; p.x += Math.sin(p.sway) * 9 * dt; }      // rising motes and embers
        if (p.y < -12 || p.x > w + 40) { list[i] = make(false); if (kind === "hsr") Object.assign(list[i], { x: Math.random() * w - w * 0.3, y: h * Math.random() * 1.2 }); }
        ctx.globalAlpha = p.a * (kind === "fgo" ? 0.6 + 0.4 * Math.sin(p.sway * 4) : 1);
        ctx.beginPath();
        if (kind === "hsr") { ctx.lineWidth = p.r * 0.6; ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.v * 0.7, p.y + p.v * 0.2); ctx.stroke(); }
        else if (kind === "genshin") { ctx.moveTo(p.x, p.y - p.r * 2); ctx.lineTo(p.x + p.r, p.y); ctx.lineTo(p.x, p.y + p.r * 2); ctx.lineTo(p.x - p.r, p.y); ctx.fill(); }
        else { ctx.arc(p.x, p.y, p.r * 0.8, 0, 6.3); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
    }
    function step(now) {
      if (!canvas.isConnected) { frame = 0; return; }
      draw(Math.min(0.05, (now - last) / 1000));
      last = now;
      frame = seen ? requestAnimationFrame(step) : 0;
    }
    const sizes = new ResizeObserver(() => { if (canvas.isConnected) size(); else sizes.disconnect(); });
    sizes.observe(canvas);
    if (calm) return;
    const sight = new IntersectionObserver(entries => {
      if (!canvas.isConnected) return sight.disconnect();
      seen = entries[0].isIntersecting;
      if (seen && !frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    });
    sight.observe(canvas);
  }

  /* ---------- Hub: all games ---------- */

  let pool = "all", pulling = 0;

  function drawHub() {
    $("gamesView").innerHTML = `
      <header class="gv-head"><div><h1>My games</h1><p>${everyone.length} nhân vật đang có trong ba game, xem theo roster, bản đồ, quan hệ và mức đầu tư.</p></div>
        <a class="vn-btn" href="interests/games.html">Đọc: mình đến với game thế nào</a></header>
      <div class="gv-games">${Object.values(GAMES).map(g => {
        const five = g.list.filter(x => x.star === 5).length;
        return `<button type="button" class="gv-game" data-game="${g.id}" style="--c:${g.find(g.trio[1]).color}">
          <canvas data-sparks="${g.id}" aria-hidden="true"></canvas>
          <span class="gv-trio">${g.trio.map(n => picture(g.find(n), false)).join("")}</span>
          <span class="gv-game-text"><strong>${g.name}</strong><span>${g.list.length} ${g.who}, ${five} năm sao</span>
          <span class="gv-mix" aria-hidden="true">${g.used.map(el => `<i style="flex:${g.list.filter(x => x.el === el).length};background:${g.colors[el]}"></i>`).join("")}</span></span></button>`;
      }).join("")}</div>
      ${Lol.banner()}
      ${Outlast.banner()}
      <section class="panel gv-summon" id="gvSummon">
        <canvas data-sparks="fgo" aria-hidden="true"></canvas>
        <div class="gv-summon-text"><h2>Hôm nay chơi ai?</h2><p>Quay ngẫu nhiên một người trong roster.</p>
          <div class="gv-chips" role="group" aria-label="Quay từ">${[["all", "Cả ba game"], ["genshin", "Genshin"], ["hsr", "Star Rail"], ["fgo", "FGO"]].map(([id, label]) => `<button type="button" class="gv-chip" data-pool="${id}" aria-pressed="${pool === id}">${label}</button>`).join("")}</div>
          <button type="button" class="gv-main" data-pull>Quay</button>
          <p class="gv-result" id="gvResult" role="status"></p></div>
        <div class="gv-card-slot" id="gvSlot"><div class="gv-back" aria-hidden="true"><i></i></div></div>
      </section>
      <button type="button" class="panel gv-taste" data-game="game-favorites"><span><strong>${TASTE.headline}</strong><span>Gu của mình qua ${FAVORITES.length} nhân vật yêu thích ở mọi thể loại.</span></span>
        <span class="gv-hair" aria-hidden="true">${FAVORITES.filter(x => x.hair).map(x => `<i style="background:${HAIR[x.hair]}"></i>`).join("")}</span></button>`;
  }

  function pull() {
    const list = pool === "all" ? everyone : GAMES[pool].list, winner = any(list), slot = $("gvSlot"), run = ++pulling, button = document.querySelector("[data-pull]");
    new Image().src = art(winner);
    function reveal() {
      slot.innerHTML = `<button type="button" class="gv-card gv-won s${winner.star}" data-char="${winner.game}:${winner.slug}" style="--c:${winner.color}">${picture(winner, false)}<span class="gv-card-text"><strong>${esc(winner.short)}</strong>${stars(winner.star)}</span></button><span class="gv-burst s${winner.star}" aria-hidden="true"></span>`;
      $("gvResult").innerHTML = `<b>${esc(winner.name)}</b>, ${GAMES[winner.game].name}. ${esc(winner.el)}, Lv ${winner.lv}.`;
      button.textContent = "Quay lại";
      button.disabled = false;
    }
    $("gvResult").textContent = "";
    if (calm) return reveal();
    button.disabled = true;
    let wait = 55;
    (function flick() {
      if (run !== pulling || !slot.isConnected) return;
      if (wait > 330) return reveal();
      slot.innerHTML = `<div class="gv-back">${face(any(list), "big")}</div>`;
      wait *= 1.13;
      setTimeout(flick, wait);
    })();
  }

  /* ---------- One game ---------- */

  function drawGame(id) {
    const game = GAMES[id], box = $(id + "View");
    box.innerHTML = `<header class="gv-head"><div><h1>${game.name}</h1></div>
      <div class="gv-tabs" role="group" aria-label="${game.name}">${game.tabs.map(t => `<button type="button" data-tab="${t}" aria-pressed="${t === game.tab}">${TABS[t]}</button>`).join("")}</div></header>
      <div class="gv-body" id="${id}Body"></div>`;
    ({ overview: drawOverview, roster: drawRoster, map: drawMap, analysis: drawAnalysis, relations: drawRelations, compare: drawCompare })[game.tab](game, $(id + "Body"));
    const tabs = box.querySelector(".gv-tabs"), open = tabs.querySelector('[aria-pressed="true"]');
    tabs.scrollLeft = open.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - open.offsetWidth) / 2;
    liven(box);
  }

  function liven(box) {
    box.querySelectorAll("[data-sparks]").forEach(c => sparks(c, c.dataset.sparks));
    countUp(box);
  }

  // Large picture that moves on to the next character every few seconds until paused.
  let heroTimer = 0;
  function startHero(game, box) {
    const cast = [game.star, ...game.list.filter(x => x.star === 5 && x.name !== game.star).map(x => x.name)].slice(0, 12).map(game.find);
    let at = 0, paused = calm, hover = false;
    const hero = box.querySelector(".gv-hero");
    function set(i) {
      at = (i + cast.length) % cast.length;
      const x = cast[at];
      hero.style.setProperty("--c", x.color);
      hero.querySelector(".gv-hero-art").innerHTML = picture(x, false);
      hero.querySelector(".gv-hero-text").innerHTML = `${stars(x.star)}<h2>${esc(x.name)}</h2><p>${esc(x.el)}, ${esc(catName(game, x.cat))}. ${esc(x.place)}, Lv ${x.lv}, ${game.label.c}${x.copy}.</p><button type="button" class="vn-btn" data-char="${game.id}:${x.slug}">Xem hồ sơ</button>`;
      hero.querySelectorAll("[data-cast]").forEach((b, k) => b.setAttribute("aria-pressed", String(k === at)));
    }
    hero.querySelector(".gv-cast").innerHTML = cast.map((x, i) => `<button type="button" data-cast="${i}" aria-label="${esc(x.name)}">${face(x)}</button>`).join("") + `<button type="button" class="vn-btn" data-pause>${paused ? "Chạy" : "Dừng"}</button>`;
    hero.addEventListener("click", e => {
      const pick = e.target.closest("[data-cast]"), pause = e.target.closest("[data-pause]");
      if (pick) { paused = true; set(+pick.dataset.cast); }
      if (pause) paused = !paused;
      if (pick || pause) hero.querySelector("[data-pause]").textContent = paused ? "Chạy" : "Dừng";
    });
    hero.addEventListener("pointerenter", () => { hover = true; });
    hero.addEventListener("pointerleave", () => { hover = false; });
    set(0);
    clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      if (!hero.isConnected) return clearInterval(heroTimer);
      if (!paused && !hover && !document.hidden && hero.offsetParent && !hero.contains(document.activeElement)) set(at + 1);
    }, 5000);
  }

  function nextBirthday(game) {
    const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return game.list.filter(x => x.month).map(x => {
      let when = new Date(today.getFullYear(), x.month - 1, x.day);
      if (when < today) when = new Date(today.getFullYear() + 1, x.month - 1, x.day);
      return { x, days: Math.round((when - today) / 864e5) };
    }).sort((a, b) => a.days - b.days).slice(0, 4);
  }

  function drawOverview(game, box) {
    const all = game.list, l = game.label, has = (key, value) => all.filter(x => x[key] === value);
    const five = has("star", 5).length, average = sum(all, x => x.lv) / all.length;
    const months = Array.from({ length: 12 }, (_, i) => ({ name: i + 1, full: "Tháng " + (i + 1), list: has("month", i + 1), hot: i === new Date().getMonth(), filter: "month:" + (i + 1) }));
    const versions = [...new Set(all.map(x => x.major))].sort((a, b) => a - b).map(m => ({ name: m + ".x", full: "Phiên bản " + m + ".x", list: has("major", m), filter: "major:" + m }));
    const grails = Array.from({ length: Math.max(0, ...all.map(x => x.grails || 0)) }, (_, i) => ({ name: i + 1, full: (i + 1) + " Grail", list: has("grails", i + 1), hot: i > 3 }));
    const cones = [0, 1, 2, 3, 4, 5].map(i => ({ name: i ? "S" + i : "—", full: i ? "Superimposition " + i : "Chưa có light cone", list: has("cone", i), hot: i === 5 }));
    const top = game.copies[game.copies.length - 1];
    const copyKpi = game.id === "fgo"
      ? kpi("Holy Grail đã dùng", sum(all, x => x.grails), `cho ${all.filter(x => x.grails).length} Servant, suy ra từ level tối đa`)
      : kpi("Tổng " + l.copy, sum(all, x => x.copy), `${has("copy", top).length} nhân vật đã ${l.c}${top}`);
    const highest = all.reduce((a, b) => b.lv > a.lv ? b : a);

    box.innerHTML = `
      <section class="panel gv-hero"><canvas data-sparks="${game.id}" aria-hidden="true"></canvas><div class="gv-hero-art"></div><div class="gv-hero-text"></div><div class="gv-cast" role="group" aria-label="Chọn nhân vật nổi bật"></div></section>
      <div class="gv-kpis">${kpi(game.id === "fgo" ? "Servant" : "Nhân vật", all.length, `${game.used.length} ${l.el.toLowerCase()} khác nhau`)}${kpi("Năm sao", five, `${all.length - five} còn lại là ${game.stars.slice(1).reverse().join("–")} sao`)}${kpi("Level trung bình", average, `cao nhất là ${esc(highest.short)}, Lv ${highest.lv}`, 1)}${copyKpi}</div>
      ${game.id === "genshin" ? `<section class="panel gv-panel gv-birthdays"><h2>Sinh nhật sắp tới</h2><div>${nextBirthday(game).map(({ x, days }) => `<button type="button" data-char="genshin:${x.slug}">${face(x, "big")}<span><strong>${esc(x.short)}</strong><span>${x.extra}, ${days ? "còn " + days + " ngày" : "hôm nay!"}</span></span></button>`).join("")}</div></section>` : ""}
      <p class="gv-note">Bấm vào một thanh hoặc cột để lọc roster.</p>
      <div class="gv-flow">
        ${panel(l.el, "", bars(game, "el", game.used.slice().sort((a, b) => has("el", b).length - has("el", a).length), { colors: game.colors }))}
        ${panel(l.cat, "", bars(game, "cat", game.cats, { names: game.catNames }))}
        ${panel(l.place, "", bars(game, "place", game.places))}
        ${panel(l.role, "", bars(game, "role", game.roles))}
        ${panel(l.copy, "Cột vàng là đã tối đa.", columns(game.copies.map(c => ({ name: l.c + c, full: l.c + c, list: has("copy", c), hot: c === top, filter: "copy:" + c }))))}
        ${panel("Level", "", bars(game, "level", game.levels.map(x => x[0])))}
        ${game.id === "genshin" ? panel("Sinh nhật theo tháng", "Cột vàng là tháng này.", columns(months)) + panel("Phiên bản ra mắt", "", columns(versions)) : ""}
        ${game.id === "hsr" ? panel("Light cone", `${all.filter(x => x.coneStar === 5).length} nhân vật dùng light cone 5★. Cột vàng là S5.`, columns(cones)) + panel("Phiên bản ra mắt", "", columns(versions)) : ""}
        ${game.id === "fgo" ? panel("Holy Grail mỗi Servant", "Cột vàng là từ 5 Grail trở lên.", columns(grails)) + panel("Độ hiếm", "", bars(game, "star", game.stars, { names: { 5: "5★", 4: "4★", 3: "3★" } })) : ""}
      </div>`;
    startHero(game, box);
  }

  /* ---------- Roster ---------- */

  const SORTS = {
    ver: ["Mới ra mắt", (a, b) => parseFloat(b.ver) - parseFloat(a.ver)],
    lv: ["Level", (a, b) => b.lv - a.lv],
    star: ["Độ hiếm", (a, b) => b.star - a.star],
    copy: ["", (a, b) => (b.grails || 0) - (a.grails || 0) || b.copy - a.copy],
    name: ["Tên", (a, b) => a.name.localeCompare(b.name)]
  };

  function drawRoster(game, box) {
    const l = game.label, f = game.filter;
    const select = (key, label, values, text = v => v) => `<label><span>${label}</span><select data-select="${key}"><option value="">Tất cả</option>${values.map(v => `<option value="${esc(v)}"${String(f[key]) === String(v) ? " selected" : ""}>${esc(text(v))}</option>`).join("")}</select></label>`;
    box.innerHTML = `
      <div class="gv-filters">
        <div class="gv-chips" role="group" aria-label="${l.el}">${["", ...game.used].map(el => `<button type="button" class="gv-chip" data-el="${el}" aria-pressed="${f.el === el}">${el ? `<i class="gv-dot" style="--c:${game.colors[el]}"></i>${el}` : "Tất cả"}</button>`).join("")}</div>
        <div class="gv-selects"><label class="wide"><span>Tìm tên</span><input type="search" data-search value="${esc(f.q)}" placeholder="${esc(game.find(game.star).short)}…"></label>
          ${select("cat", l.cat, game.cats, v => catName(game, v))}${select("place", l.place, game.places)}${select("role", l.role, game.roles)}${select("star", "Độ hiếm", game.stars, v => v + "★")}
          <label><span>Sắp xếp</span><select data-sort>${Object.entries(SORTS).filter(([k]) => k !== "ver" || game.id !== "fgo").map(([k, s]) => `<option value="${k}"${game.sort === k ? " selected" : ""}>${k === "copy" ? game.id === "fgo" ? "Số Grail" : l.copy : s[0]}</option>`).join("")}</select></label></div>
      </div>
      <p class="gv-count"><span id="${game.id}Count" role="status"></span></p>
      <div class="gv-cards" id="${game.id}Cards"></div>`;
    fillRoster(game);
  }

  function fillRoster(game) {
    const f = game.filter, l = game.label, q = slug(f.q);
    const list = game.list.filter(x => (!q || slug(x.name + x.short).includes(q)) && Object.keys(f).every(k => k === "q" || f[k] === "" || String(x[k]) === String(f[k]))).sort((a, b) => SORTS[game.sort][1](a, b) || a.i - b.i);
    // Filters that came from a chart and have no control of their own are named beside the count.
    const hidden = { level: v => v, copy: v => l.c + v, month: v => "sinh tháng " + v, major: v => "phiên bản " + v + ".x" };
    const extra = Object.keys(hidden).filter(k => f[k] !== "").map(k => hidden[k](f[k]));
    const filtered = Object.values(f).some(v => v !== "");
    $(game.id + "Count").innerHTML = `${list.length} / ${game.list.length} ${game.who}${extra.length ? ", " + esc(extra.join(", ")) : ""} ${filtered ? '<button type="button" class="gv-link" data-clear>Xóa bộ lọc</button>' : ""}`;
    $(game.id + "Cards").innerHTML = list.map((x, i) => `<button type="button" class="gv-card s${x.star}" data-char="${game.id}:${x.slug}" style="--c:${x.color};--d:${Math.min(i, 18) * 28}ms">
      ${picture(x)}<span class="gv-badge">${l.c}${x.copy}</span><span class="gv-card-text"><strong>${esc(x.short)}</strong><span><i class="gv-dot"></i>${esc(x.el)}, Lv ${x.lv}</span>${stars(x.star)}</span></button>`).join("") || `<p class="gv-empty">Không có ai khớp bộ lọc này.</p>`;
  }

  /* ---------- Profile ---------- */

  function openProfile(game, x) {
    const codex = characters.find(c => c.name === x.name && c.origin === game.name);   // also among the favorite characters
    const box = $("gvProfile"), top = game.copies[game.copies.length - 1], ties = game.tiesOf(x);
    box.style.setProperty("--c", x.color);
    box.innerHTML = `<div class="gv-profile"><div class="gv-profile-art">${picture(x, false)}</div><div class="gv-profile-text">
      <button type="button" class="vn-btn gv-close" data-close>Đóng</button>
      <p class="gv-from">${game.name}</p><h2 id="gvProfileName">${esc(x.name)}</h2>${stars(x.star)}
      <div class="gv-meter"><span>Level</span><i class="gv-track"><i style="--w:${x.lv / game.cap}"></i></i><b>${x.lv}</b></div>
      <div class="gv-meter"><span>${game.label.copy}</span><i class="gv-pips">${game.copies.slice(1).map(c => `<i class="${c <= x.copy ? "on" : ""}"></i>`).join("")}</i><b>${x.copy}/${top}</b></div>
      <dl>${facts(x).filter(f => f[0] !== "Level" && f[0] !== game.label.copy).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      ${ties.length ? `<h3>Quan hệ</h3><div class="gv-ties">${ties.map(t => `<button type="button" data-char="${game.id}:${t.to.slug}">${face(t.to)}<span>${esc(t.to.short)}<small>${esc(t.how)}</small></span></button>`).join("")}</div>` : ""}
      <div class="gv-actions">${codex ? `<button type="button" class="vn-btn" data-codex>Hồ sơ nhân vật</button>` : ""}<button type="button" class="vn-btn" data-compare="${game.id}:${x.slug}">So sánh với người khác</button>${ties.length ? `<button type="button" class="vn-btn" data-graph="${game.id}:${x.slug}">Xem trên sơ đồ quan hệ</button>` : ""}</div>
    </div></div>`;
    box.querySelector("[data-codex]")?.addEventListener("click", () => { box.close(); setView("characters"); openDetail(codex.id); });
    if (!box.open) box.showModal();
    box.scrollTop = 0;
  }

  /* ---------- Teyvat map ---------- */

  // left, top, width, height in percent; the journey follows the order of `places`.
  const LANDS = { "Nod-Krai": [27, 4, 20, 23], Snezhnaya: [62, 3, 30, 23], Fontaine: [2, 26, 23, 26], Mondstadt: [47, 28, 18, 22], Sumeru: [24, 51, 22, 24], Liyue: [50, 53, 24, 26], Inazuma: [78, 40, 20, 31], Natlan: [5, 74, 25, 23], Other: [75, 79, 22, 17] };
  let journey = 0;

  function drawMap(game, box) {
    const mid = p => [LANDS[p][0] + LANDS[p][2] / 2, LANDS[p][1] + LANDS[p][3] / 2];
    const stops = game.places.slice(0, -1).map(mid);
    const path = stops.map((p, i) => i ? `Q${(p[0] + stops[i - 1][0]) / 2 + (p[1] - stops[i - 1][1]) / 5},${(p[1] + stops[i - 1][1]) / 2 - (p[0] - stops[i - 1][0]) / 5} ${p}` : "M" + p).join(" ");
    box.innerHTML = `<div class="gv-map-layout"><div class="gv-map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>
        ${game.places.map((p, i) => {
          const list = game.list.filter(x => x.place === p), [x, y, w, h] = LANDS[p];
          return `<button type="button" class="gv-land${p === "Other" ? " far" : ""}" data-region="${p}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--d:${-i * 1.3}s"><strong>${p === "Other" ? "Ngoài Teyvat" : p}</strong><span class="gv-faces">${list.slice(0, 4).map(c => face(c)).join("")}</span><span>${list.length} nhân vật</span></button>`;
        }).join("")}</div>
      <aside class="panel gv-panel gv-region" id="gvRegion" aria-live="polite"></aside></div>
      <p class="gv-note"><button type="button" class="gv-main" data-journey>Đi theo hành trình</button> Vị trí các vùng chỉ để minh họa, không theo tỉ lệ trong game.</p>`;
    pickRegion(game, game.region);
  }

  function pickRegion(game, name) {
    game.region = name;
    const list = game.list.filter(x => x.place === name);
    document.querySelectorAll(".gv-land").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.region === name)));
    $("gvRegion").innerHTML = `<h2>${name === "Other" ? "Ngoài Teyvat" : name}</h2><p>${list.length} nhân vật</p>
      <span class="gv-mix" aria-hidden="true">${game.used.map(el => `<i style="flex:${list.filter(x => x.el === el).length};background:${game.colors[el]}"></i>`).join("")}</span>
      <div class="gv-people">${list.map((x, i) => `<button type="button" data-char="genshin:${x.slug}" style="--d:${i * 40}ms">${face(x)}<span>${esc(x.short)}<small>${x.el}, ${x.role}</small></span></button>`).join("")}</div>`;
  }

  function travel(game) {
    const button = document.querySelector("[data-journey]"), run = ++journey;
    if (button.dataset.on) { delete button.dataset.on; button.textContent = "Đi theo hành trình"; return; }
    button.dataset.on = "1";
    button.textContent = "Dừng";
    let i = 0;
    (function next() {
      if (run !== journey || !button.isConnected) return;
      if (i === game.places.length - 1) { delete button.dataset.on; button.textContent = "Đi lại từ đầu"; return; }
      pickRegion(game, game.places[i++]);
      setTimeout(next, 1900);
    })();
  }

  /* ---------- Relations: a graph that settles by itself, and can be dragged ---------- */

  function drawRelations(game, box) {
    const cast = [...new Set(game.ties.flatMap(t => [t[0], t[1]]))].map(game.find);
    box.innerHTML = `<div class="gv-graph-layout"><div class="gv-graph" id="gvGraph"><svg aria-hidden="true">${game.ties.map(() => "<line/>").join("")}</svg>
        ${cast.map(x => `<button type="button" class="gv-node" data-node="${x.slug}">${face(x)}<span>${esc(x.short)}</span></button>`).join("")}</div>
      <aside class="panel gv-panel gv-region" id="gvTies" aria-live="polite"></aside></div>
      <p class="gv-note">Kéo để di chuyển, bấm để xem quan hệ. ${game.list.length - cast.length} ${game.who} chưa có quan hệ nào nên không nằm trên sơ đồ.</p>`;

    const area = $("gvGraph"), lines = [...area.querySelectorAll("line")];
    const nodes = cast.map(x => ({ x: 0, y: 0, vx: 0, vy: 0, who: x, el: area.querySelector(`[data-node="${x.slug}"]`) }));
    const links = game.ties.map(t => t.slice(0, 2).map(n => nodes.find(p => p.who.name === n)));
    let w = area.clientWidth, h = area.clientHeight, heat = 1, frame = 0, held = null;
    // Connected characters start side by side, the largest group in the middle, so the lines do not tangle.
    nodes.forEach(p => { p.group = p; });
    links.forEach(([a, b]) => { const from = b.group; if (from !== a.group) nodes.forEach(p => { if (p.group === from) p.group = a.group; }); });
    const groups = [...new Set(nodes.map(p => p.group))].map(g => nodes.filter(p => p.group === g)).sort((a, b) => b.length - a.length);
    groups.forEach((group, i) => {
      const turn = i * 2.4, out = i ? 0.3 + 0.7 * Math.sqrt(i / groups.length) : 0;
      group.forEach((p, k) => {
        p.x = w / 2 + Math.cos(turn) * out * w * 0.42 + Math.cos(k * 2.4) * 11 * Math.sqrt(k);
        p.y = h / 2 + Math.sin(turn) * out * h * 0.42 + Math.sin(k * 2.4) * 11 * Math.sqrt(k);
      });
    });

    function tick() {
      const room = Math.sqrt(w * h / nodes.length), near = room * 0.72;
      nodes.forEach((p, i) => {
        for (let k = i + 1; k < nodes.length; k++) {
          const o = nodes[k], dx = p.x - o.x || 0.1, dy = p.y - o.y || 0.1, d = Math.hypot(dx, dy), push = Math.min(6, room * room * 0.35 / (d * d)) * heat;
          // Faces and the names under them keep clear of each other.
          const wide = w < 500 ? 62 : 88, tall = w < 500 ? 58 : 74;
          if (Math.abs(dx) < wide && Math.abs(dy) < tall) { const firm = 0.13 * (1 - heat * 0.9), away = Math.sign(dy) * (tall - Math.abs(dy)) * firm, aside = Math.sign(dx) * (wide - Math.abs(dx)) * firm; p.vy += away; o.vy -= away; p.vx += aside; o.vx -= aside; }
          p.vx += dx / d * push; p.vy += dy / d * push; o.vx -= dx / d * push; o.vy -= dy / d * push;
        }
        p.vx += (w / 2 - p.x) * 0.0035 * heat * Math.min(1, h / w); p.vy += (h / 2 - p.y) * 0.0035 * heat;
      });
      links.forEach(([a, b]) => {
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, pull = (d - near) * (0.02 + 0.05 * heat);
        a.vx += dx / d * pull; a.vy += dy / d * pull; b.vx -= dx / d * pull; b.vy -= dy / d * pull;
      });
      nodes.forEach(p => {
        if (p === held) { p.vx = p.vy = 0; return; }
        p.vx *= 0.82; p.vy *= 0.82;
        p.x = Math.max(46, Math.min(w - 46, p.x + p.vx)); p.y = Math.max(30, Math.min(h - 56, p.y + p.vy));
      });
      heat = Math.max(held ? 0.3 : 0, heat * 0.988 - 0.0006);
    }
    function place() {
      nodes.forEach(p => { p.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; });
      links.forEach(([a, b], i) => { lines[i].setAttribute("x1", a.x); lines[i].setAttribute("y1", a.y); lines[i].setAttribute("x2", b.x); lines[i].setAttribute("y2", b.y); });
    }
    function run() {
      if (!area.isConnected) return;
      tick();
      place();
      frame = heat > 0 ? requestAnimationFrame(run) : 0;
    }
    function warm(to) { heat = Math.max(heat, to); if (!frame) frame = requestAnimationFrame(run); }

    for (let i = 0; i < (calm ? 500 : 60); i++) tick();
    if (calm) heat = 0;
    place();
    if (!calm) warm(1);

    area.addEventListener("pointerdown", e => {
      const el = e.target.closest(".gv-node");
      if (!el) return;
      const p = nodes.find(n => n.el === el), box = area.getBoundingClientRect(), from = [e.clientX, e.clientY];
      el.setPointerCapture(e.pointerId);
      const move = m => {
        if (!held && Math.hypot(m.clientX - from[0], m.clientY - from[1]) < 5) return;
        held = p;
        p.x = Math.max(46, Math.min(w - 46, m.clientX - box.left)); p.y = Math.max(30, Math.min(h - 56, m.clientY - box.top));
        warm(0.35);
      };
      const drop = () => { held = null; el.removeEventListener("pointermove", move); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", drop, { once: true });
      el.addEventListener("pointercancel", drop, { once: true });
    });
    const sizes = new ResizeObserver(() => {
      if (!area.isConnected) return sizes.disconnect();
      if (!area.clientWidth || (area.clientWidth === w && area.clientHeight === h)) return;
      const sx = area.clientWidth / (w || 1), sy = area.clientHeight / (h || 1);
      w = area.clientWidth; h = area.clientHeight;
      nodes.forEach(p => { p.x *= sx; p.y *= sy; });
      if (calm) { heat = 0.5; while (heat > 0) tick(); place(); } else warm(0.5);
    });
    sizes.observe(area);
    if (!cast.includes(game.find(game.node))) game.node = cast[0].name;
    pickNode(game, game.find(game.node));
  }

  function pickNode(game, x) {
    game.node = x.name;
    const ties = game.tiesOf(x), near = ties.map(t => t.to.slug);
    document.querySelectorAll("#gvGraph .gv-node").forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.node === x.slug));
      b.classList.toggle("near", near.includes(b.dataset.node));
    });
    document.querySelectorAll("#gvGraph line").forEach((line, i) => line.classList.toggle("on", game.ties[i].slice(0, 2).includes(x.name)));
    $("gvTies").innerHTML = `<div class="gv-tie-head">${face(x, "big")}<div><h2>${esc(x.short)}</h2><p>${ties.length} quan hệ</p></div></div>
      <div class="gv-people">${ties.map((t, i) => `<button type="button" data-node="${t.to.slug}" style="--d:${i * 40}ms">${face(t.to)}<span>${esc(t.to.short)}<small>${esc(t.how)}</small></span></button>`).join("")}</div>
      <button type="button" class="vn-btn" data-char="${game.id}:${x.slug}">Xem hồ sơ</button>`;
  }

  /* ---------- Analysis ---------- */

  function drawAnalysis(game, box) {
    const all = game.list, l = game.label, fgo = game.id === "fgo", els = game.used.filter(e => e !== "Multi");
    const both = (a, b) => (r, c) => `data-filter="${a}:${esc(r)}|${b}:${esc(c)}"`;
    const inside = (a, b) => (r, c) => all.filter(x => x[a] === r && x[b] === c);
    const worth = x => fgo ? x.grails : 1 + x.copy + (x.coneStar === 5 ? x.cone : 0);
    const ranked = all.filter(x => fgo ? x.grails : x.star === 5).sort((a, b) => worth(b) - worth(a) || b.lv - a.lv || a.i - b.i);
    const steps = fgo
      ? [[1, 9], [10, 19], [20, 29], [30, 39], [40, 49], [50, 59], [60, 69], [70, 79], [80, 89], [90, 99], [100, 120]].map(([a, b]) => ({ name: a === 100 ? "100+" : a, full: "Lv " + a + "–" + b, list: all.filter(x => x.lv >= a && x.lv <= b) }))
      : [...new Set(all.map(x => x.ver))].sort((a, b) => a - b).map(v => ({ name: v, full: "Phiên bản " + v, list: all.filter(x => x.ver === v) }));
    const empty = fgo
      ? els.filter(e => !all.some(x => x.el === e && ["Grailed", "Maxed"].includes(x.cat))).map(e => [e, "el:" + e])
      : game.roles.flatMap(r => els.filter(e => !inside("role", "el")(r, e).length).map(e => [e + " " + r, ""]));
    box.innerHTML = `<div class="gv-grid">
      ${panel(`${l.el} × ${l.cat}`, "Bấm vào một ô để xem những người trong đó.", heat(`Số ${game.who} theo ${l.el} và ${l.cat}`, els, game.cats, inside("el", "cat"), both("el", "cat"), c => fgo ? catName(game, c) : c), "wide")}
      ${panel(`${l.role} × ${l.el}`, "", heat(`Số ${game.who} theo ${l.role} và ${l.el}`, game.roles, els, inside("role", "el"), both("role", "el")), "wide")}
      ${panel("Đầu tư nhiều nhất", fgo ? "Số Holy Grail, suy ra từ level tối đa." : "Số bản: 1 + Eidolon + superimposition của light cone 5★.", `<div class="gv-bars">${ranked.slice(0, 8).map((x, i) => `<button type="button" class="gv-bar face" data-char="${game.id}:${x.slug}" style="--w:${worth(x) / worth(ranked[0])};--c:${x.color};--d:${i * 45}ms"><span>${face(x)}${esc(x.short)}</span><i class="gv-track"><i></i></i><b>${worth(x)}</b></button>`).join("")}</div>`)}
      ${panel(fgo ? "Class chưa có ai max" : "Ô còn trống trong đội", fgo ? "Chưa có Servant nào đạt level tối đa tự nhiên." : "Hệ và vai trò chưa có nhân vật nào.", `<ul class="gv-gaps">${empty.map(([name, filter]) => `<li>${filter ? `<button type="button" class="gv-chip" data-filter="${filter}">${name}</button>` : `<span class="gv-chip">${name}</span>`}</li>`).join("") || "<li>Đã đủ hết.</li>"}</ul>`)}
      ${panel(fgo ? "Phân bố level" : "Theo từng phiên bản", "", `<div class="gv-scroll">${columns(steps)}</div>`, "wide")}
    </div>`;
  }

  /* ---------- Compare ---------- */

  function drawCompare(game, box) {
    const [a, b] = game.pair.map(game.find), tie = game.ties.find(t => t.includes(a.name) && t.includes(b.name) && a !== b);
    const pick = (x, side) => `<div class="gv-side" style="--c:${x.color}"><div class="gv-side-art">${picture(x, false)}</div>
      <label><span class="gv-sr">Người thứ ${side + 1}</span><select data-side="${side}">${game.list.slice().sort((p, q) => p.name.localeCompare(q.name)).map(p => `<option value="${p.slug}"${p === x ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>${stars(x.star)}</div>`;
    const left = facts(a), right = facts(b), same = left.filter((f, i) => f[1] === right[i][1] && f[1] !== "—").length;
    box.innerHTML = `<div class="gv-versus">${pick(a, 0)}<div class="gv-middle"><b aria-hidden="true">VS</b><button type="button" class="vn-btn" data-swap>Đổi bên</button><p>${tie ? esc(tie[2]) : "Chưa ghi quan hệ nào"}</p><p>${same} điểm giống nhau</p></div>${pick(b, 1)}</div>
      <table class="gv-table"><caption class="gv-sr">So sánh ${esc(a.name)} và ${esc(b.name)}</caption><tbody>${left.map((f, i) => `<tr class="${f[1] === right[i][1] ? "same" : ""}"><td>${esc(f[1])}</td><th scope="row">${f[0]}</th><td>${esc(right[i][1])}</td></tr>`).join("")}</tbody></table>`;
  }

  /* ---------- Favorites ---------- */

  const HAIR = { Black: "#17141c", Brown: "#8a5535", Blonde: "#e8cb68", Silver: "#c4c8d0", White: "#fbf9f4", Pink: "#f2a9c0", Purple: "#9a74c8", Red: "#cf4a38", Blue: "#5b9bd0", Green: "#79b866" };
  const HAIR_VN = { Black: "Đen", Brown: "Nâu", Blonde: "Vàng", Silver: "Bạc", White: "Trắng", Pink: "Hồng", Purple: "Tím", Red: "Đỏ", Blue: "Xanh dương", Green: "Xanh lá" };
  const FAVORITES = [];
  GAME_FAVORITES.forEach(([name, series, pick, medium, hair, type, traits, house]) => {
    const old = FAVORITES.find(x => x.name === name);
    if (old) { if (pick) old.picks.push(pick); return; }
    FAVORITES.push({ name, short: name, series, picks: pick ? [pick] : [], medium, hair, type, traits: traits ? traits.split("|") : [], house });
  });
  const tally = get => Object.entries(FAVORITES.reduce((all, x) => { [].concat(get(x) || []).forEach(v => { all[v] = (all[v] || 0) + 1; }); return all; }, {})).sort((a, b) => b[1] - a[1]);
  const TASTE = { medium: tally(x => x.medium), type: tally(x => x.type), hair: tally(x => x.hair), traits: tally(x => x.traits), house: tally(x => x.house) };
  TASTE.headline = `${TASTE.type[0][0]} tóc ${HAIR_VN[TASTE.hair[0][0]].toLowerCase()}`;
  const wanted = { medium: "", type: "", hair: "", q: "" };

  // The three games have pictures here; the page itself has some for its own character profiles.
  function favoritePicture(x) {
    const mine = everyone.find(c => c.name === x.name && GAMES[c.game].name === x.series);
    if (mine) return art(mine);
    const profile = typeof characters === "undefined" ? null : characters.find(c => c.name === x.name || c.name.split(" ").sort().join() === x.name.split(" ").sort().join());
    return profile ? profile.image : "";
  }

  function drawFavorites() {
    const share = (key, value) => FAVORITES.filter(x => x[key] === value);
    const list = (key, rows, colors) => `<div class="gv-bars">${rows.map(([name, n], i) => `<button type="button" class="gv-bar" data-fav="${key}:${esc(name)}" data-tip="${esc(names(FAVORITES.filter(x => [].concat(x[key]).includes(name))))}" style="--w:${n / rows[0][1]};--c:${colors ? colors[name] : "var(--nav-accent)"};--d:${i * 45}ms"><span>${colors ? '<i class="gv-dot ring"></i>' + HAIR_VN[name] : esc(name)}</span><i class="gv-track"><i></i></i><b>${n}</b></button>`).join("")}</div>`;
    const best = FAVORITES.filter(x => x.type === TASTE.type[0][0] && x.hair === TASTE.hair[0][0]);
    $("gameFavoritesView").innerHTML = `
      <header class="gv-head"><div><h1>${TASTE.headline}</h1><p>${TASTE.traits[0][0]}, ${TASTE.traits[1][0].toLowerCase()} và ${TASTE.traits[2][0].toLowerCase()}. ${TASTE.type[0][1]} trong ${FAVORITES.filter(x => x.type).length} nhân vật đã biết kiểu tính cách là ${TASTE.type[0][0].toLowerCase()}, ${TASTE.hair[0][1]} trong ${FAVORITES.filter(x => x.hair).length} người có tóc ${HAIR_VN[TASTE.hair[0][0]].toLowerCase()}.</p></div></header>
      <div class="gv-kpis">${kpi("Nhân vật", FAVORITES.length, `${GAME_FAVORITES.length} lượt chọn`)}${kpi("Series", new Set(FAVORITES.map(x => x.series)).size, "từ game, anime, manga, novel")}${kpi(TASTE.medium[0][0], TASTE.medium[0][1], "thể loại có nhiều nhất")}${kpi(TASTE.house[0][0], TASTE.house[0][1], "hãng có nhiều nhất")}</div>
      <div class="gv-grid">
        ${panel("Kiểu tính cách", "", list("type", TASTE.type))}
        ${panel("Màu tóc", "", list("hair", TASTE.hair, HAIR))}
        ${panel("Nét tính cách", "", `<div class="gv-cloud">${TASTE.traits.map(([name, n]) => `<button type="button" data-fav="q:${esc(name)}" style="--v:${n / TASTE.traits[0][1]}">${esc(name)}<sup>${n}</sup></button>`).join("")}</div>`)}
        ${panel("Loại hình", "", list("medium", TASTE.medium))}
        ${panel("Tính cách × màu tóc", "", heat("Số nhân vật theo tính cách và màu tóc", TASTE.type.map(x => x[0]), TASTE.hair.map(x => x[0]), (r, c) => share("type", r).filter(x => x.hair === c), (r, c) => `data-fav="type:${r}|hair:${c}"`, c => HAIR_VN[c]), "wide")}
        ${panel("Đúng gu nhất", `${best.length} người vừa là ${TASTE.type[0][0].toLowerCase()} vừa có tóc ${HAIR_VN[TASTE.hair[0][0]].toLowerCase()}.`, `<div class="gv-chips">${best.map(x => `<button type="button" class="gv-chip" data-fav="q:${esc(x.name)}">${esc(x.name)}</button>`).join("")}</div>`, "wide")}
      </div>
      <section id="gvGallery"><h2 class="gv-title">Tất cả nhân vật</h2>
        <div class="gv-filters"><div class="gv-selects"><label class="wide"><span>Tìm tên, series, nét tính cách</span><input type="search" data-fav-search placeholder="Kazusa…"></label>
          ${[["medium", "Loại hình", TASTE.medium], ["type", "Tính cách", TASTE.type], ["hair", "Màu tóc", TASTE.hair]].map(([key, label, rows]) => `<label><span>${label}</span><select data-fav-select="${key}"><option value="">Tất cả</option>${rows.map(([v]) => `<option value="${esc(v)}">${key === "hair" ? HAIR_VN[v] : esc(v)}</option>`).join("")}</select></label>`).join("")}</div></div>
        <p class="gv-count" id="gvFavCount" role="status"></p><div class="gv-cards" id="gvFavCards"></div></section>`;
    fillFavorites();
    liven($("gameFavoritesView"));
  }

  function fillFavorites() {
    const q = wanted.q.trim().toLowerCase();
    const list = FAVORITES.filter(x => ["medium", "type", "hair"].every(k => !wanted[k] || x[k] === wanted[k]) && (!q || (x.name + " " + x.series + " " + x.traits.join(" ")).toLowerCase().includes(q)));
    document.querySelectorAll("[data-fav-select]").forEach(s => { s.value = wanted[s.dataset.favSelect]; });
    const search = document.querySelector("[data-fav-search]");
    if (search.value !== wanted.q) search.value = wanted.q;
    $("gvFavCount").innerHTML = `${list.length} / ${FAVORITES.length} nhân vật ${Object.values(wanted).some(Boolean) ? '<button type="button" class="gv-link" data-fav-clear>Xóa bộ lọc</button>' : ""}`;
    $("gvFavCards").innerHTML = list.map((x, i) => {
      const src = favoritePicture(x), letters = x.name.replace(/[^\p{L}\p{N} ]/gu, "").split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("");
      return `<div class="gv-card still" style="--c:${HAIR[x.hair] || "#b98a7c"};--d:${Math.min(i, 18) * 28}ms"><b class="gv-letters" aria-hidden="true">${esc(letters)}</b>${src ? `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.hidden=true">` : ""}
        <span class="gv-card-text"><strong>${esc(x.name)}</strong><span>${esc(x.series)}</span><span>${esc([x.type, ...x.traits.filter(t => t !== x.type)].filter(Boolean).join(", ") || "Chưa ghi tính cách")}</span></span></div>`;
    }).join("") || `<p class="gv-empty">Không có ai khớp bộ lọc này.</p>`;
  }

  /* ---------- Opening views, and clicks ---------- */

  const first = location.hash.slice(1).split("/");   // #genshin/roster opens that tab
  if (GAMES[first[0]] && GAMES[first[0]].tabs.includes(first[1])) GAMES[first[0]].tab = first[1];
  let current = "";

  const VIEWS = ["games", "genshin", "hsr", "fgo", "lol", "outlast", "game-favorites"];

  function show(view) {
    current = view;
    pulling++;
    journey++;
    if (view === "games") { drawHub(); liven($("gamesView")); }
    else if (view === "game-favorites") drawFavorites();
    else if (view === "lol") Lol.show($("lolView"));
    else if (view === "outlast") Outlast.show($("outlastView"));
    else if (GAMES[view]) { drawGame(view); remember(); }
  }

  function remember() {
    history.replaceState(null, "", "#" + current + (GAMES[current].tab === "overview" ? "" : "/" + GAMES[current].tab));
  }

  function openTab(game, tab) {
    game.tab = tab;
    if (current !== game.id) return setView(game.id);
    journey++;
    drawGame(game.id);
    remember();
    const head = $(game.id + "View").getBoundingClientRect().top;
    if (head < 0) window.scrollBy({ top: head - 60, behavior: "instant" });
  }

  function readFilter(text) {
    return Object.fromEntries(text.split("|").map(part => { const at = part.indexOf(":"); return [part.slice(0, at), part.slice(at + 1)]; }));
  }

  function person(text) {
    const [id, name] = text.split(":");
    return [GAMES[id], GAMES[id].find(name)];
  }

  function clicked(e) {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset, game = GAMES[current], box = $("gvProfile");
    if (d.game) setView(d.game);
    else if (d.tab) { openTab(game, d.tab); document.querySelector(`#${game.id}View [data-tab="${d.tab}"]`).focus({ preventScroll: true }); }
    else if (d.char) openProfile(...person(d.char));
    else if ("close" in d) box.close();
    else if (d.compare) { const [g, x] = person(d.compare); g.pair = [x.name, g.pair.find(n => n !== x.name)]; box.close(); openTab(g, "compare"); }
    else if (d.graph) { const [g, x] = person(d.graph); g.node = x.name; box.close(); openTab(g, "relations"); }
    else if (d.filter) { game.filter = { ...NO_FILTER, ...readFilter(d.filter) }; openTab(game, "roster"); }
    else if ("el" in d) { game.filter.el = d.el; t.parentElement.querySelectorAll("[data-el]").forEach(b => b.setAttribute("aria-pressed", String(b === t))); fillRoster(game); }
    else if ("clear" in d) { game.filter = { ...NO_FILTER }; drawGame(current); }
    else if (d.region) { journey++; const b = document.querySelector("[data-journey]"); delete b.dataset.on; b.textContent = "Đi theo hành trình"; pickRegion(game, d.region); }
    else if ("journey" in d) travel(game);
    else if (d.node) pickNode(game, game.find(d.node));
    else if ("swap" in d) { game.pair.reverse(); drawGame(current); document.querySelector("[data-swap]").focus({ preventScroll: true }); }
    else if (d.pool) { pool = d.pool; t.parentElement.querySelectorAll("[data-pool]").forEach(b => b.setAttribute("aria-pressed", String(b === t))); }
    else if ("pull" in d) pull();
    else if (d.fav) { Object.assign(wanted, { medium: "", type: "", hair: "", q: "" }, readFilter(d.fav)); fillFavorites(); $("gvGallery").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }
    else if ("favClear" in d) { Object.assign(wanted, { medium: "", type: "", hair: "", q: "" }); fillFavorites(); }
  }

  function changed(e) {
    const d = e.target.dataset, game = GAMES[current];
    if (d.select) { game.filter[d.select] = e.target.value; fillRoster(game); }
    else if ("sort" in d) { game.sort = e.target.value; fillRoster(game); }
    else if (d.side) { game.pair[+d.side] = game.find(e.target.value).name; drawGame(current); document.querySelector(`[data-side="${d.side}"]`).focus({ preventScroll: true }); }
    else if (d.favSelect) { wanted[d.favSelect] = e.target.value; fillFavorites(); }
  }

  function typed(e) {
    if ("search" in e.target.dataset) { GAMES[current].filter.q = e.target.value; fillRoster(GAMES[current]); }
    else if ("favSearch" in e.target.dataset) { wanted.q = e.target.value; fillFavorites(); }
  }

  document.querySelectorAll(".gv").forEach(box => {
    box.addEventListener("click", clicked);
    box.addEventListener("change", changed);
    box.addEventListener("input", typed);
  });
  $("gvProfile").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); else clicked(e); });

  // Cards lean toward the pointer.
  if (!calm && matchMedia("(hover: hover)").matches) document.addEventListener("pointermove", e => {
    const card = e.target.closest && e.target.closest(".gv-card");
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--rx", ((0.5 - (e.clientY - box.top) / box.height) * 12).toFixed(1) + "deg");
    card.style.setProperty("--ry", (((e.clientX - box.left) / box.width - 0.5) * 12).toFixed(1) + "deg");
  }, { passive: true });

  // One tooltip for every bar, column and cell: who is behind the number.
  const tip = $("gvTip");
  function hint(el, x, y) {
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, x - tip.offsetWidth / 2)) + "px";
    tip.style.top = (y - tip.offsetHeight - 14 < 8 ? y + 20 : y - tip.offsetHeight - 14) + "px";
  }
  document.addEventListener("pointermove", e => {
    const el = e.pointerType === "mouse" && e.target.closest && e.target.closest(".gv [data-tip]");
    if (el) hint(el, e.clientX, e.clientY); else if (!tip.hidden) tip.hidden = true;
  }, { passive: true });
  document.addEventListener("focusin", e => {
    const el = e.target.matches(".gv [data-tip]:focus-visible") && e.target;
    if (el) { const box = el.getBoundingClientRect(); hint(el, box.left + box.width / 2, box.top); } else tip.hidden = true;
  });
  document.addEventListener("click", () => { tip.hidden = true; });

  return { show, VIEWS, count: everyone.length };
})();
