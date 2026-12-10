# ESCENABMX — Documento de entrega (handoff)

Este documento explica cómo funciona el sitio de ESCENABMX, quién tiene qué
acceso, cómo se publica y qué hay que mantener. Está escrito para dos lectores:

- **El dueño del negocio** (secciones 1, 2, 4 y 9): qué puede hacer solo y qué cuentas debe controlar.
- **La persona que desarrolle el sitio después** (secciones 3, 5, 6, 7 y 8): cómo está construido.

> Este repositorio es **público**. Por eso este documento **no contiene claves,
> contraseñas ni correos**; dice dónde vive cada cosa, no cuál es su valor.
> Los archivos `*.md` no se publican en el sitio (el despliegue los excluye).

---

## 1. Qué es esto

Sitio web estático de la tienda de BMX **ESCENABMX** (Bogotá, Colombia):
`https://escenabmx.com`.

- **No hay servidor ni base de datos.** Son archivos HTML, CSS y JavaScript.
- **Hosting:** Hostinger (dominio `escenabmx.com` como dominio adicional de la cuenta).
- **Código y "base de datos":** este repositorio de GitHub
  (`Daniel666674/ESCENA-BIKESHOP`, rama `main`). El catálogo, los textos y las
  ediciones del editor visual son archivos del repositorio.
- **Panel de administración:** `https://escenabmx.com/admin` — una aplicación
  que corre dentro del navegador y guarda los cambios en GitHub.
- **Ventas:** no hay pago en línea. El cliente arma su pedido y la venta se
  cierra por WhatsApp (ver `tools/README-WHATSAPP.md`).

## 2. Cuentas y accesos que hay que controlar

Quien reciba el proyecto debe asegurarse de que **todas** estas cuentas estén a
su nombre (o a nombre del negocio) y no de una persona externa. Lo marcado con
⚠ no pude verificarlo desde el código: hay que confirmarlo con quien lo creó.

| Servicio | Para qué sirve | Qué verificar / transferir |
|---|---|---|
| **GitHub** — repo `Daniel666674/ESCENA-BIKESHOP` | Guarda todo el sitio y los datos. Publicar = guardar aquí. | El repo está bajo una **cuenta personal**. Transferirlo a la cuenta/organización del negocio (Settings → Danger zone → Transfer). Al transferir cambia el nombre `Daniel666674` que aparece en `admin.html` (`GH`), `worker/wrangler.toml` y este documento. |
| **Hostinger** | Hosting y dominio. | ⚠ Confirmar que la cuenta y el dominio `escenabmx.com` son del negocio. El despliegue sube por FTPS a `domains/escenabmx.com/public_html/`. |
| **Secretos de GitHub Actions** (`FTP_HOST`, `FTP_USER`, `FTP_PASSWORD`) | Permiten que GitHub suba el sitio a Hostinger. | Repo → Settings → Secrets and variables → Actions. Si cambia la contraseña de FTP en Hostinger, actualizar aquí o el sitio deja de actualizarse. |
| **Google Cloud** — cliente OAuth de la web | Inicio de sesión con Google del panel admin. | ⚠ Confirmar quién es dueño del proyecto de Google Cloud. El ID del cliente está en `admin.html` (`OAUTH_CLIENT_ID`). La lista de "Test users" debe coincidir con `OAUTH_ALLOWED_EMAILS`. |
| **Google Analytics 4 + Search Console** | Estadísticas del panel (pestaña Analíticas) y SEO. | ⚠ Que el negocio sea propietario de la propiedad GA4 (ID numérico en `admin.html`, `GA4_PROPERTY_ID`) y de la propiedad de dominio `escenabmx.com` en Search Console. |
| **Google Merchant Center** | Productos gratis en Google Shopping. Lee `https://escenabmx.com/merchant-feed.xml`. | ⚠ Confirmar cuenta y propietario. |
| **Cloudflare Worker** `escena-booking` | Guarda las citas del taller (`agendar`). Necesita un token de GitHub. | ⚠ `assets/js/booking-config.js` todavía tiene la dirección de ejemplo `TU-SUBDOMINIO.workers.dev`: **verificar si el agendador realmente está desplegado.** Pasos en `worker/README.md`. |
| **Token de GitHub de cada administrador** | El panel admin publica con un token personal de GitHub que cada persona pega al entrar. | Cada administrador debe crear **su propio** token (alcance `repo`, o fine-grained con *Contents: Read and write* sobre este repo). Nadie debe compartir el suyo. Ver sección 4. |

### Orden recomendado para la transferencia

1. Pasar el repositorio de GitHub a la cuenta del negocio.
2. En el repo nuevo, volver a crear los 3 secretos de Actions y confirmar que el despliegue corre (Actions → "Deploy to Hostinger" → *Run workflow*).
3. Actualizar el nombre del dueño en `admin.html` (`GH.owner`), `worker/wrangler.toml` y el token del Worker, si el agendador está en uso.
4. Cambiar la contraseña de FTP en Hostinger y actualizar el secreto `FTP_PASSWORD`.
5. Revocar los tokens de GitHub de la persona que sale.
6. Quitar a esa persona de `OAUTH_ALLOWED_EMAILS` / `OWNER_LEVEL_EMAILS` en `admin.html` y de "Test users" en Google Cloud.

## 3. Cómo se publica un cambio

```
Administrador en /admin  ──(API de GitHub)──►  commit en rama main
                                                   │
                                  GitHub Actions: "Deploy to Hostinger"
                                                   │
        1. tools/generate-feeds.py          (feeds de inventario)
        2. tools/generate-seo-pages.py      (páginas /categoria/* y /marca/*)
        3. tools/generate-merchant-feed.py  (feed de Google Shopping)
        4. Subida FTPS a Hostinger (solo archivos cambiados)
```

- Los cambios se ven en el sitio **~1 minuto** después de publicar.
- `.htaccess` define las URLs limpias (`/tienda` → `tienda.html`), la política de
  seguridad de contenido (CSP) y las cabeceras. **Cualquier recurso externo
  nuevo (otra fuente, otro script, otro iframe) hay que permitirlo ahí**, o el
  navegador lo bloqueará. (Un fallo de CSP ya dejó el editor en blanco una vez.)
- El despliegue **excluye** del sitio público `tools/**`, `worker/**`, los `*.md`
  y los archivos de datos internos (ver riesgo #1 en la sección 8).

## 4. Panel de administración (`/admin`)

Secciones: Resumen, Analíticas, Inventario (catálogo y fotos), Página
principal, **Editor visual**, Actividad (quién publicó qué) y Agenda.

- **Quién entra:** correos de la lista `OAUTH_ALLOWED_EMAILS` en `admin.html`.
  Además, "Página principal" solo se muestra a `OWNER_LEVEL_EMAILS`;
  el "Editor visual" lo usan todos los administradores. Para agregar o quitar personas hay que editar esas dos
  listas en `admin.html` **y** la lista de "Test users" en Google Cloud.
- **Esto es una restricción de interfaz, no de seguridad real:** quien tenga un
  token de GitHub con escritura puede cambiar el repo directamente. La
  seguridad real es *quién tiene permiso de escritura en el repo*.
- Cada publicación queda registrada con el correo de quien la hizo (en el
  mensaje del commit y en la pestaña Actividad).
- El catálogo vive en `assets/js/products-data.js`. Las fotos, en
  `assets/img/products/`. Las páginas de producto (`producto/*.html`) se crean
  desde `producto/_template.html`.

## 5. Editor visual (nuevo)

### Para el cliente — qué puede hacer

Admin → **Editor visual** → *Abrir editor visual*. Se abre a pantalla completa
sobre el sitio real. **Nada cambia en el sitio hasta pulsar "Publicar".**

- **Clic** en cualquier elemento para seleccionarlo; **doble clic** en un texto para escribir encima.
- Cambiar textos, enlaces, fotos (de la biblioteca o subiendo nuevas), fondos,
  colores, tipografías, tamaños, espaciado, bordes y sombras.
- **Diseño distinto por dispositivo:** escritorio, tablet y móvil (iconos arriba).
  Lo que se cambia en escritorio se hereda a los demás hasta que se cambie allí.
- Arrastrar y redimensionar; flechas del teclado para mover (Shift = 10 px).
- Subir/bajar, duplicar, ocultar o eliminar secciones. **Estructura** (panel
  izquierdo) lista las secciones de la página.
- **Agregar bloques:** título, párrafo, botón, imagen, cita, espacio, línea,
  sección, texto + imagen y banner oscuro.
- **Global:** cabecera y pie de página son iguales en todo el sitio; un cambio
  allí aplica a todas las páginas (aparece la etiqueta *Global*).
- **Plantillas:** en páginas de producto, categoría y marca se puede aplicar el
  cambio a **todas** las de ese tipo o solo a la actual (selector arriba).
- **Tema:** cambiar colores de marca para todo el sitio, y CSS propio (avanzado).
- **Pestaña Página:** título y descripción para Google (con vista previa),
  **crear páginas nuevas** (con cabecera y pie del sitio, mapa del sitio y, si se
  quiere, enlace en el menú) y descartar cambios.
- **Historial:** cada publicación es una versión que se puede restaurar.
  Deshacer/rehacer ilimitado mientras se edita; el borrador se autoguarda en el
  navegador y se puede recuperar si se cierra la pestaña.
- **Vista previa:** abre el sitio con los cambios sin publicar.
- Funciona en celular (panel inferior deslizable).

**Lo que el editor NO cambia:** nombre, precio, fotos y stock de productos (eso
es Inventario); el contenido automático (rejillas de productos, videos,
marcas), solo se puede mover, ocultar o cambiar su estilo.

### Para el desarrollador — cómo funciona

Las ediciones **no reescriben los HTML**. Se guardan como datos y un script las
aplica al cargar cada página. Por eso cualquier edición es reversible y un
error no puede dañar el marcado de una página.

| Archivo | Función |
|---|---|
| `assets/js/page-overrides-data.js` | **Los cambios publicados.** `window.ESCENA_PAGE_OVERRIDES = {...}`. Lo escribe el editor al publicar. No editar a mano salvo para restaurar (ver abajo). |
| `assets/js/page-overrides.js` | **Runtime público.** Se carga en todas las páginas (699), lee el archivo de datos y aplica los cambios. Expone `window.EscenaOverrides`. |
| `assets/js/site-editor.js` + `assets/css/site-editor.css` | **El editor.** Se cargan solo cuando un dueño abre la pestaña. No los carga el sitio público. |
| `tools/pagina-base.html` | Plantilla de las páginas nuevas (`{{TITLE}}`, `{{DESCRIPTION}}`, `{{SLUG}}`). Copia de la cabecera/pie de `protecciones.html`: si cambia el diseño de la cabecera, actualizarla. |
| `admin.html` | Solo contiene el lanzador; pasa al editor los helpers de GitHub (`ghGetFile`, `ghPutFile`, `ghPutWithRetry`, `ghFetch`). |

**Formato de los datos:** claves por página (`inicio`, `tienda`, `blog/…`),
`_global` (cabecera/pie), `_tpl:producto|categoria|marca|blog` (plantillas) y
`_theme` (variables CSS y CSS propio). Cada una tiene `el` (cambios por
elemento: `html`, `href`, `src`, `alt`, `style` por dispositivo `d/t/m`, `hide`)
y `ops` (insertar o mover bloques). El detalle está en la cabecera de
`assets/js/page-overrides.js`.

**IDs de elementos:** se calculan en el navegador (ancla = el `id` o
`data-edit-id` más cercano + posición). Si alguien cambia mucho el HTML de una
página, las ediciones que ya no encuentren su elemento quedan **"huérfanas"**:
no hacen nada y el editor las avisa y deja limpiarlas (pestaña Página).

**Interruptor de emergencia:** si una edición rompe una página, poner el
contenido de `assets/js/page-overrides-data.js` en
`window.ESCENA_PAGE_OVERRIDES = {};` y publicar. El sitio vuelve al HTML original
sin tocar nada más. (O restaurar una versión anterior desde Historial.)

**Las páginas generadas conservan el editor.** Verifiqué que
`tools/generate-seo-pages.py` parte de `tienda.html`, así que `/categoria/*` y
`/marca/*` heredan el script del runtime. Si se agrega un tipo nuevo de página,
hay que incluir `<script src="…/assets/js/page-overrides.js?v=2"></script>`
antes de `</body>` (si no, el editor no podrá abrirla).

**Seguridad del editor:** el contenido HTML que se guarda pasa por un
sanitizador (sin `<script>`, `<iframe>`, `on*=`, `javascript:`). Aun así, solo
las cuentas dueñas deben tener acceso al editor.

### Pruebas

No hay pruebas automáticas dentro del repositorio (el proyecto no tiene
`package.json`). Durante el desarrollo se probó con Playwright contra un
servidor local que replica las cabeceras de `.htaccess`: 63 comprobaciones de
editor (escritorio y iPhone) y las del runtime. Esos scripts no quedaron en el
repo; si se quieren conservar, habría que recrearlos.

## 6. Tienda de ropa

`ropa.html` es un catálogo real (camisetas, hoodies, gorras, gorros, chaquetas,
pantalones, medias) que usa el mismo catálogo que el resto de la tienda. Los
productos se suben desde Inventario con esas categorías. Está indexada por
Google (`index, follow`) y en `sitemap.xml`.

- El título y subtítulo de la página los lee de las claves `ropaTitle` y
  `ropaSub` de `assets/js/site-text.js`, pero **el panel todavía no tiene campos
  para ellas** (sí los tiene para `protecciones` y `skate`, ver la lista en
  `admin.html`). Mientras tanto se cambian con el Editor visual o editando ese
  archivo. Pendiente fácil para el próximo desarrollador: agregar los campos.
- `tenis.html` sigue con `noindex` y fuera del sitemap hasta tener productos;
  **quitar el `noindex` cuando los tenga** (ver `tools/README-SEO.md`).

## 7. Páginas y archivos generados — no editar a mano

| Se regenera en cada despliegue | Cómo cambiarlo |
|---|---|
| `categoria/*.html`, `marca/*.html`, `sitemap-landing.xml` | Textos: diccionario `CATS` en `tools/generate-seo-pages.py`. El contenido sale de la tienda y del catálogo. |
| `merchant-feed.xml` | `tools/generate-merchant-feed.py` |
| `assets/data/*` | Feeds de inventario; nunca van a git. |

Lo que **sí** se edita a mano: `tienda.html`, `index.html`, `protecciones.html`,
`taller.html`, páginas del Team (`team-*.html`), blog (`blog/`), etc. — o, de forma
más segura para el cliente, con el Editor visual.

Los riders del Team tienen una página cada uno (`team-<nombre>.html`) con foto y
video. Los videos grandes (más de 100 MB) **no caben por el navegador**: se
suben como adjunto de un *release* en borrador de GitHub y se descargan desde ahí
(un archivo pesa demasiado para la interfaz web del repo).

## 8. Riesgos y pendientes conocidos

1. **⚠ El repositorio es público y contiene datos internos.** Están versionados
   `assets/js/costs-data.js` (costos internos de productos),
   `assets/js/audit-log.js` (historial de ediciones por usuario) y
   `assets/js/bookings-data.js` (citas del taller). El despliegue los excluye del
   *sitio web*, pero **cualquiera puede leerlos en GitHub**. No revisé ni reproduzco
   su contenido. Recomendación: **volver el repositorio privado** (o sacar esos
   datos a otro lugar). Antes de hacerlo: cada administrador necesita un token
   con alcance `repo` completo (con `public_repo` el panel deja de publicar —
   el panel ya muestra un aviso), y revisar que el flujo de despliegue y
   Pages siga funcionando con repo privado.
2. **Tokens personales de GitHub.** El panel depende de ellos. Si expiran, el
   panel no publica. Quien salga del proyecto debe revocar el suyo.
3. **El agendador del taller** (`agendar`) puede no estar activo (ver tabla de
   la sección 2).
4. **El borrador del editor vive en el navegador** (localStorage). Si alguien edita
   desde dos equipos, cada uno tiene su propio borrador; al publicar, los
   cambios se fusionan por página/sección, pero **dos personas editando la
   misma página a la vez pueden pisarse**.
5. **El deploy sube solo archivos cambiados.** Si se borra un archivo del repo,
   el despliegue puede dejar la copia vieja en Hostinger. Borrar manualmente por
   FTP si hace falta.
6. **Páginas nuevas del editor** necesitan ~1 minuto para existir en el servidor;
   el editor espera y las abre cuando están.
7. Rama `claude/exciting-dirac-9u3hvr` (vieja): quedó con historia distinta a
   `main` y se puede borrar. No tiene nada que `main` no tenga.

## 9. Mantenimiento recurrente

- **Cada vez que se agregan productos nuevos:** usar Inventario (genera la
  página del producto y se regeneran categorías/marcas en el despliegue).
- **Cuando cambie el diseño de la cabecera/pie:** actualizar también
  `tools/pagina-base.html` (para páginas nuevas del editor).
- **Search Console / Merchant:** revisar indexación y el feed
  (`tools/README-SEO.md` tiene los pasos pendientes).
- **Revisar** que el workflow "Deploy to Hostinger" en la pestaña *Actions* esté
  en verde después de cada publicación importante.
- **Respaldo:** el historial de git es el respaldo de todo el sitio. Conviene
  tener una copia del repositorio (clonar o descargar un ZIP) y la del
  contenido de Hostinger de vez en cuando.

## 10. Otros documentos del repo

| Archivo | Tema |
|---|---|
| `tools/README.md` | Quitar fondo a fotos de productos. |
| `tools/README-SEO.md` | Estado del SEO y pendientes en Search Console. |
| `tools/README-WHATSAPP.md` | Medición de ventas por WhatsApp (Ref de pedido). |
| `worker/README.md` | Cómo desplegar el agendador (Cloudflare Worker). |
| `assets/js/page-overrides.js` (cabecera) | Formato exacto de datos del editor. |
