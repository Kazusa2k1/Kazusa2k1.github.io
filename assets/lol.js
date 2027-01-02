// League of Legends view of the Interests page. games.js calls Lol.show(box) and puts Lol.banner() on the Games view.
// Champions are in lol-data.js, pictures and abilities in assets/lol/, styles in lol.css.
// Buttons use data-ll; the names games.js listens for (data-region, data-tab, data-node, data-pool…) are avoided here.
window.Lol = (() => {
  const L = I18N.pick, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 1200, H = 680;

  const CLASSES = { F: L("Đấu sĩ", "Fighter"), K: L("Đỡ đòn", "Tank"), M: L("Pháp sư", "Mage"), A: L("Sát thủ", "Assassin"), R: L("Xạ thủ", "Marksman"), S: L("Hỗ trợ", "Support") };
  const LANES = { T: L("Đường trên", "Top"), J: L("Đi rừng", "Jungle"), M: L("Đường giữa", "Mid"), B: L("Đường dưới", "Bottom"), S: L("Hỗ trợ", "Support") };

  // at: place on the drawn map (roughly where Riot's own map has it)
  const REGIONS = {
    freljord: { name: "Freljord", at: [330, 105], text: L("Vùng băng giá phía bắc, nơi các bộ tộc giành nhau từng mùa đông. Quê của Ashe.", "The frozen north, where tribes fight to see the next spring. Ashe’s home.") },
    demacia: { name: "Demacia", at: [205, 255], text: L("Vương quốc của danh dự và đá trắng, nơi phép thuật bị nghi kỵ.", "A kingdom of honor and white stone that does not trust magic.") },
    noxus: { name: "Noxus", at: [545, 215], text: L("Đế chế luôn mở rộng, coi trọng sức mạnh hơn dòng dõi.", "An empire that keeps growing and values strength above birth.") },
    ionia: { name: "Ionia", at: [965, 160], text: L("Quần đảo của phép thuật và cân bằng, từng bị Noxus xâm lược.", "Islands of magic and balance, once invaded by Noxus.") },
    piltover: { name: "Piltover", at: [735, 345], text: L("Thành phố Tiến Bộ, quê của công nghệ hextech và của Caitlyn.", "The City of Progress, home of hextech and of Caitlyn.") },
    zaun: { name: "Zaun", at: [590, 385], text: L("Thành phố ngầm ngay dưới Piltover, đầy khói hóa chất và người không chịu thua.", "The undercity right below Piltover, full of chemical smoke and people who do not give up.") },
    bilgewater: { name: "Bilgewater", at: [945, 395], text: L("Cảng của cướp biển, thợ săn quái vật biển và thợ săn tiền thưởng.", "A port of pirates, sea monster hunters and bounty hunters.") },
    "shadow-isles": { name: L("Quần Đảo Bóng Đêm", "Shadow Isles"), at: [1065, 545], text: L("Quần đảo bị Sương Mù Đen nguyền rủa, nơi người chết không yên.", "Islands cursed by the Black Mist, where the dead do not rest.") },
    "mount-targon": { name: L("Núi Targon", "Mount Targon"), at: [215, 505], text: L("Ngọn núi cao nhất Runeterra. Ai lên tới đỉnh có thể gặp được các vì sao.", "The tallest mountain in Runeterra. Those who reach the top may meet the stars.") },
    shurima: { name: "Shurima", at: [415, 560], text: L("Đế chế cổ nằm dưới cát, vừa trỗi dậy trở lại.", "An ancient empire under the sand that has just risen again.") },
    ixtal: { name: "Ixtal", at: [765, 490], text: L("Rừng rậm khép kín với thế giới, bậc thầy phép nguyên tố. Neeko thuộc về nơi này.", "A jungle closed to the world, with masters of elemental magic. Neeko belongs here.") },
    void: { name: L("Hư Không", "The Void"), at: [640, 590], text: L("Khoảng trống bên dưới thế giới, muốn nuốt chửng mọi thứ.", "The nothing beneath the world that wants to swallow everything.") },
    "bandle-city": { name: L("Thành Phố Bandle", "Bandle City"), at: [118, 395], text: L("Nhà của yordle. Chỉ vào được qua cổng bí mật, nên vị trí trên bản đồ là vẽ cho có.", "Home of the yordles. Only secret portals lead there, so its place on this map is a guess.") },
    unaffiliated: { name: L("Người lang thang", "Wanderers"), at: [800, 60], text: L("Không thuộc vùng nào: đi khắp nơi, hoặc đến từ biển sâu.", "They belong to no region: always on the road, or from the deep sea.") }
  };

  const ALL = LOL.women.map(line => {
    const [id, name, region, date, cls, lanes, page, near, tv, te, sv, se] = line.split("|");
    return { id, name, region, date, cls: [...cls], lanes: [...lanes], page, near: near ? near.split(" ") : [], title: L(tv, te), story: L(sv, se) };
  });
  const get = id => ALL.find(x => x.id === id);

  // The owner's three most played, all as support.
  const PICKS = [
    { id: "Ashe", c: "#7fd0ff", game: "hawk", play: L("Bắn Ưng Tiễn", "Send the hawk"),
      lead: L("Một xạ thủ đi hỗ trợ: máu giấy, nhưng lúc nào cũng có cách làm chậm, soi bản đồ và mở giao tranh từ rất xa.", "A marksman in the support seat: fragile, but always able to slow, scout and start a fight from far away."),
      does: [[0, L("Mỗi phát bắn thường đều làm chậm, nên đối thủ khó chạy và khó đuổi.", "Every basic attack slows, so enemies struggle to run or to chase.")],
        [3, L("Soi được bất cứ đâu trên bản đồ. Với hỗ trợ, tầm nhìn là một nửa công việc.", "Scouts anywhere on the map, and vision is half of a support’s job.")],
        [4, L("Bay càng xa, choáng càng lâu. Trúng một mũi là cả đội có cớ lao vào.", "The farther it flies, the longer the stun. One hit gives the whole team a reason to go in.")]] },
    { id: "Neeko", c: "#ff7fc4", game: "neeko", play: L("Tìm Neeko", "Find Neeko"),
      lead: L("Pháp sư hay đùa: biến thành đồng đội, đi tới thật gần, rồi nở hoa giữa đội bạn.", "A mage who likes to joke: look like a teammate, walk up close, then bloom in the middle of the enemy team."),
      does: [[0, L("Cải trang thành tướng đồng minh hoặc đơn vị khác, đủ để đối thủ tính sai một nhịp.", "Looks like an ally or another unit, just long enough for the enemy to misjudge.")],
        [3, L("Trói chân mọi thứ trên đường bay, và trói lâu hơn sau khi đi qua một tướng.", "Roots everything in its path, and for longer once it has passed through a champion.")],
        [4, L("Hất tung rồi làm choáng cả đám. Đang cải trang thì không ai thấy lúc chuẩn bị.", "Knocks a whole group up, then stuns them. In disguise, nobody sees it coming.")]] },
    { id: "Caitlyn", c: "#b79bff", game: "scope", play: L("Mở ống ngắm", "Open the scope"),
      lead: L("Xạ thủ tầm xa: bắn được từ chỗ người khác chưa với tới, và đặt bẫy khiến bụi cỏ không còn an toàn.", "A long-range marksman: she shoots from where others cannot reach, and her traps make every bush unsafe."),
      does: [[2, L("Dẫm bẫy là lộ diện và đứng yên 1,5 giây. Đặt trước chỗ đối thủ muốn đi.", "Step on a trap and you are revealed and held for 1.5 seconds. Place them where the enemy wants to go.")],
        [3, L("Bắn lưới làm chậm đối thủ, còn mình thì bật lùi ra xa.", "The net slows the enemy while the recoil carries her back to safety.")],
        [4, L("Một viên đạn từ rất xa cho kẻ vừa chạy thoát, trừ khi có đồng đội đỡ hộ.", "One very long shot for whoever just got away, unless a teammate steps in front.")]] }
  ];

  let box, sheet, pick = 0, seen, region, round, wanted, skills, open, slot;
  const q = s => box.querySelector(s), all = s => box.querySelectorAll(s);
  const any = list => list[Math.floor(Math.random() * list.length)];
  const mix = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  const tile = (x, size = 72) => `<img src="assets/lol/${x.id}.webp" alt="" width="${size}" height="${size}" loading="lazy">`;
  const art = id => `assets/lol/art/${id}.webp`;
  const icon = (id, i) => `<i class="ll-icon" style="background-image:url(assets/lol/skill/${id}.webp);background-position:${i * 25}% 0" aria-hidden="true"></i>`;
  const face = x => `<button type="button" class="ll-face" data-ll="open" data-id="${x.id}">${tile(x)}<span>${x.name}</span></button>`;
  const KEYS = [L("Nội tại", "Passive"), "Q", "W", "E", "R"];

  function banner() {
    return `<button type="button" class="ll-banner" data-game="lol" translate="no"><span class="ll-slices" aria-hidden="true">${PICKS.map(p => `<i style="background-image:url(${art(p.id)})"></i>`).join("")}</span>
      <span class="ll-banner-text"><strong>League of Legends</strong><span>${L(`Ghế hỗ trợ của Ashe, Neeko và Caitlyn, cùng hồ sơ ${ALL.length} tướng nữ.`, `Ashe, Neeko and Caitlyn in the support seat, and a file on all ${ALL.length} female champions.`)}</span></span></button>`;
  }

  function show(el) {
    box = el;
    seen = new Set();
    region = "";
    wanted = { q: "", region: "", cls: "", lane: "" };
    const option = (value, text) => `<option value="${value}">${text}</option>`;
    box.innerHTML = `<div class="ll" translate="no">
      <header class="ll-head"><h1>League of Legends</h1><p>${L("Mình chơi hỗ trợ. Ba tướng mình dùng nhiều nhất là Ashe, Neeko và Caitlyn: hai xạ thủ và một cô tắc kè hoa.", "I play support. My three most played champions are Ashe, Neeko and Caitlyn: two marksmen and a chameleon.")}</p><p>${L("Còn khi xem thi đấu, mình theo", "When I watch the pros, I follow")} <button type="button" class="ll-link" data-hub-sports="faker">Faker</button> ${L("và", "and")} <button type="button" class="ll-link" data-hub-sports="t1">T1</button>.</p></header>

      <div class="ll-picks" role="group" aria-label="${L("Ba tướng dùng nhiều nhất", "Three most played champions")}">${PICKS.map((p, i) => `<button type="button" data-ll="pick" data-i="${i}" style="--c:${p.c};background-image:url(${art(p.id)})"><span><strong>${p.id}</strong><em>${get(p.id).title}</em></span></button>`).join("")}</div>
      <section class="ll-kit" data-kit aria-live="polite"></section>

      <section class="ll-part" data-part="hawk"><h2>${L("Ưng Tiễn: Runeterra trong sương mù", "Hawkshot: Runeterra in the fog")}</h2>
        <p>${L(`Chọn một vùng để thả chim ưng của Ashe. Sương tan ở đâu, các tướng nữ ở đó lộ diện.`, `Pick a region and send Ashe’s hawk. Where the fog lifts, the women who live there appear.`)}</p>
        <div class="ll-hawk"><div class="ll-map"><div>${map()}</div></div><div class="ll-land" role="status" data-land></div></div></section>

      <section class="ll-part" data-part="neeko"><h2>${L("Huyền Ảnh: Neeko đang giả làm ai?", "Inherent Glamour: who is Neeko?")}</h2>
        <p>${L("Một trong mười hai người này là Neeko. Mặt thì giống hệt, nhưng tên lại nói nhầm sang người khác, và lâu lâu màu da lại chớp một cái.", "One of these twelve is Neeko. The face is perfect, but she gives somebody else’s name, and her colors flicker now and then.")}</p>
        <div class="ll-crowd" data-crowd></div>
        <div class="ll-bar"><p role="status" data-neeko></p><button type="button" class="ll-btn" data-ll="hint">${L("Gợi ý", "Hint")}</button><button type="button" class="ll-btn main" data-ll="hide">${L("Trốn lại", "Hide again")}</button></div></section>

      <section class="ll-part" data-part="scope"><h2>${L("Bách Phát Bách Trúng: ai trong ống ngắm?", "Ace in the Hole: who is in the scope?")}</h2>
        <p>${L("Năm viên đạn, năm mục tiêu. Rê ống ngắm của Caitlyn (chuột, ngón tay hoặc phím mũi tên), rồi chọn đúng tên.", "Five bullets, five targets. Move Caitlyn’s scope with the mouse, a finger or the arrow keys, then pick the right name.")}</p>
        <div class="ll-range"><div class="ll-scope" data-scope tabindex="0" role="application" aria-label="${L("Ống ngắm, dùng phím mũi tên để di chuyển", "Scope, move it with the arrow keys")}"><img alt="" data-target><i></i></div>
          <div class="ll-aim"><p class="ll-ammo" data-ammo></p><div class="ll-names" data-names></div><p role="status" data-shot></p><button type="button" class="ll-btn main" data-ll="next"></button></div></div></section>

      <section class="ll-part" data-part="roster"><h2>${L("Tất cả tướng nữ", "Every female champion")}</h2>
        <p>${L(`${ALL.length} trên ${LOL.champions} tướng của game, tính cả Kindred vì Cừu là nữ. Bấm vào một người để xem chuyện và bộ kỹ năng.`, `${ALL.length} of the game’s ${LOL.champions} champions, counting Kindred because Lamb is female. Pick one to see her story and abilities.`)}</p>
        <div class="ll-filters"><label><span>${L("Tìm tên", "Find a name")}</span><input type="search" data-lls="q" placeholder="Ashe…"></label>
          <label><span>${L("Vùng đất", "Region")}</span><select data-lls="region">${option("", L("Tất cả", "All"))}${Object.entries(REGIONS).map(([k, r]) => option(k, r.name)).join("")}</select></label>
          <label><span>${L("Lớp tướng", "Class")}</span><select data-lls="cls">${option("", L("Tất cả", "All"))}${Object.entries(CLASSES).map(x => option(...x)).join("")}</select></label>
          <label><span>${L("Vị trí thường gặp", "Usual position")}</span><select data-lls="lane">${option("", L("Tất cả", "All"))}${Object.entries(LANES).map(x => option(...x)).join("")}</select></label></div>
        <p class="ll-count" role="status" data-count></p><div class="ll-grid" data-grid></div></section>

      <section class="ll-part"><h2 data-years-title></h2><p>${L("Mỗi ô là một tướng, xếp theo năm ra mắt.", "Each square is one champion, stacked by release year.")}</p>${years()}</section>

      <p class="ll-small">${L(`Số liệu theo bản ${LOL.patch}. Tranh, tên và mô tả kỹ năng là của Riot Games, lấy từ Data Dragon và`, `Data from patch ${LOL.patch}. Artwork, names and ability texts belong to Riot Games and come from Data Dragon and`)} <a href="https://universe.leagueoflegends.com/" target="_blank" rel="noreferrer">League of Legends Universe</a>. ${L("Trang này do người hâm mộ làm, không được Riot Games bảo trợ hay xác nhận.", "This is a fan page; it is not endorsed or sponsored by Riot Games.")}</p>
      <dialog class="ll-sheet" aria-labelledby="llName"></dialog></div>`;
    sheet = q(".ll-sheet");
    choose(0);
    land();
    hide();
    scope();
    start();
    fill();
    const top = Math.max(...Object.values(byYear()).map(x => x.length)), best = Object.entries(byYear()).filter(x => x[1].length === top).map(x => x[0]);
    q("[data-years-title]").textContent = L(`Năm ${best.join(", ")} đông nhất: ${top} tướng nữ mới`, `${best.join(", ")} was the busiest year: ${top} new women`);

    const root = box.firstElementChild;
    root.addEventListener("click", clicked);
    root.addEventListener("input", e => { const k = e.target.dataset.lls; if (k) { wanted[k] = e.target.value; fill(); } });
    sheet.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); } });
  }

  function clicked(e) {
    if (e.target === sheet) return sheet.close();
    const b = e.target.closest("[data-ll]");
    if (!b) return;
    const d = b.dataset;
    if (d.ll === "pick") choose(+d.i);
    else if (d.ll === "play") q(`[data-part="${d.to}"]`).scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    else if (d.ll === "open") profile(d.id);
    else if (d.ll === "close") sheet.close();
    else if (d.ll === "step") step(+d.by);
    else if (d.ll === "skill") { slot = +d.i; skill(); }
    else if (d.ll === "fly") fly(d.id);
    else if (d.ll === "flyall") { Object.keys(REGIONS).forEach(k => seen.add(k)); land(); }
    else if (d.ll === "fog") { seen.clear(); region = ""; land(); }
    else if (d.ll === "accuse") accuse(+d.i);
    else if (d.ll === "hint") hint();
    else if (d.ll === "hide") hide();
    else if (d.ll === "shoot") shoot(d.id);
    else if (d.ll === "next") round.at < 4 ? target(round.at + 1) : start();
    else if (d.ll === "clear") { wanted = { q: "", region: "", cls: "", lane: "" }; all("[data-lls]").forEach(x => { x.value = ""; }); fill(); }
  }

  /* ---------- The three picks ---------- */

  function choose(i) {
    pick = i;
    const p = PICKS[i];
    all('[data-ll="pick"]').forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    q("[data-kit]").style.setProperty("--c", p.c);
    q("[data-kit]").innerHTML = `<div><h2>${L(`${p.id} ở ghế hỗ trợ`, `${p.id} in the support seat`)}</h2><p>${p.lead}</p>
        <div class="ll-keys"><button type="button" class="ll-btn main" data-ll="play" data-to="${p.game}">${p.play}</button><button type="button" class="ll-btn" data-ll="open" data-id="${p.id}">${L("Xem hồ sơ", "See her file")}</button></div></div>
      <ul>${p.does.map(([n, text]) => `<li>${icon(p.id, n)}<span><b data-skill="${n}">${KEYS[n]}</b>${text}</span></li>`).join("")}</ul>`;
    load().then(s => { if (s && pick === i) all("[data-kit] [data-skill]").forEach(b => { const n = +b.dataset.skill; b.textContent = `${KEYS[n]}: ${s[p.id][n][0]}`; }); });
  }

  function load() {
    return skills ||= fetch(`assets/lol/skills-${L("vi", "en")}.json`).then(r => r.ok ? r.json() : Promise.reject()).catch(() => { skills = null; return null; });
  }

  /* ---------- Ashe: the map ---------- */

  function map() {
    const land = "#1f3a4a";
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <defs><radialGradient id="llHole"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <pattern id="llWave" width="60" height="26" patternUnits="userSpaceOnUse"><path d="M6 14q8-7 16 0t16 0" fill="none" stroke="#2b6577" stroke-width="1.6" opacity=".55"/></pattern>
        <filter id="llRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="34"/></filter>
        <filter id="llCloud" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".007 .012" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .46  0 0 0 0 .56  1.5 0 0 0 -.42"/></filter>
        <mask id="llFog" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path d="M0 0h${W}v${H}H0z" fill="#fff"/>${Object.entries(REGIONS).map(([k, r]) => `<circle data-hole="${k}" cx="${r.at[0]}" cy="${r.at[1]}" r="165" fill="url(#llHole)"/>`).join("")}</mask></defs>
      <path d="M0 0h${W}v${H}H0z" fill="#123a4b"/><path d="M0 0h${W}v${H}H0z" fill="url(#llWave)"/>
      <g filter="url(#llRough)" stroke="#d9c38a" stroke-opacity=".5" stroke-width="3">
        <path d="M110 190Q120 60 260 40T560 50Q640 80 690 150T760 300Q770 350 700 345T560 372Q440 380 330 345T130 320Q90 260 110 190z" fill="#6d7f4f"/>
        <path d="M150 175Q150 60 280 40T540 62Q560 110 490 140T300 165T150 175z" fill="#dbe8f0"/>
        <path d="M430 175Q520 130 640 130T745 290Q700 330 600 310T450 280Q400 230 430 175z" fill="#8a4a42"/>
        <path d="M100 470Q120 410 260 415T560 410Q700 395 800 420T860 520Q820 610 700 640T420 655T160 620Q80 560 100 470z" fill="#c9a25c"/>
        <path d="M130 480Q150 430 230 430T310 510Q290 590 210 590T130 480z" fill="#8a7fa8"/>
        <path d="M690 420Q780 400 840 440T850 540Q790 580 730 550T690 420z" fill="#3f7d4c"/>
        <path d="M570 560Q640 530 710 570T690 640Q620 660 570 630T570 560z" fill="#6a3c86"/>
        <path d="M880 110Q930 60 985 90T1040 170Q1010 230 950 225T880 110zM1060 90q40-20 60 20t-30 60q-40-20-30-80zM900 245q40-10 60 10t-30 30q-40-10-30-40z" fill="#7fa86a"/>
        <path d="M900 380q40-30 80 0t10 50q-50 20-90-10zM1005 430q25-10 30 10t-25 20z" fill="#a98b5a"/>
        <path d="M1010 530q40-40 90-10t10 80q-60 20-100-20zM1120 480q25-5 25 20t-30 10z" fill="#3d6b66"/></g>
      <path d="M655 340v62" stroke="#7fd0ff" stroke-width="5"/>
      <path d="m185 560 34-88 36 88z" fill="#5d5380"/><path d="m207 503 12-31 13 31-13 8z" fill="#fff"/>
      <g fill="none" stroke="#9adf8f" stroke-width="4"><circle cx="118" cy="395" r="30"/><circle cx="118" cy="395" r="18" opacity=".6"/></g>
      <g data-fog mask="url(#llFog)"><path d="M0 0h${W}v${H}H0z" fill="#0a1428" opacity=".86"/><path d="M0 0h${W}v${H}H0z" filter="url(#llCloud)" opacity=".7"/></g>
      <g data-hawk opacity="0"><path d="M0-6Q-26-34-58-26-34-10-14 8L0 26 14 8Q34-10 58-26 26-34 0-6z" fill="#dff4ff" stroke="#7fd0ff" stroke-width="3"/></g></svg>
      ${Object.entries(REGIONS).map(([k, r]) => `<button type="button" data-ll="fly" data-id="${k}" style="left:${r.at[0] / W * 100}%;top:${r.at[1] / H * 100}%"><b>${r.name}</b><span data-n="${k}"></span></button>`).join("")}`;
  }

  function fly(id) {
    const from = REGIONS[region || "freljord"].at, to = REGIONS[id].at, hawk = q("[data-hawk]");
    region = id;
    hawk.getAnimations().forEach(a => a.cancel());
    if (calm || seen.has(id)) { seen.add(id); return land(); }
    const turn = Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI + 90;
    const at = (x, y, s, o) => ({ transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${s})`, opacity: o });
    const flight = hawk.animate([at(from[0], from[1], 0.5, 0), { ...at((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 30, 1.3, 1), offset: 0.5 }, at(to[0], to[1], 0.7, 0)], { duration: 750, easing: "ease-in-out" });
    flight.onfinish = () => { if (hawk.isConnected && region === id) land(); };
    seen.add(id);
  }

  function land() {
    const list = k => ALL.filter(x => x.region === k), left = Object.keys(REGIONS).filter(k => !seen.has(k)).length;
    Object.keys(REGIONS).forEach(k => {
      q(`[data-hole="${k}"]`).classList.toggle("open", seen.has(k));
      const b = q(`[data-ll="fly"][data-id="${k}"]`);
      b.classList.toggle("open", seen.has(k));
      b.setAttribute("aria-pressed", String(k === region));
      q(`[data-n="${k}"]`).textContent = seen.has(k) ? list(k).length : "?";
    });
    const r = REGIONS[region];
    q("[data-land]").innerHTML = `${r ? `<h3>${r.name}</h3><p>${r.text}</p><div class="ll-faces">${list(region).map(face).join("")}</div>` : `<h3>${left ? L("Chưa thấy gì cả", "Nothing in sight yet") : L("Cả Runeterra đã sáng", "All of Runeterra is lit")}</h3><p>${left ? L("Ưng đang đậu ở Freljord, chờ bạn chỉ hướng.", "The hawk is resting in the Freljord and waiting for you to point.") : L("Chọn một vùng để xem ai ở đó.", "Pick a region to see who lives there.")}</p>`}
      <p class="ll-left">${left ? L(`Còn ${left} vùng trong sương.`, `${left} ${left === 1 ? "region" : "regions"} still in the fog.`) : L("Không còn chỗ nào trong sương.", "No fog left.")} <button type="button" class="ll-link" data-ll="${left ? "flyall" : "fog"}">${left ? L("Mở hết", "Reveal all") : L("Phủ sương lại", "Bring back the fog")}</button></p>`;
  }

  /* ---------- Neeko: who is the fake? ---------- */

  let crowd = { found: 0 };

  function hide() {
    const people = mix(ALL.filter(x => x.id !== "Neeko")), cast = people.slice(0, 12);
    crowd = { cast, fake: Math.floor(Math.random() * 12), says: people[12], tries: 0, done: false, found: crowd.found };
    q("[data-crowd]").innerHTML = cast.map((x, i) => { const n = i === crowd.fake ? crowd.says : x; return `<button type="button" data-ll="accuse" data-i="${i}" class="${i === crowd.fake ? "fake" : ""}">${tile(x, 112)}<b>${n.name}</b><span>${n.title}</span></button>`; }).join("");
    q("[data-neeko]").textContent = L("Ai cũng bảo mình là thật. Bấm vào người bạn nghi.", "Everybody says they are real. Pick the one you suspect.");
    q('[data-ll="hint"]').disabled = false;
  }

  function accuse(i) {
    if (crowd.done) return;
    const b = all('[data-ll="accuse"]')[i], say = q("[data-neeko]"), x = crowd.cast[i];
    crowd.tries++;
    if (i !== crowd.fake) {
      b.disabled = true;
      say.textContent = L(`${x.name} là thật đấy, và hơi giận rồi. Thử người khác nhé.`, `${x.name} is real, and a little offended. Try someone else.`);
      return;
    }
    crowd.done = true;
    crowd.found++;
    b.classList.add("bloom");
    b.innerHTML = `${tile(get("Neeko"), 112)}<b>Neeko</b><span>${get("Neeko").title}</span>`;
    all('[data-ll="accuse"]').forEach(o => { if (o !== b) o.disabled = true; });
    q('[data-ll="hint"]').disabled = true;
    say.textContent = L(`Nở hoa! Neeko mượn mặt ${x.name} nhưng lại xưng là ${crowd.says.name}. Tìm ra sau ${crowd.tries} lần đoán, đã bắt được ${crowd.found} lần.`, `Pop! Neeko wore ${x.name}’s face but said she was ${crowd.says.name}. Found in ${crowd.tries} ${crowd.tries === 1 ? "guess" : "guesses"}, caught ${crowd.found} ${crowd.found === 1 ? "time" : "times"} so far.`);
  }

  function hint() {
    const real = mix([...all('[data-ll="accuse"]')].filter((b, i) => i !== crowd.fake && !b.disabled));
    real.slice(0, Math.ceil(real.length / 2)).forEach(b => { b.disabled = true; });
    if (real.length <= 2) q('[data-ll="hint"]').disabled = true;
    q("[data-neeko]").textContent = L("Một nửa đã chứng minh được mình là thật.", "Half of them have proved they are real.");
  }

  /* ---------- Caitlyn: the scope ---------- */

  let eye = { x: 50, y: 50 };

  function scope() {
    const s = q("[data-scope]");
    const to = e => { const b = s.getBoundingClientRect(); look((e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100); };
    s.addEventListener("pointerdown", to);
    s.addEventListener("pointermove", to);
    s.addEventListener("keydown", e => {
      const by = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
      if (by) { e.preventDefault(); look(eye.x + by[0], eye.y + by[1]); }
    });
  }

  function look(x, y) {
    eye = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
    q("[data-scope]").style.setProperty("--x", eye.x.toFixed(1) + "%");
    q("[data-scope]").style.setProperty("--y", eye.y.toFixed(1) + "%");
  }

  function start() { round = { list: mix(ALL).slice(0, 5), hits: [] }; target(0); }

  function target(at) {
    const x = round.list[at];
    round.at = at;
    round.over = false;
    q("[data-target]").src = art(x.id);
    q("[data-target]").alt = "";
    q("[data-scope]").classList.remove("open");
    look(any([14, 86]), any([20, 80]));
    q("[data-names]").innerHTML = mix([x, ...mix(ALL.filter(o => o !== x)).slice(0, 3)]).map(o => `<button type="button" class="ll-btn" data-ll="shoot" data-id="${o.id}">${o.name}</button>`).join("");
    q("[data-shot]").textContent = L("Nín thở, ngắm, rồi chọn tên.", "Breathe in, aim, then pick a name.");
    q('[data-ll="next"]').hidden = true;
    ammo();
  }

  function ammo() {
    q("[data-ammo]").innerHTML = round.list.map((x, i) => `<i class="${round.hits[i] === undefined ? "" : round.hits[i] ? "hit" : "miss"}"></i>`).join("") + `<span>${L(`Mục tiêu ${round.at + 1} trên 5`, `Target ${round.at + 1} of 5`)}</span>`;
  }

  function shoot(id) {
    if (round.over) return;
    const x = round.list[round.at], hit = id === x.id, last = round.at === 4, next = q('[data-ll="next"]');
    round.over = true;
    round.hits[round.at] = hit;
    q("[data-scope]").classList.add("open");
    q("[data-target]").alt = x.name;
    all('[data-ll="shoot"]').forEach(b => { b.disabled = true; b.classList.toggle("right", b.dataset.id === x.id); b.classList.toggle("wrong", b.dataset.id === id && !hit); });
    const score = round.hits.filter(Boolean).length;
    q("[data-shot]").textContent = (hit ? L(`Trúng! Đó là ${x.name}, ${x.title}.`, `Headshot! That was ${x.name}, ${x.title}.`) : L(`Trượt rồi. Đó là ${x.name}, ${x.title}.`, `Missed. That was ${x.name}, ${x.title}.`))
      + (last ? " " + (score === 5 ? L("Năm trên năm, Caitlyn cũng phải gật đầu.", "Five out of five. Even Caitlyn nods.") : L(`Kết quả: ${score} trên 5.`, `Result: ${score} out of 5.`)) : "");
    next.hidden = false;
    next.textContent = last ? L("Nạp đạn, chơi lại", "Reload and play again") : L("Mục tiêu tiếp theo", "Next target");
    ammo();
  }

  /* ---------- The whole list ---------- */

  const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]/g, "");
  let shown = ALL;

  function fill() {
    const text = plain(wanted.q);
    shown = ALL.filter(x => (!text || plain(x.name).includes(text) || plain(x.title).includes(text)) && (!wanted.region || x.region === wanted.region) && (!wanted.cls || x.cls.includes(wanted.cls)) && (!wanted.lane || x.lanes.includes(wanted.lane)));
    q("[data-count]").innerHTML = `${L(`${shown.length} người`, `${shown.length} ${shown.length === 1 ? "champion" : "champions"}`)}${Object.values(wanted).some(Boolean) ? ` <button type="button" class="ll-link" data-ll="clear">${L("Xóa bộ lọc", "Clear filters")}</button>` : ""}`;
    q("[data-grid]").innerHTML = shown.map(x => face(x).replace("ll-face", PICKS.some(p => p.id === x.id) ? "ll-face mine" : "ll-face")).join("") || `<p>${L("Không có ai khớp. Bỏ bớt một bộ lọc thử xem.", "Nobody matches. Try removing a filter.")}</p>`;
  }

  function byYear() {
    const out = {};
    ALL.forEach(x => (out[x.date.slice(0, 4)] ||= []).push(x));
    return out;
  }

  function years() {
    const list = byYear(), first = Math.min(...Object.keys(list)), last = Math.max(...Object.keys(list));
    return `<div class="ll-scroll" tabindex="0" role="region" aria-label="${L("Tướng nữ theo năm ra mắt", "Female champions by release year")}"><div class="ll-years">${Array.from({ length: last - first + 1 }, (_, i) => first + i).map(y => {
      const row = (list[y] || []).sort((a, b) => a.date.localeCompare(b.date));
      return `<div><b>${row.length}</b>${row.map(x => `<button type="button" data-ll="open" data-id="${x.id}" aria-label="${x.name}" data-tip="${x.name}, ${I18N.date(x.date)}">${tile(x, 40)}</button>`).reverse().join("")}<span>${y}</span></div>`;
    }).join("")}</div></div>`;
  }

  /* ---------- One champion ---------- */

  function profile(id) {
    const x = open = get(id), row = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`, near = ALL.filter(o => x.near.includes(o.id) || o.near.includes(x.id));
    slot = 0;
    sheet.innerHTML = `<div class="ll-art"><img src="${art(id)}" alt="" width="1120" height="630"><div><p>${x.title}</p><h2 id="llName">${x.name}</h2></div>
        <nav><button type="button" data-ll="step" data-by="-1" aria-label="${L("Người trước", "Previous")}">‹</button><button type="button" data-ll="step" data-by="1" aria-label="${L("Người sau", "Next")}">›</button><button type="button" data-ll="close" aria-label="${L("Đóng", "Close")}">×</button></nav></div>
      <div class="ll-info"><div><p class="ll-story">${x.story}</p>
          <dl>${row(L("Vùng đất", "Region"), REGIONS[x.region].name)}${row(L("Lớp tướng", "Class"), x.cls.map(c => CLASSES[c]).join(", "))}${row(L("Vị trí thường gặp", "Usual position"), x.lanes.map(c => LANES[c]).join(", "))}${row(L("Ra mắt", "Released"), I18N.date(x.date))}</dl>
          ${near.length ? `<h3>${L("Có liên quan", "Connected to")}</h3><div class="ll-faces">${near.map(face).join("")}</div>` : ""}</div>
        <div><h3>${L("Bộ kỹ năng", "Abilities")}</h3><div class="ll-skills" role="group" aria-label="${L("Chọn kỹ năng", "Choose an ability")}">${KEYS.map((k, i) => `<button type="button" data-ll="skill" data-i="${i}" aria-label="${k}">${icon(id, i)}<span>${i ? k : "P"}</span></button>`).join("")}</div>
          <div class="ll-skill" role="status" data-about></div>
          <a href="https://universe.leagueoflegends.com/${L("vn_VN", "en_US")}/champion/${x.page}/" target="_blank" rel="noreferrer">${L("Đọc tiểu sử đầy đủ trên trang của Riot", "Read the full biography on Riot’s site")}</a></div></div>`;
    skill();
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }

  function skill() {
    const x = open, i = slot;
    sheet.querySelectorAll('[data-ll="skill"]').forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    load().then(s => {
      const about = sheet.querySelector("[data-about]");
      if (!about || open !== x || slot !== i) return;
      about.innerHTML = `<h4></h4><p></p>`;
      about.firstChild.textContent = s ? `${KEYS[i]}: ${s[x.id][i][0]}` : KEYS[i];
      about.lastChild.textContent = s ? s[x.id][i][1] : L("Chưa tải được mô tả kỹ năng. Kiểm tra mạng rồi mở lại nhé.", "The ability text could not be loaded. Check your connection and open this again.");
    });
  }

  function step(by) {
    const list = shown.includes(open) ? shown : ALL, next = list[(list.indexOf(open) + by + list.length) % list.length];
    profile(next.id);
    sheet.querySelector(`[data-by="${by}"]`).focus();
  }

  return { show, banner };
})();
