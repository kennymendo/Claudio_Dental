# Consultorio Dental — Web + Panel administrativo

Clínica odontológica con reservas en línea, panel de administración y testimonios con moderación.

**Stack**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Prisma 6, SQLite, iron-session.

## Puesta en marcha (local)

Requisitos: Node.js 20+, npm.

```bash
# 1) Clonar e instalar
git clone https://github.com/kennymendo/Claudio_Dental.git
cd Claudio_Dental/Consultorio_Dental
npm install

# 2) Crear archivo de entorno
# Windows (PowerShell):
Copy-Item .env.example .env
# Mac/Linux:
cp .env.example .env

# 3) Aplicar migraciones + sembrar admin y testimonios
npx prisma migrate deploy
npm run db:seed
npm run db:seed:testimonials

# 4) Arrancar
npm run dev
```

Abre http://localhost:3000.

### Atajo
Si prefieres un solo comando:
```bash
npm run setup   # npm install + migraciones + seeds
npm run dev
```

## URLs

| Qué | URL |
|---|---|
| Landing | http://localhost:3000 |
| Formulario de reserva | http://localhost:3000/#reservar |
| Enviar testimonio | http://localhost:3000/#testimonios (botón "Comparte tu experiencia") |
| **Panel admin — Reservas** | http://localhost:3000/admin |
| **Panel admin — Testimonios** | http://localhost:3000/admin/testimonios |
| Prisma Studio (BD visual) | `npm run db:studio` → http://localhost:5555 |

### Credenciales admin por defecto
- Usuario: `admin@clinica.test`
- Contraseña: `admin1234`

Se crean al correr `npm run db:seed`. Cámbialas en `prisma/seed.ts` antes de producción.

## Variables de entorno

Rellena `.env` (copiado de `.env.example`):

| Variable | Obligatoria | Qué es |
|---|---|---|
| `DATABASE_URL` | Sí | `file:./dev.db` para SQLite local |
| `ADMIN_SESSION_SECRET` | Sí | 32+ caracteres aleatorios para firmar las cookies del admin |
| `NEXT_PUBLIC_SITE_URL` | Opcional | URL pública (SEO, sitemap). Por defecto `http://localhost:3000` |
| `RESEND_API_KEY` + `LEADS_EMAIL_FROM` + `LEADS_EMAIL_TO` | Opcional | Para enviar correo cuando llega una reserva (con [Resend](https://resend.com)) |
| `LEADS_WEBHOOK_URL` | Opcional | Envío de reservas a Zapier/Make/n8n |

Si dejas las variables de correo vacías, la reserva igual se guarda en la base de datos.

## Estructura del proyecto

```
Consultorio_Dental/
├── prisma/
│   ├── schema.prisma          # Modelos: Booking, AdminUser, Testimonial
│   ├── migrations/            # Historial de cambios de BD
│   ├── seed.ts                # Crea el usuario admin
│   └── seed-testimonials.ts   # Inserta testimonios iniciales
├── src/
│   ├── app/
│   │   ├── (principal)/       # Landing pública
│   │   ├── admin/             # Panel de gestión
│   │   ├── api/               # (rutas API)
│   │   └── actions.ts         # Server actions de formularios públicos
│   ├── components/ui/         # Botones, campos, modales reutilizables
│   ├── config/                # Datos de la clínica (nombre, dirección, teléfonos)
│   ├── content/               # Textos: tratamientos, especialistas, casos
│   ├── lib/                   # Utilidades (db, sesión, validación, países)
│   └── propuestas/
│       ├── compartido/        # Componentes usados en la landing
│       └── propuesta-1-clara/ # Diseño "Clara" (es el que ve el visitante en /)
└── public/                    # Imágenes y assets estáticos
```

## Funcionalidades

- **Reservas**: formulario de 2 pasos con selección de tratamiento, fecha, horario, datos de contacto.
- **Selector de país**: con bandera real y prefijo telefónico (Perú por defecto).
- **Panel admin**: login con contraseña, listado filtrable, cambio de estados (pendiente → confirmada → completada / cancelada), notas internas, borrado con confirmación.
- **Testimonios con moderación**: los pacientes envían desde la web; tú apruebas/rechazas desde `/admin/testimonios` antes de que aparezcan en la landing.
- **Mapa**: iframe de Google Maps con la dirección configurada en `src/config/site.ts`.

## Scripts útiles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con hot-reload |
| `npm run build` | Build de producción |
| `npm start` | Arranca el build de producción |
| `npm run setup` | Install + migraciones + seeds en un solo comando |
| `npm run db:migrate` | Aplicar migraciones en desarrollo |
| `npm run db:studio` | Visor web de la BD |
| `npm run db:seed` | Crear usuario admin |
| `npm run db:seed:testimonials` | Insertar testimonios iniciales |

## Producción

Cuando quieras publicarlo:

1. Cambiar `DATABASE_URL` a una BD gestionada (Neon, Supabase, PlanetScale).
2. Cambiar el provider en `prisma/schema.prisma` de `sqlite` a `postgresql`.
3. Generar un `ADMIN_SESSION_SECRET` nuevo (32+ caracteres).
4. Cambiar la contraseña de `admin@clinica.test` o crear otro usuario.
5. Desplegar en Vercel, Netlify o similar.
