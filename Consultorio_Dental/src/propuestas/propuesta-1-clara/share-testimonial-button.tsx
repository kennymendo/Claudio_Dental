"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const TestimonialForm = dynamic(
  () => import("@/propuestas/compartido/testimonial-form").then((m) => m.TestimonialForm),
  { ssr: false },
);

export function ShareTestimonialButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="accent" onClick={() => setOpen(true)}>Comparte tu experiencia</Button>
      {open && <TestimonialForm onClose={() => setOpen(false)} />}
    </>
  );
}
