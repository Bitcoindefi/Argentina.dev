# Argentina.dev

La red que une a las comunidades .dev de todas las provincias argentinas.

**Sitio:** https://argentinadev.vercel.app

## Qué hay acá

| Archivo | Qué es |
|---|---|
| `index.html` | La landing completa (HTML, CSS y JS en un solo archivo) |
| `logos/` | Logos de las comunidades, en WebP redondo de 72 px |
| `previews/` | Vista previa del sitio de cada comunidad, en JPG de 800×420 |
| `media/` | Video del hero (`argentina-dev.mp4`, 720×1280) y su imagen de portada |
| `og.jpg` | Imagen que se muestra al compartir el link (1200×630) |
| `robots.txt`, `sitemap.xml` | Para buscadores. Si cambia el dominio, actualizalo acá y en las etiquetas `canonical` y `og:` de `index.html` |
| `apple-touch-icon.png` | Ícono al guardar el sitio en la pantalla de inicio |
| `api/sumar.js` | Función serverless del formulario "Sumá tu comunidad" |
| `admin/index.html` | Panel `/admin` para leer las solicitudes del formulario. Pide clave |
| `api/solicitudes.js` | Entrega las solicitudes al panel, solo con la clave correcta |
| `api/eventos.js` | Lee solo los próximos eventos del sitio de cada comunidad (datos schema.org y links a Luma), con caché de 3 horas |
| `api/preview.js` | Vista previa automática de una comunidad: sirve la imagen para compartir de su sitio, con caché de una semana |
| `logo.svg`, `favicon.svg` | Sol de Argentina.dev |

## Cómo sumar o corregir una comunidad

1. Agregá su ficha (`<article class="com" id="c-...">`) en `index.html`, dentro de la sección `#comunidades`. Copiá el formato de una existente.
2. Si tiene logo, subilo a `logos/` como `.webp` cuadrado (72×72).
3. Si tiene sitio, subí una captura de su portada a `previews/` como `.jpg` de 800×420. Otra opción, sin captura: agregá su sitio a la lista `SITIOS` de `api/preview.js` y usá `/api/preview?c=<clave>` como imagen, con el atributo `data-auto`. Si no tiene sitio, va en la lista (`<ul class="lista">`) que está debajo de las fichas.
4. Encendé su provincia en el mapa del inicio (`<svg class="mapa">`): en el `<a class="nodo falta">` de esa provincia cambiá `falta` por `dev` (o `aliada`), poné `href="#c-..."` y quitá `data-prov`. Copiá los círculos de una provincia que ya esté encendida. Si conecta con otra provincia, agregá una `<line class="arista">`.
5. Actualizá los números de la leyenda (`.leyenda`) y quitá la provincia de los botones de `#sumar`.
6. Abrí un pull request.

Para anunciar un evento a mano, copiá un `<article class="prox">` dentro de `#proximos` y cambiá la fecha visible, `data-fin` (AAAA-MM-DD) y `data-donde` (comunidad y ciudad). Cuando pasa esa fecha, el evento baja solo a la lista `.agenda` de eventos que ya pasaron. Para sumar directo un evento pasado, agregá un `<li>` en `.agenda`. En `mapa/globo.js` cada evento lleva `i` (AAAA-MM-DD): se marca como próximo solo mientras esa fecha no pasó.

También se puede usar el formulario del sitio: https://argentinadev.vercel.app/#sumar

## Formulario

`api/sumar.js` guarda cada solicitud como JSON privado en Vercel Blob (`comunidades/`). Necesita la variable de entorno `BLOB_READ_WRITE_TOKEN`, que ya está configurada en el proyecto de Vercel. No la subas al repo.

## Eventos automáticos

`/api/eventos` abre el sitio de cada comunidad de la lista `FUENTES` (en `api/eventos.js`), toma los eventos que publica con datos estructurados y sigue sus links a Luma. Devuelve solo los que vienen. La página los muestra en "Eventos de la red", en la ficha de cada comunidad y en el mapa 3D.

- Para que una comunidad aparezca sola, alcanza con que publique en su sitio el link a sus eventos de Luma (o datos `schema.org/Event`). Después agregala a `FUENTES` con el mismo `id` de su ficha.
- `/api/eventos?diag=1` muestra qué se encontró en cada fuente. Sirve para ver por qué una comunidad no trae nada.
- Los eventos cargados a mano en `#proximos` siguen funcionando como respaldo. Si el mismo evento llega solo, se muestra una sola vez.
- Hoy no traen eventos por esta vía los sitios que no publican links a Luma ni datos estructurados, ni los grupos de Meetup.

## Panel de solicitudes (/admin)

https://argentinadev.vercel.app/admin muestra lo que llega por el formulario: comunidad, provincia, descripción y datos de contacto, con las nuevas marcadas desde la última visita.

Para habilitarlo, agregá en Vercel (Settings → Environment Variables) la variable `ADMIN_PASSWORD` con una clave de 12 caracteres o más y volvé a desplegar. Sin esa variable el panel queda cerrado. No la subas al repo ni la compartas por chat.

### Avisos de solicitud nueva (opcional)

`api/sumar.js` puede avisar cada vez que entra una solicitud. El aviso lleva solo el nombre, el tipo y la provincia; el resto se ve en `/admin`.

| Variable | Para qué |
|---|---|
| `AVISO_WEBHOOK_URL` | Webhook de Discord o Slack donde cae el aviso |
| `RESEND_API_KEY` + `AVISO_EMAIL` | Aviso por mail con [Resend](https://resend.com) a esa dirección |
| `AVISO_REMITENTE` | Remitente del mail, si verificaste un dominio en Resend |

## Desarrollo local

```bash
npm install
npx vercel dev
```

## Branding

`brand/` tiene el sol dorado y las nubes del hero. El cielo animado está hecho con three.js (cargado desde jsDelivr) dentro de `index.html`: nubes en capas con parallax, rayos del sol que se mecen y relieve 2.5D que sigue al mouse. Si WebGL no está disponible, se ve una versión estática con el mismo cielo.
