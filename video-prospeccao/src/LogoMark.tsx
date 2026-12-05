import { C } from "./theme";

/** O símbolo de arcos da Eliora, idêntico ao do site (viewBox recortado). */
export const LogoMark: React.FC<{
  size: number;
  id?: string;
  draw?: number; // 0..1 desenha os traços
  glow?: number;
}> = ({ size, id = "lm", draw = 1, glow = 0.6 }) => {
  const big = Math.PI * 15;
  const small = Math.PI * 8;
  return (
    <svg
      width={size}
      height={(size * 25.2) / 33.2}
      viewBox="3.4 10.4 33.2 25.2"
      fill="none"
      style={{
        overflow: "visible",
        filter: `drop-shadow(0 0 ${size * 0.06 * glow}px rgba(255,181,71,${glow}))`,
      }}
    >
      <defs>
        <linearGradient
          id={id}
          x1="4"
          y1="8"
          x2="36"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={C.glow} />
          <stop offset="1" stopColor={C.deep} />
        </linearGradient>
      </defs>
      <path
        d="M5 27a15 15 0 0 1 30 0"
        stroke={`url(#${id})`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={big}
        strokeDashoffset={big * (1 - draw)}
      />
      <path
        d="M12 27a8 8 0 0 1 16 0"
        stroke={`url(#${id})`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={small}
        strokeDashoffset={small * (1 - draw)}
      />
      <circle cx="20" cy="27" r={2.8 * Math.min(1, draw * 1.5)} fill={C.glow} />
      <path
        d="M5 34h30"
        stroke={`url(#${id})`}
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".5"
        strokeDasharray={30}
        strokeDashoffset={30 * (1 - draw)}
      />
    </svg>
  );
};

/** Pontos ao longo do símbolo, em coordenadas do viewBox (para formar o logo com luzes). */
export const logoPoints = (n: number): Array<[number, number]> => {
  const pts: Array<[number, number]> = [];
  const nBig = Math.round(n * 0.46);
  const nSmall = Math.round(n * 0.25);
  const nBase = Math.round(n * 0.21);
  const nCore = n - nBig - nSmall - nBase;
  for (let i = 0; i < nBig; i++) {
    const t = Math.PI + (Math.PI * i) / (nBig - 1);
    pts.push([20 + 15 * Math.cos(t), 27 + 15 * Math.sin(t)]);
  }
  for (let i = 0; i < nSmall; i++) {
    const t = Math.PI + (Math.PI * i) / (nSmall - 1);
    pts.push([20 + 8 * Math.cos(t), 27 + 8 * Math.sin(t)]);
  }
  for (let i = 0; i < nBase; i++) {
    pts.push([5 + (30 * i) / (nBase - 1), 34]);
  }
  for (let i = 0; i < nCore; i++) {
    const t = (Math.PI * 2 * i) / nCore;
    const rr = (i % 3) * 0.9;
    pts.push([20 + rr * Math.cos(t), 27 + rr * Math.sin(t)]);
  }
  return pts;
};
