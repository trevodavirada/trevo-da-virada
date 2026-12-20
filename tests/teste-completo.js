// Teste automático do Trevo da Virada.
// Uso: node tests/teste-completo.js [endereço]
// Sem endereço, testa o index.html desta pasta. Precisa do Playwright (npm i playwright).
const { chromium } = require('playwright');
const path = require('path');

const URL = process.argv[2] || 'file://' + path.resolve(__dirname, '..', 'index.html');
let ok = 0, falhas = [];
const check = (cond, nome, extra = '') => {
  if (cond) { ok++; console.log('  ✓ ' + nome); }
  else { falhas.push(nome + (extra ? ' → ' + extra : '')); console.log('  ✗ ' + nome + (extra ? ' → ' + extra : '')); }
};
const secao = t => console.log('\n' + t);
// os valores em reais usam espaço especial (sem quebra) depois de "R$"
const txt = async (p, sel) => (await p.textContent(sel)).replace(/\u00a0/g, ' ');

(async () => {
  const browser = await chromium.launch();
  const erros = [];
  const novaPagina = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, ...opts });
    const p = await ctx.newPage();
    p.on('pageerror', e => erros.push(e.message));
    p.on('console', m => m.type() === 'error' && !/favicon/.test(m.text()) && erros.push(m.text()));
    return p;
  };
  const abrir = async (p) => {
    await p.goto(URL); await p.waitForTimeout(700);
    if (await p.isVisible('#intro')) { await p.click('#intro [data-close]'); await p.waitForTimeout(350); }
  };
  const tela = async (p, nome) => { await p.evaluate(n => { location.hash = n; }, nome); await p.waitForTimeout(150); };
  const carrinho = async (p, jogos, pessoas = 1) => { if (!p.url().startsWith(URL.slice(0, 8))) await p.goto(URL); return p.evaluate(([j, n]) => {
    localStorage.setItem('mvc', JSON.stringify(j));
    const s = JSON.parse(localStorage.getItem('mvs') || '{}'); s.pp = n; localStorage.setItem('mvs', JSON.stringify(s));
  }, [jogos, pessoas]); };
  const jogos6 = k => Array.from({ length: k }, (_, i) => [1, 2, 3, 4, 5, 6 + i]);

  const p = await novaPagina();

  secao('1. Abertura');
  await p.goto(URL); await p.waitForTimeout(800);
  check(await p.isVisible('#intro'), 'aviso inicial aparece');
  await p.click('#intro [data-close]'); await p.waitForTimeout(400);
  check(!(await p.isVisible('#intro')), 'aviso inicial fecha');
  const t1 = await p.textContent('#hcm'); await p.waitForTimeout(1200); const t2 = await p.textContent('#hcm');
  check(/^\d\d:\d\d:\d\d$/.test(t1) && t1 !== t2, 'cronômetro do topo roda de segundo em segundo', `${t1} → ${t2}`);
  check(/^\d+$/.test(await p.textContent('#cdd')), 'contagem regressiva do prêmio preenchida');

  secao('2. Escolher números');
  await tela(p, 'numeros');
  check((await p.locator('.n').count()) === 60, 'grade mostra 60 dezenas');
  for (const n of [3, 8, 15, 22, 41, 59]) await p.click(`.n[data-n="${n}"]`);
  check((await txt(p, '#cnt')).includes('6 selecionados'), 'conta 6 selecionados com preço');
  await p.click('#add');
  check((await txt(p, '#gc')).includes('1 · R$ 6,00'), 'jogo entra no carrinho por R$ 6,00');
  for (const n of [3, 8, 15, 22, 41, 59]) await p.click(`.n[data-n="${n}"]`);
  await p.click('#add');
  check((await txt(p, '#cnt')).includes('já está no carrinho'), 'bloqueia jogo repetido');
  await p.click('#clr');
  for (let n = 1; n <= 21; n++) await p.click(`.n[data-n="${n}"]`);
  check((await p.locator('.n.sel').count()) === 20, 'não deixa passar de 20 números');
  await p.click('#clr'); await p.click('#rnd');
  check((await p.locator('.n.sel').count()) === 6, 'sugestão aleatória marca 6 números');
  await p.click('#clr');
  await p.click('[data-o="zero"]');
  check((await p.locator('.n').count()) < 60 && (await p.textContent('#si')).includes('não muda a chance'), 'filtro "nunca saíram" com aviso');
  await p.click('[data-o="num"]');

  secao('3. Gerador');
  await tela(p, 'gerador');
  await p.fill('#g_q', '3'); await p.fill('#g_n', '6');
  await p.click('#gen');
  const gerados = await p.evaluate(() => JSON.parse(localStorage.getItem('mvc')).slice(1));
  check(gerados.length === 3, 'gera 3 jogos e coloca no carrinho');
  check(gerados.every(g => !g.some((x, i) => i && x - g[i - 1] === 1)), 'regra "sem números seguidos" respeitada');
  check(gerados.every(g => Math.abs(g.filter(x => x % 2 === 0).length - 3) <= 1), 'regra de pares e ímpares respeitada');

  secao('4. Carrinho: editar e remover');
  await tela(p, 'carrinho');
  check((await p.locator('#cl .g').count()) === 4, 'carrinho mostra 4 jogos');
  check((await txt(p, '#tot')).includes('24,00'), 'total de 4 jogos = R$ 24,00');
  await p.click('#cl [data-a=ed][data-i="0"]'); await p.waitForTimeout(200);
  check((await txt(p, '#cnt')).includes('Editando o jogo 1') && await p.isVisible('#cxl'), 'editar abre o jogo na grade');
  await p.click('.n[data-n="59"]'); await p.click('.n[data-n="60"]'); await p.click('#add'); await p.waitForTimeout(200);
  check((await p.locator('#cl .g .nums').first().textContent()).endsWith('60'), 'jogo editado salvo no mesmo lugar');
  await p.click('#cl [data-a=ed][data-i="1"]'); await p.click('#cxl'); await p.waitForTimeout(150);
  check((await p.locator('#cl .g').count()) === 4, 'cancelar edição não muda o carrinho');
  await p.click('#cl [data-a=rm][data-i="3"]');
  check((await p.locator('#cl .g').count()) === 3, 'remover jogo funciona');

  secao('4b. Esvaziar carrinho (confirmação e desfazer)');
  check(!(await p.isVisible('#emp')) || (await p.textContent('#emp')) === 'Esvaziar carrinho', 'botão "Esvaziar carrinho" com nome claro');
  await p.click('#emp');
  check((await p.textContent('#emp')).includes('Toque de novo') && (await p.locator('#cl .g').count()) === 3, 'primeiro toque só pede confirmação');
  await p.click('#emp');
  check((await p.locator('#cl .g').count()) === 0 && (await p.textContent('#emp')).startsWith('Desfazer'), 'segundo toque esvazia e oferece desfazer');
  await p.click('#emp');
  check((await p.locator('#cl .g').count()) === 3, 'desfazer traz os 3 jogos de volta');
  check((await p.textContent('#clr')) === 'Limpar seleção' && (await p.textContent('#rclr')) === 'Apagar dezenas', 'botões "Limpar" com nomes diferentes');

  secao('5. Regras do bolão');
  const bolao = async (jogos, pessoas) => { await carrinho(p, jogos, pessoas); await abrir(p); await tela(p, 'carrinho'); return txt(p, '#bolv'); };
  let b = await bolao(jogos6(2), 2); check(b.includes('Abaixo do mínimo'), '2 jogos (R$ 12) ficam abaixo do mínimo de R$ 18');
  b = await bolao(jogos6(3), 2); check(b.includes('2 cotas de R$ 9,00'), '3 jogos, 2 pessoas: 2 cotas de R$ 9,00');
  b = await bolao(jogos6(3), 3); check(b.includes('só 2 cotas'), '3 jogos, 3 pessoas: recusa (cota mínima R$ 7)');
  b = await bolao(jogos6(10), 8); check(b.includes('8 cotas de R$ 7,50'), '10 jogos, 8 pessoas: 8 cotas de R$ 7,50');
  b = await bolao(jogos6(10), 9); check(b.includes('de 2 a 8 cotas'), '10 jogos, 9 pessoas: recusa (máximo 8 cotas)');
  b = await bolao(jogos6(12), 2); check(b.includes('2 bolões'), '12 jogos viram 2 bolões (máximo 10 por bolão)');
  b = await bolao([[1, 2, 3, 4, 5, 6, 7]], 5); check(b.includes('5 cotas de R$ 8,40'), 'jogo de 7 números, 5 pessoas: cotas de R$ 8,40');
  b = await bolao(jogos6(3), 1); check(b.includes('2 pessoas ou mais'), 'com 1 pessoa, só explica o bolão');

  secao('6. Conferir resultado');
  await carrinho(p, [[28, 30, 33, 43, 51, 57], [1, 2, 3, 4, 5, 6, 28, 30, 33, 43], [7, 9, 11, 13, 17, 19]]);
  await abrir(p); await tela(p, 'carrinho');
  await p.fill('#rn', '1 2 3'); await p.click('#rok');
  check((await p.textContent('#rm')).includes('exatamente 6'), 'recusa resultado com menos de 6 números');
  await p.click('#rtest');
  const r = await p.textContent('#rr');
  check(r.includes('Sena: 1'), 'jogo igual ao concurso 3099 dá sena');
  check(r.includes('15 quadras'), 'jogo de 10 números com 4 acertos dá 15 quadras');

  secao('7. Comparar e colar mensagem do WhatsApp');
  const msg = '*Meus Números*\n\n*01)* 10 - 20 - 30 - 40 - 50 - 60\n*02)* 05 - 15 - 25 - 35 - 45 - 55\n\nTotal: R$ 12,00 · 2 jogos · 12 dezenas diferentes\nChance de sena: 1 em 25.031.930\nBolão com 2 pessoas: R$ 6,00 cada\n\nPara ter os mesmos jogos e conferir depois do sorteio, cole esta mensagem.';
  await tela(p, 'comparar'); await p.click('#colar summary');
  await p.fill('#pt', msg); await p.click('#imp');
  const im = await p.textContent('#impm');
  check(im.startsWith('2 jogos adicionados') && !im.includes('ignorada'), 'cola a mensagem e importa só os 2 jogos', im);
  await p.click('#cmm [data-m=a]');
  check((await p.textContent('#cm-a')).includes('3070–3099'), 'comparação usa os concursos 3070 a 3099');
  check((await p.locator('#cm .cj').first().locator('.dots i').count()) === 47, 'cada jogo mostra 47 bolinhas (17 Viradas + 30 Mega-Sena)');
  await p.click('#cmm [data-m=b]');
  check(await p.isVisible('#cp .vd') && (await p.locator('#cp .kp div').count()) === 3, 'entre seus jogos: veredito e 3 números grandes');

  secao('8. Dados salvos e apagar');
  await abrir(p); await tela(p, 'carrinho');
  check((await p.locator('#cl .g').count()) === 5, 'carrinho continua salvo depois de recarregar');
  await tela(p, 'apoie'); await p.click('#wipe');
  check((await p.textContent('#wipe')).includes('Toque de novo'), 'apagar pede confirmação');
  await p.click('#wipe'); await tela(p, 'carrinho');
  check((await p.locator('#cl .g').count()) === 0, 'apagar dados esvazia o carrinho');

  secao('9. Copiar jogos e janela de apoio');
  await carrinho(p, jogos6(3)); await abrir(p); await tela(p, 'carrinho');
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.click('#cpy'); await p.waitForTimeout(150);
  check((await p.textContent('#cpy')).includes('3 jogos copiados'), 'botão confirma "3 jogos copiados"');
  check((await p.locator('.pop i').count()) > 0, 'bolinhas estouram do botão');
  await p.waitForTimeout(1200);
  check(await p.isVisible('#dn'), 'copiar abre a janela de confirmação e apoio');
  check((await p.textContent('#dh')) === 'Seus 3 jogos foram copiados!' && (await p.locator('#okg span').count()) === 3, 'janela mostra o check e os 3 jogos copiados');
  check((await p.evaluate(() => document.getElementById('dn').scrollTop)) === 0, 'janela abre no topo, com o check à vista');
  const copiado = await p.evaluate(() => navigator.clipboard.readText());
  check(copiado.includes('01 - 02 - 03 - 04 - 05 - 06'), 'jogos estão mesmo na área de transferência');
  check(copiado.startsWith('*Meus Números*\n\n*01)* 01 - 02') && copiado.includes('\n*03)* '), 'texto copiado com negrito do WhatsApp (*Meus Números* e *01)*)');
  const wa = decodeURIComponent((await p.getAttribute('#wa', 'href')).split('text=')[1]);
  check(wa.startsWith('*Meus Números*\n\n*01)* '), 'mensagem do WhatsApp com o mesmo negrito');
  check((await p.textContent('#dk')).length > 20, 'chave Pix aparece na janela');
  await p.click('#dn [data-close]'); await p.waitForTimeout(400);
  check(!(await p.isVisible('#dn')), 'janela de apoio fecha');

  secao('10. Telas e temas');
  for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) {
    for (const tema of ['light', 'dark']) {
      const q = await novaPagina({ viewport: { width: w, height: h }, colorScheme: tema });
      await carrinho(q, jogos6(3), 2);
      await abrir(q);
      for (const t of ['inicio', 'numeros', 'gerador', 'carrinho', 'comparar', 'apoie']) {
        await tela(q, t);
        const larg = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (larg > 1) check(false, `${w}px ${tema}: tela ${t} sem rolagem para o lado`, `sobra ${larg}px`);
      }
      check(true, `${w}px, tema ${tema === 'light' ? 'claro' : 'escuro'}: nenhuma tela passa da largura`);
      await q.context().close();
    }
  }

  secao('Erros no console');
  check(erros.length === 0, 'nenhum erro de JavaScript', erros.slice(0, 3).join(' | '));

  console.log(`\nResultado: ${ok} passaram, ${falhas.length} falharam`);
  if (falhas.length) { console.log('Falhas:\n- ' + falhas.join('\n- ')); process.exitCode = 1; }
  await browser.close();
})();
