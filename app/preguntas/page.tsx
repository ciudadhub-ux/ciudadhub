import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PreguntasClient from "@/components/PreguntasClient";
import { getPreguntas } from "@/lib/preguntas";
import { episodes } from "@/lib/data";
import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";

const DESCRIPTION =
  "Respuestas en audio extraídas de conversaciones de CiudadHub con especialistas urbanos, intendentes y gestores públicos.";

export const metadata: Metadata = {
  title: "Preguntas sobre gestión de ciudades",
  description: DESCRIPTION,
  alternates: { canonical: "/preguntas" },
  openGraph: {
    type: "website",
    url: "/preguntas",
    title: "Preguntas sobre gestión de ciudades — CiudadHub",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function PreguntasPage() {
  const preguntas = getPreguntas();
  const desde = Math.min(
    ...episodes.map((e) => Number(e.date.slice(0, 4))).filter((y) => y > 2000),
  );
  return (
    <>
      <Nav />
      <main className="pt-[98px] md:pt-48">
        <PreguntasClient preguntas={preguntas} totalEpisodios={episodes.length} desde={desde} />
      </main>
      <Footer />
    </>
  );
}
