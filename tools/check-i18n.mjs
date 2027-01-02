// Opens every page in both languages and lists text that has no translation.
//   node tools/check-i18n.mjs                    all pages
//   node tools/check-i18n.mjs destinations.html  some pages
// Needs Node 22+ and Edge or Chrome (or set BROWSER to its path). Nothing to install.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// intro.html is a saved copy of another website; codex.html only redirects.
const IGNORE = ["intro.html", "codex.html"];
const TABS_AT_ONCE = 4;

// Extra steps for pages whose text only shows after some use. Each one runs in the page.
//   click(selector)  clicks every match, one after another, with time for the text to appear
const STEPS = {
  "acqua.html": [`await click("[data-photo]")`, `await click(".tabs [data-open]")`, `for (let i = 0; i < 3; i++) { await click('[data-iw="roll"]'); await tick(); await tick(); }`],
  "quiz.html": [`for (let i = 0; i < 10; i++) { document.querySelector('[data-qz="answer"]').click(); await tick(); document.querySelector('[data-qz="next"]').click(); await tick(); }`, `await click('[data-qz="copy"]'); await click('[data-qz="again"]')`],
  "room.html": [`for (const x of document.querySelectorAll("[data-rm]")) { x.dispatchEvent(new MouseEvent("click", { bubbles: true })); await tick(); }`],
  "work.html": [`await click("[data-wk]")`, `await click("[data-photo]")`],
  "education.html": [`await click("[data-edu]")`, `await click('[data-edu="stop"][data-value="2"]'); await click("[data-photo]")`],
  "interests.html": [
    // The scenes of interests-live.js: every button, some of them twice because the first click brings new text
    `for (const scene of document.querySelectorAll("[data-scene]")) for (let round = 0; round < 3; round++) for (const b of [...scene.querySelectorAll("[data-lv]:not(select):not(input)")]) if (b.isConnected && b.dataset.lv !== "open") { b.dispatchEvent(new MouseEvent("click", { bubbles: true })); await tick(); }`,
    ...["characters", "analytics", "lab", "vn-analytics", "novels", "anime", "manga", "light-novels", "music", "sports", "games", "game-favorites"].map(v => `setView("${v}")`),
    ...["genshin", "hsr", "fgo"].flatMap(g => [
      `setView("${g}"); await click("#${g}View .gv-tabs button")`,
      `await click("#${g}View .gv-tabs [data-tab=relations]"); await click("#${g}View [data-node]")`,
      `await click("#${g}View .gv-tabs [data-tab=roster]"); await click("#${g}View [data-char]"); document.getElementById("gvProfile").close()`]),
    `setView("genshin"); await click("#genshinView .gv-tabs [data-tab=map]"); await click("#genshinView [data-region]"); await click("[data-journey]")`,
    // League of Legends: every button, each ability of one champion, all rounds of the scope, every file, an empty search
    `setView("lol"); await click('#lolView [data-ll]:not([data-ll="open"])'); await click('#lolView [data-ll="fly"]'); for (let i = 0; i < 12; i++) { document.querySelectorAll('#lolView [data-ll="accuse"]')[i].click(); await tick(); }`,
    `for (let i = 0; i < 10; i++) { document.querySelectorAll('#lolView [data-ll="shoot"]')[i % 4].click(); await tick(); document.querySelector('#lolView [data-ll="next"]').click(); await tick(); }`,
    `for (const b of document.querySelectorAll('#lolView [data-grid] [data-ll="open"]')) { b.click(); await tick(); } await click('#lolView [data-ll="skill"]'); await click('#lolView [data-ll="step"]'); document.querySelector("#lolView dialog").close()`,
    `{ const box = document.querySelector('#lolView [data-lls="q"]'); box.value = "zzz"; box.dispatchEvent(new Event("input", { bubbles: true })); await tick(); await click('#lolView [data-ll="clear"]'); }`,
    `setView("kana"); await click('#kanaView [data-kn="video"]'); await click('#kanaView [data-kn="time"]'); await click('#kanaView [data-kn="time"]'); await click('#kanaView [data-kn="profile"]'); closeDetail()`,
    `setView("outlast"); await click("#outlastView [data-ol]"); await click('#outlastView [data-ol="lamp"]')`,
    ...["muTable"].map(id => `await click("#${id}")`),
    `for (const c of characters) { openDetail(c.id, false); await tick(); }`, `closeDetail()`,
    `setView("anime"); await click("#animeView [data-an]"); await click('#animeView [data-an="clear"]')`,
    `for (const sort of ["finished", "released", "title", "score"]) { const box = document.getElementById("anSort"); box.value = sort; box.dispatchEvent(new Event("change")); await tick(); }`,
    `for (const a of favoriteAnime.library) { favoriteAnime.open(a.id); await tick(); } favoriteAnime.close()`,
    `setView("manga"); await click("#mangaView [data-mg]"); await click('#mangaView [data-mg="clear"]'); for (const w of favoriteReading.library) { favoriteReading.open(w.id); await tick(); } favoriteReading.close()`,
    `setView("light-novels"); await click("#lightNovelsView [data-ln]"); await click('#lightNovelsView [data-ln="clear"]'); for (const w of favoriteReading.novels) { favoriteReading.open(w.id); await tick(); } favoriteReading.close()`,
    `setView("novels"); await click('#vnView [data-vx]:not([data-vx="open"]):not([data-vx="profile"])'); for (let m = 0; m < 4; m++) for (let t = 0; t < 3; t++) { document.querySelector('[data-vx="again"]')?.click(); document.querySelectorAll('[data-vx="mood"]')[m]?.click(); document.querySelectorAll('[data-vx="time"]')[t]?.click(); await tick(); } await click('#vnView [data-vx="clear"]'); for (const w of favoriteLibrary.library) { favoriteLibrary.open(w.id); await tick(); } favoriteLibrary.close()`,
    // Every record in the five libraries
    ...[["library", "Library"], ["anime", "Anime"], ["reading", "Reading"], ["music", "Music"], ["sports", "Sports"]].map(([id, api]) =>
      `for (const x of Object.values(JSON.parse(document.getElementById("favorite-${id}-data").textContent)).filter(Array.isArray).flat()) if (x.id) { favorite${api}.open(x.id); await tick(); } favorite${api}.close()`),
    ...["manchester-united", "cristiano-ronaldo", "faker", "t1", "lewis-hamilton", "valentino-rossi"].map(id => `await click('[data-sp-select="${id}"]')`),
    ...["vnSearch", "animeSearch", "mangaSearch", "lightNovelsSearch", "muSearch", "spSearch", "vaSearch"].map(id => `{ const box = document.getElementById("${id}"); box.value = "zzz"; box.dispatchEvent(new Event("input")); }`)
  ],
  "destinations.html": [
    `await click(".tabs [data-open]")`,
    `await click('[data-open="stays"]'); await click("[data-stay]"); await click("[data-photo]")`,
    `await click('[data-open="vietnam"]'); await click("[data-local]")`,
    `await click('[data-open="wishlist"]'); await click(".stage [data-wish]")`,
    `await click('[data-open="flights"]'); await click("#airports [data-airport]"); await click(".ticket"); await click(".chip")`,
    `await click('[data-open="hanoi"]'); await click("[data-hn]")`,
    // Japan: every button, a wrong stop, then the whole line to Akihabara
    `await click('[data-open="japan"]'); await click('[data-jp]:not([data-jp="pick"])'); for (let i = 0; i < 400 && !document.querySelector('[data-jp="again"]'); i++) { const b = document.querySelectorAll('[data-jp="pick"]'); b[i % b.length].click(); await tick(); } await click('[data-jp="again"]')`
  ]
};
const HELPERS = `const tick = () => new Promise(f => setTimeout(f, 4));
  const click = async selector => { for (let i = 0; i < document.querySelectorAll(selector).length; i++) { document.querySelectorAll(selector)[i].click(); await tick(); } };`;

const pages = [];
(function find(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith(".") || f.name === "node_modules") continue;
    const path = join(dir, f.name), name = relative(ROOT, path).replaceAll("\\", "/");
    if (f.isDirectory()) find(path);
    else if (f.name.endsWith(".html") && !IGNORE.includes(name)) pages.push(name);
  }
})(ROOT);
const wanted = process.argv.slice(2).filter(a => !a.startsWith("--"));
const chosen = wanted.length ? pages.filter(p => wanted.includes(p)) : pages;
if (!chosen.length) { console.error("No such page: " + wanted.join(", ")); process.exit(2); }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" };
const server = createServer((req, res) => {
  const path = resolve(ROOT, "." + decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!path.startsWith(ROOT) || !existsSync(path)) return res.writeHead(404).end();
  try { res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream" }).end(readFileSync(path)); } catch { res.destroy(); }
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/`;

const exe = [process.env.BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => p && existsSync(p));
if (!exe) { console.error("Edge or Chrome was not found. Set BROWSER to its path."); process.exit(2); }
const profile = mkdtempSync(join(tmpdir(), "check-i18n-"));
// Other sites are cut off: pictures from elsewhere do not matter here and only slow things down.
const browser = spawn(exe, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profile, "--no-first-run", "--disable-gpu", "--force-prefers-reduced-motion",
  "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const address = await new Promise((ok, no) => {
  let log = "";
  browser.stderr.on("data", d => { log += d; const m = /ws:\/\/\S+/.exec(log); if (m) ok(m[0]); });
  browser.on("exit", () => no(new Error("The browser did not start.\n" + log)));
  setTimeout(() => no(new Error("The browser did not start in time.")), 20000).unref();
});

const socket = new WebSocket(address), waiting = new Map(), errors = new Map();
await new Promise(ok => socket.addEventListener("open", ok));
let count = 0;
socket.addEventListener("message", e => {
  const m = JSON.parse(e.data);
  if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); }
  else if (m.method === "Runtime.exceptionThrown") errors.get(m.sessionId)?.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
});
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++count; waiting.set(id, { ok, no }); socket.send(JSON.stringify({ id, method, params, sessionId })); });

async function check(page, lang) {
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const problems = [];
  errors.set(sessionId, problems);
  const run = async (code, name = code) => {
    const r = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) problems.push(name.slice(0, 90) + " → " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).split("\n")[0]);
    return r.result.value;
  };
  await send("Runtime.enable", {}, sessionId);
  await send("Page.enable", {}, sessionId);
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `try { localStorage.setItem("site-lang", "${lang}") } catch {}` }, sessionId);
  await send("Page.navigate", { url: base + page }, sessionId);
  for (let i = 0; i < 200 && !(await run(`location.href !== "about:blank" && document.readyState !== "loading"`)); i++) await new Promise(f => setTimeout(f, 50));
  if (!(await run(`!!window.I18N`))) problems.push("does not load assets/i18n.js");
  else {
    for (const step of STEPS[page] || []) await run(`(async () => { ${HELPERS}\n${step}; await tick(); })()`, step);
    problems.push(...(await run(`[...I18N.missing]`)).map(m => "not translated: " + m));
    if (!(await run(`!!document.querySelector(".site-nav .lang")`))) problems.push("has no language switch");
    const pairs = await run(`[...document.querySelectorAll('body [lang="vi"], body [lang="en"]')].filter(el => { const other = el.lang === "vi" ? "en" : "vi"; return ![...el.parentElement.children].some(x => x.lang === other); }).map(el => el.textContent.trim().slice(0, 60))`);
    problems.push(...pairs.map(p => "only in one language: " + p));
  }
  await send("Target.disposeBrowserContext", { browserContextId });
  return problems;
}

const jobs = chosen.flatMap(p => ["vi", "en"].map(l => [p, l])), found = [];
await Promise.all(Array.from({ length: TABS_AT_ONCE }, async () => {
  while (jobs.length) { const [p, l] = jobs.shift(); found.push([p, l, await check(p, l)]); }
}));

let bad = 0;
found.sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]));
for (const [page, lang, problems] of found) {
  if (!problems.length) continue;
  bad += problems.length;
  console.log(`\n${page} [${lang}]`);
  [...new Set(problems)].forEach(p => console.log("  " + p));
}
console.log(bad ? `\n${bad} problems.` : `${chosen.length} pages are complete in both languages.`);
await send("Browser.close").catch(() => {});
await new Promise(ok => { if (browser.exitCode !== null) ok(); else { browser.on("exit", ok); setTimeout(ok, 5000).unref(); } });
server.close();
try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
process.exit(bad ? 1 : 0);
