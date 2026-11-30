import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true });

export class ArcaSoapError extends Error {
  constructor(
    message: string,
    public readonly raw?: string,
  ) {
    super(message);
    this.name = "ArcaSoapError";
  }
}

/** Posts a SOAP 1.1 envelope and returns the parsed XML response (namespaces stripped). */
export async function soapRequest(url: string, envelope: string, soapAction = "") {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      SOAPAction: soapAction,
    },
    body: envelope,
  });

  const text = await res.text();
  const parsed = parser.parse(text);
  const fault = parsed?.Envelope?.Body?.Fault;

  if (fault) {
    throw new ArcaSoapError(fault.faultstring ?? "Error SOAP de ARCA", text);
  }

  if (!res.ok) {
    throw new ArcaSoapError(`ARCA respondio HTTP ${res.status}`, text);
  }

  return parsed?.Envelope?.Body;
}
