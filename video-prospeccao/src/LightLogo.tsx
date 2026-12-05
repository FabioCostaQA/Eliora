import { useLayoutEffect, useMemo, useRef } from "react";
import { Easing } from "remotion";
import { logoPoints } from "./LogoMark";
import { mulberry32 } from "./random";

type P = { sx: number; sy: number; tx: number; ty: number; d: number; s: number };

/**
 * Luzes que saem do túnel e se juntam para formar o símbolo da Eliora,
 * como na chegada do hero do site.
 * progress 0..1 controla a viagem das luzes até o desenho.
 */
export const LightLogo: React.FC<{
  width: number;
  height: number;
  progress: number;
  /** centro e largura do símbolo, em px */
  cx: number;
  cy: number;
  size: number;
  fade?: number;
  shimmer?: number;
}> = ({ width, height, progress, cx, cy, size, fade = 1, shimmer = 0 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const pts = useMemo<P[]>(() => {
    const rnd = mulberry32(42);
    const scale = size / 33.2;
    return logoPoints(520).map(([x, y]) => {
      const ang = rnd() * Math.PI * 2;
      const rad = Math.max(width, height) * (0.55 + rnd() * 0.5);
      return {
        sx: cx + Math.cos(ang) * rad,
        sy: cy + Math.sin(ang) * rad,
        tx: cx + (x - 20) * scale,
        ty: cy + (y - 23) * scale,
        d: rnd() * 0.45,
        s: 0.6 + rnd() * 1.4,
      };
    });
  }, [width, height, cx, cy, size]);

  useLayoutEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const ease = Easing.bezier(0.16, 1, 0.3, 1);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const local = Math.min(1, Math.max(0, (progress - p.d) / (1 - 0.45)));
      if (local <= 0) continue;
      const e = ease(local);
      const ePrev = ease(Math.max(0, local - 0.07));
      const x = p.sx + (p.tx - p.sx) * e;
      const y = p.sy + (p.ty - p.sy) * e;
      const px = p.sx + (p.tx - p.sx) * ePrev;
      const py = p.sy + (p.ty - p.sy) * ePrev;
      const tw = 0.75 + 0.25 * Math.sin(i * 1.7 + shimmer * 6);
      const a = Math.min(1, local * 3) * fade * tw;
      ctx.strokeStyle = `rgba(255,${200 + Math.round(p.s * 15)},${120 + Math.round(p.s * 30)},${a * 0.55})`;
      ctx.lineWidth = p.s * 1.6 * (size / 600);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,236,190,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, p.s * 2.4 * (size / 600), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }, [pts, progress, width, height, size, fade, shimmer]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, width, height }}
    />
  );
};
