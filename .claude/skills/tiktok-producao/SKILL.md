---
name: tiktok-producao
description: Kit de produção de vídeo vertical 1080x1920 com narração em português, trilha original, legenda palavra por palavra e animação em HTML renderizada para MP4. Use ao criar arte, animar, gravar narração, mixar, renderizar ou conferir tecnicamente um vídeo de TikTok, Reels ou Shorts neste projeto.
---

# Kit de produção

O áudio manda no tempo: `voz.py` grava a narração e cria `tempo.json`; a animação segue esse relógio. Mudou a fala, rode tudo de novo a partir da voz.

```bash
K=.claude/skills/tiktok-producao/scripts; PY=~/.cache/tiktok/venv/bin/python
bash $K/preparar.sh              # instala voz e dependências (a máquina é zerada entre sessões)
$PY $K/voz.py PASTA              # audio/voz.wav + tempo.json (--ritmo 0.92; --mudo sem voz)
$PY $K/mixar.py PASTA            # som.json -> audio/final.wav em -14 LUFS
node $K/render.js PASTA --checar # layout + folha.jpg, em segundos
node $K/render.js PASTA --previa # previa.mp4 leve
node $K/render.js PASTA          # video.mp4 + capa.jpg
$PY $K/conferir.py PASTA         # exame técnico + quadros.jpg
```

- **Arte e imagens:** leia `references/arte.md`.
- **Voz, trilha e efeitos:** leia `references/som.md`.

## Contrato do `video.html`

```html
<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="base.css"><script src="base.js"></script>
<section class="cena" data-cena="1">
  <img class="fundo aproxima" src="img/polvo.jpg">
  <div class="seguro"><h1 class="carimbo" data-quando="três">3</h1></div>
</section>
```

- Uma `.cena` por cena do roteiro, com o mesmo `id`. `base.css`, `base.js` e `fontes/` são servidos pelo kit; não copie.
- `data-quando="palavra"` faz o elemento entrar quando ela é dita (`"palavra#2"` para a segunda vez; `data-ajuste="-0.1"` adianta). `--d` dá atraso fixo.
- Só vale animação CSS (`animation`) ou a função `aoQuadro(t, cena, tLocal)` para contador, canvas e SVG. `transition`, `setTimeout`, GIF e `<video>` não funcionam: o vídeo é montado quadro a quadro. Em `aoQuadro`, o desenho depende só de `t`, porque os quadros saem fora de ordem. Aleatório precisa de semente fixa.
- Todo texto de leitura fica em `.seguro`. O app cobre topo, base e lado direito. A legenda automática ocupa a faixa a partir de 1290 px; nada escrito embaixo dela. Texto que é só textura leva `data-decorativo`.
- Nada vem da internet durante o render: baixe para `img/` antes.
