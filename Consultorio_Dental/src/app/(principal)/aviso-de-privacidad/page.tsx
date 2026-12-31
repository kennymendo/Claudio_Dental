import type { Metadata } from "next";
import { DemoNote, Pending } from "@/components/ui/notes";
import { fullAddress, isLive, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: `Cómo ${site.name} trata los datos que compartes en este sitio.`,
  alternates: { canonical: "/aviso-de-privacidad" },
};

export default function PrivacyPage() {
  const sections = [
    { title: "Responsable", body: <>{site.name}. Dirección: {fullAddress ?? <Pending>por confirmar</Pending>}. Correo: {site.email ?? <Pending>por confirmar</Pending>}.</> },
    { title: "Qué datos recogemos", body: "Los que escribes en los formularios: nombre, celular, correo, tratamiento de interés, fecha y horario preferidos, y los comentarios que decidas añadir. Evita incluir información médica detallada: podrás compartirla en la consulta." },
    { title: "Para qué los usamos", body: "Para responder a tu mensaje y coordinar tu cita. No los usamos con fines publicitarios." },
    { title: "Con quién se comparten", body: "Con los proveedores técnicos que hacen llegar tu solicitud al consultorio. Si abres el mapa o WhatsApp, se aplicarán también las políticas de esos servicios." },
    { title: "Cuánto tiempo se conservan", body: <Pending>Plazo de conservación por definir por el consultorio</Pending> },
    { title: "Tus derechos", body: "Puedes solicitar el acceso, la corrección o la eliminación de tus datos escribiendo al correo del consultorio." },
    {
      title: "Cookies",
      body: (
        <>
          Este sitio solo utiliza <strong>cookies técnicas esenciales</strong> para su funcionamiento:
          <ul className="mt-2 ml-5 list-disc space-y-1">
            <li><strong>cookie_consent</strong>: guarda tu preferencia respecto a este aviso (6 meses).</li>
            <li><strong>clinica_admin</strong>: mantiene la sesión del panel administrativo; solo se crea al iniciar sesión.</li>
          </ul>
          <span className="mt-3 block">
            No utilizamos cookies de análisis, publicidad ni seguimiento de terceros. Puedes eliminarlas desde la configuración de tu navegador cuando quieras.
          </span>
        </>
      ),
    },
    {
      title: "Base legal (Ley N° 29733)",
      body: "El tratamiento de tus datos se realiza conforme a la Ley de Protección de Datos Personales del Perú (Ley N° 29733) y su reglamento. Al enviar un formulario con la casilla de consentimiento marcada, nos autorizas expresamente a contactarte para los fines descritos. Puedes retirar tu consentimiento en cualquier momento.",
    },
  ];
  return (
    <article className="shell pb-24 pt-36 lg:pt-44">
      <div className="max-w-2xl">
        <h1 className="title-xl text-petrol">Aviso de privacidad</h1>
        {!isLive && (
          <div className="mt-8 rounded-2xl bg-mist p-5">
            <DemoNote>Borrador. Debe completarse y ser revisado por un asesor legal según la normativa del país del consultorio antes de publicar el sitio.</DemoNote>
          </div>
        )}
        {sections.map(({ title, body }) => (
          <section key={title} className="mt-10">
            <h2 className="title-md">{title}</h2>
            <p className="mt-2 text-muted">{body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
