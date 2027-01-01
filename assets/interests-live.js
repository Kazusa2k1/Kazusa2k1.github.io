// The playful scene at the top of each Interests view. Styles: interests-live.css.
// Everything shown comes from the data already in interests.html and games-data.js.
// Texts are written twice, side by side: L("Tiếng Việt", "English"). Scenes only move while they are on screen.
(function () {
  const L = I18N.pick, T = I18N.t, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const db = window.favoriteDatabase, wait = ms => new Promise(done => setTimeout(done, still ? 0 : ms));
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const any = list => list[Math.floor(Math.random() * list.length)];
  const num = (n, d = 1) => Number(n).toLocaleString(I18N.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const btn = (action, value, text, cls = "", more = "") => `<button type="button" class="${cls}" data-lv="${action}" data-value="${esc(value)}" ${more}>${text}</button>`;
  const names = list => list.slice(0, 2).map(esc).join(", ");
  // Scenes, by view: where they go, what they draw, what a click does, and tick() every few seconds while visible
  const scenes = {};

  /* ---------- Overview: my room ---------- */

  scenes.overview = {
    view: "overviewView",
    draw(box) {
      const book = (x, y, w, h, c) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x + w / 2 - 1.5}" y="${y - h + 9}" width="3" height="${h - 26}" fill="#fff" opacity=".5"/>`;
      const row = (from, y, colors) => { let x = from, s = ""; for (let i = 0; x < 1118; i++) { const w = 15 + i * 7 % 10; s += book(x, y, w, 52 + i * 13 % 18, colors[i % colors.length]); x += w + 2; } return s; };
      const thing = (go, name, tx, ty, inside) => `<g class="lv-thing lv-${go}" data-go="${go}" role="button" tabindex="0" aria-label="${name}">${inside}<text class="lv-tag" x="${tx}" y="${ty}">${name}</text></g>`;
      const pic = (n, x, y, w, h, cls = "") => `<image class="${cls}" href="assets/codex/cover-${n}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice"/>`;
      box.innerHTML = `<p class="lv-lead">${L("Đây là phòng của mình. Bấm vào một món đồ để mở bộ sưu tập, kéo dây đèn để tắt đèn.", "This is my room. Click an object to open its collection, or pull the lamp to turn off the light.")}</p>
      <div class="lv-pan"><svg class="lv-room" viewBox="0 0 1200 560">
        <g class="lv-wall"><rect width="1200" height="560" fill="#6d1c1c"/>${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 60}" width="30" height="470" fill="#7a2321"/>`).join("")}<rect y="458" width="1200" height="14" fill="#3d1210"/><rect y="470" width="1200" height="90" fill="#7d4a28"/><path d="M0 500H1200M0 530H1200" stroke="#5f3519" stroke-width="2"/><ellipse cx="590" cy="526" rx="190" ry="26" fill="#c9963e"/><ellipse cx="590" cy="526" rx="164" ry="20" fill="#8c2323"/></g>
        <g class="lv-window"><rect x="486" y="42" width="216" height="172" rx="4" fill="#4a2413"/><rect class="lv-sky" x="498" y="54" width="192" height="148"/><g class="lv-night">${Array.from({ length: 16 }, (_, i) => `<circle cx="${506 + i * 71 % 178}" cy="${62 + i * 37 % 90}" r="${i % 3 ? 1.2 : 2}" fill="#fff"/>`).join("")}<circle cx="652" cy="86" r="15" fill="#f7f1d5"/></g><circle class="lv-day" cx="640" cy="120" r="24" fill="#ffe08a"/><path d="M498 202v-34h26v-18h24v26h30v-40h22v30h34v-16h24v24h32v28z" fill="#2b1420"/><path d="M594 54V202M498 126H690" stroke="#4a2413" stroke-width="7"/></g>
        ${thing("characters", L("Nhân vật", "Characters"), 200, 252, `<g class="lv-poster"><rect x="66" y="40" width="124" height="186" fill="#f5e6d0"/>${pic("030.webp", 73, 47, 110, 172)}</g><g class="lv-poster"><rect x="206" y="52" width="116" height="174" fill="#1c1420"/>${pic("031.webp", 212, 58, 104, 162)}</g>`)}
        ${thing("manga", "Manga", 940, 158, `${row(780, 132, ["#d8574a", "#e8b04a", "#4a8fa8", "#f0e2cc", "#6a9c5a", "#38303c"])}<rect x="766" y="132" width="368" height="10" fill="#4a2413"/>`)}
        ${thing("light-novels", "Light novel", 940, 256, `${row(780, 230, ["#8f79c9", "#dfe7ef", "#e58aa5", "#3f7f8c", "#f0c36d"])}<rect x="766" y="230" width="368" height="10" fill="#4a2413"/>`)}
        ${thing("anime", "Anime", 214, 496, `<rect x="60" y="452" width="308" height="62" rx="4" fill="#4a2413"/><path d="M170 296L140 268M196 296L226 268" stroke="#b9a48a" stroke-width="4" stroke-linecap="round"/><rect x="84" y="294" width="258" height="158" rx="14" fill="#2a2430"/><g class="lv-glow">${pic("066.webp", 98, 308, 184, 130, "lv-tv-pic")}<rect class="lv-scan" x="98" y="308" width="184" height="130" fill="url(#lvScan)"/></g><circle cx="312" cy="334" r="14" fill="#d9c7a8"/><path d="M312 334V322" stroke="#2a2430" stroke-width="4"/><circle cx="312" cy="374" r="10" fill="#d9c7a8"/>`)}
        ${thing("novels", "Visual novel", 596, 442, `<rect x="420" y="408" width="352" height="14" rx="3" fill="#8a5330"/><path d="M438 422V512M754 422V512" stroke="#6b3d20" stroke-width="12"/><rect x="584" y="384" width="24" height="24" fill="#33303c"/><rect x="494" y="258" width="204" height="130" rx="8" fill="#23202a"/><g class="lv-glow">${pic("036.jpg", 502, 266, 188, 114)}<rect x="510" y="344" width="172" height="30" rx="4" fill="#1c0808" opacity=".85"/><path class="lv-typing" d="M520 354H664M520 364H620" stroke="#f5e6d0" stroke-width="3"/></g><rect x="530" y="398" width="130" height="10" rx="3" fill="#e6e2da"/>`)}
        ${thing("games", "Game", 846, 476, `<path d="M796 512V316q0-22 22-22h56q22 0 22 22v196z" fill="#3a2a6a"/><rect x="796" y="400" width="100" height="22" fill="#5a45a0"/><g class="lv-glow"><rect x="808" y="318" width="76" height="70" rx="4" fill="#0d1030"/><path class="lv-ghost" d="M832 368v-18a14 14 0 0 1 28 0v18l-7-6-7 6-7-6z" fill="#ff82c8"/><circle cx="820" cy="330" r="3" fill="#f0c36d"/><circle cx="834" cy="330" r="3" fill="#f0c36d"/><circle cx="848" cy="330" r="3" fill="#f0c36d"/></g><path d="M820 410V396" stroke="#ddd" stroke-width="4"/><circle cx="820" cy="394" r="6" fill="#e8404f"/><circle cx="862" cy="410" r="5" fill="#6bdfff"/><circle cx="878" cy="410" r="5" fill="#f0c36d"/>`)}
        ${thing("music", L("Âm nhạc", "Music"), 1042, 476, `<rect x="944" y="436" width="196" height="76" rx="4" fill="#4a2413"/><rect x="956" y="316" width="172" height="120" rx="8" fill="#a8683f"/><g class="lv-spin"><circle cx="1026" cy="376" r="50" fill="#141014"/><circle cx="1026" cy="376" r="40" fill="none" stroke="#3a343c" stroke-width="2"/><circle cx="1026" cy="376" r="30" fill="none" stroke="#3a343c" stroke-width="2"/><clipPath id="lvDisc"><circle cx="1026" cy="376" r="20"/></clipPath><g clip-path="url(#lvDisc)">${pic("014.jpg", 1006, 356, 40, 40)}</g></g><path d="M1104 330L1100 372L1066 392" fill="none" stroke="#efe6da" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)}
        ${thing("sports", L("Thể thao", "Sports"), 590, 552, `<g class="lv-ball"><circle cx="552" cy="508" r="22" fill="#fff"/><path d="M552 497l10 7-4 12h-12l-4-12zM552 486v11M562 504l11-4M558 516l7 10M546 516l-7 10M542 504l-11-4" fill="#1c1420" stroke="#1c1420" stroke-width="2"/></g><path d="M604 478h40v14a20 20 0 0 1-40 0zM620 510h8v12h-8zM610 522h28v8h-28zM604 482q-14 0-10 12t14 8M644 482q14 0 10 12t-14 8" fill="#f0c36d" stroke="#b98a2e" stroke-width="2"/>`)}
        <g class="lv-lamp" data-lv="lamp" role="button" tabindex="0" aria-pressed="true" aria-label="${L("Đèn phòng", "Room light")}"><rect x="380" width="84" height="150" fill="transparent"/><path class="lv-cone" d="M396 92L270 470H574L448 92z" fill="#ffe9a8"/><path d="M422 0V52" stroke="#1c0808" stroke-width="4"/><path d="M392 92q2-40 30-40t30 40z" fill="#f0c36d"/><circle class="lv-bulb" cx="422" cy="95" r="9"/><path d="M444 90v38" stroke="#e6d6bd" stroke-width="2"/><circle cx="444" cy="131" r="5" fill="#e6d6bd"/></g>
        <defs><pattern id="lvScan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.500" fill="#000" opacity=".28"/></pattern></defs>
      </svg></div>`;
      const pan = box.querySelector(".lv-pan");
      this.center = () => { if (!pan.scrollLeft) pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2; };
    },
    act(box, action, value, b) { const dark = box.querySelector(".lv-room").classList.toggle("dark"); b.setAttribute("aria-pressed", String(!dark)); },
    seen() { this.center(); },
    every: 3200, tick(box) { box.querySelector(".lv-tv-pic").setAttribute("href", any(db.anime).cover); }
  };

  /* ---------- Characters: who did I score higher? ---------- */

  const rated = characters.filter(c => Number.isFinite(c.userScore));
  const face = (c, cls = "") => `<span class="lv-face ${cls}" style="--c:${c.color}"><b aria-hidden="true">${esc(c.initials)}</b><img src="${esc(c.image)}" alt="" onerror="this.remove()"></span>`;

  scenes.characters = {
    view: "charactersView", streak: 0, best: 0,
    draw(box) {
      const a = any(rated), b = any(rated.filter(c => c.userScore !== a.userScore && c.id !== a.id));
      this.pair = [a, b];
      box.innerHTML = `<div class="lv-text"><h2>${L("Đoán gu của mình", "Guess my taste")}</h2><p>${L("Mình chấm ai cao điểm hơn? Bấm vào người bạn chọn.", "Who did I score higher? Click your pick.")}</p><p class="lv-score"><span>${L("Chuỗi đúng", "Streak")} <b>${this.streak}</b></span><span>${L("Kỷ lục", "Best")} <b>${this.best}</b></span></p><p class="lv-reply" aria-live="polite"></p><div class="lv-next"></div></div>
        <div class="lv-duel">${this.pair.map((c, i) => btn("guess", i, `${face(c)}<strong>${esc(c.name)}</strong><small>${esc(c.origin)}</small><em>?</em>`, "lv-fighter")).join('<i class="lv-vs" aria-hidden="true">VS</i>')}</div>`;
    },
    act(box, action, value) {
      if (action === "again") { this.draw(box); box.querySelector(".lv-fighter").focus({ preventScroll: true }); return; }
      const win = this.pair[0].userScore > this.pair[1].userScore ? 0 : 1, right = +value === win;
      this.streak = right ? this.streak + 1 : 0;
      this.best = Math.max(this.best, this.streak);
      box.querySelectorAll(".lv-fighter").forEach((f, i) => { f.disabled = true; f.classList.add(i === win ? "won" : "lost"); f.querySelector("em").textContent = this.pair[i].userScore; });
      box.querySelectorAll(".lv-score b").forEach((b, i) => { b.textContent = i ? this.best : this.streak; });
      const w = this.pair[win];
      box.querySelector(".lv-reply").textContent = (right ? L("Chuẩn!", "Right!") : L("Chưa đúng.", "Not this time.")) + " " + L(`Mình chấm ${w.name} ${w.userScore}/100.`, `I gave ${w.name} ${w.userScore}/100.`);
      box.querySelector(".lv-next").innerHTML = btn("again", "", L("Cặp tiếp theo", "Next pair"), "lv-main");
      box.querySelector(".lv-next button").focus({ preventScroll: true });
    }
  };

  /* ---------- Character analytics: a stat battle ---------- */

  scenes.analytics = {
    view: "analyticsView", won: 0, lost: 0,
    draw(box) {
      const a = any(characters), b = any(characters.filter(c => c !== a));
      this.pair = [a, b];
      const stats = (c, own) => `<ul>${statConfig.map(s => { const inside = `<span>${T(s.label)}</span><b>${c.stats[s.key]}</b>`; return `<li data-stat="${s.key}">${own ? btn("stat", s.key, inside) : inside}</li>`; }).join("")}</ul>`;
      box.innerHTML = `<div class="lv-text"><h2>${L("Đấu bài chỉ số", "Stat battle")}</h2><p>${L("Chọn chỉ số mạnh nhất trên lá bài của bạn. Ai cao hơn thì thắng.", "Pick the strongest stat on your card. The higher number wins.")}</p><p class="lv-score"><span>${L("Thắng", "Won")} <b>${this.won}</b></span><span>${L("Thua", "Lost")} <b>${this.lost}</b></span></p><p class="lv-reply" aria-live="polite"></p><div class="lv-next"></div></div>
        <div class="lv-cards"><div class="lv-card" style="--c:${a.color}">${face(a)}<strong>${esc(a.name)}</strong>${stats(a, true)}</div><i class="lv-vs" aria-hidden="true">VS</i><div class="lv-flip"><div class="lv-back" aria-hidden="true"></div><div class="lv-card lv-front" style="--c:${b.color}" aria-hidden="true">${face(b)}<strong>${esc(b.name)}</strong>${stats(b)}</div></div></div>`;
    },
    act(box, action, value) {
      if (action === "again") { this.draw(box); box.querySelector(".lv-card button").focus({ preventScroll: true }); return; }
      const [a, b] = this.pair, mine = a.stats[value], theirs = b.stats[value], name = T(statConfig.find(s => s.key === value).label);
      if (mine > theirs) this.won++; else if (mine < theirs) this.lost++;
      box.querySelector(".lv-flip").classList.add("open");
      box.querySelector(".lv-front").removeAttribute("aria-hidden");
      box.querySelectorAll(".lv-card button").forEach(x => { x.disabled = true; });
      box.querySelectorAll(`[data-stat="${value}"]`).forEach((li, i) => li.classList.add(mine === theirs || (i ? theirs > mine : mine > theirs) ? "won" : "lost"));
      box.querySelectorAll(".lv-score b").forEach((x, i) => { x.textContent = i ? this.lost : this.won; });
      box.querySelector(".lv-reply").textContent = `${name}: ${mine} – ${theirs}. ` + (mine > theirs ? L(`${a.name} thắng!`, `${a.name} wins!`) : mine < theirs ? L(`${b.name} thắng.`, `${b.name} wins.`) : L("Hòa!", "A draw!"));
      box.querySelector(".lv-next").innerHTML = btn("again", "", L("Ván mới", "New round"), "lv-main");
      box.querySelector(".lv-next button").focus({ preventScroll: true });
    }
  };

  /* ---------- Character lab: mix two characters ---------- */

  scenes.lab = {
    view: "labView", pair: ["makima", "kana-arima"],
    draw(box) {
      const list = id => characters.map(c => `<option value="${c.id}"${c.id === id ? " selected" : ""}>${esc(c.name)}</option>`).join("");
      const tube = i => `<div class="lv-tube-box"><span class="lv-tube"><i></i></span><select data-lv="tube" data-value="${i}" aria-label="${L("Ống nghiệm", "Test tube")} ${i + 1}">${list(this.pair[i])}</select></div>`;
      box.innerHTML = `<div class="lv-text"><h2>${L("Trộn hai nhân vật", "Mix two characters")}</h2><p>${L("Chọn hai người rồi xem họ giống nhau đến đâu, tính từ sáu chỉ số trong hồ sơ.", "Pick two and see how alike they are, worked out from the six stats in their profiles.")}</p>${btn("random", "", L("Trộn ngẫu nhiên", "Random mix"), "lv-main")}<p class="lv-reply" aria-live="polite"></p></div>
        <div class="lv-lab">${tube(0)}<div class="lv-flask"><i class="lv-liquid">${Array.from({ length: 9 }, (_, i) => `<u style="--i:${i}"></u>`).join("")}</i><b></b></div>${tube(1)}</div>`;
      this.mix(box);
    },
    mix(box) {
      const [a, b] = this.pair.map(id => characters.find(c => c.id === id)), gap = statConfig.map(s => [T(s.label), Math.abs(a.stats[s.key] - b.stats[s.key])]).sort((x, y) => x[1] - y[1]);
      const same = Math.round(100 - gap.reduce((n, g) => n + g[1], 0) / gap.length), lab = box.querySelector(".lv-lab");
      lab.style.setProperty("--a", a.color); lab.style.setProperty("--b", b.color); lab.style.setProperty("--fill", same + "%");
      lab.classList.remove("mixing"); lab.getBoundingClientRect(); lab.classList.add("mixing");
      box.querySelectorAll("select").forEach((s, i) => { s.value = this.pair[i]; });
      box.querySelector(".lv-flask b").textContent = same + "%";
      box.querySelector(".lv-reply").textContent = a === b ? L("Cùng một người thì giống nhau hoàn toàn rồi.", "The same person twice is a perfect match.") : L(`${a.name} và ${b.name}: gần nhau nhất ở ${gap[0][0].toLowerCase()}, khác nhau nhất ở ${gap[5][0].toLowerCase()} (lệch ${gap[5][1]} điểm).`, `${a.name} and ${b.name}: closest in ${gap[0][0].toLowerCase()}, furthest apart in ${gap[5][0].toLowerCase()} (${gap[5][1]} points).`);
    },
    act(box, action, value, b) {
      if (action === "random") { const a = any(characters); this.pair = [a.id, any(characters.filter(c => c !== a)).id]; }
      else if (b.localName === "select") this.pair[+value] = b.value;
      this.mix(box);
    }
  };

  /* ---------- Anime: an old TV ---------- */

  scenes.anime = {
    view: "animeView", after: "#animeTop", at: 0, on: true, auto: !still,
    list: [...window.favoriteAnime.library].sort(() => Math.random() - 0.5),
    draw(box) {
      box.innerHTML = `<div class="lv-tv"><div class="lv-screen"><div class="lv-show"></div><div class="lv-noise"></div><b class="lv-channel"></b></div><div class="lv-panel">${btn("power", "", '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 3v9M6.500 6.500a8 8 0 1 0 11 0"/></svg>', "lv-knob small", `aria-label="${L("Bật tắt TV", "TV on or off")}" aria-pressed="true"`)}${btn("zap", 1, "▲", "lv-knob", `aria-label="${L("Kênh tiếp theo", "Next channel")}"`)}${btn("zap", -1, "▼", "lv-knob", `aria-label="${L("Kênh trước", "Previous channel")}"`)}<i class="lv-grille" aria-hidden="true"></i></div></div>
        <div class="lv-text"><h2>${L("Tối nay xem gì?", "What’s on tonight?")}</h2><p>${L(`${this.list.length} kênh, mỗi kênh là một bộ mình đã xem xong. Chưa biết xem gì thì cứ bấm chuyển kênh.`, `${this.list.length} channels, one for each anime I finished. Not sure what to watch? Keep zapping.`)}</p><div class="lv-info" aria-live="off"></div></div>`;
      this.show(box);
    },
    show(box) {
      const w = this.list[this.at], tv = box.querySelector(".lv-tv");
      box.querySelector(".lv-show").innerHTML = `<img class="lv-blur" src="${w.cover}" alt=""><img src="${w.cover}" alt="">`;
      box.querySelector(".lv-channel").textContent = "CH " + String(this.at + 1).padStart(3, "0");
      box.querySelector(".lv-info").innerHTML = `<strong>${esc(w.title)}</strong><span>${[names(w.studios), w.released].filter(Boolean).join(", ")}</span><span>${w.genres.slice(0, 4).map(g => T(g)).join(", ")}</span><b class="lv-big">${w.malScore}<small>/10</small></b>${btn("open", w.id, L("Mở hồ sơ", "Open the profile"), "lv-main")}`;
      tv.classList.toggle("off", !this.on);
      tv.classList.remove("zap"); tv.getBoundingClientRect(); tv.classList.add("zap");
    },
    act(box, action, value, b) {
      if (action === "open") return window.favoriteAnime.open(value);
      this.auto = false;
      if (action === "power") { this.on = !this.on; b.setAttribute("aria-pressed", String(this.on)); }
      else { this.on = true; box.querySelector('[data-lv="power"]').setAttribute("aria-pressed", "true"); this.at = (this.at + +value + this.list.length) % this.list.length; }
      this.show(box);
    },
    every: 4500, tick(box) { if (this.auto && this.on && !box.contains(document.activeElement)) { this.at = (this.at + 1) % this.list.length; this.show(box); } }
  };

  /* ---------- Manga: every volume I read, on one shelf ---------- */

  scenes.manga = {
    view: "mangaView", after: "#mangaTop", list: [...window.favoriteReading.library].sort((a, b) => a.title.localeCompare(b.title)),
    draw(box) {
      const volumes = this.list.reduce((n, w) => n + w.volumes, 0), dark = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 140; };
      box.innerHTML = `<div class="lv-text"><h2>${L("Rút một bộ khỏi kệ", "Pull one off the shelf")}</h2><p>${L(`${num(volumes, 0)} tập mình đã đọc, mỗi vạch là một tập. Bộ càng dài thì chiếm càng nhiều chỗ.`, `The ${num(volumes, 0)} volumes I have read, one stripe for each. The longer the series, the more room it takes.`)}</p>${btn("random", "", L("Chọn đại một bộ", "Pick one for me"), "lv-soft")}</div><div class="lv-pulled"><div class="lv-book3d"></div><div class="lv-info" aria-live="polite"></div></div>
        <div class="lv-run">${this.list.map((w, i) => btn("pull", i, `<span>${esc(w.shortTitle)}</span>`, "lv-spine" + (dark(w.color) ? "" : " pale"), `style="--c:${w.color};--n:${Math.max(1, w.volumes)};--h:${80 + i * 17 % 19}%" title="${esc(w.shortTitle)}" aria-pressed="false"`)).join("")}</div>`;
      this.pull(box, this.list.findIndex(w => w.id === db.manga[0].id));
    },
    pull(box, i) {
      const w = this.list[i];
      box.querySelectorAll(".lv-spine").forEach((s, k) => s.setAttribute("aria-pressed", String(k === i)));
      box.querySelector(".lv-book3d").innerHTML = `<div style="--c:${w.color}"><img src="${w.cover}" alt=""><i></i></div>`;
      box.querySelector(".lv-info").innerHTML = `<strong>${esc(w.shortTitle)}</strong><span>${names(w.authors)}</span><span>${w.volumes ? L(`${w.volumes} tập`, `${w.volumes} volume${w.volumes > 1 ? "s" : ""}`) : L("Chưa ghi số tập", "No volume count")}${w.status === "Reading" ? L(", đang đọc", ", still reading") : ""}</span><b class="lv-big">${w.malScore}<small>/10</small></b>${btn("open", w.id, L("Mở hồ sơ", "Open the profile"), "lv-main")}`;
    },
    act(box, action, value) { if (action === "open") window.favoriteReading.open(value); else this.pull(box, action === "random" ? Math.floor(Math.random() * this.list.length) : +value); }
  };

  /* ---------- Light novels: an open book ---------- */

  scenes["light-novels"] = {
    view: "lightNovelsView", after: "#lightNovelsTop", at: 0, busy: false,
    left: w => `<img src="${w.cover}" alt="">`,
    right: w => `<p class="lv-rank">${L("Hạng", "No.")} ${w.rank}</p><h3>${esc(w.shortTitle)}</h3><p>${names(w.authors)}</p><p>${w.genres.slice(0, 4).map(g => T(g)).join(", ")}</p><p class="lv-ink">${num(window.favoriteReading.score(w))}<small>/10</small></p><i>${w.rank}</i>`,
    draw(box) {
      const w = db.lightNovels[0];
      box.innerHTML = `<div class="lv-open"><div class="lv-page left">${this.left(w)}</div><div class="lv-page right">${this.right(w)}</div><div class="lv-leaf" hidden><div class="lv-page right"></div><div class="lv-page left"></div></div></div>
        <div class="lv-text"><h2>${L("Lật từng trang", "Turn the pages")}</h2><p>${L("Hai mươi bộ trong top 20, mỗi bộ một trang sách.", "The twenty of my top 20, one spread for each.")}</p><div class="lv-row">${btn("turn", -1, L("Trang trước", "Back"), "lv-soft")}${btn("turn", 1, L("Lật trang", "Turn the page"), "lv-main")}</div>${btn("open", "", L("Mở hồ sơ bộ này", "Open this one"), "lv-soft")}</div>`;
    },
    async act(box, action, value) {
      const all = db.lightNovels;
      if (action === "open") return window.favoriteReading.open(all[this.at].id);
      if (this.busy) return;
      const step = +value, old = all[this.at], next = all[this.at = (this.at + step + all.length) % all.length];
      const [left, right] = box.querySelectorAll(".lv-open > .lv-page"), leaf = box.querySelector(".lv-leaf");
      if (still) { left.innerHTML = this.left(next); right.innerHTML = this.right(next); return; }
      this.busy = true;
      leaf.children[0].innerHTML = this.right(step > 0 ? old : next);
      leaf.children[1].innerHTML = this.left(step > 0 ? next : old);
      if (step > 0) right.innerHTML = this.right(next); else left.innerHTML = this.left(next);
      leaf.className = "lv-leaf " + (step > 0 ? "forward" : "backward");
      leaf.hidden = false;
      await wait(760);
      left.innerHTML = this.left(next); right.innerHTML = this.right(next);
      leaf.hidden = true;
      this.busy = false;
    }
  };

  /* ---------- Visual novels: told as a visual novel ---------- */

  scenes.novels = {
    view: "vnView", at: 0, line: 0, timer: 0,
    lines(w) {
      const h = Math.round(w.lengthMinutes / 60), day = /^\d{4}-\d{2}-\d{2}$/.test(w.finished || "") ? I18N.date(w.finished) : "";
      return [
        L(`Màn hình tối dần. Một cái tên hiện lên: “${w.title}”.`, `The screen fades to black. A name appears: “${w.title}”.`),
        L(`Tác phẩm của ${w.developers[0]}, ra mắt năm ${w.released.slice(0, 4)}. Đi hết câu chuyện mất khoảng ${h} giờ.`, `A story by ${w.developers[0]}, first released in ${w.released.slice(0, 4)}. It takes about ${h} hours to reach the end.`),
        (day ? L(`Mình đọc xong ngày ${day}. `, `I finished it on ${day}. `) : "") + L(`Điểm của mình: ${num(w.userScore)}/10.`, `My score: ${num(w.userScore)}/10.`)
      ];
    },
    draw(box) {
      const w = db.visualNovels[this.at];
      this.line = 0;
      box.innerHTML = `<div class="lv-vn"><img class="lv-blur" src="${w.cover}" alt=""><img class="lv-sprite" src="${w.cover}" alt=""><div class="lv-choices"></div><button type="button" class="lv-say" data-lv="next" data-value=""><b>Minh</b><span aria-live="polite"></span><i aria-hidden="true">▼</i></button></div>`;
      this.say(box);
    },
    say(box) {
      const text = this.lines(db.visualNovels[this.at])[this.line], span = box.querySelector(".lv-say span");
      clearInterval(this.timer);
      this.typing = !still;
      if (still) span.textContent = text;
      else { let n = 0; span.textContent = ""; this.timer = setInterval(() => { span.textContent = text.slice(0, n += 2); if (n >= text.length) { clearInterval(this.timer); this.typing = false; this.ask(box); } }, 32); }
      if (still) this.ask(box);
    },
    ask(box) {
      if (this.line < 2 || box.querySelector(".lv-choices button")) return;
      box.querySelector(".lv-say i").hidden = true;
      box.querySelector(".lv-choices").innerHTML = btn("other", "", L("Đọc câu chuyện khác", "Read another story")) + btn("open", "", L("Mở hồ sơ tác phẩm này", "Open this one’s profile")) + btn("replay", "", L("Đọc lại từ đầu", "Start again"));
    },
    act(box, action) {
      const all = db.visualNovels, w = all[this.at];
      if (action === "open") return window.favoriteLibrary.open(w.id);
      if (action === "next") {
        if (this.typing) { clearInterval(this.timer); this.typing = false; box.querySelector(".lv-say span").textContent = this.lines(w)[this.line]; this.ask(box); }
        else if (this.line < 2) { this.line++; this.say(box); }
        return;
      }
      if (action === "other") this.at = (this.at + 1) % all.length;
      this.draw(box);
      box.querySelector(".lv-say").focus({ preventScroll: true });
    }
  };

  /* ---------- Visual novel analytics: what fits in my free time ---------- */

  scenes["vn-analytics"] = {
    view: "vnAnalyticsView",
    draw(box) {
      const all = db.visualNovels, sum = Math.ceil(all.reduce((n, w) => n + w.lengthMinutes, 0) / 600) * 10;
      box.innerHTML = `<div class="lv-text"><h2>${L("Bạn có bao nhiêu giờ rảnh?", "How much free time do you have?")}</h2><p>${L("Kéo thanh trượt. Kệ sẽ chọn các visual novel vừa thời gian, ưu tiên bộ mình chấm cao.", "Drag the slider. The shelf picks the visual novels that fit, starting with the ones I scored highest.")}</p><label class="lv-hours"><output></output><input type="range" min="10" max="${sum}" step="10" value="100" data-lv="hours" aria-label="${L("Số giờ rảnh", "Free hours")}"></label><p class="lv-reply" aria-live="polite"></p></div>
        <div class="lv-fit">${all.map(w => btn("open", w.id, `<img src="${w.cover}" alt="${esc(w.title)}" loading="lazy"><b>${Math.round(w.lengthMinutes / 60)}h</b>`, "", `title="${esc(w.title)}"`)).join("")}</div>`;
      this.pick(box, 100);
    },
    pick(box, hours) {
      let left = hours * 60, n = 0;
      box.querySelectorAll(".lv-fit button").forEach((b, i) => { const m = db.visualNovels[i].lengthMinutes, fits = m <= left; b.classList.toggle("in", fits); if (fits) { left -= m; n++; } });
      const used = hours - Math.round(left / 60);
      box.querySelector("output").textContent = hours + L(" giờ", " hours");
      box.querySelector(".lv-reply").textContent = n ? L(`Vừa đủ cho ${n} bộ, hết ${used} giờ. Mỗi ngày đọc 3 giờ thì mất ${Math.ceil(used / 3)} ngày.`, `Enough for ${n}, using ${used} hours. At 3 hours a day that is ${Math.ceil(used / 3)} days.`) : L("Chưa đủ cho bộ nào. Bộ ngắn nhất cũng cần hơn 12 giờ.", "Not enough for any of them. Even the shortest needs over 12 hours.");
    },
    act(box, action, value, b) { if (action === "open") window.favoriteLibrary.open(value); else this.pick(box, +b.value); }
  };

  /* ---------- Music: a turntable ---------- */

  const song = t => t.romanizedTitle || t.title;
  scenes.music = {
    view: "musicView", playing: !still,
    draw(box) {
      this.list = window.favoriteMusic.tracks.slice().sort((a, b) => b.userScore - a.userScore);
      box.innerHTML = `<div class="lv-deck"><div class="lv-platter"><div class="lv-vinyl"><img alt=""></div></div><i class="lv-arm" aria-hidden="true"></i><div class="lv-eq" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>${btn("toggle", "", "", "lv-knob", "")}</div>
        <div class="lv-text"><h2>${L("Chọn một đĩa", "Pick a record")}</h2><div class="lv-info" aria-live="polite"></div></div>
        <div class="lv-crate">${this.list.map(t => btn("play", t.id, `<img src="${t.cover}" alt="${esc(song(t))}" loading="lazy">`, "", `title="${esc(song(t))}" aria-pressed="false"`)).join("")}</div>`;
      this.play(box, this.list[0].id);
    },
    spin(box) { const b = box.querySelector('[data-lv="toggle"]'); box.querySelector(".lv-deck").classList.toggle("on", this.playing); b.textContent = this.playing ? "❚❚" : "▶"; b.setAttribute("aria-label", this.playing ? L("Dừng đĩa", "Stop the record") : L("Quay đĩa", "Spin the record")); },
    play(box, id) {
      const t = this.list.find(x => x.id === id), link = t.catalogUrl;
      box.querySelector(".lv-vinyl img").src = t.cover;
      box.querySelectorAll(".lv-crate button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.value === id)));
      box.querySelector(".lv-info").innerHTML = `<strong>${esc(song(t))}</strong><span>${esc(t.artistDisplay || t.artist)}</span><b class="lv-big">${t.userScore}<small>/100</small></b><div class="lv-row">${link ? `<a class="lv-main" href="${esc(link)}" target="_blank" rel="noreferrer">${L("Nghe bài này", "Listen to it")} ↗</a>` : ""}${btn("open", id, L("Mở hồ sơ", "Open the profile"), "lv-soft")}</div>`;
      const deck = box.querySelector(".lv-deck");
      deck.classList.remove("drop"); deck.getBoundingClientRect(); deck.classList.add("drop");
      this.spin(box);
    },
    act(box, action, value) {
      if (action === "open") return window.favoriteMusic.open(value);
      if (action === "toggle") { this.playing = !this.playing; this.spin(box); return; }
      this.playing = !still;
      this.play(box, value);
    }
  };

  /* ---------- Sports: a penalty shoot-out and the F1 start lights ---------- */

  scenes.sports = {
    view: "sportsView", kicks: [], best: 0, state: "idle", timers: [],
    draw(box) {
      box.innerHTML = `<div class="lv-pitch"><div class="lv-text"><h2>${L("Sút phạt đền", "Penalty shoot-out")}</h2><p class="lv-reply" aria-live="polite">${L("Năm lượt sút. Bấm vào góc bạn muốn sút.", "Five kicks. Click where you want to shoot.")}</p><p class="lv-dots" aria-hidden="true"></p></div>
          <div class="lv-goal"><div class="lv-net">${[L("Góc cao trái", "Top left"), L("Cao giữa", "Top middle"), L("Góc cao phải", "Top right"), L("Góc thấp trái", "Bottom left"), L("Thấp giữa", "Bottom middle"), L("Góc thấp phải", "Bottom right")].map((n, i) => btn("shoot", i, "", "", `aria-label="${n}"`)).join("")}</div><svg class="lv-keeper" viewBox="0 0 80 100" aria-hidden="true"><path d="M40 40L12 14M40 40L68 14" stroke="#f0c36d" stroke-width="11" stroke-linecap="round"/><circle cx="10" cy="12" r="8" fill="#fff"/><circle cx="70" cy="12" r="8" fill="#fff"/><rect x="26" y="34" width="28" height="36" rx="9" fill="#f0c36d"/><path d="M33 68V96M47 68V96" stroke="#1c1420" stroke-width="10" stroke-linecap="round"/><circle cx="40" cy="22" r="12" fill="#f0c9a0"/></svg><i class="lv-shot" aria-hidden="true"></i></div></div>
        <div class="lv-grid1"><div class="lv-text"><h2>${L("Đèn xuất phát F1", "F1 start lights")}</h2><p class="lv-time" aria-live="polite">${L("Năm đèn đỏ sáng dần. Đèn tắt hết thì bấm thật nhanh.", "Five red lights come on. When they all go out, press as fast as you can.")}</p></div><div class="lv-lights" aria-hidden="true">${"<i></i>".repeat(5)}</div>${btn("start", "", L("Vào vạch xuất phát", "Line up on the grid"), "lv-main lv-pedal")}</div>`;
      this.kicks = [];
      this.dots(box);
    },
    dots(box) { box.querySelector(".lv-dots").innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${this.kicks[i] === undefined ? "" : this.kicks[i] ? "goal" : "miss"}"></i>`).join(""); },
    async shoot(box, i) {
      if (this.flying) return;
      if (this.kicks.length === 5) this.kicks = [];
      this.flying = true;
      const goal = box.querySelector(".lv-goal"), dive = Math.floor(Math.random() * 6), spot = n => [n % 3 - 1, n < 3 ? 0 : 1];
      goal.style.setProperty("--bx", spot(i)[0]); goal.style.setProperty("--by", spot(i)[1]);
      goal.style.setProperty("--kx", spot(dive)[0]); goal.style.setProperty("--ky", spot(dive)[1]);
      goal.classList.add("kick");
      await wait(620);
      const scored = dive !== i, reply = box.querySelector(".lv-reply");
      this.kicks.push(scored);
      goal.classList.toggle("scored", scored);
      this.dots(box);
      const n = this.kicks.filter(Boolean).length;
      reply.textContent = (scored ? L("Vàoooo!", "Gooooal!") : L("Thủ môn cản được!", "Saved!")) + (this.kicks.length === 5 ? L(` Bạn ghi ${n}/5. Sút tiếp để chơi lượt mới.`, ` You scored ${n} of 5. Shoot again for a new round.`) : "");
      await wait(900);
      goal.classList.remove("kick", "scored");
      this.flying = false;
    },
    lights(box, n) { box.querySelectorAll(".lv-lights i").forEach((l, i) => l.classList.toggle("on", i < n)); },
    act(box, action, value) {
      if (action === "shoot") return this.shoot(box, +value);
      const text = box.querySelector(".lv-time"), pedal = box.querySelector(".lv-pedal");
      const end = message => { this.timers.forEach(clearTimeout); this.state = "idle"; this.lights(box, 0); text.textContent = message; pedal.textContent = L("Thử lại", "Try again"); };
      if (this.state === "wait") return end(L("Xuất phát sớm! Phạt vào pit.", "Jump start! That’s a penalty."));
      if (this.state === "go") {
        const ms = Math.round(performance.now() - this.zero);
        this.best = this.best ? Math.min(this.best, ms) : ms;
        return end(L(`${ms} mili giây. Kỷ lục của bạn: ${this.best}.`, `${ms} milliseconds. Your best: ${this.best}.`));
      }
      this.state = "wait";
      text.textContent = L("Chờ đèn tắt…", "Wait for lights out…");
      pedal.textContent = L("Đạp ga!", "Go!");
      this.timers = [1, 2, 3, 4, 5].map(n => setTimeout(() => this.lights(box, n), n * 700));
      this.timers.push(setTimeout(() => { this.lights(box, 0); this.state = "go"; this.zero = performance.now(); }, 4300 + Math.random() * 2200));
    }
  };

  /* ---------- Favorite characters: a capsule machine ---------- */

  const HAIR = { Black: "#2b2633", Brown: "#8a5535", Blonde: "#e8cb68", Silver: "#c4c8d0", White: "#fbf9f4", Pink: "#f2a9c0", Purple: "#9a74c8", Red: "#cf4a38", Blue: "#5b9bd0", Green: "#79b866" };
  scenes["game-favorites"] = {
    view: "gameFavoritesView",
    draw(box) {
      this.list = GAME_FAVORITES.filter((x, i, all) => all.findIndex(y => y[0] === x[0]) === i);
      const balls = this.list.filter(x => x[4]).map((x, i) => { const row = Math.floor(i / 10); return `<i style="--c:${HAIR[x[4]]};left:${(i % 10) * 9.4 + (row % 2 ? 4.7 : 0)}%;bottom:${row * 26}px;--i:${i % 9}"></i>`; }).join("");
      box.innerHTML = `<div class="lv-machine"><div class="lv-dome">${balls}</div><div class="lv-base">${btn("twist", "", "<i></i>", "lv-crank", `aria-label="${L("Vặn máy", "Turn the crank")}"`)}<span class="lv-slot"><i class="lv-drop"></i></span></div></div>
        <div class="lv-text"><h2>${L("Vặn một viên nang", "Turn the capsule machine")}</h2><p>${L("Mỗi viên là một nhân vật mình thích, màu viên là màu tóc.", "Each capsule holds a character I like, in the colour of their hair.")}</p>${btn("twist", "", L("Vặn", "Turn"), "lv-main")}<div class="lv-info lv-prize" aria-live="polite"></div></div>`;
    },
    async act(box, action) {
      if (action !== "twist" || this.busy) return;
      this.busy = true;
      const [name, series, , , hair, type, traits] = any(this.list), m = box.querySelector(".lv-machine"), prize = box.querySelector(".lv-prize");
      m.style.setProperty("--c", HAIR[hair] || "#b98a7c");
      m.classList.remove("go"); m.getBoundingClientRect(); m.classList.add("go");
      prize.innerHTML = "";
      await wait(1100);
      const about = [type].concat((traits || "").split("|")).filter((x, i, all) => x && all.indexOf(x) === i).map(x => T(x)).join(", ");
      prize.innerHTML = `<strong>${esc(name)}</strong><span>${esc(series)}</span>${about ? `<span>${about}</span>` : ""}<button type="button" class="lv-soft" data-fav="q:${esc(name)}">${L("Xem trong danh sách", "Find in the list")}</button>`;
      this.busy = false;
    }
  };

  /* ---------- Putting the scenes in, and running them ---------- */

  Object.entries(scenes).forEach(([key, scene]) => {
    const view = document.getElementById(scene.view), box = document.createElement("div");
    box.className = "lv lv-" + key + "-scene";
    box.dataset.scene = key;
    box.setAttribute("translate", "no");
    const place = () => {
      const head = view.querySelector(scene.after || ".page-head, .analytics-head, .lab-head, header");
      if (head && !view.contains(box)) head.after(box);
    };
    scene.draw(box);
    place();
    new MutationObserver(place).observe(view, { childList: true });   // the Games views are redrawn from time to time
    const run = e => {
      const b = e.target.closest("[data-lv]");
      if (b && !b.disabled) scene.act(box, b.dataset.lv, b.dataset.value, b);
    };
    box.addEventListener("click", e => { if (!e.target.closest("select, input")) run(e); });
    box.addEventListener("input", run);
    // Drawn objects are not real buttons, so Enter and Space need help
    box.addEventListener("keydown", e => {
      const b = e.target.closest('g[role="button"]');
      if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); b.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    });
    let clock = 0;
    new IntersectionObserver(([entry]) => {
      box.classList.toggle("resting", !entry.isIntersecting);
      clearInterval(clock);
      if (!entry.isIntersecting) return;
      if (scene.seen) scene.seen();
      if (scene.tick && !still) clock = setInterval(() => scene.tick(box), scene.every);
    }).observe(box);
  });

  // Below the scenes: bars grow and cards rise the first time they come into sight
  if (!still) {
    const BARS = ".bar-fill, .average-fill, .archetype-fill, .signal-fill, .lab-stat-fill, .music-track i, .va-studio-track i, .metric-track i, .sports-metric-track i", CARDS = ".character-card, .vn-book, .music-song-card, .sports-card";
    const main = document.querySelector(".main-content"), sight = new IntersectionObserver(list => {
      list.filter(e => e.isIntersecting).forEach((e, i) => {
        sight.unobserve(e.target);
        const options = { duration: 650, delay: Math.min(i, 12) * 35, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "backwards" };
        if (e.target.matches(CARDS)) e.target.animate([{ opacity: 0, translate: "0 26px" }, { opacity: 1, translate: "0 0" }], options);
        else { e.target.style.transformOrigin = "0 50%"; e.target.animate([{ transform: "scaleX(0)" }, { transform: "none" }], options); }
      });
    });
    const watch = root => root.querySelectorAll(BARS + ", " + CARDS).forEach(el => sight.observe(el));
    watch(main);
    new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.parentElement && !n.closest(".lv")) watch(n.parentElement === m.target && n.matches(BARS + ", " + CARDS) ? m.target : n); }))).observe(main, { childList: true, subtree: true });
  }

  // Cards lean towards the pointer
  if (!still && matchMedia("(hover: hover)").matches) {
    const CARDS = ".character-card, .vn-book, .music-song-card, .sports-card";
    let last = null;
    document.querySelector(".main-content").addEventListener("pointermove", e => {
      const card = e.target.closest(CARDS);
      if (last && last !== card) { last.style.removeProperty("--rx"); last.style.removeProperty("--ry"); }
      last = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg");
      card.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 10 + "deg");
    }, { passive: true });
  }
})();
