#!/usr/bin/env node
// uso: render.js PASTA [--checar] [--previa] [--fps 30]
//   --checar  procura problemas de layout e grava folha.jpg (2 quadros por cena), sem renderizar
//   --previa  render rápido em 540x960, 15 fps
// Lê PASTA/video.html + tempo.json + audio/final.wav; grava PASTA/video.mp4 e capa.jpg
const { chromium } = require("playwright"), { spawn, execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
const arg = process.argv.slice(2), pasta = path.resolve(arg[0]), tem = f => arg.includes(f);
const previa = tem("--previa"), fps = previa ? 15 : +(arg[arg.indexOf("--fps") + 1] * tem("--fps")) || 30, esc = previa ? .5 : 1;
const tempo = JSON.parse(fs.readFileSync(path.join(pasta, "tempo.json"))), aqui = __dirname;
// base.css, base.js e fontes são servidos da skill; o resto, da pasta do vídeo
const achar = u => { const p = decodeURIComponent(new URL(u).pathname).slice(1); for (const [r, b] of [["fontes/", path.join(aqui, "../assets")], ["base.", aqui]]) if (p.startsWith(r)) return path.join(b, p); return path.join(pasta, p) };
async function abrir(nav) {
  const pg = await (await nav.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: esc })).newPage();
  pg.on("pageerror", e => { console.error("ERRO na página:", e.message); process.exitCode = 1 });
  await pg.route("**/*", r => { const f = achar(r.request().url()); if (!f.startsWith(pasta) && !f.startsWith(path.join(aqui, ".."))) return r.abort(); return fs.existsSync(f) ? r.fulfill({ path: f }) : (console.error("arquivo não existe:", f), r.abort()) });
  await pg.goto("http://video.local/video.html"); await pg.evaluate(t => preparar(t), tempo); return pg;
}
const foto = (pg, t, q = 93) => pg.evaluate(t => { irPara(t); return new Promise(r => requestAnimationFrame(() => r())) }, t).then(() => pg.screenshot({ type: "jpeg", quality: q }));
(async () => {
  const nav = await chromium.launch();
  if (tem("--checar")) {
    const pg = await abrir(nav), vistos = {}, dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "folha-")); let k = 0;
    for (const c of tempo.cenas) {
      for (let t = c.inicio + .05; t < c.fim; t += .2) for (const e of await pg.evaluate(t => checar(t), t)) { const m = e.replace(/ t=[\d.]+/, "").replace(/ \[[-\d,]+\]$/, ""); (vistos[m] ??= []).push(e) }
      for (const x of [.3, .92]) fs.writeFileSync(path.join(dir, String(k++).padStart(3, "0") + ".jpg"), await foto(pg, c.inicio + (c.fim - c.inicio) * x, 85));
    }
    const col = Math.min(6, k); execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", path.join(dir, "%03d.jpg"), "-vf", `scale=324:-1,tile=${col}x${Math.ceil(k / col)}:padding=8:color=white`, "-frames:v", "1", path.join(pasta, "folha.jpg")]);
    // um erro só conta se durar: durante a animação de entrada o texto passa por fora mesmo
    const erros = Object.values(vistos).filter(v => v.length >= 3).map(v => v.at(-1));
    await nav.close(); console.log(erros.length ? erros.join("\n") : "layout ok"); if (erros.length) process.exitCode = 1; return;
  }
  const total = Math.ceil(tempo.duracao * fps), n = Math.max(2, Math.min(6, require("os").cpus().length)), pgs = await Promise.all(Array.from({ length: n }, () => abrir(nav)));
  const som = path.join(pasta, "audio/final.wav"), saida = path.join(pasta, previa ? "previa.mp4" : "video.mp4"), ini = Date.now();
  const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", fps, "-i", "-", ...(fs.existsSync(som) ? ["-i", som, "-c:a", "aac", "-b:a", "192k"] : []), "-t", tempo.duracao,
    "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", "-c:v", "libx264", "-preset", previa ? "veryfast" : "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", saida], { stdio: ["pipe", "inherit", "inherit"] });
  const fim = new Promise((ok, no) => ff.on("close", c => c ? no(Error("ffmpeg " + c)) : ok()));
  for (let i = 0; i < total; i += n) for (const b of await Promise.all(pgs.slice(0, total - i).map((p, j) => foto(p, (i + j) / fps)))) if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once("drain", r));
  ff.stdin.end(); await fim;
  if (!previa) fs.writeFileSync(path.join(pasta, "capa.jpg"), await foto(pgs[0], JSON.parse(fs.readFileSync(path.join(pasta, "roteiro.json"))).capa_em ?? 1));
  await nav.close(); console.log(`${path.basename(saida)}: ${total} quadros em ${((Date.now() - ini) / 1000).toFixed(0)}s`);
})().catch(e => { console.error(e.message); process.exit(1) });
