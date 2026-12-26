// Turns the drawn figures of assets/room.js into pictures that look like painted PVC, in assets/room/ID.webp (front) and ID-b.webp (back).
//   node tools/render-figures.mjs              figures that have no picture yet
//   node tools/render-figures.mjs elaina holo  these figures again, after a change to their drawing
//   node tools/render-figures.mjs --all        every figure (about a minute)
// Needs Node 22+ and Edge or Chrome (or set BROWSER to its path). Nothing to install.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), args = process.argv.slice(2), out = args.find(a => a.startsWith("--out="))?.slice(6) || join(ROOT, "assets/room"), TABS = 4;

/* ---------- Runs in the page ---------- */

// Every shape of the drawing is blown up like a balloon, painted over the ones before it, and lit from the upper left.
function renderer() {
  const K = 6, X0 = -70, Y0 = -146, W = 140 * K, H = 162 * K, N = W * H;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const linear = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, screen = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const noise = x => { const i = Math.floor(x), f = x - i; return mix(hash(i), hash(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };
  const unit = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  const KEY = unit(-0.5, -0.62, 0.72), FILL = unit(0.75, -0.1, 0.5), HALF = unit(KEY[0], KEY[1], KEY[2] + 1), HALF2 = unit(FILL[0], FILL[1], FILL[2] + 1);
  const canvas = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c.getContext("2d", { willReadFrequently: true }); };
  const pen = canvas(), blur = canvas(), probe = canvas();
  const rgb = color => { probe.clearRect(0, 0, 1, 1); probe.fillStyle = color; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data]; };

  function outline(el) {
    const n = k => +el.getAttribute(k) || 0, p = new Path2D();
    if (el.tagName === "path") return new Path2D(el.getAttribute("d"));
    if (el.tagName === "circle") p.arc(n("cx"), n("cy"), n("r"), 0, 7);
    if (el.tagName === "ellipse") p.ellipse(n("cx"), n("cy"), n("rx"), n("ry"), 0, 0, 7);
    if (el.tagName === "rect") p.roundRect(n("x"), n("y"), n("width"), n("height"), n("rx"));
    return p;
  }

  // Eyes keep their gradients and clipping, so the browser paints them and they come in as one picture
  async function decal(el) {
    const m = el.getCTM(), im = new Image();
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><g transform="matrix(' + [m.a, m.b, m.c, m.d, m.e, m.f].join(" ") + ')">' + el.innerHTML + "</g></svg>");
    await im.decode(); return im;
  }

  return async function render(markup, colors) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", [X0, Y0, 140, 162].join(" ")); svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.style.cssText = "position:fixed;left:0;top:0;visibility:hidden;width:" + W + "px;height:" + H + "px"; svg.innerHTML = markup; document.body.append(svg);
    const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 8, hair = colors.hair.map(rgb), skin = colors.skin.map(rgb), crown = colors.crown;
    const base = [0, 1, 2].map(() => new Float32Array(N)), alpha = new Float32Array(N), nx = new Float32Array(N), ny = new Float32Array(N), shade = new Float32Array(N).fill(1), kind = new Uint8Array(N);

    const decals = new Map(); for (const el of svg.querySelectorAll(".eyes")) decals.set(el, await decal(el));
    for (const el of svg.querySelectorAll(".eyes, path, circle, ellipse, rect")) {
      if (decals.has(el)) {
        pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, W, H); pen.drawImage(decals.get(el), 0, 0);
        const q = pen.getImageData(0, 0, W, H).data;
        for (let i = 0; i < N; i++) { const a = q[i * 4 + 3] / 255; if (a) { for (let c = 0; c < 3; c++) base[c][i] = mix(base[c][i], linear(q[i * 4 + c]), a); alpha[i] = Math.max(alpha[i], a); } }
        continue;
      }
      if (el.closest(".eyes")) continue;
      const m = el.getCTM(), fill = el.getAttribute("fill"), stroke = el.getAttribute("stroke"), opacity = +(el.getAttribute("opacity") ?? 1), p = outline(el), size = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) / K;
      pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, W, H); pen.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
      pen.setLineDash((el.getAttribute("stroke-dasharray") || "").split(/[ ,]+/).filter(Boolean).map(Number));
      if (fill && fill !== "none") { pen.globalAlpha = +(el.getAttribute("fill-opacity") ?? 1); pen.fillStyle = fill; pen.fill(p); pen.globalAlpha = 1; }
      if (stroke) { pen.lineCap = el.getAttribute("stroke-linecap") || "butt"; pen.lineJoin = el.getAttribute("stroke-linejoin") || "miter"; pen.lineWidth = +el.getAttribute("stroke-width") || 1; pen.strokeStyle = stroke; pen.stroke(p); }
      const px = pen.getImageData(0, 0, W, H).data;
      let l = W, r = -1, t = H, b = -1;
      for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (px[i]) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
      if (r < 0) continue;
      const color = rgb(fill && fill !== "none" ? fill : stroke), wide = (r - l) / K, tall = (b - t) / K, thin = !fill || fill === "none" ? (+el.getAttribute("stroke-width") || 1) * size : Math.min(wide, tall);
      const flat = el.closest(".flat") || opacity < 1 || thin < 1.7, isHair = hair.some(c => same(c, color)), isSkin = skin.some(c => same(c, color)), cloth = !isHair && !isSkin && tall > 20 && wide > 17;

      // How far the shape bulges: a drop of water in the outline, solved on a grid of half units
      const G = K / 2, gw = Math.ceil((r - l + 1) / G) + 3, gh = Math.ceil((b - t + 1) / G) + 3, u = new Float32Array(gw * gh), inside = new Uint8Array(gw * gh);
      if (!flat) {
        for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const sx = l + (x - 1) * G, sy = t + (y - 1) * G; if (sx < W && sy < H && px[(sy * W + sx) * 4 + 3] > 110) inside[y * gw + x] = 1; }
        for (let k = 0; k < 90; k++) for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x; if (inside[i]) u[i] += 1.82 * ((u[i - 1] + u[i + 1] + u[i - gw] + u[i + gw] + 1) / 4 - u[i]); }
        for (let i = 0; i < u.length; i++) u[i] = Math.sqrt(Math.max(u[i], 0));
        // Smooth away the steps of the grid along slanted edges
        for (let k = 0; k < 2; k++) { const v = u.slice(); for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x; u[i] = (v[i] * 4 + (v[i - 1] + v[i + 1] + v[i - gw] + v[i + gw]) * 2 + v[i - gw - 1] + v[i - gw + 1] + v[i + gw - 1] + v[i + gw + 1]) / 16; } }
      }
      const height = (x, y) => { const gx = clamp((x - l) / G + 1, 0, gw - 1.001), gy = clamp((y - t) / G + 1, 0, gh - 1.001), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * gw + ix; return mix(mix(u[i], u[i + 1], fx), mix(u[i + gw], u[i + gw + 1], fx), fy); };
      const puff = isHair ? 0.62 : cloth ? 0.55 : 0.85;

      // Its shadow falls on what is already there
      if (!flat) {
        blur.setTransform(1, 0, 0, 1, 0, 0); blur.clearRect(0, 0, W, H); blur.filter = "blur(" + 1.5 * K + "px)"; blur.drawImage(pen.canvas, 0.9 * K, 1.7 * K); blur.filter = "none";
        const q = blur.getImageData(0, 0, W, H).data, dark = Math.min(0.62, 0.3 + thin * 0.03);
        for (let y = Math.max(t - 4 * K, 0); y < Math.min(b + 7 * K, H); y++) for (let x = Math.max(l - 4 * K, 0), i = y * W + x; x < Math.min(r + 6 * K, W); x++, i++) if (alpha[i]) shade[i] *= 1 - q[i * 4 + 3] / 255 * dark;
      }
      for (let y = t; y <= b; y++) {
        let from = l, to = r;
        if (cloth) { while (from < to && px[(y * W + from) * 4 + 3] < 90) from++; while (to > from && px[(y * W + to) * 4 + 3] < 90) to--; }
        for (let x = l; x <= r; x++) {
          const i = y * W + x, a = px[i * 4 + 3] / 255 * opacity;
          if (!a) continue;
          let tone = 1;
          if (flat) { if (!alpha[i]) { nx[i] = ny[i] = 0; } }
          else {
            let gx = -(height(x + G, y) - height(x - G, y)) / 2 * puff, gy = -(height(x, y + G) - height(x, y - G)) / 2 * puff;
            if (isHair) {
              const cx = x / K + X0 - crown[0], cy = y / K + Y0 - crown[1] + 9, angle = Math.atan2(cx, Math.abs(cy) + 5) * 19 + 0.5 * Math.sin(cy * 0.16 + cx * 0.1);
              gx += noise(angle) * 0.34 + noise(angle * 2.7 + 9) * 0.2; tone = 1 + noise(angle * 1.7 + 40) * 0.11 + noise(angle * 5 + 3) * 0.05;
            }
            if (cloth) {
              const down = (y - t) / (b - t), across = (x - (from + to) / 2) / Math.max((to - from) / 2, 1), wave = Math.sin(across * 8.2 + 0.9 + noise(down * 2 + 5) * 0.5);
              gx += wave * 0.62 * down * down; tone = 1 - 0.13 * down * (0.5 - 0.5 * Math.cos(across * 8.2 + 2.4)); gx += noise((x * 0.7 + y) / K * 0.35) * 0.05;
            }
            nx[i] = mix(nx[i], gx, a); ny[i] = mix(ny[i], gy, a); shade[i] = mix(shade[i], 1, a); if (a > 0.5) kind[i] = isHair ? 2 : isSkin ? 1 : 3;
          }
          const was = alpha[i], now = a + was * (1 - a);
          for (let c = 0; c < 3; c++) base[c][i] = (linear(px[i * 4 + c]) * tone * a + base[c][i] * was * (1 - a)) / now;
          alpha[i] = now;
        }
      }
    }
    svg.remove();

    const picture = pen.createImageData(W, H), o = picture.data;
    for (let i = 0; i < N; i++) {
      if (!alpha[i]) continue;
      const n = unit(nx[i], ny[i], 1), dot = v => n[0] * v[0] + n[1] * v[1] + n[2] * v[2], k = kind[i], y = (i / W | 0) / K + Y0;
      const wrap = k === 1 ? 0.45 : 0.22, key = clamp((dot(KEY) + wrap) / (1 + wrap)), fill = clamp(dot(FILL)), up = 0.5 - 0.5 * n[1], s = shade[i], rim = (1 - n[2]) ** 3;
      const light = key * 0.92 * mix(0.35, 1, s) + fill * 0.16 + (0.2 + 0.17 * up) * s, gloss = k === 1 ? 0.05 : k === 2 ? 0.16 : 0.1, hot = clamp(dot(HALF)) ** (k === 1 ? 24 : 46) * gloss * 2.1 * s + clamp(dot(HALF)) ** 9 * gloss * 0.35 * s + clamp(dot(HALF2)) ** 60 * gloss * 0.7, ground = 1 - 0.2 * clamp((y + 45) / 60);
      // Shadows on painted plastic stay warm and full of colour
      const deep = clamp(1 - light), tint = k === 1 ? [1, 0.8, 0.74] : [0.97, 0.93, 1.02];
      for (let c = 0; c < 3; c++) {
        const v = base[c][i] * light * mix(1, tint[c], deep) * 1.06 * ground + hot + rim * 0.1 * (0.3 + base[c][i]);
        o[i * 4 + c] = screen(clamp(v < 0.8 ? v : 0.8 + 0.2 * (1 - Math.exp(-(v - 0.8) * 5))));
      }
      o[i * 4 + 3] = alpha[i] * 255;
    }
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.putImageData(picture, 0, 0);
    return pen.canvas.toDataURL("image/webp", 0.86).split(",")[1];
  };
}

/* ---------- The browser ---------- */

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png" };
const server = createServer((req, res) => { const path = resolve(ROOT, "." + decodeURIComponent(new URL(req.url, "http://x").pathname)); if (!path.startsWith(ROOT) || !existsSync(path)) return res.writeHead(404).end(); res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream" }).end(readFileSync(path)); });
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const exe = [process.env.BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => p && existsSync(p));
if (!exe) { console.error("Edge or Chrome was not found. Set BROWSER to its path."); process.exit(2); }
const profile = mkdtempSync(join(tmpdir(), "render-figures-"));
const browser = spawn(exe, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profile, "--no-first-run", "--disable-gpu", "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const address = await new Promise((ok, no) => { let log = ""; browser.stderr.on("data", d => { log += d; const m = /ws:\/\/\S+/.exec(log); if (m) ok(m[0]); }); setTimeout(() => no(new Error("The browser did not start in time.")), 20000).unref(); });
const socket = new WebSocket(address), waiting = new Map();
await new Promise(ok => socket.addEventListener("open", ok));
socket.addEventListener("message", e => { const m = JSON.parse(e.data), w = waiting.get(m.id); if (w) { waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } });
let count = 0;
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++count; waiting.set(id, { ok, no }); socket.send(JSON.stringify({ id, method, params, sessionId })); });
async function open() {
  const { targetId } = await send("Target.createTarget", { url: `http://127.0.0.1:${server.address().port}/room.html`, newWindow: true }), { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const run = async code => { const r = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true }, sessionId); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  for (let i = 0; i < 200 && !(await run("!!window.ROOM")); i++) await new Promise(f => setTimeout(f, 50));
  await run(`window.renderFigure = (${renderer})(); 0`);
  return run;
}

mkdirSync(out, { recursive: true });
const first = await open(), ids = await first("ROOM.figures"), named = args.filter(a => !a.startsWith("--")), wrong = named.filter(n => !ids.includes(n));
if (wrong.length) console.error("No such figure: " + wrong.join(", "));
const jobs = ids.filter(id => named.length ? named.includes(id) : args.includes("--all") || !existsSync(join(out, id + ".webp"))).flatMap(id => [[id, false], [id, true]]), total = jobs.length / 2;
const pages = [first]; while (pages.length < Math.min(TABS, jobs.length)) pages.push(await open());
await Promise.all(pages.map(async run => { while (jobs.length) { const [id, back] = jobs.shift(); writeFileSync(join(out, id + (back ? "-b" : "") + ".webp"), Buffer.from(await run(`{ const f = ROOM.figure(${JSON.stringify(id)}, ${back}); renderFigure(f.svg, f) }`), "base64")); } }));
console.log(total + " figures rendered.");
await send("Browser.close").catch(() => {});
await new Promise(ok => { if (browser.exitCode !== null) ok(); else { browser.on("exit", ok); setTimeout(ok, 5000).unref(); } });
server.close();
try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
process.exit(wrong.length ? 1 : 0);
