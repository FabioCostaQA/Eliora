import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Mesma tipografia do site eliorahub.space, servida localmente (public/fonts)
// para o render não depender de rede.
const local = (family: string, file: string, weight: string, style = "normal") => {
  loadFont({ family, url: staticFile(`fonts/${file}`), weight, style });
  return `'${family}'`;
};
export const display = local("Sora", "Sora.woff2", "100 800");
export const body = local("Inter", "Inter.woff2", "100 900");
export const mono = local("IBM Plex Mono", "IBMPlexMono.woff2", "400");
export const serif = local("Playfair Display", "PlayfairDisplay-italic.woff2", "400 900", "italic");

// Paleta do site (variáveis CSS do index.html)
export const C = {
  canvas: "#080A16",
  panel: "#0F1325",
  line: "#242B48",
  accent: "#FFB547",
  glow: "#FFE3A8",
  deep: "#FF9F43",
  text: "#F5F3EE",
  soft: "#AEB1C3",
  ink: "#1A1100",
};

export const GOLD_GRADIENT = `linear-gradient(120deg, ${C.glow} 0%, ${C.accent} 55%, ${C.deep} 100%)`;

export const FPS = 30;

// Linha do tempo (frames a 30 fps)
export const T = {
  // Sincronizado com a música do anúncio (29,2 s): a primeira pancada (4 s) cai no "FILME?"
  // e a virada dos 13,5 s abre os outros serviços.
  hook: { from: 0, dur: 106 },
  filme: { from: 106, dur: 72 },
  cinema: { from: 178, dur: 227 },
  servicos: { from: 405, dur: 240 },
  marca: { from: 645, dur: 90 },
  cta: { from: 735, dur: 141 },
};
export const TOTAL = 876;
