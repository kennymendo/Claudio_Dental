import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seed = [
  {
    name: "Paciente del consultorio",
    treatment: "Primera consulta",
    rating: 5,
    quote:
      "Aquí un paciente podrá contar cómo fue su primera visita y si entendió su plan de tratamiento.",
  },
  {
    name: "Paciente del consultorio",
    treatment: "Ortodoncia",
    rating: 5,
    quote:
      "Este espacio es para la experiencia de alguien que terminó su ortodoncia: el proceso, los controles y el resultado.",
  },
  {
    name: "Paciente del consultorio",
    treatment: "Odontopediatría",
    rating: 5,
    quote: "Una madre o un padre podrá explicar cómo se sintió su hijo durante la consulta.",
  },
  {
    name: "Paciente del consultorio",
    treatment: "Implantes dentales",
    rating: 5,
    quote:
      "Aquí irá la opinión de una persona que recuperó un diente y volvió a masticar con comodidad.",
  },
];

async function main() {
  for (const item of seed) {
    const exists = await prisma.testimonial.findFirst({ where: { quote: item.quote } });
    if (exists) continue;
    await prisma.testimonial.create({ data: { ...item, status: "approved" } });
  }
  console.log(`✓ Testimonios sembrados`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
