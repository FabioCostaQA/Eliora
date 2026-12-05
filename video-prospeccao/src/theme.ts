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
  hook: { from: 0, dur: 66 },
  filme: { from: 66, dur: 72 },
  cinema: { from: 138, dur: 204 },
  servicos: { from: 342, dur: 210 },
  marca: { from: 552, dur: 90 },
  cta: { from: 642, dur: 105 },
};
export const TOTAL = 747;
