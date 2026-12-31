"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="shell grid min-h-[80svh] content-center justify-items-start pb-16 pt-32">
      <h1 className="title-xl max-w-2xl text-petrol">Algo no salió como esperábamos</h1>
      <p className="mt-6 max-w-md text-lg text-muted">La página no se pudo cargar. Inténtalo de nuevo.</p>
      <Button className="mt-8" onClick={reset}>Reintentar</Button>
    </div>
  );
}
