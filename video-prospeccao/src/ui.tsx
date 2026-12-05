import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, GOLD_GRADIENT, display, mono } from "./theme";

/** Palavra que "bate" na tela: entra grande, desfocada, e assenta com mola. */
export const Slam: React.FC<{
  at: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  from?: number;
}> = ({ at, children, style, from = 1.6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.6 },
  });
  // aparece já no próprio frame `at` (sem frame vazio no início do vídeo)
  const visible = frame >= at;
  const scale = interpolate(s, [0, 1], [from, 1]);
  const blur = from === 1 ? 0 : interpolate(s, [0, 0.7], [14, 0], { extrapolateRight: "clamp" });
  return (
    <span
      style={{
        display: "inline-block",
        opacity: visible ? (from === 1 ? 1 : Math.min(1, 0.35 + s)) : 0,
        transform: `scale(${scale})`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </span>
  );
};

export const Gold: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <span
    style={{
      backgroundImage: GOLD_GRADIENT,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      ...style,
    }}
  >
    {children}
  </span>
);

export const Kicker: React.FC<{
  children: React.ReactNode;
  size: number;
  style?: React.CSSProperties;
}> = ({ children, size, style }) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: size,
      letterSpacing: "0.2em",
      textTransform: "uppercase",
      color: C.glow,
      ...style,
    }}
  >
    {children}
  </div>
);

export const headline = (px: number): React.CSSProperties => ({
  fontFamily: display,
  fontWeight: 800,
  fontSize: px,
  lineHeight: 0.98,
  letterSpacing: "-0.035em",
  color: C.text,
});

/** Barras de cinema (2.39:1) que entram e saem. */
export const Letterbox: React.FC<{ amount: number; height: number; width: number }> = ({
  amount,
  height,
  width,
}) => {
  // área visível: 2.39:1 no 16:9; no vertical e no quadrado, uma faixa que ainda cabe o texto
  const visible = width > height ? width / 2.39 : width > height * 0.8 ? height * 0.76 : height * 0.62;
  const target = Math.max(0, (height - visible) / 2);
  const h = target * amount;
  const bar: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    height: h,
    background: "#000",
  };
  return (
    <>
      <div style={{ ...bar, top: 0, boxShadow: "0 2px 0 rgba(255,181,71,.35)" }} />
      <div style={{ ...bar, bottom: 0, boxShadow: "0 -2px 0 rgba(255,181,71,.35)" }} />
    </>
  );
};
