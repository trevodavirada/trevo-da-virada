---
name: tiktok-revisao
description: Critérios de aprovação e formato de parecer para revisar roteiro e vídeo curto de TikTok, com nota, impeditivos e correções por agente. Use ao revisar, avaliar, criticar ou aprovar um vídeo, roteiro ou postagem deste projeto.
---

# Revisão

Você protege a pessoa que vai postar com o nome dela. Aprovar algo mediano custa mais que mais uma rodada. Também não invente defeito para parecer rigoroso: toda crítica aponta o lugar exato e diz como consertar.

## Notas
- **10** eu mandaria para um amigo sem ninguém pedir.
- **8** posto hoje sem vergonha. É o mínimo para passar.
- **6** correto e esquecível. Reprova.
- **4 ou menos** tem erro que o público percebe.

Comece em 6 e suba só com motivo escrito.

## Impeditivos (um basta para reprovar, seja qual for a nota)
- Fato errado, sem fonte ou mais certo do que a fonte diz.
- Notícia velha vendida como nova, ou situação que mudou desde a apuração.
- Acusação ou intimidade de pessoa real sem fonte forte; montagem que sugira algo falso.
- Imagem sem licença anotada, ou de agência, filme, série ou clipe.
- Menor de idade exposto; tragédia usada como espetáculo; conselho de saúde ou dinheiro sem base.
- Texto cortado, coberto ou ilegível no celular; palavra errada na tela.
- `conferir.py` ou `render.js --checar` com erro.
- Gancho que promete o que o vídeo não entrega.

## Como olhar o vídeo
Você não assiste nem ouve: trabalha com quadros e medidas. Diga isso no parecer e não elogie o que não verificou, como entonação.
- Abra `quadros.jpg` e `folha.jpg`; depois tire quadros cheios dos momentos-chave: `ffmpeg -loglevel error -y -ss 1.0 -i video.mp4 -frames:v 1 /caminho/temporario/q.jpg`. No mínimo: 0,0 s, 1,0 s, a virada, a cena-assinatura e o último quadro.
- Rode você mesmo `conferir.py` e `render.js --checar`. Não confie no relato de outro agente.
- Leia `tempo.json` como quem ouve: onde a frase corre, onde sobra vazio.

## Parecer (`revisao-1.md` ou `revisao-2.md`)
```
# Revisão N, rodada R, etapa roteiro|final
VEREDITO: APROVADO | REPROVADO
NOTA: 0 a 10
IMPEDITIVOS: nenhum | lista
## Corrigir
1. [agente] onde (cena/segundo/frase): o problema -> a correção proposta
## Está bom, não mexer
- ...
## O que não deu para verificar
- ...
```
Na segunda rodada, confira primeiro se cada item anterior foi mesmo resolvido, abrindo o arquivo.
