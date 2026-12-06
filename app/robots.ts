import type { MetadataRoute } from "next";
import { ES_SITIO_OFICIAL, SITE_URL } from "@/data/site";

/**
 * robots.txt. El clon no tenía ninguno.
 *
 * En el sitio oficial se bloquean solo las rutas de API: no son contenido y no
 * aportan nada a un índice de búsqueda. En cualquier otro ambiente (pruebas) se
 * bloquea todo, para que el sitio de pruebas no aparezca en buscadores.
 */
export default function robots(): MetadataRoute.Robots {
  if (!ES_SITIO_OFICIAL) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
