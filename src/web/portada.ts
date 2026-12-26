import { H } from "../historia.es";
import { escenaSvg } from "./escena";

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ESCAPES[ch]!);
/** Para meter strings en el <script> sin cerrar la etiqueta. */
const js = (s: string) => JSON.stringify(s).replaceAll("<", "\\u003c");

const REPO = "https://github.com/marr-cloud/coffee-quest";

const CSS = `
:root{--fondo:#f4efe6;--texto:#1a1423;--suave:#5c677d;--marco:#1a1423;--acento:#a84a00;--boton:#ff7b00;--codigo:#2f3b57;--codigo-texto:#ffd166;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--fondo:#14111c;--texto:#e9edf5;--suave:#a3adbf;--marco:#e9edf5;--acento:#ff9a3d;--codigo:#0b0910;color-scheme:dark}}
:root[data-theme="dark"]{--fondo:#14111c;--texto:#e9edf5;--suave:#a3adbf;--marco:#e9edf5;--acento:#ff9a3d;--codigo:#0b0910;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--fondo);color:var(--texto);font:16px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace}
main{max-width:46rem;margin:0 auto;padding:24px 16px 48px}
.escena{margin:0;border:4px solid var(--marco);box-shadow:6px 6px 0 var(--boton);background:#3b4a6b}
.escena svg{display:block;width:100%;height:auto}
h1{font-size:clamp(2rem,8vw,3.25rem);line-height:1.1;letter-spacing:.04em;text-transform:uppercase;margin:32px 0 6px}
.gancho{font-size:1.15rem;font-weight:700;color:var(--acento);margin:0 0 16px}
.comando{display:flex;gap:8px;margin:4px 0 16px}
.intro{margin-bottom:24px}
.ayuda .comando code{padding:8px 14px}
.comando code{flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;white-space:nowrap;background:var(--codigo);color:var(--codigo-texto);padding:12px 14px;border:3px solid var(--marco)}
.comando code::-webkit-scrollbar{display:none}
button{font:inherit;font-weight:700;padding:0 16px;border:3px solid var(--marco);background:var(--boton);color:#1a1423;cursor:pointer;box-shadow:3px 3px 0 var(--marco)}
button:active{transform:translate(3px,3px);box-shadow:none}
button:focus-visible,a:focus-visible{outline:3px solid var(--acento);outline-offset:3px}
.sistema{color:var(--suave);font-size:.9rem;margin:0}
h2{font-size:1.15rem;margin:36px 0 10px}
.temas{padding:0;margin:0;list-style:none;counter-reset:n;display:grid;grid-template-columns:repeat(auto-fill,minmax(12.5rem,1fr));gap:4px 16px}
.temas li{counter-increment:n}
.temas li::before{content:counter(n);display:inline-block;width:2ch;margin-right:1ch;text-align:right;color:var(--acento);font-weight:700}
.ayuda p{margin:0 0 10px}
p code{background:var(--codigo);color:var(--codigo-texto);padding:1px 5px}
.trofeos{list-style:none;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:32px 0}
.trofeos li{border:3px solid var(--marco);padding:14px 6px;text-align:center;font-size:.85rem}
.trofeos b{display:block;font-size:1.6rem;color:var(--acento)}
footer{max-width:46rem;margin:0 auto;padding:16px 16px 32px;color:var(--suave);font-size:.85rem}
footer p{margin:0;padding-top:16px;border-top:3px dashed var(--suave)}
footer [role=img]{color:var(--acento)}
a{color:var(--acento)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.brillo{animation:brillo 1.6s steps(2) infinite}
.humo{animation:humo 2.4s steps(4) infinite}
@keyframes brillo{50%{opacity:.6}}
@keyframes humo{0%{opacity:0;transform:translateY(1px)}40%{opacity:.9}100%{opacity:0;transform:translateY(-2px)}}
@media (prefers-reduced-motion:reduce){.brillo,.humo{animation:none}}
`;

/** `nonce` debe coincidir con el de la CSP de la respuesta (ver cspPortada). */
export function portada(origen: string, nonce: string): string {
	const P = H.portada;
	const o = esc(origen);
	const fila = (id: string, comando: string, etiqueta: string) =>
		`<div class="comando"><code id="${id}">${comando}</code><button type="button" data-copiar="${id}" aria-label="${esc(`${P.copiar}: ${etiqueta}`)}">${esc(P.copiar)}</button></div>`;
	const temas = P.aprender.temas.map((t) => `<li>${esc(t)}</li>`).join("");
	const negociacion = P.negociacion.map((parte, i) => (i % 2 ? `<code>${esc(parte)}</code>` : esc(parte))).join(" ");
	const trofeos = P.trofeos.map(([codigo, nombre]) => `<li><b>${esc(codigo)}</b>${esc(nombre)}</li>`).join("");
	return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(P.titulo)}</title>
<meta name="description" content="${esc(P.descripcion)}">
<meta name="theme-color" content="#ff7b00">
<meta property="og:type" content="website">
<meta property="og:locale" content="es">
<meta property="og:title" content="${esc(P.titulo)}">
<meta property="og:description" content="${esc(P.descripcion)}">
<meta property="og:url" content="${o}/">
<meta property="og:image" content="${o}/og.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(P.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style nonce="${nonce}">${CSS}</style>
</head>
<body>
<main>
<figure class="escena">${escenaSvg(P.alt)}</figure>
<h1>${esc(P.titulo)}</h1>
<p class="gancho">${esc(P.gancho)}</p>
<p class="intro">${esc(P.intro)}</p>
<p class="sistema">${esc(P.sistemas.unix)}</p>
${fila("cmd", `curl ${o}`, P.sistemas.unix)}
<p class="sistema">${esc(P.sistemas.windows)}</p>
${fila("cmd-win", `curl.exe ${o}`, P.sistemas.windows)}
<span class="sr" role="status" id="aviso"></span>
<ul class="trofeos" aria-label="Finales">${trofeos}</ul>
<h2>${esc(P.aprender.titulo)}</h2>
<ol class="temas">${temas}</ol>
<section class="ayuda">
<h2>${esc(P.ayuda.titulo)}</h2>
<p>${esc(P.ayuda.pista)}</p>
${fila("cmd-pista", `curl -b cookies.txt -c cookies.txt ${o}/pista`, P.ayuda.titulo)}
<p>${esc(P.ayuda.manual)} <a href="/cafetera/manual">${esc(P.ayuda.manualLink)}</a>.</p>
<p>${esc(P.coleccion)} <a href="/coleccion">${esc(P.coleccionLink)}</a>. ${esc(P.ayuda.redirects)}</p>
</section>
<h2>${esc(P.negociacionTitulo)}</h2>
<p>${negociacion}</p>
</main>
<footer><p>${esc(P.pie.antes)} <span role="img" aria-label="${esc(P.pie.amor)}">♥</span> ${esc(P.pie.despues)} <a href="https://workers.cloudflare.com">${esc(P.pie.workers)}</a> · <a href="${REPO}">${esc(P.pie.repo)}</a></p></footer>
<script nonce="${nonce}">
const aviso = document.getElementById("aviso");
for (const b of document.querySelectorAll("[data-copiar]")) b.addEventListener("click", async () => {
	let txt = ${js(P.copiado)};
	try { await navigator.clipboard.writeText(document.getElementById(b.dataset.copiar).textContent); } catch { txt = ${js(P.copiarFallo)}; }
	b.textContent = txt; aviso.textContent = txt;
	setTimeout(() => { b.textContent = ${js(P.copiar)}; }, 1600);
});
</script>
</body>
</html>
`;
}
