import { H } from "./historia.es";
import { origen, texto } from "./http";
import type { Ruta } from "./rutas";

/** Manual de HTCPCP. Libre a propósito: explica el protocolo, no la receta de nadie. */
export const MANUAL: Ruta = {
	metodo: "GET",
	ruta: "/cafetera/manual",
	requiere: 0,
	handler: (c) => texto(c, H.manual(origen(c))),
};
