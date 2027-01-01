// The Outlast view of the Games tab: an original drawing of a bedroom at 2 a.m. after a horror game.
// In the dark seven things look like monsters; the light shows what they are. Nothing here is taken from the game.
// games.js calls Outlast.show(box) and Outlast.banner(). Styles: outlast.css.
window.Outlast = (() => {
  const L = I18N.pick;
  const W = 1200, H = 640;
  const eyes = (x, y, gap = 24, r = 5) => `<circle cx="${x - gap / 2}" cy="${y}" r="${r}"/><circle cx="${x + gap / 2}" cy="${y}" r="${r}"/>`;

  // box: x, y, width, height of the button over the thing. art: the thing itself. eyes: what the dark adds to it.
  const THINGS = [
    { id: "coat", box: [40, 130, 150, 440], eyes: eyes(115, 196),
      fear: L("Có người đội mũ đứng ở góc phòng", "Someone in a hat is standing in the corner"), truth: L("Áo khoác và mũ treo trên giá.", "A coat and a hat on a stand."),
      art: `<path d="M115 150V560M115 540l-42 24M115 540l42 24" stroke="#8a5a34" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M84 222q31-22 62 0l34 60-10 130-24 4-4 84H88l-4-84-24-4-10-130z" fill="#c98a3e"/><path d="M115 216V500M92 224l23 40 23-40" stroke="#8f5c22" stroke-width="4" fill="none"/><g fill="#fff3d6"><circle cx="126" cy="300" r="5"/><circle cx="126" cy="346" r="5"/><circle cx="126" cy="392" r="5"/></g><ellipse cx="115" cy="176" rx="58" ry="11" fill="#3f6f8f"/><path d="M82 174q-2-44 33-44t33 44z" fill="#4f88ad"/><path d="M82 168h66v8H82z" fill="#f0c36d"/>` },
    { id: "branch", box: [235, 90, 200, 230], eyes: "",
      fear: L("Một bàn tay đang cào cửa sổ", "A hand is scratching at the window"), truth: L("Cành cây ngoài sân, hôm nay có gió.", "A branch outside. It is windy tonight."),
      art: `<path d="M432 300q-50-30-74-76M358 224q-34-16-82-10M358 224q-24-34-62-48M358 224q-8-44-22-82M358 224q14-34 14-72M392 268q-44 8-84 0" stroke="#7a5233" stroke-width="10" stroke-linecap="round" fill="none"/><g fill="#7ec46a"><ellipse cx="274" cy="212" rx="14" ry="7"/><ellipse cx="294" cy="174" rx="14" ry="7" transform="rotate(35 294 174)"/><ellipse cx="335" cy="140" rx="7" ry="14"/><ellipse cx="372" cy="150" rx="7" ry="14"/><ellipse cx="306" cy="268" rx="14" ry="7"/></g>` },
    { id: "robot", box: [330, 505, 150, 70], eyes: eyes(405, 548, 34, 5),
      fear: L("Dưới gầm giường có hai đốm sáng", "Two lights are glowing under the bed"), truth: L("Robot hút bụi, đang kẹt.", "The robot vacuum. It is stuck."),
      art: `<path d="M345 562q0-26 60-26t60 26z" fill="#e9edf2"/><path d="M345 556h120v10H345z" fill="#8792a3"/><path d="M380 548h50" stroke="#54c7a0" stroke-width="5" stroke-linecap="round"/>` },
    { id: "plant", box: [565, 250, 140, 320], eyes: eyes(634, 372, 22, 4),
      fear: L("Một thứ nhiều tay đang vươn ra", "A thing with many arms is reaching out"), truth: L("Chậu cây cần được tưới nước.", "A potted plant that needs water."),
      art: `<path d="M634 490q-4-80-52-120M634 490q-2-110-32-190M634 490q4-120 26-210M634 490q8-80 56-130M634 490q-20-50-58-50M634 490q26-46 60-46" stroke="#3f8f57" stroke-width="7" fill="none"/><g fill="#58b873"><ellipse cx="584" cy="368" rx="30" ry="13" transform="rotate(38 584 368)"/><ellipse cx="602" cy="300" rx="32" ry="14" transform="rotate(68 602 300)"/><ellipse cx="660" cy="284" rx="32" ry="14" transform="rotate(-72 660 284)"/><ellipse cx="686" cy="362" rx="28" ry="13" transform="rotate(-42 686 362)"/><ellipse cx="582" cy="442" rx="24" ry="11"/><ellipse cx="690" cy="446" rx="22" ry="11"/><ellipse cx="634" cy="374" rx="26" ry="36"/></g><path d="M594 486h80l-12 78h-56z" fill="#d9744f"/><path d="M588 480h92v16h-92z" fill="#eb8c66"/>` },
    { id: "mirror", box: [728, 180, 124, 390], eyes: eyes(790, 302),
      fear: L("Có ai đó đang nhìn thẳng vào bạn", "Somebody is staring right at you"), truth: L("Cái gương. Người đó là bạn.", "The mirror. That somebody is you."),
      art: `<path d="M750 560l20-50M830 560l-20-50" stroke="#a9773f" stroke-width="9" stroke-linecap="round"/><ellipse cx="790" cy="362" rx="60" ry="172" fill="#c99245"/><ellipse cx="790" cy="362" rx="49" ry="160" fill="#a9d3e6"/><path d="M743 410q4-58 47-58t47 58q-2 66-47 110-45-44-47-110z" fill="#f0826e"/><path d="M780 326h20v28q-10 10-20 0z" fill="#e0b48f"/><circle cx="790" cy="300" r="34" fill="#f3cfae"/><path d="M755 300q-2-42 35-42t35 42q-14-20-35-20t-35 20z" fill="#3b2a2a"/><path d="M780 318q10 8 20 0" stroke="#8c4a3a" stroke-width="3" fill="none"/><g fill="#3b2a2a"><circle cx="778" cy="302" r="3.5"/><circle cx="802" cy="302" r="3.5"/></g>` },
    { id: "laundry", box: [868, 350, 124, 220], eyes: eyes(926, 412, 26, 5),
      fear: L("Một con gì đó đang ngồi thu lu", "Something is crouching there"), truth: L("Đống quần áo để mai gấp. Mai nào cũng vậy.", "Laundry to fold tomorrow. Always tomorrow."),
      art: `<path d="M884 470h92v14h-92zM890 484v78M970 484v78M972 380v100" stroke="#8a5a34" stroke-width="9" fill="#a06b3e"/><path d="M878 470q-4-34 22-40 2-46 30-44 28 0 28 40 28 8 22 44z" fill="#6f8fd0"/><path d="M880 470q10-30 48-24 36-6 52 24z" fill="#f4d9df"/><path d="M902 430q24-16 52-2l-6 20q-22-8-42 0z" fill="#f0c36d"/><path d="M962 462q22 20 14 58l-14-4q2-26-14-44z" fill="#e36f6f"/>` },
    { id: "cat", box: [1010, 70, 150, 110], eyes: eyes(1062, 122, 22, 6),
      fear: L("Trên nóc tủ có một đôi mắt", "There is a pair of eyes on top of the wardrobe"), truth: L("Con mèo. Nó thấy bạn hét từ nãy.", "The cat. It saw you scream."),
      art: `<path d="M1040 176q-6-26 4-40l-6-36 18 14h14l18-14-4 36q46-4 52 40z" fill="#f0a04b"/><path d="M1130 172q28-6 22-36" stroke="#f0a04b" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M1096 142l4 16M1110 146l2 14" stroke="#b86a22" stroke-width="5" stroke-linecap="round"/><g fill="#2b1a10"><ellipse cx="1052" cy="122" rx="3" ry="6"/><ellipse cx="1073" cy="122" rx="3" ry="6"/><path d="M1059 131h8l-4 5z"/></g>` }
  ];

  const ROOM = `<path d="M0 0h1200v530H0z" fill="#56668f"/><path d="M0 530h1200v110H0z" fill="#9a6a45"/><path d="M0 522h1200v10H0z" fill="#e8dcc8"/>
    <ellipse cx="390" cy="600" rx="270" ry="26" fill="#b94a4a"/>
    <path d="M225 80h220v250H225z" fill="#efe3cf"/><path d="M237 92h196v226H237z" fill="#1d2b55"/><circle cx="270" cy="128" r="18" fill="#fff2c4"/>`;
  const FRONT = `<path d="M335 92v226M237 205h196" stroke="#efe3cf" stroke-width="7"/><path d="M215 72h240v12H215z" fill="#8a5a34"/>
    <path d="M222 84q34 110 0 250h-12V84zM448 84q-34 110 0 250h12V84z" fill="#d96b6b"/>
    <path d="M206 400h14v164h-14zM546 450h14v114h-14z" fill="#8a5a34"/><path d="M218 462h330v46H218z" fill="#7a4d2b"/><path d="M220 440h326v34H220z" fill="#f5efe4"/><rect x="226" y="412" width="92" height="36" rx="16" fill="#fff"/><path d="M322 432q110-16 226 6v58H322z" fill="#5fa8a0"/>
    <path d="M1000 178h164v384h-164z" fill="#a06b3e"/><path d="M1012 192h66v344h-66zM1086 192h66v344h-66z" fill="#bb8350"/><g fill="#f0c36d"><circle cx="1070" cy="372" r="5"/><circle cx="1094" cy="372" r="5"/></g>`;
  // The branch is outside, so the window frame goes in front of it.
  const room = ROOM + THINGS[1].art + FRONT + THINGS.filter(t => t.id !== "branch").map(t => t.art).join("");

  const SERIES = [
    ["2013", "Outlast", L("Phần đầu tiên, cũng là game đầu tay của studio.", "The first one, and the studio’s first game.")],
    ["2014", "Outlast: Whistleblower", L("Bản mở rộng của phần đầu.", "The expansion to the first game.")],
    ["2017", "Outlast 2", L("Câu chuyện mới, nhân vật mới.", "A new story with new characters.")],
    ["2024", "The Outlast Trials", L("Bản chính thức, chơi một mình hoặc cùng bạn bè.", "The full release, played alone or with friends.")]
  ];

  let box, found, timer, raf, streak = 0;
  const q = s => box.querySelector(s);

  function banner() {
    return `<button type="button" class="ol-banner" data-game="outlast" translate="no"><svg viewBox="0 60 1200 510" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g class="ol-lit">${room}</g><g class="ol-eyes">${THINGS.map(t => t.eyes).join("")}</g></svg>
      <span class="ol-banner-text"><strong>Outlast</strong><span>${L("2 giờ sáng, vừa tắt game. Cái gì ở góc phòng kia?", "2 a.m., game just closed. What is that in the corner?")}</span></span></button>`;
  }

  function show(el) {
    box = el;
    found = new Set();
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    box.innerHTML = `<div class="ol" translate="no">
      <header class="gv-head"><div><h1>Outlast</h1><p>${L("2 giờ sáng. Bạn vừa tắt game, và căn phòng bỗng có bảy vị khách. Soi đèn vào từng cái bóng xem đó là gì.", "2 a.m. You have just closed the game, and the room suddenly has seven guests. Shine the light on each shadow to see what it is.")}</p></div>
        <div class="ol-heart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7-10 13z"/></svg><b data-bpm></b><span>${L("nhịp tim của bạn (đoán thế)", "your heart rate (our guess)")}</span></div></header>
      <div class="ol-room"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
          <defs><radialGradient id="olBeam"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
          <mask id="olMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><circle data-beam r="135" cx="600" cy="60" fill="url(#olBeam)"/></mask></defs>
          <g class="ol-dark">${room}</g>
          <g class="ol-eyes">${THINGS.map(t => `<g data-eyes="${t.id}">${t.eyes}</g>`).join("")}</g>
          <g class="ol-light" mask="url(#olMask)">${room}</g></svg>
        ${THINGS.map((t, i) => `<button type="button" data-ol="look" data-i="${i}" aria-label="${t.fear}" style="left:${t.box[0] / W * 100}%;top:${t.box[1] / H * 100}%;width:${t.box[2] / W * 100}%;height:${t.box[3] / H * 100}%"></button>`).join("")}</div>
      <div class="ol-say"><p role="status" data-say></p><button type="button" class="gv-main" data-ol="lamp"></button></div>
      <ol class="ol-list">${THINGS.map((t, i) => `<li data-row="${i}"><span>${t.fear}</span><b>?</b></li>`).join("")}</ol>

      <section class="panel ol-breath"><div><h2>${L("Nín thở", "Hold your breath")}</h2>
          <p>${L("Có tiếng bước chân ngoài hành lang. Giữ nút khi cái bóng đi qua khe cửa, thả ra khi nó đã đi khỏi. Hơi của bạn chỉ đủ khoảng bốn giây, nên đừng nín sớm quá.", "There are footsteps in the hallway. Hold the button while the shadow passes the gap under the door, and let go once it has left. You only have about four seconds of breath, so do not start too early.")}</p>
          <div class="ol-air" aria-hidden="true"><i data-air></i></div>
          <div class="ol-keys"><button type="button" class="gv-main" data-ol="start">${L("Nghe ngóng", "Listen")}</button><button type="button" class="ol-hold" data-hold disabled>${L("Giữ để nín thở", "Hold to stop breathing")}</button></div>
          <p class="ol-result" role="status" data-result></p></div>
        <svg viewBox="0 0 320 300" aria-hidden="true"><path d="M0 0h320v300H0z" fill="#0b0d16"/><path d="M70 20h180v246H70z" fill="#1c1a26"/><path d="M84 34h152v96H84zM84 144h152v108H84z" fill="#252230"/><circle cx="232" cy="150" r="7" fill="#c99245"/><path d="M70 266h180v9H70z" fill="#ffd98a"/><path d="M70 275h180l44 25H26z" fill="#ffd98a" opacity=".16"/>
          <g data-walker transform="translate(-90)"><path d="M0 266h26v9H0zM42 266h26v9H42z" fill="#0b0d16"/></g><path d="M0 260h70v20H0zM250 260h70v20h-70z" fill="#0b0d16"/></svg></section>

      <section class="ol-about"><h2>${L("Còn Outlast là gì?", "So what is Outlast?")}</h2>
        <p>${L("Loạt game kinh dị sinh tồn góc nhìn thứ nhất của Red Barrels, một studio ở Montréal. Hai phần chính nổi tiếng vì gần như không cho bạn đánh trả: gặp nguy hiểm thì chỉ có chạy hoặc trốn.", "A first-person survival horror series by Red Barrels, a studio in Montréal. The two main games are known for giving you almost no way to fight back: when there is danger, you run or you hide.")}</p>
        <ol>${SERIES.map(s => `<li><b>${s[0]}</b><strong>${s[1]}</strong><span>${s[2]}</span></li>`).join("")}</ol>
        <p class="ol-small">${L("Căn phòng và hai trò chơi nhỏ ở trên là tranh tưởng tượng vẽ riêng cho trang này, không phải hình ảnh trong game.", "The room and the two small games above are imaginary and were made for this site. They are not pictures from the game.")}</p></section></div>`;
    light(600, 60);
    tell();
    hold();
    const area = q(".ol-room");
    area.addEventListener("pointermove", e => { const b = area.getBoundingClientRect(); light((e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H); });
    // Resting the light on something for a moment is enough to recognise it.
    area.addEventListener("pointerover", e => { clearTimeout(timer); const b = e.target.closest("[data-i]"); if (b && e.pointerType === "mouse") timer = setTimeout(() => look(+b.dataset.i), 450); });
    area.addEventListener("pointerleave", () => clearTimeout(timer));
    area.addEventListener("focusin", e => { if (e.target.matches("[data-i]:focus-visible")) aim(+e.target.dataset.i); });
    box.firstElementChild.addEventListener("click", e => {
      const b = e.target.closest("[data-ol]");
      if (!b) return;
      if (b.dataset.ol === "look") { aim(+b.dataset.i); look(+b.dataset.i); }
      else if (b.dataset.ol === "start") listen();
      else if (found.size === THINGS.length) { found.clear(); light(600, 60); tell(); }
      else { THINGS.forEach((t, i) => found.add(i)); tell(); }
    });
  }

  function light(x, y) { const c = q("[data-beam]"); c.setAttribute("cx", x.toFixed(0)); c.setAttribute("cy", y.toFixed(0)); }
  function aim(i) { const b = THINGS[i].box; light(b[0] + b[2] / 2, b[1] + Math.min(b[3] / 2, 130)); }
  function look(i) { if (!box.contains(q("[data-say]")) || found.size === THINGS.length) return; found.add(i); tell(THINGS[i]); }

  function tell(last) {
    const all = found.size === THINGS.length, bpm = 158 - found.size * 12;
    q(".ol-room").classList.toggle("on", all);
    THINGS.forEach((t, i) => {
      const seen = found.has(i), row = q(`[data-row="${i}"]`);
      q(`[data-eyes="${t.id}"]`).classList.toggle("gone", seen);
      q(`[data-i="${i}"]`).setAttribute("aria-label", seen ? t.truth : t.fear);
      row.classList.toggle("seen", seen);
      row.lastElementChild.textContent = seen ? t.truth : "?";
    });
    q("[data-bpm]").textContent = bpm;
    q(".ol-heart").style.setProperty("--beat", (60 / bpm).toFixed(2) + "s");
    q("[data-say]").textContent = (last ? last.truth + " " : "") + (all ? L("Cả phòng sáng rồi. Không có ai cả. Ngủ ngon nhé.", "The lights are on. Nobody is here. Sleep well.") : last ? L(`Còn ${THINGS.length - found.size} cái bóng.`, `${THINGS.length - found.size} to go.`) : L("Di chuột để soi đèn, hoặc chạm vào một cái bóng.", "Move the mouse to shine the light, or tap a shadow."));
    q('[data-ol="lamp"]').textContent = all ? L("Tắt đèn lại", "Lights off again") : L("Sợ quá, bật đèn", "Too scary, lights on");
  }

  /* ---------- Hold your breath ---------- */

  let holding = false;

  function hold() {
    const b = q("[data-hold]"), set = on => { holding = on && !b.disabled; b.classList.toggle("down", holding); };
    holding = false;
    b.addEventListener("pointerdown", e => { b.setPointerCapture(e.pointerId); set(true); });
    ["pointerup", "pointercancel", "blur"].forEach(n => b.addEventListener(n, () => set(false)));
    b.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); set(true); } });
    b.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); set(false); } });
    b.addEventListener("contextmenu", e => e.preventDefault());
  }

  function listen() {
    const start = q('[data-ol="start"]'), b = q("[data-hold]"), walker = q("[data-walker]"), bar = q("[data-air]"), result = q("[data-result]");
    const arrive = 1.8 + Math.random() * 2.6, stay = 2.3 + Math.random() * 0.9, left = Math.random() < 0.5;
    let t = 0, air = 1, bare = 0, before = performance.now();
    cancelAnimationFrame(raf);
    start.disabled = true;
    b.disabled = false;
    b.focus({ preventScroll: true });
    result.textContent = L("Suỵt… có tiếng bước chân.", "Shh… footsteps.");
    const end = (won, text) => {
      streak = won ? streak + 1 : 0;
      holding = false;
      b.classList.remove("down");
      b.disabled = true;
      start.disabled = false;
      start.textContent = L("Nghe lại", "Listen again");
      start.focus({ preventScroll: true });
      result.textContent = text + (streak > 1 ? " " + L(`${streak} lần liên tiếp.`, `${streak} in a row.`) : "");
    };
    const step = now => {
      if (!b.isConnected || !b.offsetParent) { start.disabled = false; b.disabled = true; holding = false; return; }
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;
      t += dt;
      air = Math.max(0, Math.min(1, air + (holding ? -dt / 4.2 : dt / 6)));
      if (!air) { holding = false; b.classList.remove("down"); }
      bar.style.transform = `scaleX(${air})`;
      const way = (t - arrive) / stay, here = way > 0 && way < 1;
      walker.setAttribute("transform", `translate(${(left ? 2 + way * 248 : 250 - way * 248).toFixed(1)})`);
      if (here && !holding) bare += dt;
      if (!air && here) return end(false, L("Hết hơi. Bạn thở phì một tiếng, ngoài kia có người cười.", "Out of breath. You gasp, and someone outside laughs."));
      if (bare > 0.45) return end(false, L("Nó nghe thấy rồi. May mà chỉ là người nhà đi lấy nước.", "It heard you. Luckily it is only family getting a glass of water."));
      if (way >= 1.05) return end(true, L("Nó đi rồi. Thở ra đi.", "It is gone. Breathe out."));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  return { show, banner };
})();
