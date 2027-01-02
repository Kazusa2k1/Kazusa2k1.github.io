// Work page. Every text is written twice, side by side: L("Tiếng Việt", "English").
// The jobs come from the owner's CV. Contact details in the CV are left out on purpose.
(function () {
  var L = I18N.pick, box = document.getElementById("work");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.from(box.querySelectorAll(s)); }
  function now() { return new Date(Date.now() + 7 * 3600000); }   // Hanoi time; read it with getUTC*
  function two(n) { return String(n).padStart(2, "0"); }

  /* ---------- Data ---------- */

  // Newest first. from and to: [year, month]; no "to" means still there. photos: see photos.js, "|" starts a new row.
  var JOBS = [
    { id: "sun", name: "Sun Group", role: L("Business Analyst", "Business Analyst"), from: [2026, 7], color: "#e2702a", art: "agents", photos: "sun-group",
      note: L("Hiện tại mình làm trong một dự án agentic SDLC và vibe code nhiều phần việc của mình.", "Right now I work on an agentic SDLC project, and I vibe code a good part of my work."),
      tasks: [L("Tham gia dự án agentic SDLC", "Work on an agentic SDLC project"), L("Vibe code", "Vibe code"), L("Làm prototype cho các dự án", "Make prototypes for projects"), L("Viết tài liệu BRD và SRS", "Write BRD and SRS documents"), L("Phân tích yêu cầu, làm cầu nối giữa người dùng và lập trình viên", "Analyze requirements between users and developers")] },
    { id: "kolia", name: "Kolia Phan JSC", role: L("Chuyên viên Digital Marketing", "Digital Marketing Specialist"), from: [2025, 2], to: [2026, 2], color: "#7a4fc4", art: "video", photos: "kolia-1 | kolia-2 kolia-3",
      tasks: [L("Quản lý website", "Manage the website"), L("Dựng video dài cho YouTube", "Edit long videos for YouTube"), L("Tạo giọng đọc và video bằng AI", "Create AI voices and videos"), L("Nghiên cứu đối thủ", "Research competitors"), L("Nghiên cứu thumbnail YouTube", "Research YouTube thumbnails")] },
    { id: "cis", name: "Copenhagen Infrastructure Services Co.", short: "CIS", role: L("Thực tập sinh dự án", "Project Intern"), from: [2024, 11], to: [2025, 1], color: "#2b7fa8", art: "wind", photos: "cis-1 | cis-2 cis-3",
      tasks: [L("Chỉnh sửa ảnh và video", "Edit images and videos"), L("Tìm hiểu về các dự án năng lượng tái tạo", "Learn about renewable energy projects")] },
    { id: "vgbc", name: L("Hội đồng Công trình Xanh Việt Nam", "Vietnam Green Building Council"), short: "VGBC", role: L("Thực tập sinh Digital Marketing", "Digital Marketing Intern"), from: [2024, 5], to: [2024, 11], color: "#2f8a4c", art: "green", photos: "vgbc",
      tasks: [L("Chỉnh sửa website chính và tối ưu SEO cho mọi trang", "Edit the main website and optimize SEO for all pages"), L("Làm video hướng dẫn", "Make instructional videos"), L("Làm bản tin và ấn phẩm quảng bá", "Make newsletters and other promotional products"), L("Dịch tài liệu Anh – Việt", "Translate documents between English and Vietnamese")] },
    { id: "tvsi", name: L("Chứng khoán Tân Việt", "Tan Viet Securities Incorporation"), short: "Tân Việt", role: L("Chuyên viên R&amp;D", "R&amp;D Specialist"), from: [2021, 5], to: [2022, 11], color: "#b3122b", art: "stock",
      tasks: [L("Nghiên cứu sản phẩm của các công ty khác, trong và ngoài nước", "Research other companies’ products, in Vietnam and overseas"), L("Thiết kế UI và UX cho app di động và website", "Design UI and UX for mobile apps and websites"), L("Dựng video sản phẩm bằng Premiere Pro", "Make product videos with Premiere Pro"), L("Viết mô tả sản phẩm bằng chữ và video", "Describe the products in words and videos"), L("Viết test case và kiểm thử thường xuyên", "Write test cases and test regularly"), L("Dịch sản phẩm và tài liệu sang tiếng Anh", "Translate products and documents into English")] }
  ];

  var SKILLS = [
    ["AI", "#e2702a", [L("Làm prototype cho dự án", "Prototypes for projects"), L("Tạo giọng đọc và video bằng ElevenLabs, HeyGen", "AI voices and videos with ElevenLabs and HeyGen")]],
    ["Premiere Pro", "#7a4fc4", [L("Video giới thiệu sản phẩm số", "Introductory videos for digital products"), L("Dựng nội dung giáo dục", "Educational content")]],
    ["WordPress", "#2b7fa8", [L("Quản lý website", "Managing websites"), L("Cập nhật blog và SEO", "Blog updates and SEO")]],
    ["Figma", "#2f8a4c", [L("Thiết kế UI/UX cho website và app", "UI/UX design for websites and apps")]]
  ];

  // Name, need, requirement, button, what the counter says
  var IDEAS = [
    [L("App gọi trà đá", "Iced tea app"), L("Khách ngồi vỉa hè muốn gọi thêm trà mà không phải vẫy tay.", "People on the pavement want another tea without waving."), L("Một nút duy nhất, bấm là gọi thêm một cốc.", "A single button that orders one more glass."), L("Gọi một cốc", "One more glass"), L("cốc đang tới", "on the way")],
    [L("App nhắc mang ô", "Umbrella reminder"), L("Trời Hà Nội hay đổ mưa đúng giờ tan làm.", "Hanoi likes to rain just as work ends."), L("Bấm một lần là đặt một lời nhắc.", "One tap sets one reminder."), L("Nhắc mình", "Remind me"), L("lời nhắc đã đặt", "reminders set")],
    [L("App đếm deadline", "Deadline counter"), L("Việc thì nhiều mà không nhớ đã xong bao nhiêu.", "So much to do, and no idea how much is done."), L("Mỗi việc xong là một lần bấm.", "One tap for every finished task."), L("Xong một việc", "One done"), L("việc đã xong", "tasks done")]
  ];
  var STAGES = ["BRD", "SRS", "Prototype", "Code", "Test", "Release"];
  var SAYS = {
    BRD: L("Người dùng cần gì: ", "What people need: "), SRS: L("Yêu cầu: ", "Requirement: "),
    Prototype: L("Vẽ xong màn hình đầu tiên, có tiêu đề và một nút.", "First screen drawn: a title and one button."),
    Code: L("Viết xong nút bấm và bộ đếm.", "The button and the counter are written."),
    Test: L("Bấm thử 100 lần, đếm đúng cả 100.", "Pressed it 100 times and counted all 100."),
    Release: L("Đã lên sóng. Bạn bấm thử trên điện thoại nhé.", "It is live. Try it on the phone."),
    ask1: L("Tài liệu xong rồi. Bạn duyệt để bắt đầu làm chứ?", "The documents are ready. Do you approve the build?"),
    ask2: L("Kiểm thử đạt. Bạn duyệt để phát hành chứ?", "The tests pass. Do you approve the release?"),
    yes: L("Duyệt.", "Approved."), no: L("Chưa ổn, làm lại bước vừa rồi.", "Not yet, redo the last step."), you: L("Bạn", "You"), again: L("Đã sửa theo góp ý.", "Fixed as you asked.")
  };

  // What you ask for, and the CSS that really does it
  var VIBES = [
    [L("Bo tròn cho mềm mại", "Make it softer and rounder"), ".card {\n  border-radius: 36px;\n}"],
    [L("Cho hoàng hôn Hồ Tây vào nền", "Give it a West Lake sunset"), ".card {\n  background: linear-gradient(#5a2d62, #ff9a56);\n  color: #fff;\n}"],
    [L("Nút to và vàng hơn", "A bigger, golder button"), ".card button {\n  padding: 16px 32px;\n  background: #f0c36d;\n  font-size: 22px;\n}"],
    [L("Nghiêng như ảnh polaroid", "Tilt it like a polaroid"), ".card {\n  border: 14px solid #fff;\n  rotate: -4deg;\n}"],
    [L("Lắc lư một chút", "Let it sway a little"), ".card {\n  animation: sway 2s ease-in-out infinite;\n}"]
  ];

  /* ---------- Time ---------- */

  function end(job) { var t = now(); return job.to || [t.getUTCFullYear(), t.getUTCMonth() + 1]; }
  function months(job) { var e = end(job); return (e[0] - job.from[0]) * 12 + e[1] - job.from[1]; }
  function long(n) {
    var y = Math.floor(n / 12), m = n % 12, s = [];
    if (y) s.push(y + L(" năm", y > 1 ? " years" : " year"));
    if (m || !y) s.push(m + L(" tháng", m === 1 ? " month" : " months"));
    return s.join(" ");
  }
  function when(d) { return I18N.lang === "vi" ? two(d[1]) + "/" + d[0] : I18N.month(d[1]) + " " + d[0]; }
  function dates(job) { return when(job.from) + " – " + (job.to ? when(job.to) : L("nay", "now")); }

  /* ---------- One small picture for each job, 640 × 200 ---------- */

  function each(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i); return s; }
  function robot(x, y, color, delay) {
    return '<g transform="translate(' + x + " " + y + ')"><g class="wk-bot" style="--d: ' + delay + 's"><path d="M0 -44v-12" stroke="#5a4636" stroke-width="4"/><circle cy="-60" r="6" fill="#ffd23f"/><rect x="-30" y="-44" width="60" height="44" rx="12" fill="' + color + '"/><rect x="-21" y="-34" width="42" height="22" rx="8" fill="#1c1420"/><circle cx="-9" cy="-23" r="4" fill="#8ff0d0"/><circle cx="9" cy="-23" r="4" fill="#8ff0d0"/><rect x="-20" y="4" width="40" height="28" rx="8" fill="' + color + '" opacity="0.8"/></g></g>';
  }
  var ART = {
    agents: '<rect width="640" height="200" fill="#ffe3b8"/><circle cx="320" cy="200" r="120" fill="#ffc266"/><circle cx="320" cy="200" r="80" fill="#ff9d3f"/><path d="M90 118H550" stroke="#5a4636" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round" class="wk-flow"/>' + ["#e2702a", "#2b7fa8", "#7a4fc4", "#2f8a4c"].map(function (c, i) { return robot(90 + i * 153, 124, c, -i * 0.5); }).join(""),
    video: '<rect width="640" height="200" fill="#241a36"/><rect x="30" y="20" width="200" height="112" rx="8" fill="#3c2c5c"/><circle cx="130" cy="76" r="26" fill="#fff"/><path d="M122 62v28l24-14z" fill="#7a4fc4"/>' + each(34, function (i) { var h = 12 + i * 37 % 58; return '<rect x="' + (256 + i * 10.6) + '" y="' + (76 - h / 2) + '" width="5" height="' + h + '" rx="2" fill="#a98be0" class="wk-wave" style="--d: ' + -(i * 0.13).toFixed(2) + 's"/>'; }) + '<rect x="30" y="148" width="150" height="18" rx="4" fill="#e2702a"/><rect x="184" y="148" width="220" height="18" rx="4" fill="#2f8a4c"/><rect x="408" y="148" width="202" height="18" rx="4" fill="#2b7fa8"/><rect x="90" y="172" width="260" height="14" rx="4" fill="#c9a13a"/><path d="M40 140V192" stroke="#fff" stroke-width="3" class="wk-head"/>',
    wind: '<rect width="640" height="200" fill="#bfe3f2"/><path d="M0 150H640V200H0z" fill="#2b7fa8"/>' + [[120, 1], [300, 1.25], [500, 0.95]].map(function (t, i) { return '<g transform="translate(' + t[0] + " 164) scale(" + t[1] + ')"><path d="M-4 0L-2 -96H2L4 0z" fill="#fff"/><g transform="translate(0 -96)"><g class="wk-blades" style="--d: ' + -i + 's"><path d="M0 0Q8 -24 0 -56Q-6 -24 0 0zM0 0Q17 19 48 28Q24 7 0 0zM0 0Q-25 5 -48 28Q-18 17 0 0z" fill="#fff"/></g><circle r="5" fill="#e4eef3"/></g></g>'; }).join("") + each(9, function (i) { return '<path d="M' + (20 + i * 71) + " " + (172 + i * 17 % 20) + 'h34" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.5"/>'; }),
    green: '<rect width="640" height="200" fill="#d8efd4"/><path d="M0 172H640V200H0z" fill="#6fae62"/>' + [[90, 110], [230, 150], [380, 126], [520, 90]].map(function (b, i) { return '<rect x="' + (b[0] - 50) + '" y="' + (172 - b[1]) + '" width="100" height="' + b[1] + '" fill="#f7f4e8"/>' + each(Math.floor(b[1] / 30) * 3, function (k) { return '<rect x="' + (b[0] - 38 + k % 3 * 28) + '" y="' + (184 - b[1] + Math.floor(k / 3) * 30) + '" width="19" height="13" fill="#7fb6c9"/><circle cx="' + (b[0] - 34 + k % 3 * 28) + '" cy="' + (200 - b[1] + Math.floor(k / 3) * 30) + '" r="' + (4 + (k + i) % 3) + '" fill="#2f8a4c" class="wk-leaf" style="--d: ' + -(k % 5) * 0.6 + 's"/>'; }) + '<circle cx="' + (b[0] - 26) + '" cy="' + (166 - b[1]) + '" r="16" fill="#3f9d5a"/><circle cx="' + b[0] + '" cy="' + (160 - b[1]) + '" r="20" fill="#2f8a4c"/><circle cx="' + (b[0] + 26) + '" cy="' + (166 - b[1]) + '" r="16" fill="#3f9d5a"/>'; }).join(""),
    stock: '<rect width="640" height="200" fill="#1a1216"/>' + each(4, function (i) { return '<path d="M0 ' + (40 + i * 40) + 'H640" stroke="#43303a"/>'; }) + each(24, function (i) { var y = 130 - i * 3 + Math.sin(i * 1.1) * 24, up = Math.sin(i * 1.1 + 0.9) > -0.1, h = 16 + i * 23 % 28; return '<g class="wk-candle" style="--d: ' + (i * 0.05).toFixed(2) + 's" stroke="' + (up ? "#3fb970" : "#e0414f") + '" fill="' + (up ? "#3fb970" : "#e0414f") + '"><path d="M' + (28 + i * 25) + " " + (y - h) + "v" + h * 2 + '" stroke-width="2"/><rect x="' + (21 + i * 25) + '" y="' + (y - h / 2) + '" width="14" height="' + h + '"/></g>'; })
  };

  /* ---------- Page ---------- */

  function button(action, value, text, cls, more) { return '<button type="button" data-wk="' + action + '" data-value="' + value + '" class="' + cls + '"' + (more || "") + ">" + text + "</button>"; }

  var first = 2020, last = now().getUTCFullYear() + 1, span = last - first;
  function bar(from, to, cls, title) { return '<i class="' + cls + '" style="left: ' + ((from - first) / span * 100).toFixed(2) + "%; width: " + ((to - from) / span * 100).toFixed(2) + '%" title="' + title + '"></i>'; }
  var study = L("Đi học", "Studying"), working = L("Đi làm", "Working");
  var chart = '<ul class="wk-legend"><li class="work-bar">' + working + '</li><li class="study-bar">' + study + '</li></ul><div class="wk-gantt"><div class="wk-row wk-years" aria-hidden="true"><span></span><div>' + each(span, function (i) { return '<b style="left: ' + i / span * 100 + '%">' + (first + i) + "</b>"; }) + "</div></div>" +
    '<div class="wk-row"><span><strong><a href="education.html#rmit">RMIT</a></strong><small>2020–2021, 2023–2025</small></span><div>' + bar(2020, 2022, "study", "RMIT, 2020–2021") + bar(2023, 2026, "study", "RMIT, 2023–2025") + "</div></div>" +
    JOBS.slice().reverse().map(function (j) {
      var e = end(j), from = j.from[0] + (j.from[1] - 1) / 12, to = e[0] + e[1] / 12;
      return button("job", j.id, "<span><strong>" + (j.short || j.name) + "</strong><small>" + dates(j) + "</small></span><div>" + bar(from, to, "work", j.name + ", " + dates(j) + ", " + long(months(j))) + "</div>", "wk-row");
    }).join("") + "</div>";

  box.innerHTML = '<section class="wk-hero"><div class="wrap"><h1>' + L("Bàn làm việc", "My desk") + '</h1><p class="wk-lead">' + L("Mỗi biểu tượng là một nơi mình từng làm. Bấm vào để mở.", "Each icon is a place I have worked. Click one to open it.") + '</p><div class="wk-monitor"><div class="wk-menubar"><b>MinhOS</b><span class="wk-clock"></span></div><div class="wk-desktop"><div class="wk-icons" role="group" aria-label="' + L("Các công ty", "Companies") + '">' +
    JOBS.map(function (j) { return button("job", j.id, '<i style="background: ' + j.color + '">' + (j.short || j.name).charAt(0) + "</i><span>" + (j.short || j.name) + "</span>", "wk-icon"); }).join("") + '</div><article class="wk-window"></article></div></div>' +
    '<svg class="wk-things" viewBox="0 0 1200 150" aria-hidden="true"><path d="M540 0H660L676 62H524z" fill="#3a3a44"/><rect x="470" y="58" width="260" height="14" rx="7" fill="#4b4b57"/><path d="M-2000 72H3200V150H-2000z" fill="#8a5330"/><path d="M-2000 72H3200V82H-2000z" fill="#a8683f"/><rect x="420" y="92" width="360" height="34" rx="7" fill="#e6e2da"/>' + each(30, function (i) { return '<rect x="' + (430 + i % 15 * 23) + '" y="' + (97 + Math.floor(i / 15) * 13) + '" width="19" height="9" rx="2" fill="#b9b3a8"/>'; }) + '<ellipse cx="850" cy="110" rx="19" ry="12" fill="#e6e2da"/>' +
    '<g transform="translate(250 104)"><g class="wk-steam" fill="none" stroke="#f5e6d0" stroke-width="4" stroke-linecap="round"><path d="M-12 -62q-8-10 0-20t0-20"/><path d="M10 -62q-8-10 0-20t0-20"/></g><path d="M34 -40q24 0 20 16t-26 12" fill="none" stroke="#1d478a" stroke-width="6"/><path d="M-36 -50H36Q36 0 14 4H-14Q-36 0 -36 -50z" fill="#fdfdfb" stroke="#1d478a" stroke-width="3"/><ellipse cy="-50" rx="36" ry="7" fill="#f2c14e" stroke="#1d478a" stroke-width="3"/></g>' +
    '<g transform="translate(1010 104)"><path d="M0 -36Q-40 -60 -34 -96Q-4 -80 0 -36Q-4 -90 20 -110Q36 -70 0 -36Q30 -60 52 -58Q40 -32 0 -36z" fill="#3f9d5a"/><path d="M-28 -38H28L20 6H-20z" fill="#b5532f"/></g></svg></div></section>' +

    '<div class="wrap view"><section><h2>' + L("Làm sếp của các agent", "Be the boss of the agents") + '</h2><p class="quiet">' + L("Agentic SDLC là cách làm phần mềm trong đó các AI agent lần lượt lo từng bước, còn con người giao việc và duyệt. Đây là bản mô phỏng nhỏ cho dễ hình dung, không phải hệ thống thật ở công ty. Chọn một ý tưởng để giao việc.", "Agentic SDLC is a way of building software where AI agents take on each step in turn, while people set the task and approve the result. This is a small simulation to show the idea, not the real system at work. Pick an idea to begin.") + '</p><div class="wk-pick">' +
    IDEAS.map(function (x, i) { return button("idea", i, x[0], "chip", ' aria-pressed="false"'); }).join("") + '</div><ol class="wk-stages">' + STAGES.map(function (s) { return "<li><i></i><b>" + s + "</b></li>"; }).join("") + '</ol><div class="wk-factory"><div class="wk-log"><div class="wk-lines" role="log" tabindex="0" aria-label="' + L("Nhật ký", "Log") + '"></div><div class="wk-gate"></div></div><div class="wk-phone"><div></div></div></div></section>' +

    "<section><h2>Vibe code</h2><p class=\"quiet\">" + L("Nói điều mình muốn, máy viết code. CSS bên dưới là thật: gõ xong dòng nào, tấm thẻ đổi theo dòng đó.", "Say what you want and the machine writes the code. The CSS below is real: the card changes as soon as each piece is typed.") + '</p><div class="wk-pick">' + VIBES.map(function (v, i) { return button("vibe", i, v[0], "chip", ' aria-pressed="false"'); }).join("") + button("reset", "", L("Xóa hết", "Start over"), "link") + '</div><div class="wk-vibe"><pre tabindex="0" aria-label="CSS"></pre><div class="wk-preview"><div class="wk-card"><h3>' + L("Xin chào!", "Hello!") + "</h3><p>" + L("Đây là một tấm thẻ bình thường.", "This is a perfectly ordinary card.") + '</p><button type="button" tabindex="-1">' + L("Một cái nút", "A button") + "</button></div></div></div><style></style></section>" +

    "<section><h2>" + L("Vừa học vừa làm", "Work and study, side by side") + '</h2><p class="quiet">' + L("Chỗ thanh vàng và thanh xanh chồng nhau theo năm là quãng mình vừa học vừa làm. Bấm vào một hàng để mở công việc đó.", "Where gold and blue overlap by year, I was studying and working. Click a row to open that job.") + "</p>" + chart + '<p class="quiet wk-small">' + L("Thời gian học chỉ ghi theo năm nên thanh màu xanh tính tròn năm.", "Study dates are only known by year, so the blue bars cover whole years.") + "</p></section>" +

    "<section><h2>" + L("Đồ nghề", "Tools of the trade") + '</h2><ul class="wk-skills">' + SKILLS.map(function (s) { return '<li style="--c: ' + s[1] + '"><h3>' + s[0] + "</h3>" + s[2].map(function (x) { return "<p>" + x + "</p>"; }).join("") + "</li>"; }).join("") + "</ul></section></div>";

  /* ---------- Windows ---------- */

  function openJob(id, scroll) {
    var j = JOBS.find(function (x) { return x.id === id; });
    all(".wk-icon").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.value === id)); });
    var w = $(".wk-window");
    w.innerHTML = '<div class="wk-title" style="background: ' + j.color + '"><i></i><i></i><i></i><span>' + j.name + '</span></div><svg viewBox="0 0 640 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + ART[j.art] + '</svg><div class="wk-body"><h2>' + j.role + '</h2><p class="wk-dates">' + j.name + ", " + dates(j) + " (" + long(months(j)) + ")</p>" + (j.note ? "<p>" + j.note + "</p>" : "") + "<ul>" + j.tasks.map(function (t, i) { return '<li style="--i: ' + i + '">' + t + "</li>"; }).join("") + "</ul></div>" + (j.photos ? '<div class="wk-photos">' + Photos.rows(j.photos, 850) + "</div>" : "");
    w.classList.remove("opened");
    w.getBoundingClientRect();
    w.classList.add("opened");
    if (scroll) $(".wk-monitor").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  }

  function clock() { var t = now(); $(".wk-clock").textContent = L("Hà Nội ", "Hanoi ") + two(t.getUTCHours()) + ":" + two(t.getUTCMinutes()); }

  /* ---------- Agents ---------- */

  var idea = 0, stage = 0, timer = 0, count = 0;

  function say(who, text, cls) {
    var lines = $(".wk-lines"), p = document.createElement("p");
    p.className = cls || "";
    p.innerHTML = "<b>" + who + "</b> " + text;
    lines.appendChild(p);
    lines.scrollTop = lines.scrollHeight;
  }
  function marks() {
    all(".wk-stages li").forEach(function (li, i) { li.className = i < stage ? "done" : i === stage ? "busy" : ""; });
  }
  function phone(state) {
    var x = IDEAS[idea], p = $(".wk-phone > div");
    p.className = state;
    p.innerHTML = state ? "<h3>" + x[0] + "</h3><output>" + (state === "live" ? count + " " + x[4] : "") + "</output>" + button("press", "", x[3], "", state === "live" ? "" : " disabled") : "";
  }
  function start(i) {
    idea = i; stage = 0; count = 0;
    all('[data-wk="idea"]').forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.value === i)); });
    $(".wk-lines").innerHTML = "";
    $(".wk-gate").innerHTML = "";
    phone("");
    say(SAYS.you, IDEAS[i][0] + ".", "you");
    work();
  }
  function work(again) {
    clearTimeout(timer);
    marks();
    timer = setTimeout(function () {
      var s = STAGES[stage];
      say("Agent " + s, again ? SAYS.again : SAYS[s] + (s === "BRD" ? IDEAS[idea][1] : s === "SRS" ? IDEAS[idea][2] : ""));
      if (s === "Prototype") phone("sketch");
      if (s === "Code") phone("built");
      if (s === "Release") { phone("live"); stage++; marks(); return; }
      if (s === "SRS" || s === "Test") return gate(s === "SRS" ? SAYS.ask1 : SAYS.ask2);
      stage++;
      work();
    }, still ? 0 : 1300);
  }
  function gate(question) {
    all(".wk-stages li")[stage].className = "wait";
    $(".wk-gate").innerHTML = "<p>" + question + "</p>" + button("yes", "", L("Duyệt", "Approve"), "play") + button("no", "", L("Yêu cầu sửa", "Ask for changes"), "chip");
  }
  function decide(ok) {
    $(".wk-gate").innerHTML = "";
    say(SAYS.you, ok ? SAYS.yes : SAYS.no, "you");
    if (ok) stage++;
    work(!ok);
    $(".wk-lines").focus({ preventScroll: true });
  }

  /* ---------- Vibe code ---------- */

  var queue = [], typing = 0;
  function vibe(i) {
    var b = $('[data-wk="vibe"][data-value="' + i + '"]');
    if (b.getAttribute("aria-pressed") === "true") return;
    b.setAttribute("aria-pressed", "true");
    queue.push(i);
    if (!typing) type();
  }
  function type() {
    if (!queue.length) { typing = 0; return; }
    var v = VIBES[queue.shift()], pre = $(".wk-vibe pre"), text = "/* " + v[0] + " */\n" + v[1] + "\n\n", at = 0, before = pre.textContent;
    typing = setInterval(function () {
      at = still ? text.length : at + 2;
      pre.textContent = before + text.slice(0, at);
      pre.scrollTop = pre.scrollHeight;
      if (at < text.length) return;
      clearInterval(typing);
      $("style").textContent += v[1].replace(/\.card/g, ".work .wk-preview .wk-card") + "\n";
      type();
    }, 28);
  }
  function reset() {
    clearInterval(typing);
    typing = 0;
    queue = [];
    $(".wk-vibe pre").textContent = "";
    $("style").textContent = "";
    all('[data-wk="vibe"]').forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-wk]");
    if (!b) return;
    var action = b.dataset.wk, value = b.dataset.value;
    if (action === "job") openJob(value, b.classList.contains("wk-row"));
    else if (action === "idea") start(+value);
    else if (action === "yes" || action === "no") decide(action === "yes");
    else if (action === "press") { count++; $(".wk-phone output").textContent = count + " " + IDEAS[idea][4]; }
    else if (action === "vibe") vibe(+value);
    else reset();
  });

  // The two playgrounds start on their own the first time they are seen
  function onSight(selector, go) {
    var seen = new IntersectionObserver(function (list) {
      if (!list[0].isIntersecting) return;
      seen.disconnect();
      go();
    }, { threshold: 0.5 });
    seen.observe($(selector));
  }

  if (still) box.classList.add("still");
  onSight(".wk-stages", function () { if (!$(".wk-lines").textContent) start(0); });
  onSight(".wk-vibe", function () { if (!typing && !$(".wk-vibe pre").textContent) vibe(0); });
  // work.html#ID opens that job
  function route() { var id = location.hash.slice(1), known = JOBS.some(function (j) { return j.id === id; }); openJob(known ? id : "sun", known); }
  route();
  window.addEventListener("hashchange", route);
  clock();
  setInterval(clock, 5000);
})();
