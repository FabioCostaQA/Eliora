import { useLayoutEffect, useMemo, useRef } from "react";
import { mulberry32 } from "./random";

type Star = { a: number; r: number; z: number; w: number; hue: number };

const DEPTH = 1;

type Props = {
  width: number;
  height: number;
  /** distância percorrida no túnel (cresce com o tempo) */
  travel: number;
  /** velocidade instantânea: define o comprimento dos rastros */
  speed: number;
  count?: number;
  /** 0..1, brilho geral */
  intensity?: number;
  seed?: number;
  /** centro de fuga relativo (0..1) */
  cx?: number;
  cy?: number;
  /** rotação lenta do túnel em radianos */
  twist?: number;
};

/**
 * Túnel de luz amarela, a mesma linguagem do hero do site:
 * milhares de luzes vindo na direção da câmera, com rastro proporcional à velocidade.
 */
export const Tunnel: React.FC<Props> = ({
  width,
  height,
  travel,
  speed,
  count = 1400,
  intensity = 1,
  seed = 7,
  cx = 0.5,
  cy = 0.5,
  twist = 0,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const stars = useMemo<Star[]>(() => {
    const rnd = mulberry32(seed);
    return new Array(count).fill(0).map(() => ({
      a: rnd() * Math.PI * 2,
      r: 0.18 + Math.pow(rnd(), 0.7) * 1.2,
      z: rnd() * DEPTH,
      w: 0.5 + rnd() * 1.6,
      hue: rnd(),
    }));
  }, [count, seed]);

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const ox = width * cx;
    const oy = height * cy;
    const f = Math.max(width, height) * 0.42;
    const trail = Math.min(0.5, 0.004 + speed * 0.06);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    for (const s of stars) {
      let z = (s.z - travel) % DEPTH;
      if (z < 0) z += DEPTH;
      z = z + 0.02;
      const z2 = z + trail;
      const ang = s.a + twist;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const x1 = ox + (ca * s.r * f) / (z * 6);
      const y1 = oy + (sa * s.r * f) / (z * 6);
      const x2 = ox + (ca * s.r * f) / (z2 * 6);
      const y2 = oy + (sa * s.r * f) / (z2 * 6);
      if (
        (x1 < -50 || x1 > width + 50 || y1 < -50 || y1 > height + 50) &&
        (x2 < -50 || x2 > width + 50 || y2 < -50 || y2 > height + 50)
      ) {
        continue;
      }
      const near = 1 - z / (DEPTH + 0.02);
      const fadeIn = Math.min(1, (DEPTH - z) * 6);
      const alpha = Math.min(1, near * near * 1.3) * fadeIn * intensity;
      if (alpha < 0.01) continue;
      // ouro claro -> âmbar -> laranja, como o gradiente do logo
      const r = 255;
      const g = Math.round(227 - s.hue * 68);
      const b = Math.round(168 - s.hue * 100);
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.lineWidth = s.w * (0.4 + near * 2.6) * (width / 1080);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }, [stars, width, height, travel, speed, intensity, cx, cy, twist]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, width, height }}
    />
  );
};
