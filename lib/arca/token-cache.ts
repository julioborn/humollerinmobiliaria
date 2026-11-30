import { createClient } from "@/lib/supabase/server";
import { loginWsaa } from "./wsaa";
import type { ArcaConfig } from "./config";

const SERVICE = "wsfe";

/** Returns a valid token/sign pair, reusing the cached one until shortly before it expires. */
export async function getWsfeCredentials(config: ArcaConfig) {
  const supabase = await createClient();
  const { data: cached } = await supabase
    .from("arca_sesiones")
    .select("*")
    .eq("servicio", SERVICE)
    .maybeSingle();

  const now = Date.now();
  const margin = 5 * 60_000; // renovar 5 minutos antes de que venza

  if (cached && new Date(cached.expiracion).getTime() - margin > now) {
    return { token: cached.token, sign: cached.sign };
  }

  const ticket = await loginWsaa(config, SERVICE);

  await supabase.from("arca_sesiones").upsert({
    servicio: SERVICE,
    token: ticket.token,
    sign: ticket.sign,
    expiracion: ticket.expirationTime,
  });

  return { token: ticket.token, sign: ticket.sign };
}
