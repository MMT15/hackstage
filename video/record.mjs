// Înregistrează automat demo-ul Trend Radar: Chrome headless + screencast CDP → cadre JPEG → MP4 (ffmpeg).
// node record.mjs <baseUrl> <out.mp4>
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const FFMPEG = require("ffmpeg-static");
console.log("ffmpeg:", FFMPEG);
const [BASE = "http://localhost:3300", OUT = "trend-radar-demo.mp4"] = process.argv.slice(2);
const CH = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const DIR = path.resolve("frames");
rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR);

const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(CH, ["--headless=new", "--hide-scrollbars", "--mute-audio", `--remote-debugging-port=${port}`,
  `--user-data-dir=${process.env.TEMP}/cdp-video-${port}`, "--window-size=1920,1080", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let tabs;
for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const frames = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result ?? d.error); pending.delete(d.id); return; }
  if (d.method === "Page.screencastFrame") {
    const { data, metadata, sessionId } = d.params;
    const file = `f${String(frames.length).padStart(5, "0")}.jpg`;
    writeFileSync(path.join(DIR, file), Buffer.from(data, "base64"));
    frames.push({ file, t: metadata.timestamp });
    ws.send(JSON.stringify({ id: ++id, method: "Page.screencastFrameAck", params: { sessionId } }));
  }
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r?.exceptionDetails) throw new Error(`JS: ${r.exceptionDetails.text} ${r.exceptionDetails.exception?.description ?? ""}\n${expression}`);
  return r?.result?.value;
};

// Ajutoare injectate în fiecare document: subtitlu, derulare lină, căutare după text, card de final.
const HELPERS = `
window.__cap = (text) => {
  let el = document.getElementById("__cap");
  if (!el) {
    el = document.createElement("div");
    el.id = "__cap";
    el.style.cssText = "position:fixed;left:50%;bottom:44px;transform:translateX(-50%);z-index:99999;max-width:min(78vw,1100px);" +
      "padding:16px 26px;border-radius:18px;background:rgba(7,11,17,.86);border:1px solid rgba(255,255,255,.14);" +
      "backdrop-filter:blur(14px);color:#f1f5f4;font:500 23px/1.4 var(--font-sans),system-ui,sans-serif;text-align:center;" +
      "box-shadow:0 18px 50px rgba(0,0,0,.45);transition:opacity .45s ease;opacity:0;text-wrap:balance";
    document.body.appendChild(el);
  }
  if (!text) { el.style.opacity = "0"; return; }
  el.style.opacity = "0";
  setTimeout(() => { el.textContent = text; el.style.opacity = "1"; }, el.textContent ? 300 : 0);
};
window.__y = (text) => {
  const els = [...document.querySelectorAll("h1,h2,h3,h4,[data-slot=card-title],button,p,div")];
  const e = els.find((x) => x.children.length < 4 && x.textContent.trim().startsWith(text));
  if (!e) throw new Error("nu găsesc: " + text);
  return e.getBoundingClientRect().top + scrollY - 96;
};
window.__scroll = (to, ms) => new Promise((res) => {
  const from = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  const target = Math.max(0, Math.min(max, typeof to === "string" ? __y(to) : to));
  const t0 = performance.now();
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const step = (now) => {
    const p = Math.min(1, (now - t0) / ms);
    scrollTo(0, from + (target - from) * ease(p));
    p < 1 ? requestAnimationFrame(step) : res();
  };
  requestAnimationFrame(step);
});
window.__click = (sel, text) => {
  const e = [...document.querySelectorAll(sel)].find((x) => !text || x.textContent.trim().startsWith(text));
  if (!e) throw new Error("nu găsesc click: " + sel + " " + (text || ""));
  e.click();
};
window.__end = () => {
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;" +
    "background:radial-gradient(ellipse 60% 50% at 50% 40%,rgba(74,222,128,.10),transparent 70%),#070b11;color:#f1f5f4;opacity:0;transition:opacity .8s ease;text-align:center";
  el.innerHTML = '<div style="display:flex;align-items:center;gap:16px;font:700 64px/1 var(--font-sans),system-ui;letter-spacing:-.02em">' +
    '<span style="width:18px;height:18px;border-radius:50%;background:#4ade80;box-shadow:0 0 30px #4ade80"></span>Trend Radar</div>' +
    '<div style="font:400 28px/1.4 var(--font-sans),system-ui;color:#a3b1b8;max-width:900px">Care dintre piesele voastre a început deja să fie un trend.</div>' +
    '<div style="font:400 18px/1.4 var(--font-sans),system-ui;color:#6b7a83;margin-top:18px">Prototip HACKSTAGE 2026 · date colectate pe 13 dec 2026 · planurile sunt generate cu AI</div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => (el.style.opacity = "1"));
};
`;

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 810, deviceScaleFactor: 4 / 3, mobile: false });
await send("Page.addScriptToEvaluateOnNewDocument", { source: HELPERS });

// Anunțul de cookie-uri: îl marcăm ca închis înainte de înregistrare.
await send("Page.navigate", { url: BASE + "/metodologie" });
await sleep(1500);
await js(`localStorage.setItem("tr-cookie-notice-v1", new Date().toISOString())`);

async function go(url) {
  await send("Page.navigate", { url: BASE + url });
  await sleep(2200);
}
async function waitPath(p) {
  for (let i = 0; i < 50; i++) { if ((await js("location.pathname")) === p) break; await sleep(100); }
  await sleep(1300);
}

await go("/");
const t0 = Date.now();
await send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });

// 1. Prima pagină
await sleep(600);
await js(`__cap("Trend Radar urmărește piesele Global Records pe TikTok, Spotify și YouTube România.")`);
await sleep(3800);
await js(`__scroll(innerHeight * 1.05, 2600)`);
await sleep(2200);

// 2. Catalogul vostru
await js(`__click('header a[href="/catalog"]')`);
await waitPath("/catalog");
await js(`__cap("Catalogul: fiecare piesă, cu poziția ei în topuri și semnalele de pe TikTok.")`);
await sleep(3000);
await js(`__scroll("Ce urcă acum", 2200)`);
await sleep(2600);
await js(`__scroll("Toate", 1800)`);
await sleep(600);
await js(`__click("button", "Cu alertă")`);
await js(`__cap("Filtrul „Cu alertă”: piesele care ies acum din ritmul lor normal.")`);
await sleep(1200);
await js(`__scroll(scrollY + 260, 1400)`);
await sleep(2600);

// 3. Modelul: ritmul normal (graficul Spotify de la Papaya)
await js(`__click('a[href="/catalog/track-28"]')`);
await waitPath("/catalog/track-28");
await js(`__cap("Modelul învață ritmul normal al fiecărei piese (linia punctată) și semnalează când piesa iese din el.")`);
await js(`__scroll("Streamuri pe zi", 1800)`);
await sleep(4800);

// 4. O alertă cu dovezile: „4 străzi”
await go("/catalog/track-34");
await js(`__cap("„4 străzi” (Erika Isac) a intrat nou în topul YouTube România: alertă A, piesă nouă care pornește.")`);
await sleep(4200);
await js(`__cap("Fiecare alertă vine cu dovezile: sursa, cifra și data.")`);
await js(`__scroll("Dovezile", 2400)`);
await sleep(3600);

// 5. Planul de acțiune
await js(`__cap("Plus un plan de acțiune pentru label, generat cu AI. Decizia rămâne la voi.")`);
await js(`__scroll("Planul de acțiune", 2200)`);
await sleep(2600);
await js(`__scroll(scrollY + 420, 3800)`);
await sleep(1800);

// 6. Final
await js(`__cap("")`);
await js(`__end()`);
await sleep(4000);

await send("Page.stopScreencast");
const total = (Date.now() - t0) / 1000;
await sleep(300);
ws.close();
chrome.kill();

// Durata fiecărui cadru = până la următorul (screencast-ul trimite cadre doar când se schimbă ecranul).
const lines = [];
const start = frames[0].t;
frames.forEach((f, i) => {
  const next = frames[i + 1]?.t ?? start + total;
  lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
});
lines.push(`file '${frames.at(-1).file}'`);
writeFileSync(path.join(DIR, "list.txt"), lines.join("\n"));
console.log(`cadre: ${frames.length}, durată: ${total.toFixed(1)}s`);

const r = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", "list.txt",
  "-vf", "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
  "-movflags", "+faststart", path.resolve(OUT)], { cwd: DIR, encoding: "utf-8", maxBuffer: 64 * 1024 * 1024 });
if (r.status !== 0) { console.error(r.error ?? r.stderr); process.exit(1); }
console.log("gata:", path.resolve(OUT));
process.exit(0);
