"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type Option = { id: string; label: string };

function toItems(options: Option[]) {
  return options.map((o) => ({ value: o.id, label: o.label }));
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-section-title text-foreground">{title}</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </div>
  );
}

type ContratoDefaults = {
  carpeta?: string | null;
  codigo?: string | null;
  inmueble_id?: string;
  inquilino_id?: string;
  propietario_id?: string;
  fecha_inicio?: string;
  fecha_fin?: string | null;
  monto_inicial?: number;
  monto_actual?: number;
  moneda?: string;
  comision_porcentaje?: number;
  dia_vencimiento_pago?: number;
  indice_actualizacion?: string;
  periodicidad_meses?: number;
  valor_indice_referencia?: number | null;
  proxima_actualizacion?: string | null;
  estado?: string;
  notas?: string | null;
};

const indiceOptions = [
  { value: "FIJO", label: "Fijo (sin actualizacion)" },
  { value: "ICL", label: "ICL (BCRA)" },
  { value: "IPC", label: "IPC (INDEC)" },
  { value: "CASA_PROPIA", label: "Casa Propia" },
  { value: "OTRO", label: "Otro" },
];

const estadoOptions = [
  { value: "activo", label: "Activo" },
  { value: "finalizado", label: "Finalizado" },
  { value: "rescindido", label: "Rescindido" },
];

export function ContratoForm({
  action,
  defaults,
  inmuebles,
  inquilinos,
  propietarios,
  garantes,
  selectedGaranteIds = [],
  submitLabel = "Guardar",
}: {
  action: (formData: FormData) => Promise<{ error?: string; success?: boolean } | void>;
  defaults?: ContratoDefaults;
  inmuebles: Option[];
  inquilinos: Option[];
  propietarios: Option[];
  garantes: Option[];
  selectedGaranteIds?: string[];
  submitLabel?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [indice, setIndice] = useState(defaults?.indice_actualizacion ?? "FIJO");
  const [selectedGarantes, setSelectedGarantes] = useState<string[]>(selectedGaranteIds);
  const [garanteToAdd, setGaranteToAdd] = useState<string | undefined>(undefined);

  const garantesDisponibles = garantes.filter((g) => !selectedGarantes.includes(g.id));

  function agregarGarante() {
    if (!garanteToAdd) return;
    setSelectedGarantes((prev) => [...prev, garanteToAdd]);
    setGaranteToAdd(undefined);
  }

  function quitarGarante(id: string) {
    setSelectedGarantes((prev) => prev.filter((x) => x !== id));
  }

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await action(formData);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      if (result?.success) {
        toast.success("Contrato guardado.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-6">
      <Card className="border-t-4 border-t-primary">
        <CardContent className="flex flex-col gap-7 pt-8 pb-8">
          <Section title="Identificacion">
            <div className="flex flex-col gap-2">
              <Label htmlFor="carpeta">Carpeta</Label>
              <Input id="carpeta" name="carpeta" defaultValue={defaults?.carpeta ?? ""} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="codigo">Codigo</Label>
              <Input id="codigo" name="codigo" defaultValue={defaults?.codigo ?? ""} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="estado">Estado</Label>
              <Select
                name="estado"
                defaultValue={defaults?.estado ?? "activo"}
                required
                items={estadoOptions}
              >
                <SelectTrigger className="w-full" id="estado">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {estadoOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Section>

          <Separator />

          <Section title="Partes del contrato">
            <div className="flex flex-col gap-2">
              <Label htmlFor="inmueble_id">Inmueble *</Label>
              <Select
                name="inmueble_id"
                defaultValue={defaults?.inmueble_id}
                required
                items={toItems(inmuebles)}
              >
                <SelectTrigger className="w-full" id="inmueble_id">
                  <SelectValue placeholder="Seleccionar inmueble" />
                </SelectTrigger>
                <SelectContent>
                  {inmuebles.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="inquilino_id">Inquilino *</Label>
              <Select
                name="inquilino_id"
                defaultValue={defaults?.inquilino_id}
                required
                items={toItems(inquilinos)}
              >
                <SelectTrigger className="w-full" id="inquilino_id">
                  <SelectValue placeholder="Seleccionar inquilino" />
                </SelectTrigger>
                <SelectContent>
                  {inquilinos.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="propietario_id">Propietario *</Label>
              <Select
                name="propietario_id"
                defaultValue={defaults?.propietario_id}
                required
                items={toItems(propietarios)}
              >
                <SelectTrigger className="w-full" id="propietario_id">
                  <SelectValue placeholder="Seleccionar propietario" />
                </SelectTrigger>
                <SelectContent>
                  {propietarios.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Section>

          <Separator />

          <Section title="Vigencia">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fecha_inicio">Fecha de inicio *</Label>
              <Input
                id="fecha_inicio"
                name="fecha_inicio"
                type="date"
                defaultValue={defaults?.fecha_inicio ?? ""}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="fecha_fin">Fecha de fin</Label>
              <Input id="fecha_fin" name="fecha_fin" type="date" defaultValue={defaults?.fecha_fin ?? ""} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dia_vencimiento_pago">Dia de vencimiento de pago</Label>
              <Input
                id="dia_vencimiento_pago"
                name="dia_vencimiento_pago"
                type="number"
                min={1}
                max={31}
                defaultValue={defaults?.dia_vencimiento_pago ?? 10}
                required
              />
            </div>
          </Section>

          <Separator />

          <Section title="Monto y actualizacion">
            <div className="flex flex-col gap-2">
              <Label htmlFor="monto_inicial">Monto inicial *</Label>
              <Input
                id="monto_inicial"
                name="monto_inicial"
                type="number"
                step="0.01"
                defaultValue={defaults?.monto_inicial ?? ""}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="monto_actual">Monto vigente *</Label>
              <Input
                id="monto_actual"
                name="monto_actual"
                type="number"
                step="0.01"
                defaultValue={defaults?.monto_actual ?? defaults?.monto_inicial ?? ""}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="moneda">Moneda</Label>
              <Select
                name="moneda"
                defaultValue={defaults?.moneda ?? "ARS"}
                required
                items={[
                  { value: "ARS", label: "ARS" },
                  { value: "USD", label: "USD" },
                ]}
              >
                <SelectTrigger className="w-full" id="moneda">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ARS">ARS</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="comision_porcentaje">Comision (%)</Label>
              <Input
                id="comision_porcentaje"
                name="comision_porcentaje"
                type="number"
                step="0.01"
                defaultValue={defaults?.comision_porcentaje ?? 10}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="indice_actualizacion">Indice de actualizacion</Label>
              <Select
                name="indice_actualizacion"
                value={indice}
                onValueChange={(value) => setIndice(value ?? "FIJO")}
                required
                items={indiceOptions}
              >
                <SelectTrigger className="w-full" id="indice_actualizacion">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {indiceOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="periodicidad_meses">Periodicidad (meses)</Label>
              <Input
                id="periodicidad_meses"
                name="periodicidad_meses"
                type="number"
                min={1}
                defaultValue={defaults?.periodicidad_meses ?? 12}
                required
              />
            </div>

            {indice !== "FIJO" && (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="valor_indice_referencia">Valor de indice de referencia</Label>
                  <Input
                    id="valor_indice_referencia"
                    name="valor_indice_referencia"
                    type="number"
                    step="0.0001"
                    defaultValue={defaults?.valor_indice_referencia ?? ""}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="proxima_actualizacion">Proxima actualizacion</Label>
                  <Input
                    id="proxima_actualizacion"
                    name="proxima_actualizacion"
                    type="date"
                    defaultValue={defaults?.proxima_actualizacion ?? ""}
                  />
                </div>
              </>
            )}
          </Section>

          <Separator />

          <Section title="Garantes">
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col gap-3">
              {selectedGarantes.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin garantes asignados.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedGarantes.map((id) => {
                    const g = garantes.find((x) => x.id === id);
                    if (!g) return null;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5 text-sm text-foreground"
                      >
                        <input type="hidden" name="garante_ids" value={id} />
                        {g.label}
                        <button
                          type="button"
                          onClick={() => quitarGarante(id)}
                          aria-label={`Quitar ${g.label}`}
                          className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

              {garantesDisponibles.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    value={garanteToAdd}
                    onValueChange={(value) => setGaranteToAdd(value ?? undefined)}
                    items={toItems(garantesDisponibles)}
                  >
                    <SelectTrigger className="w-full sm:w-64">
                      <SelectValue placeholder="Seleccionar garante..." />
                    </SelectTrigger>
                    <SelectContent>
                      {garantesDisponibles.map((g) => (
                        <SelectItem key={g.id} value={g.id}>
                          {g.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={agregarGarante}
                    disabled={!garanteToAdd}
                  >
                    <Plus className="h-4 w-4" />
                    Agregar
                  </Button>
                </div>
              )}
            </div>
          </Section>

          <Separator />

          <Section title="Notas">
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col gap-2">
              <Textarea id="notas" name="notas" defaultValue={defaults?.notas ?? ""} />
            </div>
          </Section>
        </CardContent>
      </Card>

      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
