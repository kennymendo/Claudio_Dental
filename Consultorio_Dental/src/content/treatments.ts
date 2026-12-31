export type GoalId = "alinear" | "estetica" | "reponer" | "dolor" | "prevenir" | "infantil";

export interface Treatment {
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  /** Punto de interés de la foto para recortes (object-position). */
  focus?: string;
  /** Texto breve para la tarjeta. */
  summary: string;
  description: string;
  indications: string[];
  steps: { title: string; text: string }[];
  goodToKnow: string;
  goals: GoalId[];
}

export const goals: { id: GoalId; label: string; hint: string }[] = [
  { id: "alinear", label: "Alinear mis dientes", hint: "Dientes torcidos, separados o una mordida que no encaja." },
  { id: "estetica", label: "Mejorar mi sonrisa", hint: "Color, forma o proporción de los dientes visibles." },
  { id: "reponer", label: "Reponer un diente", hint: "Una o varias piezas ausentes o muy dañadas." },
  { id: "dolor", label: "Aliviar un dolor", hint: "Dolor al masticar o sensibilidad que no desaparece." },
  { id: "prevenir", label: "Hacer una revisión", hint: "Control, limpieza y prevención." },
  { id: "infantil", label: "Atender a mi hijo", hint: "Primeras visitas y cuidado de los dientes de leche." },
];

export const treatments: Treatment[] = [
  {
    slug: "ortodoncia",
    name: "Ortodoncia",
    image: "/images/ortodoncia.jpg",
    imageAlt: "Alineador dental transparente en su estuche",
    summary: "Alinea tus dientes y equilibra tu mordida, con brackets o alineadores.",
    description:
      "La ortodoncia mueve los dientes de forma gradual y controlada hasta su posición correcta. Además de la estética, facilita la higiene y mejora la función al masticar.",
    indications: ["Dientes apiñados o separados", "Mordida abierta, cruzada o profunda", "Dificultad para limpiar entre los dientes"],
    steps: [
      { title: "Estudio", text: "Revisión, fotografías y radiografías para entender tu mordida." },
      { title: "Plan", text: "Comparamos opciones, tiempos estimados y costos antes de decidir." },
      { title: "Tratamiento", text: "Colocación del aparato y controles periódicos." },
      { title: "Retención", text: "Retenedores para conservar el resultado." },
    ],
    goodToKnow: "La duración depende de cada mordida. El especialista te dará un estimado después del estudio.",
    goals: ["alinear"],
  },
  {
    slug: "implantes-dentales",
    name: "Implantes dentales",
    image: "/images/implantes.jpg",
    imageAlt: "Modelo anatómico de un implante dental entre dos dientes",
    summary: "Repón un diente ausente con una solución fija, desde la raíz.",
    description:
      "Un implante es un soporte que se coloca en el hueso y cumple la función de la raíz. Sobre él se fija una corona, sin necesidad de desgastar los dientes vecinos.",
    indications: ["Ausencia de una o varias piezas", "Dientes que no se pueden conservar", "Prótesis removibles que resultan incómodas"],
    steps: [
      { title: "Evaluación", text: "Estudio del hueso, las encías y tu historia de salud." },
      { title: "Colocación", text: "Procedimiento con anestesia local para situar el implante." },
      { title: "Integración", text: "Tiempo de espera para que el hueso se una al implante." },
      { title: "Corona", text: "Colocación del diente definitivo y controles." },
    ],
    goodToKnow: "No todas las personas son candidatas de inmediato. Fumar o tener diabetes no controlada, por ejemplo, requiere una valoración especial.",
    goals: ["reponer"],
  },
  {
    slug: "diseno-de-sonrisa",
    name: "Diseño de sonrisa",
    image: "/images/diseno-sonrisa.jpg",
    imageAlt: "Comparación del tono dental de una paciente con una guía de color",
    summary: "Un plan a tu medida para armonizar color, forma y proporción.",
    description:
      "No es un solo procedimiento, sino un plan que combina los que necesitas. Partimos de tu rostro, tus encías y tus expectativas para definir un resultado natural.",
    indications: ["Quieres cambiar varios aspectos de tu sonrisa", "Dientes desgastados o desiguales", "Buscas un resultado planificado de principio a fin"],
    steps: [
      { title: "Conversación", text: "Qué te gustaría cambiar y qué prefieres conservar." },
      { title: "Análisis", text: "Fotografías y medidas de tu rostro y tus dientes." },
      { title: "Propuesta", text: "Revisamos juntos el diseño antes de intervenir." },
      { title: "Realización", text: "Se ejecutan los tratamientos acordados, por etapas." },
    ],
    goodToKnow: "Antes de cualquier cambio estético conviene resolver caries o problemas de encías.",
    goals: ["estetica", "alinear"],
  },
  {
    slug: "blanqueamiento-dental",
    name: "Blanqueamiento dental",
    image: "/images/blanqueamiento.jpg",
    imageAlt: "Profesional aplicando una lámpara dental durante una sesión",
    summary: "Aclara el tono de tus dientes con supervisión profesional.",
    description:
      "Un gel blanqueador actúa sobre las manchas del esmalte y la dentina. Al hacerlo con supervisión se protegen las encías y se ajusta la intensidad a tu sensibilidad.",
    indications: ["Manchas por café, té o tabaco", "Oscurecimiento por la edad", "Deseas un cambio visible sin modificar la forma"],
    steps: [
      { title: "Revisión", text: "Comprobamos que dientes y encías estén sanos." },
      { title: "Registro", text: "Anotamos tu tono inicial para comparar." },
      { title: "Aplicación", text: "En consulta, en casa con férulas o combinando ambas." },
    ],
    goodToKnow: "Puede haber sensibilidad temporal. Las coronas, carillas y resinas no cambian de color.",
    goals: ["estetica"],
  },
  {
    slug: "endodoncia",
    name: "Endodoncia",
    image: "/images/endodoncia.jpg",
    imageAlt: "Odontóloga trabajando con un microscopio clínico",
    summary: "Trata el nervio dañado para aliviar el dolor y conservar tu diente.",
    description:
      "Cuando la pulpa del diente se infecta o se inflama sin posibilidad de recuperarse, se retira, se limpia el interior y se sella. Así se puede conservar la pieza natural.",
    indications: ["Dolor intenso o al masticar", "Sensibilidad prolongada al frío o al calor", "Caries profunda o golpe en un diente"],
    steps: [
      { title: "Diagnóstico", text: "Pruebas y radiografía para ubicar el origen del dolor." },
      { title: "Limpieza", text: "Con anestesia local, se limpian los conductos." },
      { title: "Sellado", text: "Se rellenan los conductos para evitar otra infección." },
      { title: "Restauración", text: "Se reconstruye o se protege el diente con una corona." },
    ],
    goodToKnow: "Si tienes fiebre, hinchazón de la cara o dificultad para tragar o respirar, acude a urgencias de inmediato.",
    goals: ["dolor"],
  },
  {
    slug: "odontopediatria",
    name: "Odontopediatría",
    image: "/images/odontopediatria.jpg",
    imageAlt: "Niña sonriendo mientras sostiene su cepillo de dientes",
    focus: "60% 30%",
    summary: "Primeras visitas tranquilas y hábitos que duran toda la vida.",
    description:
      "Atención adaptada a cada edad, desde el primer diente. El objetivo es prevenir, acompañar el crecimiento y que la consulta sea una experiencia tranquila.",
    indications: ["Primera visita, alrededor del primer año", "Control de caries en dientes de leche", "Dudas sobre chupón, dedo o recambio dental"],
    steps: [
      { title: "Adaptación", text: "El niño conoce el espacio y a quien lo atenderá." },
      { title: "Revisión", text: "Control de dientes, encías y mordida." },
      { title: "Prevención", text: "Técnica de cepillado y medidas según su riesgo de caries." },
    ],
    goodToKnow: "Los dientes de leche también se tratan: guardan el espacio de los definitivos.",
    goals: ["infantil", "prevenir"],
  },
  {
    slug: "limpieza-dental",
    name: "Limpieza dental",
    image: "/images/limpieza.jpg",
    imageAlt: "Revisión dental con espejo e instrumental",
    summary: "Elimina placa y sarro, y detecta problemas a tiempo.",
    description:
      "La limpieza profesional retira los depósitos que el cepillo no alcanza. También es el mejor momento para detectar caries o inflamación en una fase temprana.",
    indications: ["Encías que sangran al cepillarse", "Sarro visible o mal aliento", "Más de seis meses sin una revisión"],
    steps: [
      { title: "Revisión", text: "Estado de dientes, encías y restauraciones." },
      { title: "Limpieza", text: "Retiro de sarro y pulido de las superficies." },
      { title: "Plan de cuidado", text: "Recomendaciones y fecha del siguiente control." },
    ],
    goodToKnow: "La frecuencia ideal depende de tu riesgo de caries y del estado de tus encías.",
    goals: ["prevenir"],
  },
  {
    slug: "carillas-dentales",
    name: "Carillas dentales",
    image: "/images/carillas.jpg",
    imageAlt: "Primer plano de una sonrisa",
    summary: "Láminas finas que corrigen forma, color y pequeños espacios.",
    description:
      "Las carillas cubren la cara visible del diente. Pueden ser de porcelana o de resina, y la elección depende de tu mordida, tu esmalte y el resultado que buscas.",
    indications: ["Dientes con bordes fracturados", "Manchas que no responden al blanqueamiento", "Espacios pequeños o formas irregulares"],
    steps: [
      { title: "Evaluación", text: "Revisión del esmalte y de la mordida." },
      { title: "Diseño", text: "Definimos forma y tono, con una prueba previa." },
      { title: "Colocación", text: "Preparación del diente y adhesión de las carillas." },
    ],
    goodToKnow: "Algunas carillas requieren desgastar esmalte, un paso que no se puede revertir. Te lo explicaremos antes de decidir.",
    goals: ["estetica"],
  },
  {
    slug: "protesis-dentales",
    name: "Prótesis dentales",
    image: "/images/protesis.jpg",
    imageAlt: "Modelos de yeso de una dentadura en manos de un profesional",
    summary: "Recupera función y comodidad con piezas fijas o removibles.",
    description:
      "Las prótesis reponen dientes ausentes o protegen los muy dañados. Existen opciones fijas, removibles y sobre implantes, para distintas necesidades y presupuestos.",
    indications: ["Faltan varias piezas", "Dificultad para masticar o hablar", "Una prótesis actual que se mueve o molesta"],
    steps: [
      { title: "Diagnóstico", text: "Evaluación de encías, hueso y piezas presentes." },
      { title: "Registro", text: "Impresiones o escaneo de tu boca." },
      { title: "Prueba", text: "Ajustes de forma, color y mordida." },
      { title: "Entrega", text: "Colocación, indicaciones de uso y controles." },
    ],
    goodToKnow: "Las prótesis necesitan revisiones: la encía y el hueso cambian con el tiempo.",
    goals: ["reponer"],
  },
  {
    slug: "estetica-dental",
    name: "Estética dental",
    image: "/images/estetica.jpg",
    imageAlt: "Perfil de una sonrisa sobre fondo blanco",
    focus: "70% 45%",
    summary: "Pequeños ajustes que cambian el conjunto, sin perder naturalidad.",
    description:
      "Reúne procedimientos puntuales, como resinas estéticas o contorneado de bordes y encías, para corregir detalles concretos de forma conservadora.",
    indications: ["Un borde astillado o desigual", "Restauraciones antiguas que se notan", "Encía visible o asimétrica"],
    steps: [
      { title: "Valoración", text: "Identificamos el detalle que quieres mejorar." },
      { title: "Alternativas", text: "Empezamos por la opción más conservadora." },
      { title: "Tratamiento", text: "Procedimiento y ajuste final de color y forma." },
    ],
    goodToKnow: "Si buscas un cambio más amplio, el diseño de sonrisa puede ser un mejor punto de partida.",
    goals: ["estetica"],
  },
];

export const getTreatment = (slug: string) => treatments.find((t) => t.slug === slug);
