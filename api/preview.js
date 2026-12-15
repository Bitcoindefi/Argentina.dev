// Vista previa de una comunidad: devuelve la imagen para compartir (og:image)
// de su sitio. Solo responde por los sitios de esta lista; para sumar uno,
// agregá su clave acá y usala en index.html como /api/preview?c=<clave>.
const SITIOS = {
  aitinkerers: 'https://cordoba.aitinkerers.org/',
  larioja: 'https://nerdearla.com/en/blog/build-la-rioja-2026/',
  boyaca: 'https://boyaca-dev.org/',
  doctabuilders: 'https://doctabuilders.tech/',
  jovenesporelclima: 'https://jovenesporelclima.org.ar/',
  superteam: 'https://superteam.ar/',
  santafevalley: 'https://santafevalley.com.ar/',
  aitacos: 'https://aitacos.io/',
};

const UA = 'Mozilla/5.0 (compatible; ArgentinaDevPreview/1.0; +https://argentinadev.vercel.app)';
const MAX_HTML = 600_000;
const MAX_IMG = 3_000_000;
const UNA_SEMANA = 60 * 60 * 24 * 7;

const meta = (html, clave) => {
  const a = new RegExp(`<meta[^>]+(?:property|name)=["']${clave}["'][^>]*content=["']([^"']+)["']`, 'i').exec(html);
  if (a) return a[1];
  const b = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${clave}["']`, 'i').exec(html);
  return b ? b[1] : '';
};

// La dirección de la imagen la escribe un sitio de terceros: solo https y
// nunca una IP ni un nombre interno.
const esPublica = (u) =>
  u.protocol === 'https:' && u.hostname.includes('.') && !/^[\d.]+$/.test(u.hostname) && !u.hostname.includes(':') &&
  !/(^|\.)(localhost|local|internal)$/i.test(u.hostname);

const sinImagen = (res, motivo) => {
  res.setHeader('Cache-Control', 'public, s-maxage=3600');
  return res.status(404).json({ ok: false, error: motivo });
};

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }
  const clave = typeof req.query.c === 'string' ? req.query.c : '';
  const sitio = Object.hasOwn(SITIOS, clave) ? SITIOS[clave] : '';
  if (!sitio) return res.status(404).json({ ok: false, error: 'Comunidad desconocida' });

  try {
    const pagina = await fetch(sitio, {
      headers: { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'es-AR,es;q=0.9' },
      redirect: 'follow',
      signal: AbortSignal.timeout(7000),
    });
    if (!pagina.ok) return sinImagen(res, `El sitio respondió ${pagina.status}`);
    const html = (await pagina.text()).slice(0, MAX_HTML);
    const src = (meta(html, 'og:image') || meta(html, 'og:image:secure_url') || meta(html, 'twitter:image')).replace(/&amp;/g, '&');
    if (!src) return sinImagen(res, 'El sitio no tiene imagen para compartir');

    const url = new URL(src, pagina.url || sitio);
    if (!esPublica(url)) return sinImagen(res, 'Imagen no permitida');

    const img = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'image/*', Referer: sitio },
      redirect: 'follow',
      signal: AbortSignal.timeout(7000),
    });
    const tipo = (img.headers.get('content-type') || '').split(';')[0].trim();
    if (!img.ok || !/^image\/(jpeg|png|webp|avif|gif)$/.test(tipo)) return sinImagen(res, 'No se pudo leer la imagen');
    const datos = Buffer.from(await img.arrayBuffer());
    if (!datos.length || datos.length > MAX_IMG) return sinImagen(res, 'Imagen demasiado pesada');

    res.setHeader('Content-Type', tipo);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', `public, max-age=3600, s-maxage=${UNA_SEMANA}, stale-while-revalidate=${UNA_SEMANA * 4}`);
    return res.status(200).send(datos);
  } catch (e) {
    console.error('No se pudo armar la vista previa de', clave, e);
    return sinImagen(res, 'El sitio no respondió');
  }
}
