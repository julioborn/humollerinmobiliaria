"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PropertyCard, type PublicInmueble } from "@/components/property-card";
import { Reveal } from "@/components/motion/reveal";

type Filtro = "todas" | "alquiler" | "venta";

const filtros: { value: Filtro; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "alquiler", label: "Alquiler" },
  { value: "venta", label: "Venta" },
];

export function PropertyGrid({ listings, origin }: { listings: PublicInmueble[]; origin: string }) {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const filtered = filtro === "todas" ? listings : listings.filter((l) => l.operacion === filtro);

  return (
    <>
      {listings.length > 0 && (
        <div className="mb-6 flex items-center gap-2">
          {filtros.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFiltro(f.value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                filtro === f.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground ring-1 ring-border hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-24 text-center">
          <Building2 className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {listings.length === 0
              ? "Por el momento no hay propiedades publicadas. Volvé a consultar pronto."
              : "No hay propiedades publicadas en esta categoría por ahora."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((inmueble, index) => (
            <Reveal key={inmueble.id} delay={Math.min(index, 5) * 0.06} className="h-full">
              <PropertyCard inmueble={inmueble} origin={origin} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
