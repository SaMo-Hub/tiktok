export interface RenduVu { pid: number; video: string; type: "image" | "essai" | "final"; depuis: string | null }
declare const file: {
  attendreSonTour(): void;
  resume(): { en_cours: RenduVu[]; attente: RenduVu[]; priorite: string[] };
};
export const attendreSonTour: typeof file.attendreSonTour;
export const resume: typeof file.resume;
export default file;
