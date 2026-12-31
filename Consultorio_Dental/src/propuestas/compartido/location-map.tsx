import { MapPin } from "lucide-react";
import { fullAddress } from "@/config/site";

/** Mapa de Google embebido directamente con la dirección del consultorio. */
export function LocationMap() {
  if (!fullAddress) {
    return (
      <div className="grid min-h-72 flex-1 place-content-center justify-items-center gap-3 rounded-3xl bg-mist p-8 text-center">
        <MapPin aria-hidden strokeWidth={1.4} className="size-10 text-lagoon-dark" />
        <p className="title-md">Mapa de ubicación</p>
        <p className="max-w-xs text-muted">Se mostrará aquí cuando se confirme la dirección del consultorio.</p>
      </div>
    );
  }

  const query = encodeURIComponent(fullAddress);
  return (
    <div className="flex flex-1 flex-col gap-3">
      <iframe
        title="Mapa de ubicación del consultorio"
        src={`https://www.google.com/maps?q=${query}&hl=es&z=16&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="min-h-80 w-full flex-1 rounded-3xl border-0 shadow-sm"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm">
        <p className="flex items-center gap-2 font-medium text-ink">
          <MapPin aria-hidden className="size-4 text-lagoon-dark" />
          {fullAddress}
        </p>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-lagoon-dark underline underline-offset-4"
        >
          Cómo llegar
        </a>
      </div>
    </div>
  );
}
