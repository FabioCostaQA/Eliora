import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DEMOS, PhoneReel, SH, SW } from "../demos";
import { useLayout } from "../layout";
import { C, body, display, mono } from "../theme";
import { Gold, Kicker, Letterbox, Slam, headline } from "../ui";

const Phone: React.FC<{ scale: number; frame: number }> = ({ scale, frame }) => {
  const bezel = 14;
  return (
    <div
      style={{
        width: (SW + bezel * 2) * scale,
        height: (SH + bezel * 2) * scale,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: SW + bezel * 2,
          height: SH + bezel * 2,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          borderRadius: 64,
          background: "linear-gradient(145deg,#3a3320,#14120c 40%,#2a2518)",
          boxShadow: `0 0 0 2px rgba(255,227,168,.35), 0 40px 120px rgba(255,181,71,.28), 0 0 220px rgba(255,159,67,.18)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: bezel,
            top: bezel,
            width: SW,
            height: SH,
            borderRadius: 52,
            overflow: "hidden",
          }}
        >
          <PhoneReel frame={frame} />
          <div
            style={{
              position: "absolute",
              top: 12,
              left: "50%",
              width: 118,
              height: 34,
              marginLeft: -59,
              borderRadius: 20,
              background: "#000",
            }}
          />
          {/* reflexo de vidro */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(115deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 100%)",
            }}
          />
        </div>
      </div>
    </div>
  );
};

const CHIPS = [
  "Animação que reage ao scroll",
  "Visual de cinema, sob medida",
  "Leve e rápido no celular",
  "SEO desde o primeiro dia",
];

/** 4,6–11,4 s. O carro-chefe: sites cinematográficos. */
export const Cinema: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, width, height, shape } = useLayout();

  const bars = interpolate(frame, [0, 14], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const phoneIn = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 90 } });
  const tilt = interpolate(frame, [0, 227], [-7, 4]);
  const out = interpolate(frame, [219, 227], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const vertical = shape === "vertical";
  const wide = shape === "wide";
  const phoneScale = (vertical ? 0.93 : wide ? 0.98 : 0.82) * u;
  const phoneW = (SW + 28) * phoneScale;
  const phoneH = (SH + 28) * phoneScale;
  const phoneX = wide ? width * 0.76 - phoneW / 2 : vertical ? (width - phoneW) / 2 : width * 0.74 - phoneW / 2;
  const phoneY = wide ? (height - phoneH) / 2 : vertical ? 590 * u : (height - phoneH) / 2 + 20 * u;

  const titleSize = (vertical ? 112 : wide ? 104 : 66) * u;
  const textLeft = wide ? 140 * u : vertical ? 0 : 70 * u;
  const textTop = wide ? 270 * u : vertical ? 215 * u : 180 * u;
  const textWidth = wide ? width * 0.55 : vertical ? width : width * 0.56;

  const bottomIn = interpolate(frame, [148, 164], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const chipPos = (i: number): React.CSSProperties => {
    if (vertical) {
      const ys = [660, 830, 1000, 1340];
      const left = i % 2 === 0;
      return {
        top: ys[i] * u,
        ...(left ? { left: 40 * u } : { right: 40 * u }),
      };
    }
    if (wide) {
      const ys = [210, 400, 590, 780];
      const left = i % 2 === 0;
      return {
        top: ys[i] * u,
        left: phoneX + (left ? -250 * u : phoneW - 120 * u),
      };
    }
    const ys = [600, 690, 780, 870];
    return { top: ys[i] * u, left: 70 * u };
  };

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute",
          left: textLeft,
          top: textTop,
          width: textWidth,
          textAlign: vertical ? "center" : "left",
        }}
      >
        <Slam at={2} from={1.2}>
          <Kicker size={(shape === "square" ? 22 : 30) * u}>O carro-chefe da Eliora</Kicker>
        </Slam>
        <div style={{ ...headline(titleSize), marginTop: 18 * u }}>
          <Slam at={6}>Sites</Slam>
          <br />
          <Slam at={11}>
            <Gold>cinematográficos</Gold>
          </Slam>
        </div>
        {!vertical && (
          <div
            style={{
              opacity: bottomIn,
              fontFamily: body,
              fontSize: 40 * u,
              color: C.soft,
              marginTop: 34 * u,
              lineHeight: 1.3,
              maxWidth: 760 * u,
            }}
          >
            O visitante para de rolar.
            <br />
            <span style={{ color: C.text }}>E lembra de você.</span>
          </div>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          left: phoneX,
          top: phoneY,
          transform: `perspective(1600px) translateY(${(1 - phoneIn) * 700 * u}px) rotateY(${tilt}deg) rotateX(${(1 - phoneIn) * 25}deg)`,
        }}
      >
        <Phone scale={phoneScale} frame={frame} />
      </div>

      {/* qual exemplo está na tela */}
      {DEMOS.map((d, i) => {
        const next = DEMOS[i + 1]?.from ?? 999;
        const o = interpolate(frame, [d.from + 2, d.from + 8, next - 6, next], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (o <= 0) return null;
        return (
          <div
            key={d.name}
            style={{
              position: "absolute",
              left: phoneX,
              width: phoneW,
              top: phoneY - 64 * u,
              textAlign: "center",
              opacity: o * phoneIn,
              fontFamily: mono,
              fontSize: 26 * u,
              letterSpacing: "0.16em",
              color: C.soft,
              textTransform: "uppercase",
            }}
          >
            {d.name === "Eliora" ? "O site da Eliora" : `Exemplo · ${d.name}`}
          </div>
        );
      })}

      {CHIPS.map((c, i) => {
        if (shape === "square" && i > 3) return null;
        const at = 20 + i * 18;
        const s = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 180 } });
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              ...chipPos(i),
              opacity:
                (frame >= at ? Math.min(1, s * 1.4) : 0) *
                interpolate(frame, [142, 150], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
              padding: `${18 * u}px ${28 * u}px`,
              borderRadius: 999,
              background: "rgba(15,19,37,.86)",
              border: `2px solid rgba(255,181,71,.75)`,
              boxShadow: `0 0 ${40 * u}px rgba(255,181,71,.35)`,
              fontFamily: body,
              fontWeight: 600,
              fontSize: (vertical ? 38 : 32) * u,
              color: C.text,
              display: "flex",
              alignItems: "center",
              gap: 14 * u,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 16 * u,
                height: 16 * u,
                borderRadius: 99,
                background: C.accent,
                boxShadow: `0 0 ${16 * u}px ${C.accent}`,
              }}
            />
            {c}
          </div>
        );
      })}

      {vertical && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1440 * u,
            textAlign: "center",
            opacity: bottomIn,
            transform: `translateY(${(1 - bottomIn) * 30}px)`,
            fontFamily: display,
            fontWeight: 600,
            fontSize: 58 * u,
            lineHeight: 1.15,
            color: C.text,
            textShadow: "0 4px 30px rgba(0,0,0,.9)",
          }}
        >
          O visitante para de rolar.
          <br />
          <Gold>E lembra de você.</Gold>
        </div>
      )}

      <Letterbox amount={bars} width={width} height={height} />
    </AbsoluteFill>
  );
};
