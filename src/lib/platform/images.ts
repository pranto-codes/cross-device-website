import bike from "@/assets/bike.webp";
import boat from "@/assets/boat.webp";
import boatCard from "@/assets/boat-card.webp";
import clinic from "@/assets/clinic.webp";
import face1 from "@/assets/face-1.webp";
import face2 from "@/assets/face-2.webp";
import face3 from "@/assets/face-3.webp";
import face4 from "@/assets/face-4.webp";
import film from "@/assets/film.webp";
import garden from "@/assets/garden.webp";
import loom from "@/assets/loom.webp";
import loomCard from "@/assets/loom-card.webp";
import mural from "@/assets/mural.webp";
import prosthetic from "@/assets/prosthetic.webp";
import pump from "@/assets/pump.webp";
import pumpCard from "@/assets/pump-card.webp";
import shelter from "@/assets/shelter.webp";
import { getPreview } from "./store";
import type { Campaign } from "./types";

/** Saved data holds "cover:pump" style keys, because built file names change with every release. */
const covers: Record<string, string> = {
  bike,
  boat,
  clinic,
  film,
  garden,
  loom,
  mural,
  prosthetic,
  pump,
  shelter,
};
const small: Record<string, string> = { boat: boatCard, loom: loomCard, pump: pumpCard };
const faces: Record<string, string> = { "1": face1, "2": face2, "3": face3, "4": face4 };

export function coverUrl(
  c: Pick<Campaign, "id" | "image">,
  size: "card" | "full" = "card",
): string {
  const picked = getPreview(c.id);
  if (picked) return picked;
  if (!c.image.startsWith("cover:")) return c.image;
  const key = c.image.slice(6);
  return (size === "card" ? small[key] : undefined) ?? covers[key] ?? mural;
}
export const faceUrl = (photo: string) =>
  photo.startsWith("face:") ? faces[photo.slice(5)] : photo || undefined;
