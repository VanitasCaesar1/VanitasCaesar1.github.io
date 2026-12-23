// Where everything lies. On wide screens the table is one composition, measured on a page 1440 wide.
// On smaller ones it is a plain grid, and `cell` says how much of its cell an object fills.
import models from "./models.json";

type Place = {
  at: [x: number, y: number, width: number];
  cell: number;
  wide?: boolean; // takes the whole row on a phone
  tilt?: number; // degrees, lying on the table
  pose: [number, number, number]; // degrees, in the hand
  room?: number; // how much of the space in the hand it takes, if parts of it go up
  leave?: string[]; // parts that stay on the table
  under?: number; // rem kept free below it in the hand, if its trick needs more than one key and a line
};

/** Row by row, as you would read them. The Tab key and "After it" go the same way. */
export const places: Record<string, Place> = {
  me: { at: [72, 128, 236], cell: 1, tilt: 2, pose: [-16, 24, 0] },
  borrro: { at: [752, 118, 292], cell: 0.98, pose: [-24, 26, 4] },
  treato: { at: [1092, 150, 276], cell: 1, tilt: -3, pose: [-34, 20, 0] },
  torq: { at: [72, 556, 600], cell: 1, wide: true, tilt: 0, pose: [-38, 14, -24] },
  lullaby: { at: [752, 566, 272], cell: 0.96, pose: [-42, 22, 0] },
  persona: { at: [1140, 500, 156], cell: 0.56, pose: [-6, 18, 0] },
  hoarding: { at: [72, 764, 284], cell: 0.96, pose: [-12, 26, 0] },
  tabcn: { at: [404, 796, 292], cell: 1, tilt: 0, pose: [-22, 8, 0] },
  cyber: { at: [764, 850, 238], cell: 0.84, pose: [-10, -28, 0], under: 10 },
  narada: { at: [1092, 934, 276], cell: 1, pose: [-30, 16, 0], under: 7 },
  arcade: { at: [72, 1172, 268], cell: 0.96, tilt: -4, pose: [-34, 18, 0] },
  "expo-hot-toast": { at: [412, 1138, 158], cell: 0.66, tilt: 8, pose: [-24, 24, 0], room: 0.8, leave: ["crumbs"] },
  zvault: { at: [760, 1160, 116], cell: 0.46, tilt: -6, pose: [-13, -27, 0], room: 0.84 },
  butterui: { at: [1092, 1184, 244], cell: 0.94, tilt: 3, pose: [-46, 20, 0], leave: ["knife"] },
};

type Shape = {
  ratio: number; // width over height, as it lies
  deep: number; // how thick it is, in widths
  patch: number; // width of the shade under it, in widths
  still?: [x: number, y: number, w: number, h: number]; // where its picture goes, from the top left of its box, in widths
  blur?: string; // a tiny copy of that picture, in the page from the start
};
/** Names in a column begin at the same edge, wherever the object above them lies. This is how far that is from the object's own. */
export const indent = ({ at: [x] }: Place) => Math.max(...[72, 404, 752, 1092].filter((edge) => edge <= x)) - x;
export const shapes = models as unknown as Record<string, Shape>;
export const order = Object.keys(places);
