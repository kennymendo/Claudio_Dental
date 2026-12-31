import type { DemoKind } from "@/content/cases";

interface Tooth { width: number; height: number }

// Del centro hacia fuera: incisivo central, lateral, canino y premolares.
const half: Tooth[] = [
  { width: 84, height: 128 },
  { width: 66, height: 112 },
  { width: 68, height: 117 },
  { width: 58, height: 96 },
  { width: 46, height: 78 },
];

/** Desplazamiento y giro de cada pieza en la ilustración "antes" de alineación. */
const crooked: [dx: number, dy: number, rotate: number][] = [
  [0, -8, 0], [7, 5, -9], [-9, -16, 8], [9, 9, -11], [-3, -3, 7],
  [8, 10, -6], [-10, -10, 13], [3, 12, -7], [6, -8, 5], [0, 2, -3],
];

const SHADES = { white: "#fbfcfa", stained: "#e3cf9f", natural: "#f3eddc" };

const toothPath = (w: number, h: number) => {
  const r = w / 2;
  return `M${-r} ${h * 0.32}C${-r} ${h * 0.08} ${-r * 0.6} 0 0 0S${r} ${h * 0.08} ${r} ${h * 0.32}L${r - 2} ${h - 20}Q${r - 3} ${h} ${r - 20} ${h}H${20 - r}Q${3 - r} ${h} ${2 - r} ${h - 20}Z`;
};

const teeth = (() => {
  const right: { x: number; y: number; w: number; h: number }[] = [];
  let edge = 0;
  for (const { width, height } of half) {
    const x = edge + width / 2;
    right.push({ x, y: Math.round(180 - x * x * 0.00046), w: width, h: height });
    edge += width;
  }
  return [...right.map((t) => ({ ...t, x: -t.x })).reverse(), ...right];
})();

/** Ilustración esquemática de una sonrisa. Nunca debe presentarse como un resultado clínico. */
export function SmileArt({ kind, stage }: { kind: DemoKind; stage: "before" | "after" }) {
  const before = stage === "before";
  const fill = kind === "color" ? (before ? SHADES.stained : SHADES.white) : SHADES.natural;
  const clip = `mouth-${kind}-${stage}`;
  const mouth = "M96 196C210 150 330 158 400 166C470 158 590 150 704 196C640 322 520 362 400 362S160 322 96 196Z";

  return (
    <svg viewBox="0 -14 800 560" preserveAspectRatio="xMidYMid slice" aria-hidden className="size-full">
      <rect y="-14" width="800" height="560" fill={before ? "#e6d3c6" : "#ecdbcf"} />
      <path d="M58 196C150 128 300 84 400 122C500 84 650 128 742 196C690 372 540 432 400 432S110 372 58 196Z" fill="#c67f78" />
      <path d="M58 196C150 128 300 84 400 122C500 84 650 128 742 196C600 142 500 146 400 160C300 146 200 142 58 196Z" fill="#b36a65" />
      <clipPath id={clip}><path d={mouth} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="800" height="560" fill="#46181e" />
        <path d="M230 380C270 326 350 318 400 328S530 326 570 380Z" fill="#b2575b" />
        <path d="M80 130H720V214C600 236 500 240 400 240S200 236 80 214Z" fill="#dd9490" />
        <g transform="translate(400 0)">
          {teeth.map((t, i) => {
            const [dx, dy, rotate] = kind === "alineacion" && before ? crooked[i] : [0, 0, 0];
            if (kind === "pieza" && before && i === 3) {
              return <path key={i} d={`M${t.x - t.w / 2} 250V220Q${t.x} 204 ${t.x + t.w / 2} 220V250Z`} fill="#dd9490" />;
            }
            return (
              <g key={i} transform={`translate(${t.x + dx} ${t.y + dy}) rotate(${rotate})`}>
                <path d={toothPath(t.w, t.h)} fill={fill} stroke="#8d6d5d" strokeOpacity=".35" strokeWidth="1.5" />
                <path d={`M${-t.w * 0.22} 26V${t.h * 0.6}`} stroke="#fff" strokeOpacity={before && kind === "color" ? 0.35 : 0.9} strokeWidth="6" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      </g>
      <path d="M290 398C350 410 450 410 510 398" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}
