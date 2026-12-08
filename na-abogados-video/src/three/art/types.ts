/** A line of relief art in SVG coordinates. `w` = stroke weight, `fill` = solid inlay. */
export type ArtPath = {d: string; w: number; fill?: boolean; tag?: string};
export type Art = {paths: ArtPath[]; center: [number, number]; height: number};
