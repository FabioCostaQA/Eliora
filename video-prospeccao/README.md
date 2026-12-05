# Vídeo de prospecção da Eliora

Vídeo curto para anúncios e redes sociais (29 s), montado com [Remotion](https://www.remotion.dev).
Fica separado do site e não altera nenhum arquivo dele. O código fica guardado aqui; os vídeos são para baixar.

## Roteiro (sincronizado com a música do anúncio)

| Tempo | Cena | O que acontece |
|---|---|---|
| 0–3,5 s | Gancho | "Ninguém lembra de site comum." com "comum" riscado em ouro, túnel de luz |
| 3,5–5,9 s | Filme | "E se o seu site fosse um FILME?" (cai na primeira pancada da música) |
| 5,9–13,5 s | Sites cinematográficos | Celular passando por 3 exemplos: cafeteria, pousada e o site da Eliora |
| 13,5–21,5 s | Outros serviços | Agentes de IA, SaaS, Software sob medida, Consultoria em IA, Transformação digital |
| 21,5–24,5 s | Marca | As luzes formam o símbolo: Eliora, Tecnologia com Propósito |
| 24,5–29,2 s | Fechamento | "Seu site pode ser inesquecível." + logo (sem contato: o "Saiba mais" do anúncio faz esse papel) |

A cafeteria "Grão Dourado" e a "Pousada Maré" são marcas fictícias, criadas para o vídeo. Não são clientes.

## Arquivos que não estão no repositório

- `public/musica.wav`: a música do anúncio (29,2 s). Coloque a faixa aqui antes de renderizar.

## Formatos

- `Vertical` 1080×1920 (Reels, TikTok, Shorts, Status)
- `Quadrado` 1080×1080 (feed)
- `Horizontal` 1920×1080 (LinkedIn, YouTube)

## Comandos

```bash
npm i
npm run dev   # Remotion Studio para editar
npx remotion render Vertical out/eliora-prospeccao-9x16.mp4 --crf=16
npx remotion render Quadrado out/eliora-prospeccao-1x1.mp4 --crf=16
npx remotion render Horizontal out/eliora-prospeccao-16x9.mp4 --crf=16
```

Textos e tempos: `src/theme.ts` (linha do tempo), `src/scenes/*` (cenas), `src/demos.tsx` (sites de exemplo, clipes em `public/clipes`).
As fontes ficam em `public/fonts` para o render não depender da internet.
