const ENDPOINTS = {
  homologacion: {
    wsaa: "https://wsaahomo.afip.gov.ar/ws/services/LoginCms",
    wsfe: "https://wswhomo.afip.gov.ar/wsfev1/service.asmx",
  },
  produccion: {
    wsaa: "https://wsaa.afip.gov.ar/ws/services/LoginCms",
    wsfe: "https://servicios1.afip.gov.ar/wsfev1/service.asmx",
  },
} as const;

export type ArcaEnv = keyof typeof ENDPOINTS;

export function getArcaConfig() {
  const cuit = process.env.ARCA_CUIT;
  const cert = process.env.ARCA_CERT;
  const privateKey = process.env.ARCA_PRIVATE_KEY;
  const puntoVenta = process.env.ARCA_PUNTO_VENTA;
  const env: ArcaEnv = process.env.ARCA_ENV === "produccion" ? "produccion" : "homologacion";

  if (!cuit || !cert || !privateKey || !puntoVenta) {
    return null;
  }

  return {
    cuit,
    cert: cert.replace(/\\n/g, "\n"),
    privateKey: privateKey.replace(/\\n/g, "\n"),
    puntoVenta: Number(puntoVenta),
    env,
    endpoints: ENDPOINTS[env],
  };
}

export type ArcaConfig = NonNullable<ReturnType<typeof getArcaConfig>>;
