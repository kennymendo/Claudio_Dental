import {
  Baby, Brush, Gem, Layers, Puzzle, ScanSearch, Smile, SquareStack, Sun, WandSparkles, type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  ortodoncia: Puzzle,
  "implantes-dentales": Layers,
  "diseno-de-sonrisa": Smile,
  "blanqueamiento-dental": Sun,
  endodoncia: ScanSearch,
  odontopediatria: Baby,
  "limpieza-dental": Brush,
  "carillas-dentales": Gem,
  "protesis-dentales": SquareStack,
  "estetica-dental": WandSparkles,
};

export function TreatmentIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = icons[slug] ?? Smile;
  return <Icon aria-hidden strokeWidth={1.6} className={className} />;
}
