/**
 * Servicio de emision de comprobantes electronicos (ARCA, ex AFIP).
 *
 * Usa WSAA (autenticacion) + WSFEv1 (facturacion) con las credenciales de
 * Humoller Inmobiliaria. Mientras ARCA_ENV no sea "produccion", todas las
 * llamadas van al ambiente de homologacion (pruebas).
 */

import { getArcaConfig } from "./config";
import { getWsfeCredentials } from "./token-cache";
import { solicitarCAE } from "./wsfe";

const FACTURA_C = 11;

export type EmisionInput = {
  importeTotal: number;
  /** Fecha del comprobante en formato AAAA-MM-DD. */
  fecha: string;
  /** 80 = CUIT, 96 = DNI, 99 = Consumidor Final / sin identificar. */
  docTipo: number;
  docNro: number;
  /** Condicion frente al IVA del receptor (RG 5616). 5 = Consumidor Final. */
  condicionIVAReceptorId: number;
};

export type EmisionResult =
  | { ok: true; cae: string; caeVencimiento: string; numero: number }
  | { ok: false; reason: "pendiente_credenciales" | "error"; message: string };

export async function emitirComprobante(input: EmisionInput): Promise<EmisionResult> {
  const config = getArcaConfig();
  if (!config) {
    return {
      ok: false,
      reason: "pendiente_credenciales",
      message:
        "Faltan las credenciales de ARCA (CUIT, certificado, clave privada o punto de venta) configuradas en el servidor.",
    };
  }

  try {
    const creds = await getWsfeCredentials(config);
    const fecha = input.fecha.replaceAll("-", "");

    const resultado = await solicitarCAE(config, creds, {
      cbteTipo: FACTURA_C,
      docTipo: input.docTipo,
      docNro: input.docNro,
      condicionIVAReceptorId: input.condicionIVAReceptorId,
      importeTotal: input.importeTotal,
      fecha,
      fchServDesde: fecha,
      fchServHasta: fecha,
      fchVtoPago: fecha,
    });

    if (resultado.ok) {
      return {
        ok: true,
        cae: resultado.cae,
        caeVencimiento: resultado.caeVencimiento,
        numero: resultado.numero,
      };
    }

    return { ok: false, reason: "error", message: resultado.message };
  } catch (err) {
    return {
      ok: false,
      reason: "error",
      message: err instanceof Error ? err.message : "Error desconocido al conectar con ARCA.",
    };
  }
}
