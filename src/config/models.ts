/** The 3D models visitors can turn. Files are in public/maquette. Coordinates are in metres: x right, y up, z towards the viewer. */
export type Model = {
  slug: "villa" | "appartement";
  path: string;
  file: string;
  title: string;
  /** Name in the switch between models */
  short: string;
  description: string;
  /** Point the camera turns around */
  target: [number, number, number];
  distance: number;
  /** Screens narrower than this width / height ratio step back to keep the model in view */
  fit: number;
  /** Starting angles, in radians: phi from the vertical, theta around the building */
  phi: number;
  theta: number;
  /** The upper floor can be lifted off */
  hasUpperFloor: boolean;
  lamps: { at: [number, number, number]; reach: number; upper?: boolean }[];
};

export const models: Model[] = [
  {
    slug: "villa",
    path: "/maquette",
    file: "/maquette/villa.glb",
    title: "Une villa à explorer",
    short: "Villa",
    description: "Maquette 3D d'une villa à arcades avec piscine.",
    target: [6, 0.6, 1.2],
    distance: 58,
    fit: 1.5,
    phi: 1.17,
    theta: -0.5,
    hasUpperFloor: true,
    lamps: [
      { at: [6, 2.9, -4], reach: 13 },
      { at: [10.5, 2.9, -4], reach: 13 },
      { at: [15, 2.9, -4], reach: 13 },
      { at: [8, 6.8, -3], reach: 12, upper: true },
      { at: [12, 6.8, -3], reach: 12, upper: true },
    ],
  },
  {
    slug: "appartement",
    path: "/maquette/appartement",
    file: "/maquette/appartement.glb",
    title: "Un appartement F3 à explorer",
    short: "Appartement F3",
    description: "Plan 3D meublé d'un appartement F3 : séjour, cuisine, deux chambres, salle de bain et balcon.",
    target: [5.5, 0.2, -3.2],
    distance: 25,
    fit: 1.12,
    phi: 0.78,
    theta: 0.42,
    hasUpperFloor: false,
    lamps: [
      { at: [0.8, 1.1, -7.4], reach: 4 },
      { at: [2.2, 1.7, -2.4], reach: 5 },
      { at: [4.8, 1.7, -2.6], reach: 5 },
      { at: [8.4, 1.7, -1.8], reach: 5 },
      { at: [9.3, 1.3, -7.2], reach: 4 },
    ],
  },
];
