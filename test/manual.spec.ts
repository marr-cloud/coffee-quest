import { describe, expect, it } from "vitest";

import { BASE, Jugador, brew, jugarHasta } from "./ayuda";

describe("/cafetera/manual", () => {
	it("se lee sin gafete y explica el protocolo", async () => {
		const res = await new Jugador().pedir("/cafetera/manual");
		expect(res.status).toBe(200);
		const cuerpo = await res.text();
		for (const t of ["BREW", "X-HTTP-Method-Override", "message/coffeepot", "Accept-Additions", "start", "X-Receta", "RFC 2324"])
			expect(cuerpo).toContain(t);
	});

	it("el nivel 11 y los rechazos de la cafetera apuntan al manual", async () => {
		const j = new Jugador();
		await jugarHasta(j, 10);
		const pedido = await j.pedir("/cafetera/pedido", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: `pedido=${encodeURIComponent("leche=si & azucar=no")}`,
		});
		expect(await pedido.text()).toContain(`${BASE}/cafetera/manual`);
		for (const res of [
			await j.pedir("/cafetera"),
			await brew(j, { "Content-Type": "text/plain" }),
			await brew(j, { "Accept-Additions": "" }),
			await brew(j, {}, "stop"),
		])
			expect(await res.text()).toContain(`${BASE}/cafetera/manual`);
	});
});

describe("el 418 dice qué faltó", () => {
	async function conReceta(): Promise<[Jugador, string[]]> {
		const j = new Jugador();
		await jugarHasta(j, 11);
		await j.pedir("/incidente/ack", { method: "POST" });
		return [j, [1, 2, 3, 4, 5].map((n) => j.receta[n]!)];
	}
	async function texto418(j: Jugador, extra: Record<string, string>): Promise<string> {
		const res = await brew(j, extra);
		expect(res.status).toBe(418);
		return res.text();
	}

	it("receta incompleta: cuenta las partes, aunque haya huecos", async () => {
		const [j, r] = await conReceta();
		expect(await texto418(j, { "X-Receta": `,${r.slice(1).join(",")}` })).toContain("4 de 5 partes");
	});

	it("receta en otro orden, sin decir cuál va primero", async () => {
		const [j, r] = await conReceta();
		// Rota hasta que cambie de verdad: dos partes pueden repetir palabra.
		const otra = [...r.slice(1), r[0]!];
		if (otra.join() === r.join()) return;
		expect(await texto418(j, { "X-Receta": otra.join(",") })).toContain("no en ese orden");
	});

	it("receta de otro jugador", async () => {
		const [j] = await conReceta();
		expect(await texto418(j, { "X-Receta": "a,b,c,d,e" })).toContain("otro gafete");
	});

	it("variables del cliente sin llenar", async () => {
		const [j] = await conReceta();
		expect(await texto418(j, { "X-Receta": "{{receta_1}},b,c,d,e" })).toContain("variables");
	});

	it("X-Mood con el incidente ya atendido", async () => {
		const [j] = await conReceta();
		expect(await texto418(j, { "X-Mood": "this is fine" })).toMatch(/ya no arde nada[^]*borra cookies.txt/);
	});

	it("receta correcta con un gafete de antes del ack", async () => {
		const j = new Jugador();
		await jugarHasta(j, 11);
		const previo = j.gafete;
		await j.pedir("/incidente/ack", { method: "POST" });
		j.gafete = previo;
		const receta = [1, 2, 3, 4, 5].map((n) => j.receta[n]).join(",");
		expect(await texto418(j, { "X-Receta": receta })).toContain("sigue abierto");
	});

	it("sin intentar nada no revela el final secreto", async () => {
		const j = new Jugador();
		await jugarHasta(j, 11);
		expect(await texto418(j, {})).not.toContain("X-Mood");
	});
});

describe("avisos del camino", () => {
	it("la cocina avisa que la flecha traía algo", async () => {
		const j = new Jugador();
		await jugarHasta(j, 4);
		const cuerpo = await (await j.pedir("/piso/3/cocina")).text();
		expect(cuerpo).toContain("Insomnia");
		expect(cuerpo).toContain("301");
	});

	it("RRHH avisa que atender el incidente no se deshace", async () => {
		const j = new Jugador();
		await jugarHasta(j, 5);
		const res = await j.pedir("/rrhh/solicitud", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: '{"motivo": "cafe", "urgencia": 10}',
		});
		expect(await res.text()).toContain("no se deshace");
	});

	it("/pista sin gafete recuerda -b; tras un final ubica las partes sin dar su valor", async () => {
		expect(await (await new Jugador().pedir("/pista")).text()).toContain("-b cookies.txt");
		const j = new Jugador();
		await jugarHasta(j, 11);
		await brew(j);
		const abierta = await (await j.pedir("/pista")).text();
		for (const t of ["/piso/3", "/rrhh/formulario", "/ti/maquina/bloqueo", "/cafetera/pedido", "/incidente/ack", "no se deshace"])
			expect(abierta).toContain(t);
		for (const n of [1, 2, 3, 4]) expect(abierta).not.toContain(j.receta[n]);
		await j.pedir("/incidente/ack", { method: "POST" });
		expect(await (await j.pedir("/pista")).text()).not.toContain("no se deshace");
	});
});
