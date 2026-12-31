import { site, siteUrl } from "@/config/site";
import { treatments, type Treatment } from "@/content/treatments";

/** Solo incluye datos configurados: nunca se publica información pendiente. */
export function clinicJsonLd() {
  const { address } = site;
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    "@id": `${siteUrl}/#clinica`,
    name: site.name,
    description: site.description,
    url: siteUrl,
    image: `${siteUrl}/images/hero.jpg`,
    ...(site.phone && { telephone: site.phone }),
    ...(site.email && { email: site.email }),
    ...(address && {
      address: {
        "@type": "PostalAddress",
        streetAddress: address.street,
        addressLocality: address.city,
        addressRegion: address.region,
        postalCode: address.postalCode,
        addressCountry: address.country,
      },
    }),
    ...(site.hours && { openingHours: site.hours.map((h) => h.schema) }),
    ...(Object.keys(site.social).length > 0 && { sameAs: Object.values(site.social) }),
    availableService: treatments.map((t) => ({
      "@type": "MedicalProcedure",
      name: t.name,
      url: `${siteUrl}/tratamientos/${t.slug}`,
    })),
  };
}

export function treatmentJsonLd(treatment: Treatment) {
  const url = `${siteUrl}/tratamientos/${treatment.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalProcedure",
        name: treatment.name,
        description: treatment.description,
        url,
        howPerformed: treatment.steps.map((s) => `${s.title}: ${s.text}`).join(" "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Tratamientos", item: `${siteUrl}/#tratamientos` },
          { "@type": "ListItem", position: 3, name: treatment.name, item: url },
        ],
      },
    ],
  };
}
