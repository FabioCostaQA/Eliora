import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useLayout } from "../layout";
import { C, body } from "../theme";
import { Gold, Letterbox, Slam, headline } from "../ui";

/** 2,2–4,6 s. "E se o seu site fosse um FILME?" com barras de cinema entrando. */
export const Filme: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, width, height, shape } = useLayout();
  const bars = interpolate(frame, [14, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const big = (shape === "vertical" ? 300 : 280) * u;
  const glow = interpolate(frame, [16, 26, 60], [0, 1, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flash = interpolate(frame, [62, 68, 72], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const push = interpolate(frame, [0, 72], [1, 1.12]);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${push})`,
        }}
      >
        <div
          style={{
            fontFamily: body,
            fontWeight: 500,
            fontSize: 70 * u,
            color: C.text,
            textAlign: "center",
            lineHeight: 1.15,
          }}
        >
          <Slam at={0} from={1.3}>
            E se o seu site
          </Slam>
          <br />
          <Slam at={6} from={1.3}>
            fosse um
          </Slam>
        </div>
        <div
          style={{
            ...headline(big),
            marginTop: 10 * u,
            filter: `drop-shadow(0 0 ${60 * u * glow}px rgba(255,181,71,${0.8 * glow}))`,
          }}
        >
          <Slam at={14} from={2.4}>
            <Gold>FILME?</Gold>
          </Slam>
        </div>
      </AbsoluteFill>
      <Letterbox amount={bars} width={width} height={height} />
      <AbsoluteFill style={{ background: C.glow, opacity: flash * 0.85 }} />
    </AbsoluteFill>
  );
};
