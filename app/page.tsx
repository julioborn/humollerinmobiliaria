import Image from "next/image";
import { Building2 } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOrigin } from "@/lib/site-url";
import { PublicHeader } from "@/components/public-header";
import { PropertyGrid } from "@/components/property-grid";
import { type PublicInmueble } from "@/components/property-card";
import { Reveal } from "@/components/motion/reveal";
import { Counter } from "@/components/motion/counter";

export const revalidate = 3600;

export default async function Home() {
  const supabase = createPublicClient();
  const origin = getOrigin();

  const admin = createAdminClient();
  const [{ data: inmuebles }, { data: contratosActivos }] = await Promise.all([
    supabase
      .from("inmuebles")
      .select(
        "id, direccion, localidad, tipo, ambientes, superficie, precio, operacion, inmueble_fotos(storage_path, orden)",
      )
      .eq("publicado", true)
      .eq("estado", "disponible")
      .order("created_at", { ascending: false }),
    admin.from("contratos").select("inmueble_id").eq("estado", "activo"),
  ]);

  const inmueblesConContrato = new Set((contratosActivos ?? []).map((c) => c.inmueble_id));

  const listings: PublicInmueble[] = (inmuebles ?? [])
    .filter((i) => !inmueblesConContrato.has(i.id))
    .map((i) => ({
      id: i.id,
      direccion: i.direccion,
      localidad: i.localidad,
      tipo: i.tipo,
      ambientes: i.ambientes,
      superficie: i.superficie,
      precio: i.precio,
      operacion: i.operacion,
      photos: [...(i.inmueble_fotos ?? [])]
        .sort((a, b) => a.orden - b.orden)
        .map((f) => supabase.storage.from("inmuebles-fotos").getPublicUrl(f.storage_path).data.publicUrl),
    }));

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicHeader />

      <section className="relative overflow-hidden border-b border-border bg-card">
        <div
          aria-hidden
          className="hero-glow pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden
          className="hero-glow pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
          style={{ animationDelay: "3s" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-0 hidden -translate-y-1/2 translate-x-1/4 sm:block"
        >
          <Image
            src="/icono_simetrico_512x512.png"
            alt=""
            width={380}
            height={380}
            className="opacity-10 blur-sm"
          />
        </div>

        <div className="relative mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 sm:px-6 sm:py-7">
          <Reveal>
            <h1 className="max-w-2xl text-xl font-semibold tracking-tight text-foreground text-balance sm:text-3xl">
              Encontrá tu próxima propiedad en alquiler o venta.
            </h1>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="max-w-xl text-sm text-muted-foreground">
              Gestionamos alquileres y ventas con atención personalizada. Elegí una propiedad y
              consultanos directamente por WhatsApp.
            </p>
          </Reveal>
          {listings.length > 0 && (
            <Reveal delay={0.16}>
              <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                <Counter value={listings.length} className="text-sm font-semibold tabular-nums" />
                <span className="text-muted-foreground">
                  {listings.length === 1 ? "propiedad disponible ahora" : "propiedades disponibles ahora"}
                </span>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <main className="mx-auto flex-1 w-full max-w-6xl px-4 py-8 sm:px-6">
        <PropertyGrid listings={listings} origin={origin} />
      </main>

      <footer className="border-t border-border bg-card py-6">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground sm:px-6">
          Humoller Inmobiliaria · Alquileres y ventas
        </div>
      </footer>
    </div>
  );
}
