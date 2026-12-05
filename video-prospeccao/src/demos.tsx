import { Easing, interpolate } from "remotion";
import { LightLogo } from "./LightLogo";
import { LogoMark } from "./LogoMark";
import { Tunnel } from "./Tunnel";
import { mulberry32 } from "./random";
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

/** Cafeteria: xícara com vapor, grãos caindo em câmera lenta. */
export const CafeSite: React.FC<{ frame: number }> = ({ frame }) => {
  const rnd = mulberry32(21);
  const beans = new Array(16).fill(0).map(() => ({
    x: rnd() * SW,
    y0: -80 - rnd() * 500,
    v: 2.2 + rnd() * 2.4,
    r: rnd() * 360,
    vr: (rnd() - 0.5) * 6,
    s: 0.6 + rnd() * 0.9,
  }));
  const push = interpolate(frame, [0, 80], [1.12, 1]);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: "radial-gradient(circle at 50% 45%, #6b3a1c 0%, #2a160b 45%, #0d0704 100%)",
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        {/* luz quente atrás da xícara */}
        <div
          style={{
            position: "absolute",
            left: SW / 2 - 170,
            top: 230,
            width: 340,
            height: 340,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,170,80,.45), rgba(255,140,60,0) 70%)",
          }}
        />
        <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
          {/* vapor */}
          {[0, 1, 2].map((i) => {
            const x = SW / 2 - 28 + i * 28;
            const ph = frame / 9 + i * 2;
            const d = `M${x} 330 C ${x + 18 * Math.sin(ph)} 300, ${x - 18 * Math.sin(ph + 1)} 270, ${x + 10 * Math.sin(ph + 2)} 235 S ${x - 12 * Math.sin(ph + 3)} 190, ${x} 160`;
            return (
              <path
                key={i}
                d={d}
                stroke="rgba(255,240,220,.55)"
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
                style={{ filter: "blur(5px)" }}
              />
            );
          })}
          {/* pires e xícara */}
          <ellipse cx={SW / 2} cy={452} rx={130} ry={22} fill="#e9ddd0" />
          <ellipse cx={SW / 2} cy={447} rx={104} ry={14} fill="#cbbcab" />
          <path
            d={`M${SW / 2 - 82} 340 h164 c0 70 -30 104 -82 104 s-82 -34 -82 -104z`}
            fill="#f4ece2"
          />
          <path
            d={`M${SW / 2 + 80} 362 c40 -6 44 44 4 50`}
            stroke="#f4ece2"
            strokeWidth={13}
            fill="none"
          />
          <ellipse cx={SW / 2} cy={340} rx={82} ry={14} fill="#3b1d0c" />
          <ellipse cx={SW / 2 - 14} cy={338} rx={40} ry={5} fill="#a0623a" opacity={0.6} />
          {/* grãos caindo */}
          {beans.map((b, i) => {
            const y = (b.y0 + frame * b.v * 3) % (SH + 200);
            return (
              <g key={i} transform={`translate(${b.x} ${y}) rotate(${b.r + frame * b.vr}) scale(${b.s})`}>
                <ellipse rx={13} ry={18} fill="#5a2e14" />
                <path d="M0 -15 C 6 -5, -6 5, 0 15" stroke="#2a1206" strokeWidth={3} fill="none" />
              </g>
            );
          })}
        </svg>
      </div>
      <Nav name="GRÃO DOURADO" color="#FFE2BE" />
      <Hero
        frame={frame}
        kicker="CAFÉS ESPECIAIS · DESDE 1998"
        title="Cada xícara, um ritual."
        cta="Conheça nossos grãos"
        accent="#E8A35C"
        top={540}
        font={serif}
      />
    </div>
  );
};

/** Pousada: pôr do sol, mar em camadas com parallax. */
export const PousadaSite: React.FC<{ frame: number }> = ({ frame }) => {
  const sunY = interpolate(frame, [0, 80], [250, 330]);
  const wave = (yBase: number, amp: number, len: number, speed: number, color: string) => {
    let d = `M0 ${SH} L0 ${yBase}`;
    for (let x = 0; x <= SW; x += 10) {
      d += ` L${x} ${yBase + Math.sin(x / len + frame * speed) * amp}`;
    }
    d += ` L${SW} ${SH} Z`;
    return <path d={d} fill={color} />;
  };
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: "linear-gradient(180deg, #1c1236 0%, #6b2c5a 32%, #f07a4a 55%, #ffc27a 64%)",
      }}
    >
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <circle cx={SW / 2} cy={sunY} r={70} fill="#FFE1A6" style={{ filter: "blur(1px)" }} />
        <circle cx={SW / 2} cy={sunY} r={120} fill="rgba(255,210,140,.25)" style={{ filter: "blur(18px)" }} />
        {wave(352, 4, 30, 0.08, "#c75b52")}
        {wave(372, 6, 40, -0.1, "#8a3a55")}
        {wave(404, 8, 52, 0.12, "#4b2350")}
        {wave(450, 10, 64, -0.14, "#271640")}
        {/* reflexo do sol */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={SW / 2 - 50 + i * 4 + Math.sin(frame / 5 + i) * 10}
            y={364 + i * 16}
            width={100 - i * 16}
            height={3}
            rx={2}
            fill="rgba(255,225,166,.7)"
          />
        ))}
        {/* gaivotas */}
        {[0, 1].map((i) => {
          const x = 60 + i * 50 + frame * 1.6;
          const y = 170 + i * 22;
          const w = 8 + Math.sin(frame / 3 + i) * 4;
          return (
            <path
              key={i}
              d={`M${x - 12} ${y} q6 ${-w} 12 0 q6 ${-w} 12 0`}
              stroke="#2a1530"
              strokeWidth={2.2}
              fill="none"
            />
          );
        })}
      </svg>
      <Nav name="POUSADA MARÉ" color="#FFF1DE" />
      <Hero
        frame={frame}
        kicker="ILHABELA · SP"
        title="Onde o tempo desacelera."
        cta="Reserve sua estadia"
        accent="#FFC27A"
        top={560}
        font={serif}
      />
    </div>
  );
};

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
  { name: "Pousada", from: 66, C: PousadaSite },
  { name: "Eliora", from: 132, C: ElioraSite },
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
          <Comp frame={local} />
        </div>
      );
    })}
  </div>
);
