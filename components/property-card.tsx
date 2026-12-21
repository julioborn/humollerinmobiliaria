import Link from "next/link";
import { BedDouble, Ruler, MapPin } from "lucide-react";
import { PhotoCarousel } from "@/components/photo-carousel";
import { WhatsappButton, getWhatsappHref } from "@/components/whatsapp-button";
import { HoverCard } from "@/components/motion/hover-card";
import { formatARS } from "@/lib/format";
import { cn } from "@/lib/utils";

export type PublicInmueble = {
  id: string;
  direccion: string;
  localidad: string | null;
  tipo: string | null;
  ambientes: number | null;
  superficie: number | null;
  precio: number | null;
  operacion: "alquiler" | "venta";
  photos: string[];
};

export function PropertyCard({ inmueble, origin }: { inmueble: PublicInmueble; origin: string }) {
  const detailUrl = `${origin}/propiedades/${inmueble.id}`;
  const whatsappHref = getWhatsappHref(detailUrl, inmueble.operacion);
  const esVenta = inmueble.operacion === "venta";

  return (
    <HoverCard className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/propiedades/${inmueble.id}`} className="block">
        <PhotoCarousel photos={inmueble.photos} alt={inmueble.direccion} />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                esVenta ? "bg-foreground/10 text-foreground" : "bg-primary/10 text-primary",
              )}
            >
              {esVenta ? "Venta" : "Alquiler"}
            </span>
            {inmueble.tipo && (
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {inmueble.tipo}
              </span>
            )}
          </div>
          <Link href={`/propiedades/${inmueble.id}`} className="block">
            <h3 className="mt-1 text-base font-semibold text-foreground">{inmueble.direccion}</h3>
          </Link>
          {inmueble.localidad && (
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {inmueble.localidad}
            </p>
          )}
        </div>

        {(inmueble.ambientes || inmueble.superficie) && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {inmueble.ambientes && (
              <span className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4" />
                {inmueble.ambientes} amb.
              </span>
            )}
            {inmueble.superficie && (
              <span className="flex items-center gap-1.5">
                <Ruler className="h-4 w-4" />
                {inmueble.superficie} m²
              </span>
            )}
          </div>
        )}

        {inmueble.precio ? (
          <p className="text-lg font-semibold text-foreground">
            {formatARS(inmueble.precio)}
            {!esVenta && <span className="text-sm font-normal text-muted-foreground"> /mes</span>}
          </p>
        ) : whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-semibold text-primary hover:underline"
          >
            Consultar valor
          </a>
        ) : (
          <p className="text-lg font-semibold text-foreground">Consultar valor</p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-1">
          <Link
            href={`/propiedades/${inmueble.id}`}
            className="flex-1 rounded-md border border-border px-4 py-2.5 text-center text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Ver más
          </Link>
          <WhatsappButton propertyUrl={detailUrl} operacion={inmueble.operacion} className="flex-1" />
        </div>
      </div>
    </HoverCard>
  );
}
