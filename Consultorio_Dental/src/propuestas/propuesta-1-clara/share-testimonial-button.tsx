"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TestimonialForm } from "@/propuestas/compartido/testimonial-form";

export function ShareTestimonialButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="accent" onClick={() => setOpen(true)}>Comparte tu experiencia</Button>
      {open && <TestimonialForm onClose={() => setOpen(false)} />}
    </>
  );
}
