# Argentina.dev

La red que une a las comunidades .dev de todas las provincias argentinas.

**Sitio:** https://argentinadev.vercel.app

## Qué hay acá

| Archivo | Qué es |
|---|---|
| `index.html` | La landing completa (HTML, CSS y JS en un solo archivo) |
| `logos/` | Logos de las comunidades, en WebP redondo de 72 px |
| `api/sumar.js` | Función serverless del formulario "Sumá tu comunidad" |
| `logo.svg`, `favicon.svg` | Sol de Argentina.dev |

## Cómo sumar o corregir una comunidad

1. Agregá su tarjeta en `index.html`, dentro de la sección `#nodos`. Copiá el formato de una existente.
2. Si tiene logo, subilo a `logos/` como `.webp` cuadrado (72×72).
3. Abrí un pull request.

Para sumar un evento, agregá un `<li class="ev">` en la sección `#eventos`.

También se puede usar el formulario del sitio: https://argentinadev.vercel.app/#sumar

## Formulario

`api/sumar.js` guarda cada solicitud como JSON privado en Vercel Blob (`comunidades/`). Necesita la variable de entorno `BLOB_READ_WRITE_TOKEN`, que ya está configurada en el proyecto de Vercel. No la subas al repo.

## Desarrollo local

```bash
npm install
npx vercel dev
```
