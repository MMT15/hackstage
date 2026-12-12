import type { Metadata } from "next";
import { Deck } from "@/components/pitch/deck";

export const metadata: Metadata = {
  title: "Pitch · Trend Radar",
};

/** Slide-urile pitch-ului. ← → sau clicker-ul, F = ecran complet, butonul de printare = PDF. */
export default function PitchPage() {
  return <Deck />;
}
