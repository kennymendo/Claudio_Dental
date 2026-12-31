import type { GoalId } from "@/content/treatments";

const COUNT = 14;
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Dientes que se iluminan según lo que preocupa al paciente (0–13, de izquierda a derecha). */
const highlights: Record<GoalId, number[]> = {
  alinear: range(2, 11),
  estetica: range(4, 9),
  reponer: [3],
  dolor: [12],
  prevenir: range(0, 13),
  infantil: range(2, 11),
};

// Ancho y profundidad por pieza: incisivos, canino, premolares y molares.
const sizes = [[35, 25], [28, 25], [30, 29], [29, 34], [30, 37], [40, 43], [38, 42]];

const RX = 140;
const RY = 176;
const round = (n: number) => Math.round(n * 100) / 100;

/** Recorre la elipse desde el centro hasta cubrir la distancia indicada. */
function angleAt(distance: number) {
  const step = 0.002;
  let angle = 0;
  for (let travelled = 0; travelled < distance; angle += step) {
    travelled += Math.hypot(RX * Math.cos(angle), RY * Math.sin(angle)) * step;
  }
  return angle;
}

const teeth = Array.from({ length: COUNT }, (_, i) => {
  const fromCenter = i < COUNT / 2 ? COUNT / 2 - 1 - i : i - COUNT / 2;
  const side = i < COUNT / 2 ? -1 : 1;
  const [width, depth] = sizes[fromCenter];
  const gap = 3;
  const before = sizes.slice(0, fromCenter).reduce((sum, [w]) => sum + w + gap, gap / 2);
  const angle = angleAt(before + width / 2) * side;
  return {
    x: round(180 + RX * Math.sin(angle)),
    y: round(204 - RY * Math.cos(angle)),
    rotate: round((Math.atan2(RY * Math.sin(angle), RX * Math.cos(angle)) * 180) / Math.PI),
    width,
    depth,
  };
});

/** Arcada superior en vista oclusal. Decorativa: la información equivalente está en el texto. */
export function DentalArch({ goal, className }: { goal: GoalId | null; className?: string }) {
  const active = goal ? highlights[goal] : [];
  return (
    <svg viewBox="0 0 360 270" aria-hidden className={className}>
      <path d="M84 250C74 140 112 74 180 74s106 66 96 176" fill="none" stroke="var(--color-lagoon)" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="3 7" />
      {teeth.map((t, i) => {
        const on = active.includes(i);
        return (
          <g key={i} transform={`translate(${t.x} ${t.y}) rotate(${t.rotate})`}>
            <g
              style={{ transitionDelay: `${i * 22}ms` }}
              className={`transition-[fill,transform] duration-500 ease-soft ${on ? "-translate-y-1.5 fill-lagoon" : "fill-white/15"}`}
            >
              <rect x={-t.width / 2} y={-t.depth / 2} width={t.width} height={t.depth} rx={Math.min(t.width, t.depth) * 0.38} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
