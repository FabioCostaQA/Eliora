import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LogoMark } from "../LogoMark";
import { useLayout } from "../layout";
import { C, GOLD_GRADIENT, body, display, mono } from "../theme";
import { Gold, Slam, headline } from "../ui";

export const WHATSAPP = "+55 11 92575-7784";
export const SITE = "eliorahub.space";

const WaIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.23 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z" />
  </svg>
);

/** 21,4–27 s. Chamada final com WhatsApp e site. */
export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, shape } = useLayout();
  const vertical = shape === "vertical";
  const wide = shape === "wide";
  const btn = spring({ frame: frame - 22, fps, config: { damping: 12, stiffness: 160 } });
  const pulse = (Math.sin(frame / 6) + 1) / 2;
  const ringT = ((frame - 30) % 36) / 36;
  const site = interpolate(frame, [34, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const titleSize = (vertical ? 118 : wide ? 110 : 96) * u;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        paddingBottom: vertical ? 120 * u : 0,
      }}
    >
      <div style={{ opacity: logoIn, display: "flex", alignItems: "center", gap: 22 * u }}>
        <LogoMark size={110 * u} id="cta" glow={0.5} />
        <span
          style={{
            fontFamily: display,
            fontWeight: 600,
            fontSize: 54 * u,
            letterSpacing: "0.34em",
            color: C.text,
          }}
        >
          ELIORA
        </span>
      </div>

      <div style={{ ...headline(titleSize), marginTop: (vertical ? 80 : 50) * u }}>
        <Slam at={4}>Seu site pode</Slam>
        <br />
        <Slam at={10}>
          ser <Gold>inesquecível.</Gold>
        </Slam>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: (vertical ? 90 : 56) * u,
          transform: `scale(${interpolate(btn, [0, 1], [0.4, 1]) * (1 + pulse * 0.025)})`,
          opacity: frame >= 22 ? Math.min(1, btn * 1.5) : 0,
        }}
      >
        {frame > 30 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 999,
              border: `${4 * u}px solid ${C.accent}`,
              transform: `scale(${1 + ringT * 0.25}, ${1 + ringT * 0.6})`,
              opacity: 1 - ringT,
            }}
          />
        )}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26 * u,
            padding: `${30 * u}px ${56 * u}px`,
            borderRadius: 999,
            background: GOLD_GRADIENT,
            boxShadow: `0 0 ${90 * u}px rgba(255,181,71,${0.45 + pulse * 0.25})`,
            color: C.ink,
          }}
        >
          <WaIcon size={84 * u} color={C.ink} />
          <div style={{ textAlign: "left" }}>
            <div
              style={{
                fontFamily: body,
                fontWeight: 600,
                fontSize: 34 * u,
                letterSpacing: "0.02em",
                opacity: 0.85,
              }}
            >
              Chame no WhatsApp
            </div>
            <div
              style={{
                fontFamily: display,
                fontWeight: 800,
                fontSize: 62 * u,
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
              }}
            >
              {WHATSAPP}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 56 * u,
          opacity: site,
          transform: `translateY(${(1 - site) * 20}px)`,
          fontFamily: mono,
          fontWeight: 500,
          fontSize: 54 * u,
          color: C.glow,
          letterSpacing: "0.04em",
          borderBottom: `${3 * u}px solid rgba(255,227,168,.45)`,
          paddingBottom: 8 * u,
        }}
      >
        {SITE}
      </div>
    </AbsoluteFill>
  );
};
