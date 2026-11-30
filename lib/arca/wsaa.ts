import forge from "node-forge";
import { XMLParser } from "fast-xml-parser";
import { soapRequest } from "./soap";
import type { ArcaConfig } from "./config";

export type LoginTicket = {
  token: string;
  sign: string;
  expirationTime: string;
};

function buildTRA(service: string) {
  const now = Date.now();
  const generationTime = new Date(now - 60_000);
  const expirationTime = new Date(now + 12 * 60 * 60_000);
  const uniqueId = Math.floor(now / 1000);
  const fmt = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, "-00:00");

  return `<?xml version="1.0" encoding="UTF-8"?>
<loginTicketRequest version="1.0">
  <header>
    <uniqueId>${uniqueId}</uniqueId>
    <generationTime>${fmt(generationTime)}</generationTime>
    <expirationTime>${fmt(expirationTime)}</expirationTime>
  </header>
  <service>${service}</service>
</loginTicketRequest>`;
}

function signTRA(xml: string, certPem: string, keyPem: string) {
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(xml, "utf8");

  const cert = forge.pki.certificateFromPem(certPem);
  const privateKey = forge.pki.privateKeyFromPem(keyPem);

  p7.addCertificate(cert);
  p7.addSigner({
    key: privateKey,
    certificate: cert,
    digestAlgorithm: forge.pki.oids.sha256,
    authenticatedAttributes: [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest },
      // @types/node-forge declares `value` as string only, but forge's signingTime
      // attribute requires a Date at runtime to produce a valid ASN.1 UTCTime.
      { type: forge.pki.oids.signingTime, value: new Date() as unknown as string },
    ],
  });
  p7.sign({ detached: false });

  return forge.util.encode64(forge.asn1.toDer(p7.toAsn1()).getBytes());
}

/** Logs in to WSAA for the given service ("wsfe") and returns a fresh token/sign pair. */
export async function loginWsaa(config: ArcaConfig, service = "wsfe"): Promise<LoginTicket> {
  const tra = buildTRA(service);
  const cms = signTRA(tra, config.cert, config.privateKey);

  const envelope = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wsaa="http://wsaa.view.sdk.afip.gov.ar/">
  <soapenv:Header/>
  <soapenv:Body>
    <wsaa:loginCms>
      <wsaa:in0>${cms}</wsaa:in0>
    </wsaa:loginCms>
  </soapenv:Body>
</soapenv:Envelope>`;

  const body = await soapRequest(config.endpoints.wsaa, envelope);
  const inner = body?.loginCmsResponse?.loginCmsReturn;
  if (!inner || typeof inner !== "string") {
    throw new Error("Respuesta inesperada de WSAA: no se encontro loginCmsReturn");
  }

  const parser = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true });
  const parsed = parser.parse(inner);
  const credentials = parsed?.loginTicketResponse?.credentials;

  if (!credentials?.token || !credentials?.sign) {
    throw new Error("Respuesta de WSAA sin token/sign");
  }

  return {
    token: credentials.token,
    sign: credentials.sign,
    expirationTime: parsed.loginTicketResponse.header?.expirationTime,
  };
}
