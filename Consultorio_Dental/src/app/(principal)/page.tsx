import type { Metadata } from "next";
import { About } from "@/propuestas/propuesta-1-clara/about";
import { Booking } from "@/propuestas/propuesta-1-clara/booking";
import { Cases } from "@/propuestas/propuesta-1-clara/cases";
import { Contact } from "@/propuestas/propuesta-1-clara/contact";
import { Hero } from "@/propuestas/propuesta-1-clara/hero";
import { Specialists } from "@/propuestas/propuesta-1-clara/specialists";
import { Testimonials } from "@/propuestas/propuesta-1-clara/testimonials";
import { Treatments } from "@/propuestas/propuesta-1-clara/treatments";
import { JsonLd } from "@/components/ui/json-ld";
import { clinicJsonLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd data={clinicJsonLd()} />
      <Hero />
      <About />
      <Treatments />
      <Specialists />
      <Cases />
      <Testimonials />
      <Booking />
      <Contact />
    </>
  );
}
