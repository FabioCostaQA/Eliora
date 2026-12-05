import { Video } from "@remotion/media";
import { Easing, Sequence, interpolate, staticFile } from "remotion";
import { LightLogo } from "./LightLogo";
import { LogoMark } from "./LogoMark";
import { Tunnel } from "./Tunnel";
import { C, GOLD_GRADIENT, body, display, mono, serif } from "./theme";

// Sites de exemplo ORIGINAIS, desenhados em código para o vídeo.
// Marcas fictícias (Grão Dourado, Pousada Maré): mostram o estilo, não são clientes.

export const SW = 390; // tela do celular em px CSS
export const SH = 844;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Nav: React.FC<{ name: string; color: string }> = ({ name, color }) => (
  <div
    style={{
      position: "absolute",
      top: 62,
      left: 24,
      right: 24,
      display: "flex",
      justifyContent: "space-between",
      fontFamily: display,
      fontWeight: 600,
      fontSize: 12,
      letterSpacing: "0.32em",
      color,
    }}
  >
    <span>{name}</span>
    <span style={{ letterSpacing: 0, fontSize: 18, marginTop: -4 }}>☰</span>
  </div>
);

const Hero: React.FC<{
  frame: number;
  kicker: string;
  title: string;
  cta: string;
  accent: string;
  top: number;
  font?: string;
}> = ({ frame, kicker, title, cta, accent, top, font }) => {
  const t = interpolate(frame, [10, 26], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 26,
        right: 26,
        top,
        opacity: t,
        transform: `translateY(${(1 - t) * 26}px)`,
      }}
    >
      <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.2em", color: accent }}>
        {kicker}
      </div>
      <div
        style={{
          fontFamily: font ?? display,
          fontWeight: 600,
          fontStyle: font ? "italic" : undefined,
          fontSize: font ? 44 : 32,
          lineHeight: 1.05,
          color: "#FFF8EE",
          marginTop: 10,
          letterSpacing: font ? "-0.01em" : "-0.02em",
          textShadow: "0 4px 24px rgba(0,0,0,.5)",
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 20,
          display: "inline-block",
          padding: "11px 20px",
          borderRadius: 999,
          border: `1.5px solid ${accent}`,
          color: "#FFF8EE",
          fontFamily: body,
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        {cta}
      </div>
    </div>
  );
};

/** Fundo de vídeo fotorrealista (clipes gerados para o vídeo), com escurecimento para o texto. */
const ClipBg: React.FC<{ src: string; shade: string; rate?: number }> = ({ src, shade, rate = 1.25 }) => (
  <>
    <Video
      src={staticFile(src)}
      muted
      playbackRate={rate}
      style={{ position: "absolute", inset: 0, width: SW, height: SH, objectFit: "cover" }}
    />
    <div style={{ position: "absolute", inset: 0, background: shade }} />
  </>
);

/** Cafeteria: espresso em câmera lenta, título em serifa (estilo dos sites cinematográficos). */
export const CafeSite: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0b0806" }}>
    <ClipBg
      src="clipes/cafe.mp4"
      shade="linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 48%, rgba(8,5,3,.88) 82%)"
    />
    <Nav name="GRÃO DOURADO" color="#FFE2BE" />
    <Hero
      frame={frame}
      kicker="CAFÉS ESPECIAIS · TORRA DA SEMANA"
      title="A extração não mente."
      cta="Conheça nossos grãos"
      accent="#E8A35C"
      top={590}
      font={serif}
    />
  </div>
);

/** Pousada: drone no fim de tarde sobre a baía. */
export const PousadaSite: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0a1418" }}>
    <ClipBg
      src="clipes/pousada.mp4"
      shade="linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 50%, rgba(4,14,20,.85) 84%)"
    />
    <Nav name="POUSADA MARÉ" color="#FFF1DE" />
    <Hero
      frame={frame}
      kicker="ILHABELA · SP"
      title="Onde o tempo desacelera."
      cta="Reserve sua estadia"
      accent="#FFC27A"
      top={590}
      font={serif}
    />
  </div>
);

/** O próprio site da Eliora: túnel de luz até o símbolo. */
export const ElioraSite: React.FC<{ frame: number }> = ({ frame }) => {
  const keys = [0, 30, 55];
  const vals = [0.05, 0.03, 0.004];
  const speed = interpolate(frame, keys, vals, clamp);
  let travel = 0;
  for (let i = 0; i <= frame; i++) travel += interpolate(i, keys, vals, clamp);
  const logoP = interpolate(frame, [14, 56], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, background: C.canvas, overflow: "hidden" }}>
      <Tunnel
        width={SW}
        height={SH}
        travel={travel}
        speed={speed}
        count={700}
        cy={0.36}
        intensity={interpolate(logoP, [0, 1], [1, 0.45])}
        seed={3}
      />
      <LightLogo
        width={SW}
        height={SH}
        progress={logoP}
        cx={SW / 2}
        cy={SH * 0.34}
        size={170}
        shimmer={frame / 30}
      />
      <div
        style={{
          position: "absolute",
          left: SW / 2 - 85,
          top: SH * 0.34 - 64.5 - 3,
          opacity: interpolate(frame, [48, 60], [0, 1], clamp),
        }}
      >
        <LogoMark size={170} id="phlogo" glow={0.9} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 62,
          left: 22,
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontFamily: display,
          fontWeight: 600,
          fontSize: 12,
          letterSpacing: "0.32em",
          color: C.text,
        }}
      >
        <LogoMark size={24} id="phnav" glow={0.2} /> ELIORA
      </div>
      <div
        style={{
          position: "absolute",
          left: 26,
          right: 26,
          top: SH * 0.55,
          opacity: interpolate(frame, [40, 54], [0, 1], clamp),
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.18em", color: C.glow }}>
          TECNOLOGIA COM PROPÓSITO.
        </div>
        <div
          style={{
            fontFamily: display,
            fontWeight: 600,
            fontSize: 29,
            lineHeight: 1.12,
            color: C.text,
            marginTop: 12,
            letterSpacing: "-0.02em",
          }}
        >
          Tecnologia e inteligência para empresas que querem evoluir.
        </div>
        <div
          style={{
            marginTop: 20,
            display: "inline-block",
            padding: "11px 20px",
            borderRadius: 999,
            background: GOLD_GRADIENT,
            color: C.ink,
            fontFamily: body,
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Fale com a gente →
        </div>
      </div>
    </div>
  );
};

export const DEMOS = [
  { name: "Cafeteria", from: 0, C: CafeSite },
  { name: "Pousada", from: 75, C: PousadaSite },
  { name: "Eliora", from: 150, C: ElioraSite },
];

/** Troca os sites dentro do celular com um "swipe" de 8 frames. */
export const PhoneReel: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", inset: 0, background: "#000", overflow: "hidden" }}>
    {DEMOS.map((d, i) => {
      const next = DEMOS[i + 1]?.from ?? 100000;
      if (frame < d.from - 8 || frame >= next + 1) return null;
      const enter = i === 0 ? 1 : interpolate(frame, [d.from - 8, d.from], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.3, 1) });
      const leave = interpolate(frame, [next - 8, next], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.3, 1) });
      const x = (1 - enter) * SW - leave * SW * 0.35;
      const local = Math.max(0, frame - d.from + 8);
      const Comp = d.C;
      return (
        <div
          key={d.name}
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateX(${x}px)`,
            filter: leave > 0 ? `brightness(${1 - leave * 0.6})` : undefined,
            zIndex: i,
          }}
        >
          <Sequence from={d.from - 8} layout="none">
            <Comp frame={local} />
          </Sequence>
        </div>
      );
    })}
  </div>
);
