"use client";

import { Cookie, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const CONSENT_COOKIE = "cookie_consent";
const CONSENT_VALUE = "accepted-v1";
const CONSENT_DAYS = 180;

function setConsentCookie() {
  const maxAge = CONSENT_DAYS * 24 * 60 * 60;
  const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${CONSENT_VALUE}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

function hasConsentCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((c) => c.trim().startsWith(`${CONSENT_COOKIE}=`));
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Mostrar con un pequeño retraso para no bloquear el LCP
    const timeout = setTimeout(() => {
      if (!hasConsentCookie()) setVisible(true);
    }, 600);
    return () => clearTimeout(timeout);
  }, []);

  const accept = () => {
    setConsentCookie();
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-text"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl animate-fade-in-up rounded-2xl border border-line/60 bg-white/95 p-4 shadow-2xl backdrop-blur-sm sm:p-5"
    >
      <div className="flex flex-wrap items-start gap-4 sm:flex-nowrap">
        <div className="hidden size-11 shrink-0 place-items-center rounded-2xl bg-lagoon/15 text-lagoon-dark sm:grid">
          <Cookie aria-hidden className="size-5" />
        </div>
        <div className="flex-1">
          <h2 id="cookie-banner-title" className="flex items-center gap-2 text-base font-semibold text-ink">
            <Cookie aria-hidden className="size-4 text-lagoon-dark sm:hidden" />
            Usamos cookies esenciales
          </h2>
          <p id="cookie-banner-text" className="mt-1 text-sm text-muted">
            Solo usamos cookies técnicas necesarias para el funcionamiento del sitio y la sesión del panel administrativo.
            No usamos cookies de análisis ni publicidad. Consulta nuestro{" "}
            <Link href="/aviso-de-privacidad" className="font-semibold text-lagoon-dark underline underline-offset-2 hover:text-petrol">
              aviso de privacidad
            </Link>{" "}
            para más información.
          </p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={accept}
            className="flex-1 rounded-xl bg-petrol px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-petrol-deep sm:flex-none"
          >
            Entendido
          </button>
          <button
            type="button"
            onClick={accept}
            aria-label="Cerrar"
            className="grid size-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-mist sm:hidden"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
