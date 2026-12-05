import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { LogoMark } from "../LogoMark";
import { useLayout } from "../layout";
import { C, display, mono } from "../theme";
import { Gold, Slam, headline } from "../ui";

/**
 * Fechamento. Sem WhatsApp nem endereço: nas redes o botão "Saiba mais" do post faz esse papel.
 */
export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, shape } = useLayout();
  const vertical = shape === "vertical";
  const titleSize = (vertical ? 124 : shape === "wide" ? 116 : 100) * u;
  const lock = interpolate(frame, [22, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glow = 0.5 + 0.25 * Math.sin(frame / 8);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        paddingBottom: vertical ? 120 * u : 0,
      }}
    >
      <div style={headline(titleSize)}>
        <Slam at={2}>Seu site pode</Slam>
        <br />
        <Slam at={8}>
          ser <Gold>inesquecível.</Gold>
        </Slam>
      </div>

      <div
        style={{
          marginTop: (vertical ? 110 : 64) * u,
          opacity: lock,
          transform: `translateY(${(1 - lock) * 30}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22 * u,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 26 * u }}>
          <LogoMark size={130 * u} id="cta" glow={glow} />
          <span
            style={{
              fontFamily: display,
              fontWeight: 600,
              fontSize: 70 * u,
              letterSpacing: "0.34em",
              marginRight: "-0.34em",
              color: C.text,
            }}
          >
            ELIORA
          </span>
        </div>
        <div
          style={{
            fontFamily: mono,
            fontSize: 36 * u,
            letterSpacing: "0.16em",
            color: C.glow,
          }}
        >
          TECNOLOGIA COM PROPÓSITO.
        </div>
      </div>
    </AbsoluteFill>
  );
};
