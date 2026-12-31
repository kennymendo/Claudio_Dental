# Sitio web de CR DENT

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Motion y Lucide.

## Tres propuestas de diseño

| Dirección | Propuesta | Carpeta |
| --- | --- | --- |
| `/propuestas` | Página para compararlas con el cliente | `src/app/propuestas` |
| `/` | 1. Clara | `src/propuestas/propuesta-1-clara` |
| `/propuesta-2` | 2. Revista | `src/propuestas/propuesta-2-revista` |
| `/propuesta-3` | 3. Directa | `src/propuestas/propuesta-3-directa` |

Los datos y textos de `src/config` y `src/content` se escriben una sola vez y sirven para las tres. Los textos propios de cada diseño están en su carpeta.

Next.js exige que las direcciones web estén en `src/app`, por eso allí solo hay archivos pequeños que llaman a cada propuesta.

Cuando el cliente elija, hay que pasar esa propuesta a la dirección principal (`/`), adaptar a su estilo las páginas de tratamientos y el aviso de privacidad (hoy usan el diseño 1) y borrar las otras dos.

## Puesta en marcha

Requiere Node.js 20.9 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # versión de producción
npm run lint
```

> Si la carpeta está en OneDrive, excluye `node_modules` y `.next` de la sincronización, o trabaja en una copia fuera de OneDrive.

## Qué completar antes de publicar

| Qué | Dónde |
| --- | --- |
| Correo, dirección, horarios, redes, años de experiencia | `src/config/site.ts` |
| Días sin atención (se ocultan en el calendario) | `closedWeekdays` en `src/config/site.ts` |
| Especialistas | `src/content/specialists.ts` |
| Casos clínicos autorizados | `src/content/cases.ts` |
| Testimonios reales | `src/content/testimonials.ts` |
| Equipamiento, compromisos y fotos de instalaciones | `src/content/clinic.ts` y `src/propuestas/propuesta-1-clara/hero.tsx` |
| Textos de tratamientos: deben revisarlos los odontólogos | `src/content/treatments.ts` |
| Aviso de privacidad: es un borrador, requiere revisión legal | `src/app/(principal)/aviso-de-privacidad/page.tsx` |

Un dato en `null` aparece como "por confirmar" y no se incluye en los datos estructurados de Google.

## Recepción de citas

Copia `.env.example` como `.env.local` y configura una de estas vías (o ambas):

- **Webhook** (`LEADS_WEBHOOK_URL`): envía cada solicitud en JSON a Make, Zapier, n8n, un CRM o un sistema de citas.
- **Correo** (`RESEND_API_KEY`, `LEADS_EMAIL_FROM`, `LEADS_EMAIL_TO`): mediante Resend, con un remitente verificado.

Sin ninguna configurada, el formulario avisa de que la solicitud **no** se ha enviado. Cuando se envía, el mensaje aclara que la cita aún no está confirmada.

El límite de envíos (5 cada 10 minutos por IP) se guarda en memoria. Si el alojamiento usa varias instancias, conviene añadir un límite en su firewall.

## Publicación

1. Define `NEXT_PUBLIC_SITE_URL` con el dominio real.
2. Cambia `NEXT_PUBLIC_SITE_LIVE` a `true`: permite la indexación y retira los avisos de sitio en preparación.
3. Genera de nuevo el sitio, porque ambas variables se aplican al compilar.

## Estructura

```
src/
  app/          Rutas, metadatos, sitemap, robots y acciones del servidor
  propuestas/
    propuesta-1-clara/    Diseño de la propuesta 1
    propuesta-2-revista/  Diseño de la propuesta 2
    propuesta-3-directa/  Diseño de la propuesta 3
    compartido/           Formularios, WhatsApp, mapa y comparador: los usan las tres
  components/   Botones, campos, logotipo y otras piezas básicas
  config/       Datos de la clínica
  content/      Tratamientos, equipo, casos y testimonios
  lib/          Validación, envío de solicitudes, SEO y utilidades
```

## Marca

El símbolo es una versión refinada del logotipo de la clínica, con los mismos colores (`src/config/brand.ts`, `src/app/icon.svg` y `public/marca/simbolo.svg`). La forma original está en `public/marca/simbolo-original.svg`.

## Fotografías

Son referenciales, de Unsplash y Pexels, y están guardadas en `public/images`. No muestran a la clínica, su equipo ni sus pacientes. Conviene reemplazarlas por fotos propias; consulta la licencia de cada banco antes de un uso comercial.

| Archivo | Origen |
| --- | --- |
| hero | pexels.com/photo/4269941 |
| implantes | pexels.com/photo/6502305 |
| diseno-sonrisa | pexels.com/photo/3845548 |
| blanqueamiento | pexels.com/photo/5622262 |
| endodoncia | pexels.com/photo/4687360 |
| odontopediatria | pexels.com/photo/10566161 |
| limpieza | pexels.com/photo/6627536 |
| carillas | pexels.com/photo/3762453 |
| protesis | pexels.com/photo/6627355 |
| equipo | pexels.com/photo/3845729 |
| ortodoncia | images.unsplash.com/photo-1694675236489-d73651370688 |
| estetica | images.unsplash.com/photo-1677026010083-78ec7f1b84ed |
| propuesta-2/portada | pexels.com/photo/3762453, recortada |
| sala-1 | images.unsplash.com/photo-1629909613654-28e377c37b09 |
| sala-3 | images.unsplash.com/photo-1445527815219-ecbfec67492e |
| tecnologia | images.unsplash.com/photo-1600170311833-c2cf5280ce49 |
