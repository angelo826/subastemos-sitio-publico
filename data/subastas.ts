/**
 * Subastas mostradas en el carrusel del inicio y de las páginas de patio.
 *
 * Fuente: los slides de `.subastas__swiper` del clon. Cuando llegue el backend,
 * este archivo lo sustituye `subastasRepository` sin tocar los componentes.
 * Ver docs/BACKEND.md.
 */

export interface Subasta {
  id: string;
  titulo: string;
  /** Fecha como la mostraba el tema: "25 mayo 2023". */
  fecha: string;
  /** La misma fecha en ISO, para ordenar y para <time>. */
  fechaIso: string;
  /** Hora de inicio (CDMX), "10:00". Desempata subastas del mismo día. */
  hora?: string;
  /**
   * Sedes donde se celebra. El tema las une con "y". Vacío para subastas
   * 100 % en línea, sin sede asociada.
   */
  sedes: string[];
  /** Imagen de fondo del slide. */
  imagen: string;
  /** Botones del slide. El clon no los mostraba en todas las subastas. */
  acciones: { label: string; href: string; externo?: boolean }[];
  /** Estado. Hoy todas las del clon están completadas. */
  estado: "proxima" | "completada";
}

export const SUBASTAS: Subasta[] = [
  // Pedida por el cliente el 2-dic-2026 (viernes 4-dic). Sin hora confirmada.
  {
    id: "subasta-vw-2026-12-04",
    titulo: "Subasta VW 4 diciembre",
    fecha: "4 diciembre 2026",
    fechaIso: "2026-12-04",
    sedes: [],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [
      {
        label: "Participar",
        href: "https://subastas.subastemos.mx/Subasta-VW-4-Diciembre_as120446",
        externo: true,
      },
    ],
    estado: "proxima",
  },
  // Pedida por el cliente el 25-nov-2026. Sin hora confirmada.
  {
    id: "subasta-vw-2026-11-27",
    titulo: "Subasta VW 27 noviembre",
    fecha: "27 noviembre 2026",
    fechaIso: "2026-11-27",
    sedes: [],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [],
    estado: "completada",
  },
  // Pedidas por el cliente el 11-nov-2026.
  {
    id: "subasta-vw-2026-11-18",
    titulo: "Subasta VW 18 noviembre",
    fecha: "18 noviembre 2026",
    fechaIso: "2026-11-18",
    sedes: [],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [],
    estado: "completada",
  },
  {
    id: "subasta-vw-2026-11-12",
    titulo: "Subasta VW 12 noviembre",
    fecha: "12 noviembre 2026",
    fechaIso: "2026-11-12",
    sedes: [],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [],
    estado: "completada",
  },
  // Dos subastas privadas el mismo día, confirmadas por el cliente (9-nov-2026).
  {
    id: "subasta-privada-audi-2026-11-11",
    titulo: "Subasta Privada Audi",
    fecha: "11 noviembre 2026",
    fechaIso: "2026-11-11",
    hora: "10:00",
    sedes: [],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [],
    estado: "completada",
  },
  {
    id: "subasta-privada-vw-2026-11-11",
    titulo: "Subasta Privada VW",
    fecha: "11 noviembre 2026",
    fechaIso: "2026-11-11",
    hora: "12:30",
    sedes: [],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [],
    estado: "completada",
  },
  {
    id: "subasta-vw-2026-11-04",
    titulo: "Subasta VW 4 noviembre",
    fecha: "4 noviembre 2026",
    fechaIso: "2026-11-04",
    sedes: ["Querétaro"],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [],
    estado: "completada",
  },
  {
    id: "subasta-2026-10-20",
    titulo: "Subasta en línea",
    fecha: "20 octubre 2026",
    fechaIso: "2026-10-20",
    sedes: [],
    imagen: "/uploads/hero-image@3x.webp",
    acciones: [],
    estado: "completada",
  },
  {
    id: "multimarca-2023-05-25",
    titulo: "Subasta Multimarca 25 de mayo 2023",
    fecha: "25 mayo 2023",
    fechaIso: "2023-05-25",
    sedes: ["Querétaro", "Ciudad de México"],
    imagen: "/uploads/vista-lateral-autos-nuevos-vender.jpg",
    acciones: [],
    estado: "completada",
  },
  {
    id: "multimarca-cronometrada-2023-03-30",
    titulo: "Subasta Multimarca Cronometrada",
    fecha: "30 marzo 2023",
    fechaIso: "2023-03-30",
    sedes: ["Querétaro", "Ciudad de México"],
    imagen: "/uploads/resumen-borroso-aparcamiento-coches.jpg",
    acciones: [
      {
        label: "Regístrate aquí",
        href: "https://subastas.subastemos.mx/register.aspx?returnurl=https%3a%2f%2fsubastas.subastemos.mx%2fauctionlist.aspx%3fdv%3d1&tr=0",
        externo: true,
      },
      { label: "Vista de revisión", href: "/calendario" },
    ],
    estado: "completada",
  },
];

/**
 * Con DATA_PROVIDER=api, las subastas desde esta fecha vienen del portal; las
 * anteriores (2023) no existen allá y se siguen sirviendo desde este archivo como
 * historial. Ver lib/providers/api.provider.ts.
 */
export const FECHA_INICIO_PORTAL = "2026-10-01";

export const SUBASTAS_COMPLETADAS = SUBASTAS.filter((s) => s.estado === "completada");

/**
 * Próximas, de la más cercana a la más lejana (fecha y luego hora). Recibe la lista
 * porque puede venir del repositorio (portal) y no solo de este archivo.
 */
export function proximas(lista: readonly Subasta[]): Subasta[] {
  return lista
    .filter((s) => s.estado === "proxima")
    .sort(
      (a, b) =>
        a.fechaIso.localeCompare(b.fechaIso) || (a.hora ?? "").localeCompare(b.hora ?? ""),
    );
}
