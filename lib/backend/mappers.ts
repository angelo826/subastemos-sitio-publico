import type { z } from "zod";
import type { SubastaSitioDto } from "./schemas";
import type { Subasta } from "@/lib/domain/types";
import { MESES } from "@/lib/calendario";

/**
 * Traducción de las respuestas del backend a los tipos de lib/domain.
 *
 * Esta capa es la que permite que el backend cambie sin que se toque un solo
 * componente.
 */

/** Imagen de los slides mientras el portal no maneje imagen por subasta. */
const IMAGEN_SUBASTA_POR_DEFECTO = "/uploads/hero-image@3x.webp";

export function aSubasta(dto: z.infer<typeof SubastaSitioDto>): Subasta {
  const [anio, mes, dia] = dto.fecha.split("-").map(Number);

  return {
    id: `portal-${dto.idsubasta}`,
    titulo: dto.titulo,
    fecha: `${dia} ${MESES[mes - 1]} ${anio}`,
    fechaIso: dto.fecha,
    ...(dto.hora ? { hora: dto.hora } : {}),
    sedes: [],
    imagen: IMAGEN_SUBASTA_POR_DEFECTO,
    // El portal solo entrega el link mientras la subasta es próxima.
    acciones:
      dto.estado === "proxima" && dto.url_participacion
        ? [{ label: "Participar", href: dto.url_participacion, externo: true }]
        : [],
    estado: dto.estado,
  };
}
