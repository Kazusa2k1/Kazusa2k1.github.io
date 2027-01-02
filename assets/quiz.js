// Quiz page: ten questions about Minh, drawn at random from QUESTIONS in every round. Every right answer walks the visitor closer to Minh's room.
// Every text is written twice, side by side: L("Tiếng Việt", "English").
(function () {
  var L = I18N.pick, box = document.getElementById("quiz");
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.from(box.querySelectorAll(s)); }

  /* ---------- Data ---------- */

  // q: question, a: answers with the right one first (they are shuffled on screen), why: said afterwards,
  // go: [page, its name], photo: an id from photos.js, shown after the answer.
  // The order here does not matter, and no question should give away the answer to another: any two can meet in a round.
  // Every answer can be found on the site: when a page changes, change it here too.
  var QUESTIONS = [
    { q: L("Mình là fan đội bóng nào?", "Which football club do I support?"), a: ["Manchester United", "Real Madrid", "Juventus", "Barcelona"],
      why: L("Quỷ đỏ, và Cristiano Ronaldo là cầu thủ mình thích nhất.", "The Red Devils, and Cristiano Ronaldo is my favorite player."), go: ["interests.html#sports/manchester-united", L("Sở thích", "Interests")] },
    { q: L("Bộ anime đầu tiên mình xem, trước cả khi biết từ “anime”, là bộ nào?", "Which anime did I watch first, before I even knew the word “anime”?"), a: [L("Thám tử lừng danh Conan", "Detective Conan"), "Naruto", "Dragon Ball", "Death Note"],
      why: L("Hồi lớp 6, mình xem khoảng một trăm tập Conan cùng em gái.", "In 6th grade I watched about a hundred episodes of Conan with my little sister."), go: ["interests/anime.html", L("bài viết về anime", "my anime story")] },
    { q: L("Mình học cấp 3 ở bang nào của Mỹ?", "In which US state did I go to high school?"), a: ["Arizona", "Texas", "Ohio", "California"],
      why: L("Trường Orme ở Mayer, Arizona, nằm giữa một trang trại.", "The Orme School in Mayer, Arizona, in the middle of a ranch."), go: ["education.html", L("Học vấn", "Education")], photo: "orme-1" },
    { q: L("Trước khi sang Mỹ, mình học ở trường Chu Văn An bao lâu?", "How long was I at Chu Văn An before leaving for the US?"), a: [L("Một kỳ", "One term"), L("Một năm", "One year"), L("Hai năm", "Two years"), L("Ba năm", "Three years")],
      why: L("Đúng một kỳ đầu lớp 10, năm 2016.", "Just the first term of 10th grade, in 2016."), go: ["education.html", L("Học vấn", "Education")], photo: "chu-van-an" },
    { q: L("Ai từng ở chung phòng với mình ở Orme?", "Who was my roommate at Orme?"), a: ["Brian Vu", "Rosie", "Tuấn Minh", "Dzung"],
      why: L("Tụi mình ở chung một năm và coi nhau như anh em.", "We shared a room for a year, like brothers."), go: ["acqua.html#brian", L("chuyện của Brian", "Brian’s story")], photo: "brian-orme" },
    { q: L("Trong bốn người này, mình quen ai lâu nhất?", "Which of these four have I known the longest?"), a: ["Mai Phạm", "Tuấn Minh", "Brian Vu", "BSIcewolf"],
      why: L("Mình quen Mai Phạm từ năm 2011.", "I have known Mai Phạm since 2011."), go: ["acqua.html", L("Người quen", "Acquaintances")] },
    { q: L("Chuyến bay đầu tiên trong nhật ký bay, năm 2014, đưa mình tới đâu?", "Where did the first flight in my log take me, in 2014?"), a: [L("Moskva", "Moscow"), "Singapore", "Tokyo", L("Thượng Hải", "Shanghai")],
      why: L("Một tuần ở Moskva, tháng 6/2014.", "A week in Moscow, in June 2014."), go: ["destinations.html", L("Điểm đến", "Destinations")] },
    { q: L("Tháng 7/2026, mình chụp ảnh trước công trình nào?", "Which landmark was I standing in front of in July 2026?"), a: [L("Tháp đôi Petronas", "The Petronas Towers"), "Marina Bay Sands", "Tokyo Skytree", L("Tháp Thượng Hải", "Shanghai Tower")],
      why: L("Bốn ngày ở Kuala Lumpur, Malaysia.", "Four days in Kuala Lumpur, Malaysia."), go: ["destinations.html#stays", L("Điểm đến", "Destinations")], photo: "malaysia" },
    { q: L("Visual novel nào đứng số 1 trong danh sách của mình?", "Which visual novel is number 1 on my list?"), a: ["White Album 2", "Mahoutsukai no Yoru", "G-senjou no Maou", "Tsukihime"],
      why: L("White Album 2, mình đọc xong chỉ trong 5 ngày hồi tháng 2/2020.", "White Album 2, which I finished in just five days in February 2020."), go: ["interests.html#visual-novels", L("Sở thích", "Interests")] },
    { q: L("Hiện tại mình làm nghề gì?", "What is my job now?"), a: ["Business Analyst", "Digital Marketing", L("Lập trình viên", "Developer"), L("Dựng phim", "Video editor")],
      why: L("Mình làm Business Analyst ở Sun Group từ tháng 7/2026.", "I have been a Business Analyst at Sun Group since July 2026."), go: ["work.html", L("Công việc", "Work")], photo: "sun-group" },
    { q: L("Mình học tiểu học ở trường nào?", "Which primary school did I go to?"), a: ["Đoàn Thị Điểm", "Giảng Võ", "Kim Liên", "Thành Công"],
      why: L("Trường ở Mỹ Đình, Hà Nội, mang tên nữ sĩ Đoàn Thị Điểm.", "It is in Mỹ Đình, Hanoi, and is named after the poet Đoàn Thị Điểm."), go: ["education.html", L("Học vấn", "Education")] },
    { q: L("Miami University, nơi mình học kỳ mùa thu 2019, nằm ở bang nào?", "Miami University, where I spent the fall of 2019, is in which state?"), a: ["Ohio", "Florida", "New York", "Illinois"],
      why: L("Tên là Miami nhưng trường ở Oxford, Ohio, không phải Florida.", "It is called Miami, but it is in Oxford, Ohio, not in Florida."), go: ["education.html", L("Học vấn", "Education")] },
    { q: L("Mình tốt nghiệp RMIT năm nào?", "In which year did I graduate from RMIT?"), a: ["2025", "2021", "2023", "2024"],
      why: L("Mình nghỉ một thời gian để đi làm, quay lại học năm 2023 và tốt nghiệp năm 2025.", "I took some time off to work, went back in 2023 and graduated in 2025."), go: ["education.html", L("Học vấn", "Education")] },
    { q: L("Công việc đầu tiên trên trang Công việc của mình là ở đâu?", "Where was the first job on my Work page?"), a: [L("Chứng khoán Tân Việt", "Tan Viet Securities"), "Kolia Phan", L("Hội đồng Công trình Xanh Việt Nam", "Vietnam Green Building Council"), "Copenhagen Infrastructure Services"],
      why: L("Mình làm R&amp;D ở Tân Việt từ tháng 5/2021 tới tháng 11/2022.", "I worked in R&amp;D at Tan Viet from May 2021 to November 2022."), go: ["work.html", L("Công việc", "Work")] },
    { q: L("Hồi thực tập ở CIS, mình được tìm hiểu về lĩnh vực nào?", "Which field did I learn about as an intern at CIS?"), a: [L("Năng lượng tái tạo", "Renewable energy"), L("Hàng không", "Aviation"), L("Ngân hàng", "Banking"), L("Thời trang", "Fashion")],
      why: L("CIS là Copenhagen Infrastructure Services, mình thực tập ở đó từ tháng 11/2024 tới tháng 1/2025.", "CIS is Copenhagen Infrastructure Services. I was there from November 2024 to January 2025."), go: ["work.html", L("Công việc", "Work")], photo: "cis-2" },
    { q: L("Tháng 9/2025, mình đi du lịch ở đâu?", "Where did I travel in September 2025?"), a: ["Tokyo", "Seoul", "Bangkok", "Singapore"],
      why: L("Năm ngày ở Tokyo và Yokohama, từ 31/8 tới 4/9/2025.", "Five days in Tokyo and Yokohama, from 31 August to 4 September 2025."), go: ["destinations.html#japan", L("Điểm đến", "Destinations")] },
    { q: L("Chuyến Trung Quốc tháng 7/2025, mình tới Thượng Hải, Hàng Châu và nơi nào nữa?", "In July 2025 I went to Shanghai, Hangzhou and which other place in China?"), a: [L("Ô Trấn", "Wuzhen"), L("Bắc Kinh", "Beijing"), L("Tô Châu", "Suzhou"), L("Nam Kinh", "Nanjing")],
      why: L("Ba nơi trong năm ngày, từ 15 tới 19/7/2025.", "Three places in five days, from 15 to 19 July 2025."), go: ["destinations.html#stays", L("Điểm đến", "Destinations")] },
    { q: L("Kỳ nghỉ xuân 2019, mình ở thành phố nào của Mỹ hai tuần?", "In which US city did I spend two weeks of spring break in 2019?"), a: ["Los Angeles", "San Francisco", "Seattle", "Boston"],
      why: L("Hai tuần ở Los Angeles. Cũng năm đó mình còn tới Las Vegas và Chicago.", "Two weeks in Los Angeles. I also went to Las Vegas and Chicago that year."), go: ["destinations.html#stays", L("Điểm đến", "Destinations")] },
    { q: L("Hòn đảo nào nằm trong danh sách những nơi mình muốn tới?", "Which island is on my travel wishlist?"), a: ["Madeira", "Bali", "Jeju", "Santorini"],
      why: L("Madeira của Bồ Đào Nha, nơi Cristiano Ronaldo sinh ra.", "Madeira, in Portugal, where Cristiano Ronaldo was born."), go: ["destinations.html#wishlist/fnc", L("Điểm đến", "Destinations")] },
    { q: L("Mình quen BSIcewolf trong hoàn cảnh nào?", "How did I meet BSIcewolf?"), a: [L("Đang chơi Genshin ở hành lang RMIT", "Playing Genshin in a corridor at RMIT"), L("Học chung một lớp", "In the same class"), L("Làm chung một công ty", "At the same company"), L("Trên một chuyến bay", "On a flight")],
      why: L("Năm 2023, cậu ấy thấy mình đang chơi nên sà lại xem.", "In 2023 he saw me playing and came over to watch."), go: ["acqua.html#bsicewolf", L("chuyện của BSIcewolf", "BSIcewolf’s story")] },
    { q: L("Mình từng giao cho BSIcewolf quay hộ nhân vật Genshin nào?", "Which Genshin character did I let BSIcewolf roll for?"), a: ["Shenhe", "Ganyu", "Keqing", "Furina"],
      why: L("Tiếc là tụi mình không quay ra.", "Unfortunately, we didn’t get her."), go: ["acqua.html#bsicewolf", L("chuyện của BSIcewolf", "BSIcewolf’s story")] },
    { q: L("Rời Orme, Brian chuyển tới bang nào?", "Which state did Brian move to after Orme?"), a: ["Texas", "Nevada", "Washington", "Florida"],
      why: L("Brian về Texas cùng gia đình, và có kỳ nghỉ mình sang thăm.", "Brian moved to Texas with his family, and I visited him during breaks."), go: ["acqua.html#brian", L("chuyện của Brian", "Brian’s story")], photo: "brian-1" },
    { q: L("Bố mình dạy và nghiên cứu ngành gì?", "What does my dad teach and research?"), a: [L("Kinh tế học", "Economics"), L("Vật lý", "Physics"), L("Lịch sử", "History"), L("Y khoa", "Medicine")],
      why: L("Bố dạy ở Đại học Kinh tế Quốc dân và là chủ biên giáo trình Nguyên lý kinh tế vĩ mô.", "He teaches at the National Economics University and is the lead editor of a macroeconomics textbook."), go: ["acqua.html#family", L("Gia đình", "Family")] },
    { q: L("Em gái mình học ngành gì?", "What does my sister study?"), a: [L("Luật", "Law"), L("Kiến trúc", "Architecture"), L("Thiết kế", "Design"), L("Dược", "Pharmacy")],
      why: L("Em mình học Đại học Luật Hà Nội.", "She studies at Hanoi Law University."), go: ["acqua.html#family", L("Gia đình", "Family")] },
    { q: L("Mình bắt đầu chơi Genshin Impact từ khi nào?", "When did I start playing Genshin Impact?"), a: [L("Đầu năm 2021", "Early 2021"), L("Cuối năm 2019", "Late 2019"), L("Giữa năm 2022", "Mid-2022"), L("Cuối năm 2023", "Late 2023")],
      why: L("Mình vốn hay tránh những thứ quá đại chúng, nhưng không cưỡng lại được một thế giới mở.", "I tend to avoid anything too mainstream, but I couldn’t resist an open world."), go: ["interests/games.html", L("bài viết về game", "my games story")] },
    { q: L("Xem xong loạt anime Fate, lần đầu tiên mình thật sự muốn chơi một game. Đó là game nào?", "After the Fate anime, I really wanted to play a game for the first time. Which one?"), a: ["Fate/Grand Order", "PES 2021", "Honkai Impact 3", "Outlast"],
      why: L("Cốt truyện FGO cuốn mình vào hoàn toàn.", "The story of FGO had me completely hooked."), go: ["interests/games.html", L("bài viết về game", "my games story")] },
    { q: L("Hồi nhỏ, tối thứ Sáu hai bố con mình hay ngóng bảng xếp hạng âm nhạc nào?", "Which music chart did my dad and I look forward to on Friday nights?"), a: ["WE10", "Billboard Hot 100", "Oricon", "Làn Sóng Xanh"],
      why: L("Mình còn vào tận trang web để bình chọn cho bài mình thích.", "I even went to its website to vote for my favorite songs."), go: ["interests/music.html", L("bài viết về âm nhạc", "my music story")] },
    { q: L("Mình chấm điểm cao nhất cho nhân vật nào?", "Which character did I give my highest rating?"), a: ["Arima Kana", "Makima", "Columbina", "Alice Kuonji"],
      why: L("Arima Kana được 96/100, hơn Columbina và Alice Kuonji đúng một điểm.", "Arima Kana has 96 out of 100, just one point above Columbina and Alice Kuonji."), go: ["interests.html#kana", L("màn hình Arima Kana", "the Arima Kana page")] },
    { q: L("Manga nào đứng số 1 trong danh sách của mình?", "Which manga is number 1 on my list?"), a: ["Three Days of Happiness", "ReLIFE", "Kaguya-sama", "Frieren"],
      why: L("Chuyện một chàng trai bán tuổi thọ của mình, mỗi năm lấy một vạn yên.", "The story of a young man who sells his remaining years for 10,000 yen each."), go: ["interests.html#manga/mal-manga-100448", L("Sở thích", "Interests")] },
    { q: L("Tay đua mô tô nào có mặt ở mục Thể thao của mình?", "Which motorcycle racer is in my Sports collection?"), a: ["Valentino Rossi", "Marc Márquez", "Jorge Lorenzo", "Casey Stoner"],
      why: L("Ở đó còn có Lewis Hamilton, Faker và T1.", "Lewis Hamilton, Faker and T1 are there too."), go: ["interests.html#sports/valentino-rossi", L("Sở thích", "Interests")] }
  ];
  var ROUND = 10;   // questions in one round

  // Right answers needed, name, what it means
  var LEVELS = [
    [0, L("Người lạ", "Stranger"), L("Chào bạn, mình là Minh! Dạo một vòng trang web rồi quay lại nhé.", "Hello, I’m Minh! Have a look around the site, then come back.")],
    [4, L("Người quen", "Acquaintance"), L("Gặp ngoài đường là mình sẽ gật đầu chào.", "We would nod at each other in the street.")],
    [6, L("Bạn cùng lớp", "Classmate"), L("Chắc chắn bạn từng ngồi gần bàn mình.", "You must have sat near my desk.")],
    [8, L("Bạn thân", "Close friend"), L("Bạn biết nhiều thật đấy. Đi ăn thôi!", "You really know a lot. Let’s go and eat!")],
    [10, L("Bạn cùng phòng", "Roommate"), L("Mười trên mười. Brian, có phải cậu đấy không?", "Ten out of ten. Brian, is that you?")]
  ];

  /* ---------- Picture: a road that ends at Minh's room ---------- */

  function person(shirt, more) {
    return '<path d="M-9 0V-34M9 0V-34" stroke="#23233a" stroke-width="11" stroke-linecap="round"/><path d="M-19 -34V-66Q-19 -82 0 -82T19 -66V-34z" fill="' + shirt + '"/><circle cy="-98" r="18" fill="#f0c9a0"/><path d="M-18 -98A18 18 0 0 1 18 -100Q4 -110 -18 -98z" fill="#1d1d24"/>' + more;
  }
  var you = '<svg class="qz-you" viewBox="-40 -130 80 135" aria-hidden="true"><g class="qz-hop">' + person("#3b8fc6", '<rect x="-30" y="-74" width="14" height="32" rx="6" fill="#f0c36d"/>') + "</g></svg>";
  var room = '<svg class="qz-room" viewBox="0 0 300 230" aria-hidden="true"><path d="M0 84L150 6L300 84z" fill="#5b2a1c"/><rect x="16" y="80" width="268" height="150" fill="#f3dfb4"/><rect x="16" y="222" width="268" height="8" fill="#8a5330"/>' +
    '<g class="qz-light"><path d="M118 80v6" stroke="#5b2a1c" stroke-width="3"/><path d="M98 100q20-30 40 0z" fill="#d0212f"/><path d="M98 100L66 222H170L138 100z" fill="#ffe9a8" opacity="0.55"/></g>' +
    '<rect x="30" y="100" width="44" height="54" fill="#1c0808"/><text x="52" y="135" text-anchor="middle" font-size="22" font-weight="800" fill="#e61e2a">T1</text>' +
    // Bunk bed: two beds, two roommates
    '<path d="M182 100V222M276 100V222" stroke="#6b3f1f" stroke-width="8"/><rect x="182" y="134" width="94" height="10" fill="#8a5330"/><rect x="182" y="196" width="94" height="10" fill="#8a5330"/><rect x="188" y="120" width="84" height="14" rx="5" fill="#3b8fc6"/><rect x="188" y="182" width="84" height="14" rx="5" fill="#b3122b"/><rect x="250" y="114" width="22" height="12" rx="5" fill="#fff"/><rect x="250" y="176" width="22" height="12" rx="5" fill="#fff"/>' +
    '<g transform="translate(118 222)"><g class="qz-minh">' + person("#d0212f", '<g fill="none" stroke="#1d1d24" stroke-width="2.500"><rect x="-13" y="-102" width="11" height="8" rx="2"/><rect x="2" y="-102" width="11" height="8" rx="2"/><path d="M-2 -98h4"/></g>') + "</g></g></svg>";

  function button(action, value, text, cls) { return '<button type="button" data-qz="' + action + '" data-value="' + value + '" class="' + cls + '">' + text + "</button>"; }

  box.innerHTML = '<section class="qz-hero"><div class="wrap"><h1>' + L("Bạn hiểu mình tới đâu?", "How well do you know me?") + '</h1><p class="qz-lead">' + L("Mười câu, mỗi lần chơi một bộ khác, câu trả lời nằm đâu đó trên trang này. Mỗi câu đúng đưa bạn lại gần phòng mình hơn.", "Ten questions, a new mix every time, with the answers somewhere on this site. Each right one brings you closer to my room.") + "</p>" +
    '<div class="qz-scene"><div class="qz-road">' + you + '</div>' + room + '</div><ol class="qz-levels">' + LEVELS.map(function (l) { return '<li style="--at: ' + l[0] / 10 + '">' + l[1] + "</li>"; }).join("") + "</ol></div></section>" +
    '<div class="wrap view"><section class="qz-card"></section></div>';

  /* ---------- Playing ---------- */

  var at = 0, right = 0, marks = [], drawn = [], deck = [], round;

  function level() { return LEVELS.filter(function (l) { return right >= l[0]; }).pop(); }

  function walk() {
    var now = LEVELS.indexOf(level());
    $(".qz-scene").style.setProperty("--p", right / ROUND);
    $(".qz-scene").classList.toggle("home", right === ROUND);
    all(".qz-levels li").forEach(function (li, i) { if (i === now) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
  }

  function dots() {
    return '<p class="qz-count">' + L("Câu ", "Question ") + (at + 1) + "/" + ROUND + '</p><div class="qz-dots" aria-hidden="true">' + round.map(function (q, i) { return "<i" + (i in marks ? ' class="' + (marks[i] ? "yes" : "no") + '"' : i === at ? ' class="now"' : "") + "></i>"; }).join("") + "</div>";
  }

  function shuffled(n) {
    var list = []; for (var i = 0; i < n; i++) list.splice(Math.floor(Math.random() * (i + 1)), 0, i);
    return list;
  }

  function start(focus) {
    // Rounds are dealt from a shuffled deck, so three in a row go through all thirty questions.
    // A new deck starts with questions that were not in the round just played.
    if (deck.length < ROUND) {
      deck = shuffled(QUESTIONS.length);
      var first = deck.filter(function (i) { return drawn.indexOf(i) < 0; }).slice(0, ROUND);
      deck = first.concat(deck.filter(function (i) { return first.indexOf(i) < 0; }));
    }
    drawn = deck.splice(0, ROUND);
    round = drawn.map(function (i) { return QUESTIONS[i]; });
    at = right = 0;
    marks = [];
    walk();
    ask(focus);
  }

  function ask(focus) {
    var q = round[at];
    $(".qz-card").innerHTML = '<div class="qz-top">' + dots() + '</div><h2 tabindex="-1">' + q.q + '</h2><div class="qz-options">' + shuffled(q.a.length).map(function (i) { return button("answer", i, q.a[i], "qz-option"); }).join("") + '</div><div class="qz-reply" aria-live="polite"></div>';
    if (focus) $(".qz-card h2").focus({ preventScroll: true });
  }

  function answer(b) {
    var q = round[at], ok = b.dataset.value === "0";
    marks[at] = ok;
    if (ok) right++;
    all(".qz-option").forEach(function (o) { o.disabled = true; if (o.dataset.value === "0") o.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    $(".qz-top").innerHTML = dots();
    walk();
    $(".qz-reply").innerHTML = '<div><p><strong>' + (ok ? L("Đúng rồi!", "Correct!") : L("Chưa đúng.", "Not quite.")) + "</strong> " + q.why + '</p><p><a href="' + q.go[0] + '" target="_blank">' + L("Xem thêm: ", "See ") + q.go[1] + "</a></p>" +
      button("next", "", at + 1 < ROUND ? L("Câu tiếp", "Next question") : L("Xem kết quả", "See the result"), "play") + "</div>" + (q.photo ? '<div class="prints">' + Photos.rows(q.photo, 300) + "</div>" : "");
    $('[data-qz="next"]').focus({ preventScroll: true });
  }

  function finish() {
    var l = level();
    $(".qz-card").innerHTML = '<div class="qz-end"><p class="qz-score"><b>' + right + "</b>/" + ROUND + '</p><div><h2 tabindex="-1">' + l[1] + "</h2><p>" + l[2] + '</p><div class="qz-actions">' + (right === ROUND ? '<a class="play" href="room.html">' + L("Vào phòng mình", "Come into my room") + "</a>" : "") + button("again", "", L("Chơi lại", "Play again"), "play") + button("copy", "", L("Chép kết quả để gửi bạn bè", "Copy the result for a friend"), "chip") + '</div><p class="qz-copied" aria-live="polite"></p></div></div>';
    $(".qz-card h2").focus({ preventScroll: true });
  }

  function copy() {
    var text = L("Mình đúng " + right + "/" + ROUND + " câu về Minh, mức “" + level()[1] + "”. Bạn thử xem: ", "I got " + right + "/" + ROUND + " about Minh: “" + level()[1] + "”. Your turn: ") + location.origin + location.pathname;
    function say(ok) { var p = $(".qz-copied"); if (p) p.textContent = ok ? L("Đã chép, dán vào tin nhắn là xong.", "Copied. Paste it into a message.") : text; }
    try { navigator.clipboard.writeText(text).then(function () { say(true); }, function () { say(false); }); } catch (e) { say(false); }
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-qz]");
    if (!b) return;
    var action = b.dataset.qz;
    if (action === "answer") answer(b);
    else if (action === "next") { at++; if (at < ROUND) ask(true); else finish(); }
    else if (action === "again") start(true);
    else if (action === "copy") copy();
  });

  start();
})();
