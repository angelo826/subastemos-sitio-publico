import { z } from "zod";

/**
 * Forma cruda que se espera de las respuestas del backend (portal de Subastemos).
 *
 * Dos reglas:
 *
 * 1. Describir lo que el backend DEVUELVE, no lo que este sitio necesita. La
 *    traducción a los tipos de lib/domain va en mappers.ts.
 * 2. Usar `looseObject`: los campos desconocidos se ignoran en lugar de invalidar
 *    la respuesta, porque el backend evolucionará por su cuenta.
 *
 * Además, aquí se valida como si el backend no fuera de confianza (defensa en
 * profundidad): longitudes acotadas, fechas con formato exacto y links solo https
 * a dominios permitidos. Si el portal tuviera un error o lo comprometieran, este
 * sitio no publicaría un `javascript:` ni un link a otro dominio.
 */

/** Envoltorio de respuesta del portal: { message, responsedata }. */
export const respuestaPortal = <T extends z.ZodType>(datos: T) =>
  z.looseObject({
    message: z.literal("ok"),
    responsedata: datos,
  });

/**
 * Dominios a los que puede apuntar el botón «Participar». Es la misma lista que
 * aplica el portal (SITIO_DOMINIOS_PARTICIPACION); se repite aquí a propósito.
 * AL AGREGAR UN DOMINIO (p. ej. el del sistema de subastas propio), cambiarlo en
 * los DOS lados: si solo se cambia en el portal, el sitio publica la subasta sin
 * botón (y lo deja en el log).
 */
export const DOMINIOS_PARTICIPACION = ["subastas.subastemos.mx"] as const;

export function esUrlParticipacionPermitida(valor: string): boolean {
  try {
    const url = new URL(valor);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      (DOMINIOS_PARTICIPACION as readonly string[]).includes(url.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}

/**
 * Subasta del calendario: GET /api_public/sitio/subastas
 * (vista vw_public_sitio_subastas del portal).
 */
export const SubastaSitioDto = z.looseObject({
  idsubasta: z.number().int().positive(),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable(),
  titulo: z.string().trim().min(1).max(120),
  // Un link no permitido no tumba la subasta: se descarta solo el botón.
  url_participacion: z
    .string()
    .max(500)
    .refine(esUrlParticipacionPermitida)
    .nullable()
    .catch(null),
  tipo_subasta: z.string().max(60).nullable().optional(),
  estado: z.enum(["proxima", "completada"]),
});

/**
 * La lista se valida fila por fila en el provider: una subasta mal formada se
 * descarta sola, sin tumbar el calendario entero.
 */
export const ListaSubastasSitioDto = respuestaPortal(z.array(z.unknown()).max(100));

/** Envoltorio paginado, si el backend usa uno. Ajustar al contrato real. */
export const paginado = <T extends z.ZodType>(item: T) =>
  z.looseObject({
    data: z.array(item),
    total: z.coerce.number().default(0),
    page: z.coerce.number().default(1),
    perPage: z.coerce.number().default(24),
  });
