import { soapRequest } from "./soap";
import type { ArcaConfig } from "./config";

type Credentials = { token: string; sign: string };

const NS = `xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ar="http://ar.gov.afip.dif.FEV1/"`;

function authBlock(config: ArcaConfig, creds: Credentials) {
  return `<ar:Auth>
    <ar:Token>${creds.token}</ar:Token>
    <ar:Sign>${creds.sign}</ar:Sign>
    <ar:Cuit>${config.cuit}</ar:Cuit>
  </ar:Auth>`;
}

/** Devuelve el ultimo numero de comprobante autorizado para un punto de venta + tipo. */
export async function getUltimoAutorizado(config: ArcaConfig, creds: Credentials, cbteTipo: number) {
  const envelope = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope ${NS}>
  <soapenv:Header/>
  <soapenv:Body>
    <ar:FECompUltimoAutorizado>
      ${authBlock(config, creds)}
      <ar:PtoVta>${config.puntoVenta}</ar:PtoVta>
      <ar:CbteTipo>${cbteTipo}</ar:CbteTipo>
    </ar:FECompUltimoAutorizado>
  </soapenv:Body>
</soapenv:Envelope>`;

  const body = await soapRequest(
    config.endpoints.wsfe,
    envelope,
    "http://ar.gov.afip.dif.FEV1/FECompUltimoAutorizado",
  );
  const result = body?.FECompUltimoAutorizadoResponse?.FECompUltimoAutorizadoResult;
  return Number(result?.CbteNro ?? 0);
}

export type SolicitudCAE = {
  cbteTipo: number;
  docTipo: number;
  docNro: number;
  importeTotal: number;
  fecha: string; // AAAAMMDD
  fchServDesde: string; // AAAAMMDD
  fchServHasta: string; // AAAAMMDD
  fchVtoPago: string; // AAAAMMDD
  /** Condicion frente al IVA del receptor (RG 5616). 5 = Consumidor Final. */
  condicionIVAReceptorId: number;
};

export type ResultadoCAE =
  | { ok: true; cae: string; caeVencimiento: string; numero: number }
  | { ok: false; message: string };

/** Pide el CAE para un unico comprobante (servicios, concepto=2). */
export async function solicitarCAE(
  config: ArcaConfig,
  creds: Credentials,
  solicitud: SolicitudCAE,
): Promise<ResultadoCAE> {
  const proximoNumero = (await getUltimoAutorizado(config, creds, solicitud.cbteTipo)) + 1;
  const importe = solicitud.importeTotal.toFixed(2);

  const envelope = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope ${NS}>
  <soapenv:Header/>
  <soapenv:Body>
    <ar:FECAESolicitar>
      ${authBlock(config, creds)}
      <ar:FeCAEReq>
        <ar:FeCabReq>
          <ar:CantReg>1</ar:CantReg>
          <ar:PtoVta>${config.puntoVenta}</ar:PtoVta>
          <ar:CbteTipo>${solicitud.cbteTipo}</ar:CbteTipo>
        </ar:FeCabReq>
        <ar:FeDetReq>
          <ar:FECAEDetRequest>
            <ar:Concepto>2</ar:Concepto>
            <ar:DocTipo>${solicitud.docTipo}</ar:DocTipo>
            <ar:DocNro>${solicitud.docNro}</ar:DocNro>
            <ar:CbteDesde>${proximoNumero}</ar:CbteDesde>
            <ar:CbteHasta>${proximoNumero}</ar:CbteHasta>
            <ar:CbteFch>${solicitud.fecha}</ar:CbteFch>
            <ar:ImpTotal>${importe}</ar:ImpTotal>
            <ar:ImpTotConc>0.00</ar:ImpTotConc>
            <ar:ImpNeto>${importe}</ar:ImpNeto>
            <ar:ImpOpEx>0.00</ar:ImpOpEx>
            <ar:ImpIVA>0.00</ar:ImpIVA>
            <ar:ImpTrib>0.00</ar:ImpTrib>
            <ar:FchServDesde>${solicitud.fchServDesde}</ar:FchServDesde>
            <ar:FchServHasta>${solicitud.fchServHasta}</ar:FchServHasta>
            <ar:FchVtoPago>${solicitud.fchVtoPago}</ar:FchVtoPago>
            <ar:MonId>PES</ar:MonId>
            <ar:MonCotiz>1</ar:MonCotiz>
            <ar:CondicionIVAReceptorId>${solicitud.condicionIVAReceptorId}</ar:CondicionIVAReceptorId>
          </ar:FECAEDetRequest>
        </ar:FeDetReq>
      </ar:FeCAEReq>
    </ar:FECAESolicitar>
  </soapenv:Body>
</soapenv:Envelope>`;

  const body = await soapRequest(
    config.endpoints.wsfe,
    envelope,
    "http://ar.gov.afip.dif.FEV1/FECAESolicitar",
  );
  const result = body?.FECAESolicitarResponse?.FECAESolicitarResult;
  const detalle = result?.FeDetResp?.FECAEDetResponse;

  if (detalle?.Resultado === "A" && detalle?.CAE) {
    return {
      ok: true,
      cae: String(detalle.CAE),
      caeVencimiento: String(detalle.CAEFchVto),
      numero: proximoNumero,
    };
  }

  const obs = detalle?.Observaciones?.Obs;
  const obsList = Array.isArray(obs) ? obs : obs ? [obs] : [];
  const obsMsg = obsList.map((o: { Code?: string; Msg?: string }) => `${o.Code}: ${o.Msg}`).join(" | ");

  const errores = result?.Errors?.Err ?? body?.FECAESolicitarResponse?.Errors?.Err;
  const erroresList = Array.isArray(errores) ? errores : errores ? [errores] : [];
  const erroresMsg = erroresList.map((e: { Code?: string; Msg?: string }) => `${e.Code}: ${e.Msg}`).join(" | ");

  return {
    ok: false,
    message: obsMsg || erroresMsg || "ARCA rechazo el comprobante sin detalle de error.",
  };
}
