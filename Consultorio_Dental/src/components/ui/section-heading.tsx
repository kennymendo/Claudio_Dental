import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  id: string;
  title: string;
  children?: ReactNode;
  light?: boolean;
  className?: string;
}

export function SectionHeading({ id, title, children, light, className }: Props) {
  return (
    <div className={cn("reveal max-w-3xl", className)}>
      <h2 id={id} className={cn("title-lg", light && "text-white")}>{title}</h2>
      {children && <p className={cn("mt-5 max-w-xl text-lg", light ? "text-white/80" : "text-muted")}>{children}</p>}
    </div>
  );
}
