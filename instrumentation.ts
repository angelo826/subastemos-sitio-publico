/**
 * Arranque del servidor (Next.js lo ejecuta una vez por instancia, antes de
 * atender peticiones).
 *
 * Carga desde Secret Manager los secretos que no pueden ir en app.yaml (se
 * versiona en git). Ver docs/DESPLIEGUE.md → Secretos.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { cargarSecretos } = await import("./lib/secretos");
  await cargarSecretos({
    // El MISMO secreto que valida el portal (mismo proyecto GCP): una sola
    // llave que rotar, sin copias que se desincronicen.
    BACKEND_API_KEY: "sitio-publico-api-key",
    REVALIDATE_TOKEN: "REVALIDATE_TOKEN",
  });
}
