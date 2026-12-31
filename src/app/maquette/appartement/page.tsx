import type { Metadata } from "next";
import Maquette from "@/components/Maquette";

export const metadata: Metadata = {
  title: "Plan 3D d'un appartement F3 | Nova Web Dz",
  description: "Tournez autour d'un appartement F3 meublé en 3D, directement dans votre navigateur.",
  alternates: { canonical: "/maquette/appartement" },
  openGraph: { title: "Un appartement F3 à explorer en 3D", description: "Tournez et zoomez dans le plan meublé. Une maquette de Nova Web Dz.", url: "/maquette/appartement", locale: "fr_DZ", type: "website" },
};

export default function Page() {
  return <Maquette slug="appartement" />;
}
