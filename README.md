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
| `api/preview.js` | Vista previa automática de una comunidad: sirve la imagen para compartir de su sitio, con caché de una semana |
| `logo.svg`, `favicon.svg` | Sol de Argentina.dev |

## Cómo sumar o corregir una comunidad

1. Agregá su tarjeta (`<article class="com">`) en `index.html`, dentro de la sección `#comunidades`. Copiá el formato de una existente.
2. Si tiene logo, subilo a `logos/` como `.webp` cuadrado (72×72).
3. Si tiene sitio, subí una captura de su portada a `previews/` como `.jpg` de 800×420. Otra opción, sin captura: agregá su sitio a la lista `SITIOS` de `api/preview.js` y usá `/api/preview?c=<clave>` como imagen, con el atributo `data-auto`. Si no tiene, copiá una tarjeta con "Sitio en camino".
4. Actualizá las cifras de la lista `.cifras`, arriba de todo.
5. Abrí un pull request.

Para sumar un evento que ya pasó, agregá un `<li class="ev">` en la sección `#eventos`. El próximo evento va en el `<article class="prox">`: cambiá la fecha visible y `data-fin` (AAAA-MM-DD). Cuando pasa esa fecha, la tarjeta deja de anunciarse como próxima sola.

También se puede usar el formulario del sitio: https://argentinadev.vercel.app/#sumar

## Formulario

`api/sumar.js` guarda cada solicitud como JSON privado en Vercel Blob (`comunidades/`). Necesita la variable de entorno `BLOB_READ_WRITE_TOKEN`, que ya está configurada en el proyecto de Vercel. No la subas al repo.

## Desarrollo local

```bash
npm install
npx vercel dev
```
