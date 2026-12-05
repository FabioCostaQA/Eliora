import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useLayout } from "../layout";
import { C, body, display } from "../theme";
import { Gold, Kicker, Slam, headline } from "../ui";

export const CARD = 48; // frames por serviço

type Svc = { tag: string; title: string[]; line: string; icon: React.ReactNode };

// Ícones copiados dos cards de serviço do site (viewBox 44x44)
const SERVICES: Svc[] = [
  {
    tag: "Automação",
    title: ["Agentes", "de IA"],
    line: "Tarefas repetitivas no automático. Sua equipe no que importa.",
    icon: (
      <>
        <circle cx="10" cy="22" r="4" pathLength={1} />
        <circle cx="34" cy="11" r="4" pathLength={1} />
        <circle cx="34" cy="33" r="4" pathLength={1} />
        <path d="M14 20l16-7M14 24l16 7" pathLength={1} />
      </>
    ),
  },
  {
    tag: "Produto",
    title: ["Plataformas", "SaaS"],
    line: "Do protótipo ao produto que cresce com seus clientes.",
    icon: (
      <>
        <path d="M8 32V20M17 32V13M26 32V22M35 32V9" pathLength={1} />
        <path d="M5 36h34" pathLength={1} />
      </>
    ),
  },
  {
    tag: "Sob medida",
    title: ["Software", "sob medida"],
    line: "Quando nada pronto resolve, a gente constrói.",
    icon: (
      <>
        <path d="M15 13l-9 9 9 9M29 13l9 9-9 9" pathLength={1} />
        <path d="M25 9l-6 26" pathLength={1} />
      </>
    ),
  },
  {
    tag: "Estratégia",
    title: ["Consultoria", "em IA"],
    line: "Onde a IA gera resultado de verdade no seu negócio.",
    icon: (
      <>
        <circle cx="22" cy="22" r="15" pathLength={1} />
        <path d="M22 7v6M22 31v6M7 22h6M31 22h6" pathLength={1} />
        <circle cx="22" cy="22" r="3" pathLength={1} />
      </>
    ),
  },
  {
    tag: "Mudança",
    title: ["Transformação", "digital"],
    line: "Processos manuais viram digitais, passo a passo.",
    icon: (
      <>
        <path d="M6 32c8 0 8-20 16-20s8 20 16 20" pathLength={1} />
        <path d="M6 37h32" pathLength={1} />
      </>
    ),
  },
];

const Card: React.FC<{ svc: Svc; index: number; local: number }> = ({ svc, index, local }) => {
  const { fps } = useVideoConfig();
  const { u, width, shape } = useLayout();
  const vertical = shape === "vertical";
  const wide = shape === "wide";
  const dir = index % 2 === 0 ? 1 : -1;
  const enter = spring({ frame: local, fps, config: { damping: 18, stiffness: 170 } });
  const exit = interpolate(local, [CARD - 6, CARD], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const x = (1 - enter) * dir * width * 0.9 - exit * dir * width * 0.9;
  const skew = (1 - enter) * dir * -14 + exit * dir * 14;
  const draw = interpolate(local, [2, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const iconSize = (vertical ? 250 : wide ? 260 : 190) * u;
  const titleSize = (vertical ? 128 : wide ? 124 : 104) * u;
  const scan = interpolate(local, [4, 30], [-0.1, 1.1]);

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${x}px) skewX(${skew}deg)`,
        flexDirection: wide ? "row" : "column",
        justifyContent: "center",
        alignItems: "center",
        gap: (wide ? 90 : 40) * u,
        paddingTop: vertical ? 40 * u : 0,
      }}
    >
      {/* número gigante vazado ao fundo */}
      <div
        style={{
          position: "absolute",
          fontFamily: display,
          fontWeight: 800,
          fontSize: 760 * u,
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: `${3 * u}px rgba(255,181,71,.16)`,
          right: wide ? 80 * u : -40 * u,
          top: vertical ? 300 * u : 80 * u,
          letterSpacing: "-0.06em",
        }}
      >
        0{index + 2}
      </div>
      <div
        style={{
          position: "relative",
          width: iconSize * 1.25,
          height: iconSize * 1.25,
          borderRadius: 48 * u,
          border: `2px solid rgba(255,181,71,.5)`,
          background: "radial-gradient(circle at 50% 40%, rgba(255,181,71,.22), rgba(15,19,37,.9) 70%)",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          boxShadow: `0 0 ${80 * u}px rgba(255,181,71,.25)`,
          flexShrink: 0,
        }}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 44 44"
          fill="none"
          stroke={C.glow}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 ${10 * u}px ${C.accent})` }}
        >
          <g strokeDasharray="1 1" strokeDashoffset={1 - draw}>
            {svc.icon}
          </g>
        </svg>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${scan * 100}%`,
            height: 4 * u,
            background: C.glow,
            boxShadow: `0 0 ${30 * u}px ${C.accent}`,
            opacity: 0.8,
          }}
        />
      </div>
      <div
        style={{
          textAlign: wide ? "left" : "center",
          maxWidth: (wide ? 900 : vertical ? 940 : 900) * u,
        }}
      >
        <Kicker size={30 * u}>{svc.tag}</Kicker>
        <div style={{ ...headline(titleSize), marginTop: 16 * u }}>
          {svc.title[0]}
          <br />
          <Gold>{svc.title[1]}</Gold>
        </div>
        <div
          style={{
            fontFamily: body,
            fontWeight: 500,
            fontSize: (vertical ? 46 : 40) * u,
            lineHeight: 1.3,
            color: C.soft,
            marginTop: 26 * u,
            opacity: interpolate(local, [8, 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {svc.line}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 11,4–18,4 s. Os outros serviços, um a cada 1,4 s. */
export const Servicos: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, shape } = useLayout();
  const vertical = shape === "vertical";
  const idx = Math.min(SERVICES.length - 1, Math.floor(frame / CARD));
  const local = frame - idx * CARD;
  const out = interpolate(frame, [SERVICES.length * CARD - 4, SERVICES.length * CARD], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute",
          top: (vertical ? 230 : 90) * u,
          left: 0,
          right: 0,
          textAlign: "center",
          zIndex: 2,
        }}
      >
        <Slam at={0} from={1.2}>
          <div
            style={{
              fontFamily: display,
              fontWeight: 600,
              fontSize: (vertical ? 60 : 50) * u,
              color: C.text,
              padding: `${12 * u}px ${34 * u}px`,
              borderRadius: 999,
              background: "rgba(8,10,22,.7)",
              border: `2px solid ${C.line}`,
            }}
          >
            E não para no <Gold>site</Gold>:
          </div>
        </Slam>
      </div>

      <Card key={idx} svc={SERVICES[idx]} index={idx} local={local} />

      {/* progresso */}
      <div
        style={{
          position: "absolute",
          bottom: (vertical ? 330 : 70) * u,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 16 * u,
        }}
      >
        {SERVICES.map((s, i) => (
          <div
            key={s.tag}
            style={{
              width: (i === idx ? 72 : 18) * u,
              height: 18 * u,
              borderRadius: 99,
              background: i <= idx ? C.accent : C.line,
              boxShadow: i === idx ? `0 0 ${20 * u}px ${C.accent}` : undefined,
            }}
          />
        ))}
      </div>

      {/* clarão rápido na troca de serviço */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle, rgba(255,227,168,.5), rgba(255,181,71,0) 60%)`,
          opacity: interpolate(local, [0, 5], [idx === 0 ? 0 : 0.9, 0], {
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const SERVICE_COUNT = SERVICES.length;
