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
    { title: "Cookies", body: "Este sitio no utiliza cookies publicitarias ni de seguimiento." },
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
