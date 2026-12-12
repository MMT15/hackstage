import Link from "next/link";
import { RadarSweep } from "@/components/radar-sweep";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center">
      <RadarSweep className="w-40" />
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Nimic pe radar aici</h1>
        <p className="text-muted-foreground">Trendul sau pagina căutată nu există.</p>
      </div>
      <Link href="/" className="text-sm text-radar hover:underline">
        Înapoi la radar
      </Link>
    </div>
  );
}
