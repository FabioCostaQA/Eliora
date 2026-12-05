import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Tunnel } from "./Tunnel";
import { useLayout } from "./layout";
import { Cinema } from "./scenes/Cinema";
import { Cta } from "./scenes/Cta";
import { Filme } from "./scenes/Filme";
import { Hook } from "./scenes/Hook";
import { Marca } from "./scenes/Marca";
import { CARD, SERVICE_COUNT, Servicos } from "./scenes/Servicos";
import { C, T } from "./theme";

// Velocidade do túnel de fundo ao longo do vídeo (distância por frame)
const SPEED_KEYS: Array<[number, number]> = [
  [0, 0.035],
  [40, 0.05],
  [T.filme.from, 0.06],
  [T.filme.from + 50, 0.11],
  [T.cinema.from, 0.012],
  [T.cinema.from + 20, 0.004],
  [T.servicos.from - 4, 0.004],
  [T.servicos.from, 0.03],
  [T.servicos.from + 10, 0.01],
  [T.marca.from - 2, 0.012],
  [T.marca.from + 6, 0.05],
  [T.marca.from + 46, 0.003],
  [T.cta.from, 0.004],
  [T.cta.from + T.cta.dur, 0.004],
];
const speedAt = (f: number) => {
  let s = interpolate(
    f,
    SPEED_KEYS.map((k) => k[0]),
    SPEED_KEYS.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // pancada de velocidade em cada troca de serviço
  const sv = f - T.servicos.from;
  if (sv > 0 && sv < SERVICE_COUNT * CARD) {
    const l = sv % CARD;
    s += interpolate(l, [0, 3, 12], [0.0, 0.04, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  return s;
};
const TRAVEL: number[] = [];
{
  let acc = 0;
  for (let f = 0; f < 2000; f++) {
    acc += speedAt(f);
    TRAVEL.push(acc);
  }
}

const intensityAt = (f: number) =>
  interpolate(
    f,
    [0, T.cinema.from - 4, T.cinema.from + 14, T.servicos.from, T.marca.from, T.marca.from + 40, T.cta.from, T.cta.from + 20],
    [1, 1, 0.3, 0.42, 0.7, 0.25, 0.25, 0.4],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

export const Prospeccao: React.FC<{ comAudio: boolean }> = ({ comAudio }) => {
  const frame = useCurrentFrame();
  const { width, height, u } = useLayout();

  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <Tunnel
        width={width}
        height={height}
        travel={TRAVEL[frame]}
        speed={speedAt(frame)}
        intensity={intensityAt(frame)}
        count={width * height > 2e6 ? 1700 : 1400}
        twist={frame * 0.0035}
      />
      {/* vinheta: escurece as bordas e deixa o texto sempre legível */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 50%, rgba(8,10,22,0) 0%, rgba(8,10,22,.35) 55%, rgba(8,10,22,.92) 100%)`,
        }}
      />

      <Sequence name="Gancho" from={T.hook.from} durationInFrames={T.hook.dur}>
        <Hook />
      </Sequence>
      <Sequence name="Filme" from={T.filme.from} durationInFrames={T.filme.dur}>
        <Filme />
      </Sequence>
      <Sequence name="Sites cinematográficos" from={T.cinema.from} durationInFrames={T.cinema.dur}>
        <Cinema />
      </Sequence>
      <Sequence name="Outros serviços" from={T.servicos.from} durationInFrames={T.servicos.dur}>
        <Servicos />
      </Sequence>
      <Sequence name="Marca" from={T.marca.from} durationInFrames={T.marca.dur}>
        <Marca />
      </Sequence>
      <Sequence name="Chamada final" from={T.cta.from} durationInFrames={T.cta.dur}>
        <Cta />
      </Sequence>

      {/* granulação leve de filme */}
      <AbsoluteFill
        style={{
          opacity: 0.06,
          mixBlendMode: "overlay",
          backgroundImage: `repeating-radial-gradient(circle at ${(frame * 37) % 100}% ${(frame * 53) % 100}%, #fff 0 ${u}px, transparent ${u}px ${3 * u}px)`,
        }}
      />
      {comAudio && <Audio src={staticFile("trilha.wav")} />}
    </AbsoluteFill>
  );
};
