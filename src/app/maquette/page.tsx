import type { Metadata } from "next";
import Maquette from "@/components/Maquette";

export const metadata: Metadata = {
  title: "Maquette 3D interactive | Nova Web Dz",
  description: "Tournez autour d'une villa en 3D, retirez l'étage et passez du jour à la nuit, directement dans votre navigateur.",
  alternates: { canonical: "/maquette" },
  openGraph: { title: "Une villa à explorer en 3D", description: "Tournez, zoomez, retirez l'étage. Une maquette de Nova Web Dz.", url: "/maquette", locale: "fr_DZ", type: "website" },
};

export default function Page() {
  return <Maquette slug="villa" />;
}
