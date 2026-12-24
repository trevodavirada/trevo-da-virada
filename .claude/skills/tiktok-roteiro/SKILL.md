---
name: tiktok-roteiro
description: Como escrever roteiro falado de vídeo curto vertical (TikTok, Reels, Shorts) em português do Brasil, com gancho, ritmo, virada e final que emenda no começo. Use ao escrever, reescrever ou julgar roteiro, gancho, narração ou legenda de postagem de vídeo curto.
---

# Roteiro de vídeo curto

A pessoa está com o dedo na tela. Cada frase precisa dar motivo para ouvir a próxima.

## Estrutura (30 a 50 segundos, 85 a 140 palavras)

1. **Gancho, até 3 s, no máximo 12 palavras.** A coisa mais estranha, concreta ou útil do assunto, já na primeira palavra. Funciona no mudo: o texto grande da tela conta o mesmo.
2. **Aposta, até 8 s.** Por que isso importa ou o que não fecha na história. Abre uma pergunta que só o final responde.
3. **Desenvolvimento.** 3 a 5 passos. Cada um traz informação nova e puxa o seguinte com "só que", "por isso", "aí". Se dá para trocar dois passos de lugar sem perder nada, virou lista: reescreva.
4. **Virada, entre 60% e 80%.** O detalhe que muda como se entende o começo.
5. **Fecho.** Responde a pergunta aberta. A última frase emenda na primeira, para quem assiste de novo sem perceber. Pergunta para comentário só se for uma que a pessoa queira mesmo responder.

## Ganchos

| Fraco | Forte | Por quê |
|---|---|---|
| "Você sabia que os polvos são incríveis?" | "O polvo tem três corações. E dois param quando ele nada." | fato na frente, com um problema dentro |
| "Hoje vamos falar do novo filme" | "Esse filme custou mais que a missão que ele conta." | contraste que pede explicação |
| "Uma notícia chocante sobre a Lua" | "A Lua está fugindo da gente. Quatro centímetros por ano." | número concreto no lugar do adjetivo |

O gancho promete só o que o vídeo entrega. Isca que engana dá visualização curta e comentário bravo.

## Escrita para o ouvido

- Frases de 4 a 14 palavras. Leia em voz alta: onde faltar ar, corte.
- Português falado de Brasil: "a gente", "tá" quando soar natural. Sem gíria forçada.
- Número redondo e comparado: "do tamanho de três campos de futebol", não "21.420 metros quadrados".
- Corte "incrível", "surpreendente", "você não vai acreditar", "nesse vídeo", "fica até o final".
- Fuja de cara de texto de robô: "não é só X, é Y", trincas de adjetivo, frase de efeito vazia no fim.
- Afirmação incerta soa incerta: "a suspeita é", "segundo a NASA". Uma palavra basta.
- Um assunto por vídeo. O resto vira pauta de amanhã.

## Formato de `roteiro.json`

```json
{
 "titulo": "Polvo", "editoria": "ciencia", "promessa": "o que a pessoa leva em uma frase",
 "capa_em": 1.2,
 "cenas": [
  {"id": "1", "fala": "O polvo tem três corações.", "tela": "3 CORAÇÕES",
   "imagem": "o que se vê e o que se mexe", "fato": ["F1"], "respiro_depois": 0.1}
 ]}
```

- Uma cena por ideia visual, de 1,5 a 6 s. São 8 a 14 cenas.
- `fala` é o que aparece na legenda. Se a voz sintética for errar, ponha a grafia sonora em `fala_tts` (siglas, nomes estrangeiros, números: "2026" vira "dois mil e vinte e seis").
- `tela` tem no máximo 5 palavras e não repete a legenda: é o número, o nome ou o contraste.
- `fato` aponta para o item de `fatos.md`. Frase com informação e sem fato é reprovada.
- `imagem` descreve algo que dá para mostrar com texto animado, desenho, gráfico, mapa ou foto de uso livre.
