import { describe, expect, it } from "vitest";

import { ESCENA, PALETA, escenaSvg } from "../src/web/escena";
import { portada } from "../src/web/portada";
import { BASE, Jugador } from "./ayuda";

describe("escena pixel art", () => {
	it("64×36, 16 colores, solo caracteres de la paleta", () => {
		expect(Object.keys(PALETA)).toHaveLength(16);
		expect(ESCENA).toHaveLength(36);
		for (const fila of ESCENA) {
			expect(fila).toHaveLength(64);
			// `c in PALETA` y no toHaveProperty: toHaveProperty(".") interpreta el punto como ruta anidada.
			for (const c of fila) expect(c in PALETA, `carácter ${JSON.stringify(c)}`).toBe(true);
		}
	});

	it("SVG nítido, accesible y con capas animadas", () => {
		const svg = escenaSvg("descripción <de> prueba");
		expect(svg).toContain('viewBox="0 0 64 36"');
		expect(svg).toContain('shape-rendering="crispEdges"');
		expect(svg).toContain('role="img"');
		expect(svg).toContain('<title id="escena-titulo">descripción &lt;de&gt; prueba</title>');
		expect(svg).toContain('class="brillo"');
		expect(svg).toContain('class="humo"');
		// El humo debe contrastar con la pared (#3b4a6b): usa el blanco de la paleta, no el gris del mostrador.
		expect(svg).toContain('<g class="humo" fill="#e9edf5"');
	});
});

describe("portada", () => {
	it("navegador (Accept: text/html) → HTML con el comando y los trofeos", async () => {
		const res = await new Jugador().pedir("/", { headers: { Accept: "text/html,application/xhtml+xml,*/*;q=0.8" } });
		expect(res.status).toBe(200);
		expect(res.headers.get("content-type")).toMatch(/^text\/html/);
		expect(res.headers.get("vary")).toBe("Accept");
		const html = await res.text();
		expect(html).toMatch(/^<!doctype html>/);
		expect(html).toContain(`<code id="cmd">curl ${BASE}</code>`);
		expect(html).toContain(`<code id="cmd-win">curl.exe ${BASE}</code>`);
		expect(html).toContain('href="/cafetera/manual"');
		expect(html).toContain(`curl -b cookies.txt -c cookies.txt ${BASE}/pista`);
		// Cada botón copia un comando que existe.
		const botones = [...html.matchAll(/data-copiar="([^"]+)"/g)].map((m) => m[1]);
		expect(botones).toEqual(["cmd", "cmd-win", "cmd-pista"]);
		for (const id of botones) expect(html).toContain(`<code id="${id}">`);
		for (const t of ["418", "200", "???"]) expect(html).toContain(`<b>${t}</b>`);
		expect(html).toContain('href="/coleccion"');
		expect(html).toContain("<code>Accept: text/html</code>");
		expect(html).toContain("<svg");
		// Favicon servido por el Worker: un data: URI lo bloquearía la CSP (img-src 'self').
		expect(html).toContain('<link rel="icon" href="/favicon.svg"');
	});

	it("vista previa al compartir: imagen absoluta, incrustable y del tamaño declarado", async () => {
		const html = await (await new Jugador().pedir("/", { headers: { Accept: "text/html" } })).text();
		expect(html).toContain(`<meta property="og:image" content="${BASE}/og.png">`);
		expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
		const res = await new Jugador().pedir("/og.png");
		expect(res.status).toBe(200);
		expect(res.headers.get("content-type")).toBe("image/png");
		expect(res.headers.get("cross-origin-resource-policy")).toBe("cross-origin");
		expect(res.headers.get("x-content-type-options")).toBe("nosniff");
		const datos = new DataView(await res.arrayBuffer());
		// IHDR del PNG: ancho y alto en los bytes 16 y 20.
		expect([datos.getUint32(16), datos.getUint32(20)]).toEqual([1200, 630]);
	});

	it("footer: hecho con ♥ sobre Cloudflare Workers y link al repo", async () => {
		const html = await (await new Jugador().pedir("/", { headers: { Accept: "text/html" } })).text();
		const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>") + 9);
		// Fuera de <main>: así es el landmark contentinfo de la página.
		expect(html.indexOf("</main>")).toBeLessThan(html.indexOf("<footer"));
		expect(footer).toContain('<span role="img" aria-label="amor">♥</span>');
		expect(footer.replace(/<[^>]+>/g, "")).toContain("Hecho con ♥ sobre Cloudflare Workers");
		expect(footer).toContain('href="https://workers.cloudflare.com"');
		expect(footer).toContain('href="https://github.com/marr-cloud/coffee-quest"');
	});

	it("curl (Accept: */*) → nivel 1 en texto", async () => {
		const res = await new Jugador().pedir("/", { headers: { Accept: "*/*" } });
		expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
		expect(await res.text()).toContain("Planta baja");
	});

	it("escapa el origen", () => {
		const html = portada('https://x.test"><script>alert(1)</script>', "nonce-fijo");
		expect(html).not.toContain("<script>alert(1)");
		expect(html).toContain("&quot;&gt;&lt;script&gt;");
	});
});
