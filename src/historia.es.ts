import { paraComando, sinControl } from "./limpiar";
import type { Diagnostico } from "./receta";
import type { Final, Incidente } from "./tipos";

/** Formato común de una escena: hora, lugar, cuerpo y siguiente paso. */
export function escena(hora: string, lugar: string, cuerpo: string, siguiente?: string): string {
	return `[${hora}] ${lugar}\n\n${cuerpo}\n${siguiente ? `\n==> Siguiente: ${siguiente}\n` : ""}`;
}

/** Credenciales de TI del juego: salen en un post-it del nivel 5. Son parte del acertijo, no un secreto. */
export const TI = { usuario: "becario", clave: "cafeina123" } as const;
export const H = {
	sinGafete: "Sin gafete el torniquete no gira.\nVuelve a recepción por uno (y guárdalo con -c cookies.txt).",
	gafeteFalso:
		"Seguridad mira tu gafete a contraluz: es falso, está alterado o venció.\nBorra cookies.txt y vuelve a recepción por uno nuevo.",
	noLlegas: (nivel: number, o: string) =>
		`Todavía no llegas aquí. Vas en el nivel ${nivel}.\nSi no sabes qué sigue:  curl -b cookies.txt -c cookies.txt ${o}/pista`,
	tiSinToken: '«¿Y el token?» Va en un header:\n  -H "Authorization: Bearer <tu token>"',
	tiTokenAjeno: "«Ese token no es tuyo.» Usa el que te dio TI (pídelo de nuevo con -u si lo perdiste).",
	nivel1: (o: string) =>
		escena(
			"08:59",
			"Planta baja",
			`Eres el nuevo. Primer día, primera daily a las 9:15, y anoche dormiste
cuatro horas. Necesitas un café. Uno de verdad.

En este edificio todo funciona con HTTP: las puertas, el ascensor,
hasta la cafetera. Tu única herramienta es curl.

  ¿Windows?  En PowerShell usa  curl.exe  (curl a secas puede ser otra cosa).
             Si ves letras raras, ejecuta antes  chcp 65001`,
			`preséntate en recepción con tu nombre y el piso al que vas:
    curl "${o}/recepcion?nombre=TuNombre&piso=3"
    (las comillas importan: sin ellas, la terminal se come el &)`,
		),
	perdido: (o: string) => `Te perdiste en la oficina: esa puerta no existe.\n¿Perdido?  curl -b cookies.txt -c cookies.txt ${o}/pista`,
	metodo: (permitidos: string) =>
		`Esa puerta no se abre así. Aquí se usa: ${permitidos}.\n(con curl el método se elige con -X; -d y -F ya implican POST)`,
	limite: "Vas muy rápido: seguridad te pidió que esperes un minuto.\n(429 Too Many Requests; el header Retry-After dice cuánto)",
	error: "Algo se rompió en el edificio (500). No fue tu culpa. Prueba de nuevo en un rato.",
	sinNombre: "La recepcionista te mira por encima de los lentes: «¿Y tu nombre?».\nAgrégalo a la URL:  ?nombre=TuNombre&piso=3",
	nombreInvalido: "Ese nombre no cabe en el gafete: máximo 30 caracteres y sin caracteres de control.",
	pisoEquivocado: (piso: string | undefined) =>
		piso === undefined
			? "«¿A qué piso vas?» Agrega &piso=3 a la URL."
			: piso === "2"
				? "«¿Al 2? Eso es contabilidad: ahí no hay café, solo Excel.» Tu equipo está en el 3."
				: `«¿Al piso ${sinControl(piso).slice(0, 10)}? No, no. Tu equipo está en el 3.»`,
	nivel2: (nombre: string, o: string) =>
		escena(
			"09:00",
			"Recepción",
			`«Bienvenido, ${nombre}.» Te entrega un gafete... bueno, te lo mandó en un
header: Set-Cookie. Si no lo guardaste, ya lo perdiste.

curl no guarda cookies si no se lo pides:
  -c cookies.txt   guarda las cookies que te manden
  -b cookies.txt   las envía en la siguiente petición`,
			`pide el gafete de nuevo guardándolo, y pasa al ascensor:
    curl -c cookies.txt "${o}/recepcion?nombre=${encodeURIComponent(paraComando(nombre))}&piso=3"
    curl -b cookies.txt -c cookies.txt ${o}/ascensor`,
		),
	nivel3: (o: string) =>
		escena(
			"09:02",
			"Ascensor",
			`El torniquete lee tu gafete y hace bip. Un bip amable.
Subes con alguien que habla por teléfono de «sinergias». Llegas al 3.

De aquí en adelante usa siempre  -b cookies.txt -c cookies.txt
(así el gafete se actualiza cada vez que avanzas).`,
			`entra al piso 3:
    curl -b cookies.txt -c cookies.txt ${o}/piso/3`,
		),
	nivel4: (o: string) =>
		escena(
			"09:03",
			"Piso 3",
			`Un cartel: «La cocina se mudó al fondo del pasillo». Y una flecha.

Eso que recibiste es un 301 Moved Permanently: el servidor te dice que
lo que buscas está en otra parte (mira el header Location). curl no
sigue flechas a menos que se lo pidas con -L.`,
			`repite con -L. Y ya que estás, agrega -i: muestra los headers de la
    respuesta, y en este edificio la gente deja cosas en los headers.
    curl -i -L -b cookies.txt -c cookies.txt ${o}/piso/3`,
		),
	otroPiso: (n: string) =>
		`${n === "2" ? "Contabilidad. Ahí no hay café, solo Excel." : n === "1" ? "En el piso 1 solo hay una planta de plástico." : `El piso ${sinControl(n).slice(0, 10)} no existe o no tiene café.`} Tu equipo está en el 3.`,
	cocina: (o: string) =>
		escena(
			"09:04",
			"Cocina del piso 3",
			`La cafetera tiene un papel: «FUERA DE SERVICIO desde 2019».
Detrás hay algo pegado. No está en el cuerpo de esta respuesta:
está en los headers.

¿Llegaste aquí sin ver el 301? Tu cliente siguió la flecha solo, y la
flecha también traía algo pegado. Para verla:
  curl               agrega -i
  Postman, Insomnia  apaga «follow redirects» en esa petición y repítela`,
			`pide solo los headers con -I (eso hace una petición HEAD):
    curl -I -b cookies.txt -c cookies.txt ${o}/piso/3/cocina`,
		),
	postIts: {
		"X-Post-It-1": "Cafetera rota. La buena esta en TI, pero TI no presta nada sin papeleo de RRHH.",
		"X-Post-It-2": 'RRHH: POST /rrhh/solicitud con JSON {"motivo": "...", "urgencia": 1-10}',
		"X-Post-It-3": `TI -> usuario: ${TI.usuario} / clave: ${TI.clave} (no se lo digas a nadie)`,
		"X-Post-It-4": "El Content-Type importa. RRHH no lee lo que no entiende.",
	} as Record<string, string>,
	soloJson: 'RRHH solo lee JSON. Dile a curl qué le mandas:\n  -H "Content-Type: application/json"',
	jsonRoto:
		"Eso no es JSON válido. Revisa comillas y llaves.\n(¿PowerShell peleando con las comillas? Guarda el JSON en un archivo y usa  -d @archivo.json)",
	sinMotivo: 'Falta el motivo: un texto de hasta 200 caracteres.  {"motivo": "...", "urgencia": 1-10}',
	urgenciaAlta: "La escala va hasta 10. Te creemos, pero pon 10.",
	urgenciaInvalida: "urgencia debe ser un número entero del 1 al 10 (sin comillas).",
	nivel6: (nombre: string, o: string) =>
		escena(
			"09:06",
			"RRHH",
			`«Solicitud recibida», dice Marta de RRHH, sin levantar la vista.
«Ahora el formulario C-27 firmado, ${nombre}. Subido como archivo, por favor.»

En ese momento suenan todos los teléfonos del piso a la vez:

  ALERTA: producción está caída. Alguien tiene que atenderlo:
          POST ${o}/incidente/ack

Tú solo querías un café.`,
			`arma el formulario con tu firma y súbelo con -F (multipart):
    echo "firma: ${paraComando(nombre)}" > formulario.txt
    curl -b cookies.txt -c cookies.txt -F "formulario=@formulario.txt" ${o}/rrhh/formulario
    (o atiende el incidente primero. Tú decides, pero no se deshace:
    cambia cómo puede terminar tu mañana.)`,
		),
	incidenteAtendido: escena(
		"--:--",
		"Incidente",
		`Dejas el café para después y abres el dashboard. Era un disco lleno:
40 GB de logs de debug. Los borras y producción vuelve a respirar.
Alguien en el chat te manda un aplauso y te deja un post-it de
agradecimiento (está en los headers).

Ahora sí: el café.`,
	),
	perro: "sentado, con cafe, todo arde. X-Mood: this is fine",
	noMultipart:
		'Marta no acepta eso. El formulario va como multipart/form-data;\ncurl lo arma solo con -F:  -F "formulario=@formulario.txt"',
	sinFormulario: 'No llegó ningún formulario. El campo se llama formulario:\n  -F "formulario=@formulario.txt"   (la @ sube el archivo)',
	formularioGrande: "Marta mira el archivo: «¿Esto es un formulario o una novela?». Máximo 10 KB.",
	sinFirma: "El formulario no está firmado. Debe tener una línea como:  firma: TuNombre",
	nivel7: (o: string) =>
		escena(
			"09:08",
			"RRHH",
			"Marta sella el formulario sin leerlo. «Listo. TI ya puede atenderte.»",
			`TI tiene la máquina buena. Pide acceso:
    curl -b cookies.txt -c cookies.txt ${o}/ti/maquina`,
		),
	tiPideCredenciales:
		"Sale alguien de TI con audífonos: «¿Usuario y clave?».\n(curl hace Basic auth con  -u usuario:clave . ¿Viste algún post-it por ahí?)",
	tiClaveMala: "«Esa clave no es.» Revisa los post-its de la cocina (curl -I).",
	nivel8: (token: string) =>
		escena(
			"09:09",
			"TI",
			`«Ah, el nuevo. La máquina está bloqueada y en modo ahorro.
Toma, tu token de acceso:»

  ${token}

«Primero ponla en modo barista: PUT a /ti/maquina/config con JSON.
Después quítale el bloqueo con DELETE a /ti/maquina/bloqueo.
El token va en el header Authorization, tipo Bearer. Nunca en la URL.»`,
			'configura la máquina. El JSON es {"modo": "barista"}.',
		),
	modoInvalido: 'Modos disponibles: barista.  {"modo": "barista"}',
	nivel9: escena(
		"09:10",
		"TI",
		`La máquina hace un ruido de avión despegando. Modo barista activado.
Pero sigue el candado rojo en la pantalla.`,
		"quítale el bloqueo (DELETE, con el mismo token).",
	),
	nivel10: escena(
		"09:11",
		"TI",
		`Candado fuera. La pantalla dice: «Escriba su pedido».
Hay una advertencia pegada con cinta: «este teclado no entiende & ni =
ni espacios sin codificar».

En un formulario, & separa campos y = separa nombre de valor. Tu pedido
lleva los dos, así que viajan disfrazados: & es %26, = es %3D.`,
		`haz tu pedido, exacto:  leche=si & azucar=no
    Va como formulario (-d) en el campo pedido, a /cafetera/pedido.
    curl los codifica por ti con --data-urlencode en vez de -d.
    En Postman o Insomnia: body «form urlencoded», y escríbelo tal cual.`,
	),
	pedidoNoFormulario:
		"La pantalla espera un formulario (application/x-www-form-urlencoded).\nEs lo que curl manda con -d o --data-urlencode.",
	sinPedido: "Falta el campo pedido.  pedido=...",
	pedidoMalCodificado: (campos: [string, string][]) =>
		`La pantalla entendió esto:
${campos
	.slice(0, 5)
	.map(([k, v]) => `  ${JSON.stringify(k.slice(0, 40))} = ${JSON.stringify(v.slice(0, 60))}`)
	.join("\n")}

No es lo que pediste. Dentro de un formulario, & separa campos y = separa
nombre de valor. Hay que codificarlos: --data-urlencode lo hace por ti.`,
	nivel11: (o: string) =>
		escena(
			"09:12",
			"Cafetera de TI",
			`«Pedido recibido: leche=si & azucar=no». La máquina espera la orden final.
En la pantalla, un texto chiquito: «Compatible con HTCPCP/1.0 (RFC 2324)».
Al lado, colgando de una cuerda, el manual.`,
			`la cafetera quiere que le hables en su idioma. El endpoint es /cafetera.
    Lee el manual:
    curl ${o}/cafetera/manual`,
		),
	verManual: (o: string) => `El manual cuelga de la máquina:  curl ${o}/cafetera/manual`,
	manual: (o: string) => `MANUAL DE LA CAFETERA (HTCPCP/1.0)

HTCPCP es un protocolo para controlar cafeteras por HTTP. Existe de verdad:
RFC 2324, publicado un 1 de abril. https://www.rfc-editor.org/rfc/rfc2324

CÓMO SE PIDE UN CAFÉ
  Endpoint   ${o}/cafetera
  Método     BREW (en curl, -X BREW). Si tu cliente o tu red no dejan pasar
             métodos raros (te contesta un 501), manda un POST y di cuál es
             el de verdad en el header X-HTTP-Method-Override: BREW
  Tipo       Content-Type: message/coffeepot
  Cuerpo     start

QUÉ LE ECHAS: Accept-Additions
  Header obligatorio en esta máquina. Es lo que se le agrega a la taza:
  leche, azúcar, lo que quieras. No cambia cómo termina tu mañana.

CÓMO SE PREPARA: X-Receta
  No es del RFC: lo inventó alguien de este edificio. No reemplaza a
  Accept-Additions; van los dos. Sin receta la máquina también responde,
  pero no esperes café.
  - Son 5 partes. Te las van dando por el camino, en headers X-Receta-1 a
    X-Receta-5. En las respuestas, no en el texto: míralas con -i.
  - Se mandan juntas en un solo header, en orden y separadas por comas:
      X-Receta: parte1,parte2,parte3,parte4,parte5
  - Cada gafete tiene su receta. La de otra persona no sirve, ni la de una
    partida anterior.
  - ¿Perdiste una? Repite ese nivel y te la vuelven a dar.

Al final alguien escribió con lápiz: «el RFC no dice nada del humor de quien
pide el café. Esta máquina sí lo nota».
`,
	soloBrew: `La cafetera solo entiende un método: BREW (lo dice el header Allow).
Con curl se elige con -X BREW. Si te contesta un 501, algo en el camino no deja
pasar métodos raros: disfraza un POST con el header X-HTTP-Method-Override.`,
	soloCoffeepot: "La cafetera solo acepta Content-Type: message/coffeepot. Lo dice el RFC 2324.",
	sinAdiciones: "«¿Así, sin nada?» Dile qué le agregas con el header Accept-Additions (leche, azúcar, lo que sea).",
	sinStart: "El cuerpo debe decir start. (RFC 2324: start o stop. stop no te sirve de nada.)",
	motivoReceta: (d: Diagnostico): string => {
		switch (d.tipo) {
			case "ausente":
				return "No mandaste ninguna receta (header X-Receta).";
			case "sin-llenar":
				return "X-Receta llegó con variables sin llenar ({{...}}). Escribe las partes a mano.";
			case "cantidad":
				return `X-Receta trae ${d.partes} de 5 partes. Van las 5, separadas por comas y sin huecos.\n  La última te la da quien atiende el incidente.`;
			case "desordenada":
				return "Las 5 partes son tuyas, pero no en ese orden. El número del header lo dice: X-Receta-1 va primero.";
			case "ajena":
				return "Son 5 partes, pero no todas son tuyas. Cada gafete tiene su receta: no sirve la de\n  otro gafete, ni siquiera uno tuyo de antes.";
			case "correcta":
				return "La receta está bien, pero tu gafete dice que el incidente sigue abierto. Atiéndelo\n  (POST /incidente/ack) guardando la cookie con -c.";
		}
	},
	motivoSinIncendio:
		"Muy tranquilo, pero ya no arde nada: atendiste el incidente. Ese final pide otra partida:\n  borra cookies.txt (o la cookie en tu cliente), vuelve a recepción y no lo atiendas.",
	final: (final: Final, nombre: string, receta: string, motivos: string[]) =>
		final === 218
			? escena(
					"09:13",
					"La cafetera",
					`Producción sigue en llamas. Suenan los teléfonos. Alguien grita en el piso 4.
Tú te sirves un café, te sientas y sonríes.

218 This is fine.

Final secreto. El perro estaría orgulloso.`,
				)
			: final === 200
				? escena(
						"09:13",
						"La cafetera",
						`Cargas la receta: ${receta}.
La máquina se calla. Huele a café. Café de verdad.

Llegas a la daily a las 9:14, ${nombre}, con una taza en la mano y producción
funcionando. Nadie sabe cómo lo lograste.

200 OK. Final verdadero.`,
					)
				: escena(
						"09:13",
						"La cafetera",
						`La máquina zumba, vibra... y sale agua caliente. Solo agua.
En un costado, una etiqueta: «Modelo: TETERA 3000».

418 I'm a teapot. Llegas a la daily con un té.

Final normal. Dicen que la cafetera de verdad necesita una receta completa
(5 partes, en un header X-Receta)... y que hay quien se toma el café
mientras todo arde.

Qué vio la máquina:
${motivos.map((m) => `- ${m}`).join("\n")}

¿Te faltan partes? /pista te dice dónde sale cada una.`,
					),
	pistaGafeteFalso: "Tu gafete no sirve (alterado o vencido). Borra cookies.txt y empieza otra vez en recepción.",
	pistaSinGafete: (o: string) =>
		`No mandaste gafete. Si ya tienes uno, envíalo:\n  curl -b cookies.txt -c cookies.txt ${o}/pista\nSi es tu primera vez, empieza aquí.`,
	pista: (n: number, d: { o: string; nombre: string; token: string; incidente: Incidente }) => {
		const cj = "curl -b cookies.txt -c cookies.txt";
		const pistas: Record<number, string> = {
			2: `Ve a recepción y guarda el gafete:\n  curl -c cookies.txt "${d.o}/recepcion?nombre=${encodeURIComponent(paraComando(d.nombre))}&piso=3"`,
			3: `Pasa al ascensor con el gafete:\n  ${cj} ${d.o}/ascensor`,
			4: `Entra al piso 3 y sigue la flecha:\n  ${cj} -L ${d.o}/piso/3`,
			5: `Lee lo que está pegado detrás de la cafetera (solo headers):\n  ${cj} -I ${d.o}/piso/3/cocina`,
			6: `Manda la solicitud a RRHH en JSON:\n  ${cj} -H "Content-Type: application/json" -d '{"motivo": "necesito cafe", "urgencia": 10}' ${d.o}/rrhh/solicitud`,
			7: `Sube el formulario firmado:\n  echo "firma: ${paraComando(d.nombre)}" > formulario.txt\n  ${cj} -F "formulario=@formulario.txt" ${d.o}/rrhh/formulario`,
			8: `Entra a TI con Basic auth (usuario y clave están en los post-its de la cocina):\n  ${cj} -u ${TI.usuario}:${TI.clave} ${d.o}/ti/maquina`,
			9: `Pon la máquina en modo barista:\n  ${cj} -X PUT -H "Authorization: Bearer ${d.token}" -H "Content-Type: application/json" -d '{"modo": "barista"}' ${d.o}/ti/maquina/config`,
			10: `Quita el bloqueo:\n  ${cj} -X DELETE -H "Authorization: Bearer ${d.token}" ${d.o}/ti/maquina/bloqueo`,
			11: `Haz el pedido codificado:\n  ${cj} --data-urlencode "pedido=leche=si & azucar=no" ${d.o}/cafetera/pedido`,
			12: `El método es BREW. Disfrazado de POST pasa por cualquier red (-X BREW también sirve si la tuya lo deja):\n  ${cj} -H "X-HTTP-Method-Override: BREW" -H "Content-Type: message/coffeepot" -H "Accept-Additions: leche" -d start ${d.o}/cafetera\nQué significa cada header:  curl ${d.o}/cafetera/manual`,
			13: `Ya llegaste a la cafetera. Hay tres finales: 418, 200 y uno secreto.
¿Miraste los headers de todo lo que te respondieron? (-i)

Para el 200 necesitas las 5 partes de tu receta. Salen en headers, y repetir el
paso te las vuelve a dar:
  X-Receta-1   GET /piso/3 (en el 301: con -i y sin seguir el redirect)
  X-Receta-2   POST /rrhh/formulario
  X-Receta-3   DELETE /ti/maquina/bloqueo
  X-Receta-4   POST /cafetera/pedido
  X-Receta-5   POST /incidente/ack${d.incidente === "abierto" ? " (no se deshace: cierra el final secreto)" : ""}

Luego repite el BREW con todas, en orden:
  -H "X-Receta: parte1,parte2,parte3,parte4,parte5"`,
		};
		return `Pista:\n${pistas[n] ?? pistas[13]}`;
	},
	coleccionEsqueleto:
		"Coffee Quest en modo GUI. Una petición por nivel, todas como GET y sin headers ni body: complétalas tú. Las cookies las maneja tu cliente. Si te trabas: GET {{base}}/pista",
	coleccionNivel: "Completa el método, los headers y el body que hagan falta.",
	/** Escena de cada nivel en la colección esqueleto: la historia sin el comando. */
	escenasColeccion: {
		1: "Planta baja, 08:59. Primer día, daily a las 9:15 y cero cafeína. Empieza por la entrada.",
		2: "Recepción. Preséntate con tu nombre y di a qué piso vas. Te van a dar un gafete: guárdalo.",
		3: "Ascensor. El torniquete solo gira si llevas el gafete encima.",
		4: "Piso 3. Un cartel dice que la cocina se mudó. Fíjate en lo que trae la flecha antes de seguirla: apaga «follow redirects» en esta petición.",
		5: "Cocina. La cafetera está rota y tiene algo pegado atrás. No está en el cuerpo de la respuesta.",
		6: "RRHH. Quieren tu solicitud por escrito, en el formato que RRHH entiende.",
		7: "RRHH otra vez. Ahora el formulario C-27, firmado y subido como archivo.",
		8: "TI. La máquina buena está aquí, pero piden usuario y clave. ¿Viste algún post-it?",
		9: "TI. La máquina está en modo ahorro. Con el token de TI, ponla en modo barista.",
		10: "TI. Queda el candado. Con el mismo token, quítalo.",
		11: "La pantalla espera tu pedido: leche=si & azucar=no. El teclado no entiende & ni = sin codificar.",
		12: "La cafetera habla HTCPCP (RFC 2324). Su método es BREW; si tu cliente no te deja escribirlo, disfraza un POST. El manual está en {{base}}/cafetera/manual",
	} as Record<number, string>,
	coleccionResuelta:
		"SPOILERS: el juego entero resuelto. Corre las carpetas en orden: Camino, Final 418, Final 218 y Final 200. El 200 atiende el incidente, así que después de él ya no se puede el 218 con ese gafete. En Postman los scripts guardan solos los fragmentos y el token; en otros clientes quizá tengas que copiarlos a mano. Si receta_1 queda vacía, tu cliente siguió el redirect del piso 3: apaga «follow redirects» en esa petición.",
	carpetaFinal218: "Necesita el incidente abierto: córrela antes de Final 200.",
	carpetaFinal200: "Atiende el incidente (fragmento 5) y entrega la receta completa en X-Receta.",
	portada: {
		titulo: "Coffee Quest",
		descripcion: "Un juego que se juega con curl: consigue un café antes de la daily.",
		gancho: "Este juego no se juega aquí. Se juega en tu terminal.",
		intro:
			"Son las 8:59, tu daily es a las 9:15 y la cafetera del piso 3 está rota. Consigue un café usando solo curl: headers, cookies, redirects, JSON, auth... y un protocolo para cafeteras que existe de verdad.",
		sistemas: { unix: "macOS, Linux o Git Bash", windows: "PowerShell en Windows" },
		copiar: "Copiar",
		copiado: "Copiado",
		copiarFallo: "Selecciona y copia",
		trofeos: [
			["418", "Final normal"],
			["200", "Final verdadero"],
			["???", "Secreto"],
		] as [string, string][],
		negociacionTitulo: "¿Por qué ves esto y no el juego?",
		/** Alterna texto y código: los índices impares van dentro de <code>. */
		aprender: {
			titulo: "Qué vas a practicar",
			temas: [
				"GET",
				"Query params",
				"Cookies",
				"Redirects",
				"HEAD y headers",
				"POST con JSON",
				"Subir archivos",
				"Basic auth",
				"PUT y Bearer",
				"DELETE",
				"URL-encoding",
				"HTCPCP",
			],
		},
		ayuda: {
			titulo: "¿Te trabas?",
			pista: "Pide una pista. Te da el comando exacto del paso que sigue:",
			manual: "¿No entiendes la cafetera del final?",
			manualLink: "Lee su manual",
			redirects: "Apaga «follow redirects» en el piso 3: esa respuesta trae algo que tu cliente se salta.",
		},
		ogAlt: "Escena pixel art de una oficina con una cafetera rota, junto al título Coffee Quest y el comando curl https://cafe.maurrod.dev",
		negociacion: [
			"Tu navegador pidió",
			"Accept: text/html",
			"y recibió esta página. curl pide",
			"*/*",
			"y recibe el juego. Eso es content negotiation.",
		],
		coleccion: "¿Prefieres Postman, Bruno o Insomnia?",
		coleccionLink: "Descarga la colección",
		pie: { antes: "Hecho con", amor: "amor", despues: "sobre", workers: "Cloudflare Workers", repo: "GitHub" },
		alt: "Oficina a las 8:59: un empleado con ojeras y una taza vacía, una cafetera rota echando humo con un post-it pegado y, al fondo, una puerta entreabierta con un brillo naranja.",
	},
	cuerpoGrande:
		"Eso pesa demasiado: el edificio no recibe paquetes de más de 16 KB.\n(413 Content Too Large. Ningún nivel necesita tanto.)",
	// (los textos de cada tarea se agregan arriba de esta línea)
};
