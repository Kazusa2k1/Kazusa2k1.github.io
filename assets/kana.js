// The Arima Kana view of Interests > Characters (styles in kana.css). interests.html calls Kana.show(element).
// Real pictures only, and only ones the site already had: her character picture and the covers of volumes 4 and 11.
// The figures of the room are left out because their pictures there are drawn. Nothing here draws her.
window.Kana = (function () {
  const L = I18N.pick;

  // Only uploads of the anime's own channel, youtube.com/@anime_oshinoko, shown with YouTube's player.
  const VIDEOS = [
    { id: "c7E-tgmFuzw", when: "10/2024", name: "POP IN 2", note: L("Video ca nhạc của B-Komachi, bản ngắn.", "B-Komachi’s music video, short version.") },
    { id: "S-UmqvA7uR8", when: "06/2023", name: "STAR☆T☆RAIN", note: L("Bài hát trong tập 11, sân khấu của B-Komachi mới.", "The song from episode 11, with the new B-Komachi on stage.") },
    { id: "5B-ZPcq8KxQ", when: "01/2026", name: "Bのリベンジ", note: L("Bài hát trong tập 25, mở đầu mùa 3.", "The song from episode 25, the start of season 3.") },
    { id: "GKvBR7tR-Kk", when: "05/2024", name: L("Trailer mùa 2", "Season 2 trailer"), note: L("Mùa có vở kịch Tokyo Blade.", "The season of the stage play Tokyo Blade.") },
    { id: "VxWKf6uxMVk", when: "10/2024", name: "Han Megumi", note: L("Người lồng tiếng Kana nhảy POP IN 2.", "The voice of Kana dances to POP IN 2.") },
    { id: "mu9aBlJNyeU", when: "04/2025", name: L("STAR☆T☆RAIN trực tiếp", "STAR☆T☆RAIN live"), note: L("Dàn diễn viên lồng tiếng hát ở buổi gặp fan năm 2025.", "The voice cast sings at the 2025 fan event.") }
  ];
  const COVERS = [
    { id: "oshi-4", n: 4, side: "day", name: L("Tập 4, bìa trắng", "Volume 4, the white one"), note: L("Mũ nồi xanh, găng vàng, một ngón tay đặt lên môi.", "A blue beret, yellow gloves and a finger on her lips.") },
    { id: "oshi-11", n: 11, side: "night", name: L("Tập 11, bìa đen", "Volume 11, the black one"), note: L("Hoa trên tóc, băng trắng quấn tay, váy tan vào nền tối.", "Flowers in her hair, white ribbon around her arms, a dress fading into the dark.") }
  ];
  const HIDE = 3, GOAL = 10;

  let root, playing = 0, start = 0, frame = 0, best = null;
  const q = s => root.querySelector(s);
  const seconds = n => n.toLocaleString(I18N.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function show(el) {
    root = el;
    if (!root.firstChild) draw();
  }

  function draw() {
    root.innerHTML = `<div class="kn" translate="no">
      <header class="kn-hero">
        <div class="kn-who">
          <p class="kn-from">Oshi no Ko</p>
          <h1>Arima Kana</h1>
          <p class="kn-lead">${L("Nhân vật mình chấm điểm cao nhất trong cả bộ sưu tập.", "The character I rate highest in the whole collection.")}</p>
          <p class="kn-score"><b>${overallScore(getCharacter("kana-arima"))}</b><span>/100</span></p>
          <dl>
            <div><dt>${L("Nghề", "Job")}</dt><dd>${L("Diễn viên từ nhỏ, rồi thêm idol của B-Komachi", "An actress since childhood, then also an idol in B-Komachi")}</dd></div>
            <div><dt>${L("Trường", "School")}</dt><dd>${L("Năm hai khoa nghệ thuật, trường Yoto", "Second year of the performing arts course, Yoto High")}</dd></div>
            <div><dt>${L("Giọng nói", "Voice")}</dt><dd>Han Megumi</dd></div>
          </dl>
        </div>
        <img src="assets/codex/cover-030.webp" width="500" height="750" alt="${L("Arima Kana đội mũ nồi xanh đậm, áo khoác xanh viền vàng và nơ hồng, một tay chống hông", "Arima Kana in a navy beret, a navy jacket with gold trim and a pink bow, one hand on her hip")}">
        <p class="kn-native" lang="ja" aria-hidden="true">有馬かな</p>
      </header>

      <section class="kn-ten" aria-labelledby="knTen">
        <div>
          <h2 id="knTen">${L("Mười giây", "Ten seconds")}</h2>
          <p>${L("Hồi nhỏ, Kana nổi tiếng vì khóc được trong vòng mười giây. Bạn đếm mười giây chuẩn đến đâu? Đồng hồ sẽ tắt sau ba giây.", "As a child, Kana was famous for being able to cry within ten seconds. How well can you count ten? The clock goes dark after three.")}</p>
        </div>
        <div class="kn-clock">
          <output data-time aria-live="off">${seconds(0)}</output>
          <button type="button" data-kn="time">${L("Bắt đầu", "Start")}</button>
          <p data-said role="status">${L("Bấm lần nữa khi bạn nghĩ đã đủ mười giây.", "Press again when you think ten seconds are up.")}</p>
        </div>
      </section>

      <section class="kn-covers" aria-label="${L("Hai bìa truyện có Kana", "The two covers with Kana")}">
        ${COVERS.map(c => `<figure class="${c.side}">
          <a href="room.html#${c.id}"><img src="assets/room/covers/${c.id}.webp" loading="lazy" alt="${L(`Bìa Oshi no Ko tập ${c.n}, vẽ Arima Kana. Xem trên kệ.`, `Cover of Oshi no Ko volume ${c.n}, showing Arima Kana. See it on the shelf.`)}"></a>
          <figcaption><h2>${c.name}</h2><p>${c.note}</p></figcaption>
        </figure>`).join("")}
      </section>
      <p class="kn-under">${L("Cả hai là bản tiếng Nhật mình đang giữ, trên kệ trong", "Both are Japanese copies I own, on the shelf in")} <a href="room.html#oshi-4">${L("căn phòng", "my room")}</a>${L(", cùng năm figure của Kana, trong đó có", ", together with five figures of Kana, including")} <a href="room.html#kana-idol">${L("bản idol Tuấn Minh tặng", "the idol one, a gift from Tuấn Minh")}</a>.</p>

      <section class="kn-stage" aria-labelledby="knStage">
        <h2 id="knStage">${L("Kana trên màn ảnh", "Kana on screen")}</h2>
        <div class="kn-screen">
          <div data-screen></div>
          <ul>${VIDEOS.map((v, i) => `<li><button type="button" data-kn="video" data-i="${i}"><b>${v.name}</b><span>${v.note}</span><time>${v.when}</time></button></li>`).join("")}</ul>
        </div>
      </section>

      <footer class="kn-foot">
        <p>${L("Xem tiếp:", "More:")} <button type="button" data-kn="profile">${L("hồ sơ của Kana", "Kana’s profile")}</button> <a href="interests.html#anime/mal-52034" data-kn="anime">Anime</a> <a href="interests.html#manga/mal-manga-126146" data-kn="manga">Manga</a></p>
        <p>${L("Nhân vật và tranh thuộc về Akasaka Aka, Yokoyari Mengo, Shueisha và nhóm sản xuất anime. Ảnh nhân vật lấy từ", "The character and pictures belong to Aka Akasaka, Mengo Yokoyari, Shueisha and the anime’s production committee. Character picture from")} <a href="https://ichigoproduction.com/Season1/chara/kana.html" target="_blank" rel="noreferrer">${L("trang chính thức của anime", "the anime’s official site")}</a>${L(", video phát từ", "; videos play from")} <a href="https://www.youtube.com/@anime_oshinoko" target="_blank" rel="noreferrer">${L("kênh YouTube chính thức", "its official YouTube channel")}</a>.</p>
      </footer>
    </div>`;
    root.addEventListener("click", click);
    play(0);
  }

  function click(e) {
    const b = e.target.closest("[data-kn]");
    if (!b) return;
    const what = b.dataset.kn;
    if (what === "time") start ? stop() : go();
    else if (what === "video") play(+b.dataset.i);
    else if (what === "profile") openDetail("kana-arima", true, true);
    else {
      e.preventDefault();
      setView(what);
      if (what === "anime") favoriteAnime.open("mal-52034"); else favoriteReading.open("mal-manga-126146");
    }
  }

  function play(i) {
    playing = i;
    const v = VIDEOS[i];
    q("[data-screen]").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0" title="${L("Video chính thức: ", "Official video: ") + v.name}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noreferrer">${L("Không xem được? Mở trên YouTube", "Not playing? Open it on YouTube")}</a>`;
    root.querySelectorAll('[data-kn="video"]').forEach((b, n) => b.setAttribute("aria-pressed", n === playing));
  }

  /* ---------- Ten seconds ---------- */

  function go() {
    start = performance.now();
    q('[data-kn="time"]').textContent = L("Đủ rồi!", "Now!");
    q("[data-said]").textContent = L("Đang đếm…", "Counting…");
    tick();
  }

  function tick() {
    const t = (performance.now() - start) / 1000, out = q("[data-time]");
    if (root.hidden || t > 60) return reset();
    out.classList.toggle("dark", t > HIDE);
    out.textContent = t > HIDE ? "?" : seconds(t);
    frame = requestAnimationFrame(tick);
  }

  function reset() {
    cancelAnimationFrame(frame);
    start = 0;
    q("[data-time]").classList.remove("dark");
    q("[data-time]").textContent = seconds(0);
    q('[data-kn="time"]').textContent = L("Bắt đầu", "Start");
    q("[data-said]").textContent = L("Bấm lần nữa khi bạn nghĩ đã đủ mười giây.", "Press again when you think ten seconds are up.");
  }

  function stop() {
    const t = (performance.now() - start) / 1000, off = Math.abs(t - GOAL);
    reset();
    best = best === null ? off : Math.min(best, off);
    q("[data-time]").textContent = seconds(t);
    q('[data-kn="time"]').textContent = L("Thử lại", "Try again");
    const gap = seconds(off);
    q("[data-said]").textContent = (off < 0.1 ? L("Chuẩn như sao nhí.", "As exact as a child star.")
      : t < GOAL ? L(`Sớm ${gap} giây.`, `${gap} seconds early.`) : L(`Trễ ${gap} giây.`, `${gap} seconds late.`))
      + " " + L(`Lần gần nhất với mười: lệch ${seconds(best)} giây.`, `Your closest so far: ${seconds(best)} seconds off.`);
  }

  return { show };
})();
