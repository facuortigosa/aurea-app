export type MantraCategory = "abundancia" | "calma" | "sueno";

export interface Mantra {
  id: string;
  category: MantraCategory;
  text: string;
}

export const mantraCategories: { id: MantraCategory; label: string; hint: string }[] = [
  { id: "abundancia", label: "Abundancia", hint: "Para atraer prosperidad" },
  { id: "calma", label: "Calma", hint: "Para bajar la ansiedad" },
  { id: "sueno", label: "Sueño", hint: "Para antes de dormir" },
];

export const mantras: Mantra[] = [
  {
    id: "ab-1",
    category: "abundancia",
    text: "Soy un imán de prosperidad. La abundancia fluye hacia mí con facilidad.",
  },
  {
    id: "ab-2",
    category: "abundancia",
    text: "Merezco recibir con la misma generosidad con la que doy.",
  },
  {
    id: "ab-3",
    category: "abundancia",
    text: "El dinero llega a mí en formas esperadas e inesperadas.",
  },
  {
    id: "ab-4",
    category: "abundancia",
    text: "Confío en que el camino se abre justo cuando lo necesito.",
  },
  {
    id: "ca-1",
    category: "calma",
    text: "Estoy a salvo en este momento. Todo lo que necesito está aquí.",
  },
  {
    id: "ca-2",
    category: "calma",
    text: "Con cada exhalación, suelto lo que no puedo controlar.",
  },
  {
    id: "ca-3",
    category: "calma",
    text: "Esta sensación es pasajera. Yo soy más grande que ella.",
  },
  {
    id: "ca-4",
    category: "calma",
    text: "Elijo la calma por encima de la urgencia.",
  },
  {
    id: "su-1",
    category: "sueno",
    text: "Suelto el día. Mi cuerpo ya sabe cómo descansar.",
  },
  {
    id: "su-2",
    category: "sueno",
    text: "Cada respiración me acerca un poco más al descanso.",
  },
  {
    id: "su-3",
    category: "sueno",
    text: "No hay nada pendiente ahora, solo este instante de quietud.",
  },
  {
    id: "su-4",
    category: "sueno",
    text: "Mi mente se aquieta, como el agua en calma.",
  },
];

export interface BreathPhase {
  label: string;
  seconds: number;
}

export interface BreathTechnique {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  phases: BreathPhase[];
  defaultCycles: number;
}

export const breathTechniques: BreathTechnique[] = [
  {
    id: "calma-simple",
    name: "Calma simple",
    subtitle: "Alivio rápido para la ansiedad",
    description:
      "Una exhalación más larga que la inhalación le avisa al cuerpo que puede relajarse. Ideal para momentos de tensión.",
    phases: [
      { label: "Inhalo", seconds: 4 },
      { label: "Exhalo", seconds: 6 },
    ],
    defaultCycles: 6,
  },  
  {
    id: "4-7-8",
    name: "4 – 7 – 8",
    subtitle: "Calma profunda antes de dormir",
    description:
      "Inhalá 4 segundos, sostené 7 y exhalá lento durante 8. Una de las técnicas más efectivas para conciliar el sueño.",
    phases: [
      { label: "Inhalo", seconds: 4 },
      { label: "Sostené", seconds: 7 },
      { label: "Exhalo", seconds: 8 },
    ],
    defaultCycles: 4,
  },
  {
    id: "caja",
    name: "Respiración en caja",
    subtitle: "Equilibrio y foco",
    description:
      "Cuatro tiempos iguales: inhalá, sostené, exhalá y sostené. La usan desde meditadores hasta equipos de alto rendimiento.",
    phases: [
      { label: "Inhalo", seconds: 4 },
      { label: "Sostené", seconds: 4 },
      { label: "Exhalo", seconds: 4 },
      { label: "Relajá", seconds: 4 },
    ],
    defaultCycles: 5,
  },
];

export const meditationDurations = [3, 5, 10];

export const guidedAudio = {
  id: "escaneo-corporal",
  title: "Escaneo corporal",
  src: "/audio/meditacion-escaneo-corporal.mp3",
  seconds: 8 * 60 + 30, 
};