import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { LightLogo } from "../LightLogo";
import { LogoMark } from "../LogoMark";
import { useLayout } from "../layout";
import { C, display, mono } from "../theme";

/** Anel de luz inclinado orbitando o símbolo, como a tela final do site. */
export const OrbitRing: React.FC<{ size: number; frame: number; opacity: number }> = ({
  size,
  frame,
  opacity,
}) => (
  <svg
    width={size * 1.9}
    height={size * 1.9}
    viewBox="-100 -100 200 200"
    style={{ position: "absolute", opacity, overflow: "visible" }}
  >
    <defs>
      <linearGradient id="ring" x1="0" x2="1">
        <stop offset="0" stopColor={C.glow} stopOpacity="0" />
        <stop offset=".5" stopColor={C.accent} />
        <stop offset="1" stopColor={C.glow} stopOpacity="0" />
      </linearGradient>
    </defs>
    <g transform="rotate(-14)">
      <ellipse
        rx="92"
        ry="22"
        fill="none"
        stroke="url(#ring)"
        strokeWidth="1.2"
        strokeDasharray="1 4"
        strokeDashoffset={-frame * 0.9}
        style={{ filter: "drop-shadow(0 0 3px #FFB547)" }}
      />
      <circle
        r="2.4"
        fill={C.glow}
        cx={92 * Math.cos(frame / 14)}
        cy={22 * Math.sin(frame / 14)}
        style={{ filter: "drop-shadow(0 0 5px #FFE3A8)" }}
      />
    </g>
  </svg>
);

/** 18,4–21,4 s. As luzes formam o logo: Eliora, Tecnologia com Propósito. */
export const Marca: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, width, height, shape } = useLayout();
  const size = (shape === "vertical" ? 620 : 520) * u;
  const cy = height * (shape === "vertical" ? 0.42 : 0.4);
  const p = interpolate(frame, [0, 46], [0, 1], { extrapolateRight: "clamp" });
  const crisp = interpolate(frame, [40, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const word = interpolate(frame, [46, 64], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tag = interpolate(frame, [56, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const out = interpolate(frame, [84, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoH = (size * 25.2) / 33.2;

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <LightLogo
        width={width}
        height={height}
        progress={p}
        cx={width / 2}
        cy={cy}
        size={size}
        fade={1 - crisp * 0.6}
        shimmer={frame / 30}
      />
      <div
        style={{
          position: "absolute",
          left: (width - size) / 2,
          top: cy - logoH * 0.5 - size * 0.02,
          width: size,
          height: logoH,
          display: "grid",
          placeItems: "center",
        }}
      >
        <OrbitRing size={size} frame={frame} opacity={crisp} />
        <div style={{ opacity: crisp }}>
          <LogoMark size={size} id="marca" glow={0.9} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: cy + logoH * 0.62,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: display,
            fontWeight: 600,
            fontSize: 120 * u,
            letterSpacing: `${interpolate(word, [0, 1], [0.8, 0.34])}em`,
            marginRight: "-0.34em",
            color: C.text,
            opacity: word,
          }}
        >
          ELIORA
        </div>
        <div
          style={{
            fontFamily: mono,
            fontSize: 40 * u,
            letterSpacing: "0.16em",
            color: C.glow,
            marginTop: 22 * u,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 20}px)`,
          }}
        >
          TECNOLOGIA COM PROPÓSITO.
        </div>
      </div>
    </AbsoluteFill>
  );
};
