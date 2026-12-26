import type { Ruta } from "../rutas";
import OG_PNG from "./og.png";

/** Vista previa al compartir el enlace (1200×630): la escena de la portada con el comando. */
export const OG: Ruta = {
	metodo: "GET",
	ruta: "/og.png",
	requiere: 0,
	handler: (c) =>
		c.body(OG_PNG, 200, {
			"Content-Type": "image/png",
			"Cache-Control": "public, max-age=86400",
			// Es la única respuesta pensada para incrustarse en otros sitios.
			"Cross-Origin-Resource-Policy": "cross-origin",
		}),
};
