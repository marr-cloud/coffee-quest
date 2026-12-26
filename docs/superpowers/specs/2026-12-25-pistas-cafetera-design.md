# Pistas de la cafetera: diseño y plan

**Por qué:** en partidas reales, los jugadores llegaron al 418 y al 218, pero para el 200 tuvieron que leer el código.
El final verdadero debe poder deducirse solo con lo que responde el juego, también desde Postman o Insomnia.

**No cambia:** rutas, códigos de estado, headers, formato del gafete ni las condiciones de cada final.

## Qué se agrega

1. `GET /cafetera/manual` (libre, sin gafete): HTCPCP, el disfraz de BREW y la diferencia entre `Accept-Additions` y
   `X-Receta`. El nivel 11 y los rechazos de la cafetera apuntan ahí.
2. La cocina avisa que el 301 traía algo en los headers: los clientes que siguen redirects solos no lo muestran.
3. El 418 explica qué faltó: receta incompleta, en otro orden o de otro gafete; incidente sin atender o ya atendido.
4. `/pista` después de un final dice dónde sale cada parte, sin su valor. Sin gafete, recuerda usar `-b`.
5. El nivel 6 avisa que atender el incidente no se deshace. El nivel 10 explica por qué se codifica el pedido.

## Alternativas descartadas

- Un endpoint que devuelva la receta: quita el acertijo.
- Guardar en el gafete las partes vistas: cambia su formato y no hace falta, repetir un nivel vuelve a dar su parte.

## Plan

- [x] Diagnóstico de la receta (`src/receta.ts`) y motivos del 418 (`src/niveles/12-cafetera.ts`)
- [x] Manual (`src/manual.ts`) y textos (`src/historia.es.ts`)
- [x] `/pista`, colección y README
- [x] `pnpm check` y `scripts/partida.sh` con los tres finales
