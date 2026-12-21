import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

/** Builds the wa.me link for a property, or null if no number is configured yet. */
export function getWhatsappHref(propertyUrl: string, operacion?: "alquiler" | "venta") {
  if (!WHATSAPP_NUMBER) return null;
  const tipo = operacion === "venta" ? "en venta" : operacion === "alquiler" ? "en alquiler" : "";
  const message = `Hola! Me interesó esta publicación ${tipo}: ${propertyUrl}`.replace("  ", " ");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function WhatsappButton({
  propertyUrl,
  operacion,
  label = "Consultar",
  className,
}: {
  propertyUrl: string;
  operacion?: "alquiler" | "venta";
  label?: string;
  className?: string;
}) {
  const href = getWhatsappHref(propertyUrl, operacion);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1ebe57]",
        className,
      )}
    >
      <MessageCircle className="h-4 w-4" />
      {label}
    </a>
  );
}
