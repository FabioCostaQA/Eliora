import { useVideoConfig } from "remotion";

export type Shape = "vertical" | "square" | "wide";

/** Um único código para 9:16, 1:1 e 16:9. `u` = 1 px de referência num quadro de 1080. */
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const ratio = width / height;
  const shape: Shape = ratio < 0.8 ? "vertical" : ratio > 1.3 ? "wide" : "square";
  const u = Math.min(width, height) / 1080;
  return { width, height, shape, u };
};
