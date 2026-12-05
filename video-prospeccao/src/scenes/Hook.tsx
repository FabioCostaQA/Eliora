import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useLayout } from "../layout";
import { C } from "../theme";
import { Slam, headline } from "../ui";

/** 0–2,2 s. O gancho: a frase entra em pancadas, "COMUM" é riscado em ouro. */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, shape } = useLayout();
  const size = (shape === "wide" ? 150 : 138) * u;
  const strike = interpolate(frame, [44, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dim = interpolate(frame, [52, 60], [1, 0.38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shake = frame >= 52 && frame < 60 ? Math.sin(frame * 9) * 10 * u : 0;
  const out = interpolate(frame, [98, 106], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(frame, [0, 106], [1, 1.1]);
  const outZoom = interpolate(frame, [98, 106], [1, 1.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: out,
        transform: `scale(${zoom * outZoom})`,
      }}
    >
      <div style={{ ...headline(size), textAlign: "center", textTransform: "uppercase" }}>
        <Slam at={0} from={1}>
          Ninguém
        </Slam>
        <br />
        <Slam at={10}>lembra de</Slam>
        <br />
        <Slam at={20}>site</Slam>
        <br />
        <span style={{ position: "relative", display: "inline-block" }}>
          <Slam
            at={30}
            style={{ opacity: frame < 30 ? 0 : dim, translate: `${shake}px 0` }}
          >
            comum.
          </Slam>
          <span
            style={{
              position: "absolute",
              left: "-4%",
              top: "50%",
              height: 18 * u,
              width: `${108 * strike}%`,
              background: C.accent,
              borderRadius: 9 * u,
              boxShadow: `0 0 ${40 * u}px ${C.accent}`,
              transform: "rotate(-4deg)",
            }}
          />
        </span>
      </div>
    </AbsoluteFill>
  );
};
