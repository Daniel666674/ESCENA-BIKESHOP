# Alternativas al video del hero (index.html)

Tres propuestas para reemplazar el video de la parte superior de la home.
No se publican (`tools/**` se excluye del despliegue).

- `common.css` — estilos base compartidos (pegar una vez en el `<style>` de index.html).
- `hero_a.html` — **A · Slides**: carrusel de 4 destacados (autoplay, pausa al pasar el mouse, flechas, barras de progreso, swipe).
- `hero_b.html` — **B · Mosaico**: mensaje + 4 accesos directos con foto (Bicicletas, Partes, Protecciones, Arma tu BMX).
- `hero_c.html` — **C · Cartel**: titular grande, bici destacada con precio y cinta animada de mensajes.

Para aplicar una: reemplazar en `index.html` el bloque `<section class="hero">…</section>` y el
`<script>` del reproductor que le sigue por el contenido de `hero_X.html`, y agregar `common.css`.

Pendiente al aplicar: el "desde $650.000" está escrito a mano; conviene calcularlo del catálogo
(`ESCENA_PRODUCTS` + `assets/js/stock.js`) para que no quede desactualizado cuando cambie el stock.
