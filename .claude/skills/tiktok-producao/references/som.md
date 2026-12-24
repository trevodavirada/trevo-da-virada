# Som

## Voz
- Voz padrão `pt_BR-faber-medium` (Piper, roda aqui, grátis). Ritmo entre 0.85 e 0.95; o alvo é 2,6 a 3,2 palavras por segundo.
- Você não consegue ouvir, então confira por texto: leia cada fala procurando sigla, nome estrangeiro, número, unidade e palavra de som dúbio. Escreva em `fala_tts` como se fala ("ENE-A-ESSE-A" não: "Nasa"; "Spielberg" vira "Ispílbergue").
- Pausa também é edição: `respiro_antes` de 0.25 a 0.5 antes da virada; `respiro_depois` de 0.05 a 0.1 onde a ideia continua.

## Trilha e efeitos (`som.json`)
```json
{"clima": "curioso", "bpm": 100, "tom": 57, "volume_trilha": 0.5,
 "silencios": [[21.4, 21.9]],
 "efeitos": [{"t": 0.0, "tipo": "impacto", "volume": 0.7}]}
```
- `clima`: `tensao`, `curioso`, `leve`, `epico`. Varie `tom` (52 a 62) e `bpm` (84 a 120) para os vídeos do dia não soarem iguais.
- Efeito marca acontecimento da tela: `virada` no corte forte, `pop` quando algo surge, `tique` em contador, `subida` terminando exatamente na revelação (dura 1,2 s), `impacto` na revelação, `brilho` no fecho. De 6 a 12 por vídeo. Em todo corte, cansa.
- Um `silencio` curto antes da virada vale mais que qualquer efeito.
- Use os tempos de `tempo.json` (início de cena, palavra), não chute.
- A trilha é gerada pelo kit, sem direito autoral. Se a pessoa quiser um som em alta do TikTok, ela põe na hora de postar, com volume entre 5% e 10%.
