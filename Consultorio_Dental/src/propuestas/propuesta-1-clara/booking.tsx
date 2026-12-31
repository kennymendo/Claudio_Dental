import { SectionHeading } from "@/components/ui/section-heading";
import { BookingForm } from "@/propuestas/compartido/booking-form";

const nextSteps = [
  { title: "Envías tu solicitud", text: "Nos dices qué necesitas y cuándo te conviene." },
  { title: "Confirmamos contigo", text: "El consultorio revisa la agenda y te contacta para acordar la hora." },
  { title: "Te esperamos", text: "Trae tus estudios previos y la lista de medicamentos que tomas." },
];

export function Booking() {
  return (
    <section id="reservar" aria-labelledby="booking-title" className="bg-petrol text-white">
      <div className="shell section-space grid gap-x-20 gap-y-10 lg:grid-cols-[1fr_1.25fr] lg:grid-rows-[auto_1fr]">
          <SectionHeading id="booking-title" title="Reserva tu cita en dos pasos" light>
            Elige qué necesitas y cuándo te conviene. Te contactaremos para confirmar la hora.
          </SectionHeading>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <BookingForm />
          </div>
          <ol className="max-lg:mt-4">
            {nextSteps.map(({ title, text }, i) => (
              <li key={title} className="relative flex gap-5 pb-8 last:pb-0">
                {i < nextSteps.length - 1 && <span aria-hidden className="absolute left-[1.05rem] top-10 h-[calc(100%-2.75rem)] w-px bg-white/25" />}
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-lagoon font-semibold text-lagoon">{i + 1}</span>
                <span>
                  <strong className="font-display text-xl font-medium">{title}</strong>
                  <span className="mt-0.5 block max-w-sm text-white/75">{text}</span>
                </span>
              </li>
            ))}
          </ol>
      </div>
    </section>
  );
}
