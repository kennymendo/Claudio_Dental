import { SectionHeading } from "@/components/ui/section-heading";
import { prisma } from "@/lib/db";
import type { Testimonial } from "@/content/testimonials";
import { TestimonialsCarousel } from "./testimonials-carousel";
import { ShareTestimonialButton } from "./share-testimonial-button";

export async function Testimonials() {
  const approved = await prisma.testimonial.findMany({
    where: { status: "approved" },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  const items: Testimonial[] = approved.map((t) => ({
    id: t.id,
    quote: t.quote,
    name: t.name,
    treatment: t.treatment,
    rating: Math.min(5, Math.max(1, t.rating)) as 1 | 2 | 3 | 4 | 5,
    photo: null,
    demo: false,
  }));

  return (
    <section id="testimonios" aria-labelledby="testimonials-title" className="section-space overflow-x-clip">
      <div className="shell">
        {items.length > 0 ? (
          <TestimonialsCarousel
            items={items}
            heading={
              <SectionHeading id="testimonials-title" title="Lo que cuentan nuestros pacientes">
                Historias reales de pacientes que atendimos.
              </SectionHeading>
            }
          />
        ) : (
          <SectionHeading id="testimonials-title" title="Lo que cuentan nuestros pacientes">
            Aún no hay testimonios publicados. ¿Fuiste atendido en nuestro consultorio? Nos encantaría conocer tu experiencia.
          </SectionHeading>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-mist p-6 text-center">
          <p className="text-[0.95rem] text-muted">¿Fuiste atendido en nuestro consultorio?</p>
          <ShareTestimonialButton />
        </div>
      </div>
    </section>
  );
}
