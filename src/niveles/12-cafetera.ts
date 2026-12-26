import { ESTADO_HTTP, decidirFinal, moodTranquilo } from "../finales";
import { avanzar, guardarGafete, jugador } from "../gafete";
import { H } from "../historia.es";
import { cuerpoTexto, origen, texto, tipoContenido } from "../http";
import { diagnosticarReceta, recetaCompleta } from "../receta";
import type { Nivel } from "../rutas";

/**
 * Headers de la petición final. -X BREW llega al Worker en producción (desde fines de 2026), pero wrangler dev
 * y algunos proxies responden 501: disfrazar un POST funciona siempre.
 */
export const CAFETERA_HEADERS = {
	"X-HTTP-Method-Override": "BREW",
	"Content-Type": "message/coffeepot",
	"Accept-Additions": "leche",
};

export const cafetera: Nivel = {
	numero: 12,
	nombre: "La cafetera",
	metodo: "ALL",
	ruta: "/cafetera",
	requiere: 11,
	esqueleto: "/cafetera",
	resuelta: [
		{ nombre: "12. BREW (final 418)", metodo: "POST", url: "/cafetera", headers: CAFETERA_HEADERS, cuerpo: { modo: "raw", raw: "start" } },
	],
	handler: async (c) => {
		const verManual = (motivo: string) => `${motivo}\n\n${H.verManual(origen(c))}`;
		const metodo = c.req.method === "POST" ? (c.req.header("X-HTTP-Method-Override") ?? "POST").trim().toUpperCase() : c.req.method;
		if (metodo !== "BREW") return texto(c, verManual(H.soloBrew), 405, { Allow: "BREW" });
		if (tipoContenido(c) !== "message/coffeepot") return texto(c, verManual(H.soloCoffeepot), 415);
		if (!c.req.header("Accept-Additions")?.trim()) return texto(c, verManual(H.sinAdiciones), 400);
		if ((await cuerpoTexto(c)).trim() !== "start") return texto(c, verManual(H.sinStart), 400);
		const previo = jugador(c);
		const mood = c.req.header("X-Mood");
		const diagnostico = await diagnosticarReceta(c.env.GAFETE_SECRET, previo.id, c.req.header("X-Receta"));
		const recetaOk = diagnostico.tipo === "correcta";
		const final = decidirFinal({ incidente: previo.incidente, mood, recetaOk });
		const estado = avanzar(previo, 12);
		await guardarGafete(c, estado);
		c.set("final", final);
		const receta = recetaOk ? (await recetaCompleta(c.env.GAFETE_SECRET, estado.id)).join(", ") : "";
		const motivos = [H.motivoReceta(diagnostico)];
		// El 218 solo se menciona a quien ya lo intentó.
		if (previo.incidente === "atendido" && moodTranquilo(mood)) motivos.push(H.motivoSinIncendio);
		return texto(c, H.final(final, estado.nombre, receta, motivos), final, {}, ESTADO_HTTP[final]);
	},
};
