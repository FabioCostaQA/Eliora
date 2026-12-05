# Vídeo de prospecção da Eliora

Vídeo curto para redes sociais (25 s), feito 100% em código com [Remotion](https://www.remotion.dev).
Fica separado do site e não altera nenhum arquivo dele. O código fica guardado aqui; os vídeos são para baixar.

## Roteiro

| Tempo | Cena | O que acontece |
|---|---|---|
| 0–2,2 s | Gancho | "Ninguém lembra de site comum." com "comum" riscado em ouro, túnel de luz a toda velocidade |
| 2,2–4,6 s | Filme | "E se o seu site fosse um FILME?" com barras de cinema |
| 4,6–11,4 s | Sites cinematográficos | Celular passando por 3 sites de exemplo: cafeteria, pousada e o site da Eliora |
| 11,4–18,4 s | Outros serviços | Agentes de IA, SaaS, Software sob medida, Consultoria em IA, Transformação digital |
| 18,4–21,4 s | Marca | As luzes formam o símbolo: Eliora, Tecnologia com Propósito |
| 21,4–24,9 s | Fechamento | "Seu site pode ser inesquecível." + logo (sem contato: o "Saiba mais" da rede faz esse papel) |

A cafeteria "Grão Dourado" e a "Pousada Maré" são marcas fictícias desenhadas para o vídeo,
para mostrar o estilo. Não são clientes.

## Formatos

- `Vertical` 1080×1920 (Reels, TikTok, Shorts, Status)
- `Quadrado` 1080×1080 (feed)
- `Horizontal` 1920×1080 (LinkedIn, YouTube, site)

## Comandos

```bash
npm i
npm run dev                         # Remotion Studio para editar
python3 scripts/trilha.py public/trilha.wav   # gera a trilha synthwave (numpy + scipy)
npx remotion render Vertical out/eliora-prospeccao-9x16.mp4 --crf=16
npx remotion render Quadrado out/eliora-prospeccao-1x1.mp4 --crf=16
npx remotion render Horizontal out/eliora-prospeccao-16x9.mp4 --crf=16
```

Textos e tempos: `src/theme.ts` (linha do tempo), `src/scenes/*` (cenas), `src/demos.tsx` (sites de exemplo).
As fontes ficam em `public/fonts` para o render não depender da internet.
