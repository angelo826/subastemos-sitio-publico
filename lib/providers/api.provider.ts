import type { Proveedor } from "./tipos";
import type { Subasta } from "@/lib/domain/types";
import { staticProvider } from "./static.provider";
import { backendFetch } from "@/lib/backend/client";
import { ListaSubastasSitioDto, SubastaSitioDto } from "@/lib/backend/schemas";
import { aSubasta } from "@/lib/backend/mappers";
import { SUBASTAS, FECHA_INICIO_PORTAL } from "@/data/subastas";

/**
 * Provider que lee del portal de Subastemos (servidor a servidor, con llave).
 *
 * Hoy solo el calendario de subastas viene del portal; el resto sigue en el
 * provider estático. Ver docs/BACKEND.md.
 *
 * Degradación (decidida por recurso):
 * - En el build, si el portal no responde, se usan los datos del repositorio
 *   (data/subastas.ts): el sitio se puede construir aunque el portal esté caído.
 * - En producción, si el portal no responde o la respuesta no es válida, se LANZA:
 *   Next conserva la última página buena en caché en lugar de publicar un
 *   calendario vacío o incompleto.
 */

/** Segundos entre regeneraciones del calendario (debe coincidir con el revalidate de las páginas). */
export const REVALIDATE_SUBASTAS = 300;

const enBuild = () => process.env.NEXT_PHASE === "phase-production-build";

/**
 * Subastas anteriores al portal (2023): no existen allá, así que se conservan
 * desde el repositorio como historial y se combinan con las del portal.
 */
const HISTORICAS: Subasta[] = SUBASTAS.filter((s) => s.fechaIso < FECHA_INICIO_PORTAL);

async function subastasDelPortal(): Promise<Subasta[]> {
  const crudo = await backendFetch<unknown>("/api_public/sitio/subastas", {
    revalidate: REVALIDATE_SUBASTAS,
  });

  const parsed = ListaSubastasSitioDto.safeParse(crudo);
  if (!parsed.success) {
    // Solo el resumen del error: nunca la respuesta completa en los logs.
    throw new Error(`[backend] respuesta inesperada en /sitio/subastas: ${parsed.error.issues.length} problemas`);
  }

  const subastas: Subasta[] = [];
  for (const fila of parsed.data.responsedata) {
    const item = SubastaSitioDto.safeParse(fila);
    const id = (fila as { idsubasta?: unknown } | null)?.idsubasta;
    if (!item.success) {
      // Se descarta solo esta subasta; el resto del calendario se publica.
      console.error(`[backend] subasta ${String(id)} descartada: ${item.error.issues.map((i) => i.path.join(".")).join(", ")}`);
      continue;
    }
    const linkRecibido = (fila as { url_participacion?: unknown }).url_participacion;
    if (linkRecibido && !item.data.url_participacion) {
      // El portal y este sitio tienen cada uno su lista de dominios permitidos
      // (DOMINIOS_PARTICIPACION en lib/backend/schemas.ts): si el portal acepta un
      // dominio nuevo y aquí no se agregó, el botón desaparece. Que quede en el log.
      console.error(`[backend] subasta ${String(id)}: link de participación no permitido, se publica sin botón`);
    }
    subastas.push(aSubasta(item.data));
  }
  return subastas;
}

async function listarSubastas(): Promise<Subasta[]> {
  try {
    const delPortal = await subastasDelPortal();
    return [...delPortal, ...HISTORICAS];
  } catch (e) {
    if (enBuild()) {
      console.error("[backend] calendario no disponible en el build; se usan los datos del repositorio", String(e));
      return SUBASTAS;
    }
    console.error("[backend] calendario no disponible; se conserva la última página buena", String(e));
    throw e;
  }
}

export const apiProvider: Proveedor = {
  ...staticProvider,

  subastas: {
    listar: listarSubastas,
    // El portal no relaciona aún subasta y patio para el sitio: mismas subastas en ambos.
    porPatio: async () => listarSubastas(),
  },
};
