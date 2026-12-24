// Relógio do vídeo: nada anda sozinho, cada quadro é montado por irPara(t).
(() => {
  const norma = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9%$]/g, "");
  let T, cenas, anims = [], grupos = [], leg;
  window.preparar = async tempo => {
    T = window.TEMPO = tempo;
    cenas = T.cenas.map(c => ({ ...c, el: document.querySelector(`.cena[data-cena="${c.id}"]`) }));
    const faltam = cenas.filter(c => !c.el).map(c => c.id);
    if (faltam.length) throw Error("cenas sem HTML: " + faltam);
    for (const c of cenas) for (const el of c.el.querySelectorAll("[data-quando]")) {
      // data-quando="palavra" ou "palavra#2" (segunda vez que ela aparece na fala da cena)
      const [alvo, n = 1] = el.dataset.quando.split("#");
      const p = c.palavras.filter(p => norma(p.p) === norma(alvo))[n - 1];
      if (!p) throw Error(`cena ${c.id}: data-quando="${el.dataset.quando}" não está na fala`);
      el.style.animationDelay = Math.max(0, p.i - c.inicio + (+el.dataset.ajuste || 0)) + "s";
    }
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.decode().catch(() => { throw Error("imagem quebrada: " + i.src) })));
    anims = document.getAnimations().map(a => { a.pause(); const el = a.effect.target.closest(".cena"); return { a, c: cenas.find(c => c.el === el) } });
    if (!document.body.hasAttribute("data-sem-legenda")) {
      leg = document.body.appendChild(Object.assign(document.createElement("div"), { id: "legenda" }));
      for (const c of cenas) {
        if (c.el.hasAttribute("data-sem-legenda")) continue;
        let g = [];
        const fecha = () => { if (g.length) grupos.push(g); g = [] };
        for (const p of c.palavras) { g.push(p); if (g.length === 3 || g.map(x => x.p).join(" ").length > 17 || /[.,!?:]$/.test(p.p)) fecha() }
        fecha();
      }
    }
    if (window.aoPreparar) await window.aoPreparar(cenas);
    return T.duracao;
  };
  window.irPara = t => {
    for (const c of cenas) c.el.classList.toggle("ativa", t >= c.inicio && t < c.fim || (c === cenas.at(-1) && t >= c.fim));
    for (const { a, c } of anims) a.currentTime = Math.max(0, t - (c ? c.inicio : 0)) * 1000;
    if (leg) {
      const k = grupos.findIndex((g, i) => t >= g[0].i && t < Math.min(g.at(-1).f + .25, grupos[i + 1]?.[0].i ?? 1e9));
      leg.innerHTML = k < 0 ? "" : grupos[k].map(p => `<span class="${t >= p.i && t < p.f ? "viva" : ""}">${p.p}</span>`).join(" ");
    }
    // gancho para contador, canvas e gráficos: (t global, cena, t dentro da cena)
    const c = cenas.find(c => t >= c.inicio && t < c.fim) || cenas.at(-1);
    if (window.aoQuadro) window.aoQuadro(t, c, t - c.inicio);
  };
  // lista textos cortados, cobertos pelo app ou pequenos demais para celular
  window.checar = t => {
    irPara(t); const erros = [], S = { l: 60, r: 1080 - 150, t: 180, b: 1920 - 400 };
    const c = cenas.find(c => c.el.classList.contains("ativa"));
    const alvos = [...c.el.querySelectorAll("*"), ...(leg ? [leg] : [])];
    for (const el of alvos) {
      if (el.closest("[data-decorativo]")) continue;
      const txt = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join("") || (el === leg ? leg.textContent : "");
      if (!txt || !el.checkVisibility({ opacityProperty: true })) continue;
      const g = document.createRange(); g.selectNodeContents(el); const r = g.getBoundingClientRect(), px = parseFloat(getComputedStyle(el).fontSize);
      if (!r.width) continue;
      if (r.left < S.l || r.right > S.r || r.top < S.t || r.bottom > S.b) erros.push(`cena ${c.id} t=${t.toFixed(1)} fora da área segura: "${txt.slice(0, 40)}" [${[r.left, r.top, r.right, r.bottom].map(Math.round)}]`);
      if (px < 30 && !el.closest("#credito,.credito")) erros.push(`cena ${c.id} texto pequeno (${px}px): "${txt.slice(0, 40)}"`);
      if (leg?.textContent && el !== leg && !el.closest(".credito")) { const q = leg.getBoundingClientRect(); if (r.bottom > q.top && r.top < q.bottom && r.right > q.left && r.left < q.right) erros.push(`cena ${c.id} t=${t.toFixed(1)} texto embaixo da legenda: "${txt.slice(0, 40)}"`) }
    }
    return erros;
  };
})();
