import type { Final, Incidente } from "./tipos";

export const ESTADO_HTTP: Record<Final, string> = { 200: "OK", 218: "This is fine", 418: "I'm a teapot" };

export function moodTranquilo(mood: string | undefined): boolean {
	return mood?.trim().replace(/\s+/g, " ").toLowerCase() === "this is fine";
}

/**
 * Prioridad 218 > 200 > 418 (spec §3). El 200 exige el incidente atendido: así 200 y 218 se excluyen
 * aunque alguien reuse un gafete de antes del ack junto con el fragmento 5.
 */
export function decidirFinal(p: { incidente: Incidente; mood: string | undefined; recetaOk: boolean }): Final {
	if (p.incidente === "abierto" && moodTranquilo(p.mood)) return 218;
	if (p.incidente === "atendido" && p.recetaOk) return 200;
	return 418;
}
