/**
 * Lectura de secretos de Secret Manager en App Engine, sin dependencias.
 *
 * Usa la cuenta de servicio de la instancia (metadata server) y la API REST de
 * Secret Manager. Solo corre en App Engine (GAE_SERVICE definido); en local los
 * secretos vienen de .env.local.
 *
 * Reglas de seguridad:
 * - Nunca se registra el valor de un secreto, solo su nombre.
 * - Un secreto ya definido en el entorno no se sobrescribe.
 * - Si un secreto falta, el sitio arranca igual y la función que lo usa falla
 *   cerrada: sin BACKEND_API_KEY el portal responde 401 y se sirve la última
 *   página buena; sin REVALIDATE_TOKEN /api/revalidate responde 503.
 */

const METADATA_TOKEN =
  "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token";
const TIMEOUT_MS = 5000;

async function conTimeout(url: string, init: RequestInit): Promise<Response> {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controlador.signal, cache: "no-store", redirect: "error" });
  } finally {
    clearTimeout(temporizador);
  }
}

/** @param secretos variable de entorno → nombre del secreto en Secret Manager */
export async function cargarSecretos(secretos: Record<string, string>): Promise<void> {
  const proyecto = process.env.GOOGLE_CLOUD_PROJECT;
  if (!process.env.GAE_SERVICE || !proyecto) return; // fuera de App Engine

  const pendientes = Object.entries(secretos).filter(([variable]) => !process.env[variable]);
  if (pendientes.length === 0) return;

  let token: string;
  try {
    const res = await conTimeout(METADATA_TOKEN, { headers: { "Metadata-Flavor": "Google" } });
    if (!res.ok) throw new Error(`metadata ${res.status}`);
    token = ((await res.json()) as { access_token: string }).access_token;
  } catch (e) {
    console.error("[secretos] sin token de la cuenta de servicio", String(e));
    return;
  }

  await Promise.all(
    pendientes.map(async ([variable, nombre]) => {
      try {
        const url = `https://secretmanager.googleapis.com/v1/projects/${encodeURIComponent(proyecto)}/secrets/${encodeURIComponent(nombre)}/versions/latest:access`;
        const res = await conTimeout(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const cuerpo = (await res.json()) as { payload?: { data?: string } };
        if (!cuerpo.payload?.data) throw new Error("secreto vacío");
        process.env[variable] = Buffer.from(cuerpo.payload.data, "base64").toString("utf8");
      } catch (e) {
        console.error(`[secretos] no se pudo cargar ${nombre}`, String(e));
      }
    }),
  );
}
