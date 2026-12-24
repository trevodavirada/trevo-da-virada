# Arte

## Princípio
Cada vídeo parte do assunto, não de um modelo. Pergunte: que objeto, material ou documento pertence a este tema? Bilhete de cinema, carta celeste, painel de aeroporto, ficha de laboratório. A cor, a textura e o jeito de se mover saem daí. Dois vídeos do mesmo dia não podem parecer irmãos.

O que se repete e vira marca do canal: a legenda, a fonte da legenda e o corte seco.

## Decisões que o `arte.md` precisa trazer
- **Mundo visual** em uma frase e o motivo ligado ao assunto.
- **Paleta:** fundo, texto, um destaque e no máximo um apoio, em hex. O destaque vai em `--destaque` e só marca o que importa.
- **Tipos:** Bricolage (título com personalidade), Archivo (números e impacto, estica de 62% a 125%), Instrument (texto de apoio). No máximo dois por vídeo.
- **Uma cena-assinatura:** a que faria alguém tirar print. Gaste o esforço nela.
- **Tabela por cena:** o que se vê, o que se mexe, o arquivo usado.

Evite o visual genérico de IA: degradê roxo e azul, brilho neon, cartão de vidro, emoji gigante, partícula sem motivo, tudo centralizado em toda cena.

## Movimento
- O primeiro quadro já tem imagem e texto. Nunca começa em preto nem em tela vazia.
- Algo relevante muda a cada 1,5 a 3 s: corte, zoom, número, traço que se desenha.
- Uma ideia por tela. Título de 110 px para cima, apoio de 44 px para cima.
- Movimento explica: a barra cresce porque o valor cresce, o mapa anda para onde a história vai.
- Varie a escala: um detalhe enorme, depois um plano aberto.

## Imagens
Ordem de preferência: desenho próprio em SVG ou canvas, gráfico ou mapa próprio, foto de uso livre.
- Fontes de foto: NASA (images-api.nasa.gov) e Wikimedia Commons (API em commons.wikimedia.org). Só domínio público, CC0, CC BY e CC BY-SA. Nunca foto de agência, pôster, trecho de filme, clipe ou print de rede social: derruba o vídeo por direito autoral.
- Registre cada uma em `creditos.json`: `{"arquivo","titulo","autor","licenca","origem"}`. CC BY pede nome na tela (`<div id="credito">` ou classe `.credito`) e na postagem.
- Abra a imagem e veja se é mesmo o que diz ser, com nitidez para 1080 px.
- Pessoa real só em foto verdadeira, sem alterar rosto, corpo, roupa ou situação. Não gere imagem de pessoa real e não junte foto e texto de um jeito que sugira algo que não aconteceu. Sem foto livre, resolva com nome, objeto ou silhueta genérica.
- Ilustração de algo que tem registro real leva a palavra "ilustração" na tela.
