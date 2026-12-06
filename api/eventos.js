// Próximos eventos de la red, leídos solos de los sitios de cada comunidad.
// Para cada comunidad de FUENTES se abre su página, se toman los eventos que publica
// (datos estructurados schema.org o calendario de Luma) y se siguen sus links a Luma.
// Vercel guarda la respuesta 3 horas, así que los sitios se consultan pocas veces al día.
// /api/eventos?diag=1 muestra qué se encontró en cada fuente, para revisar una que no trae nada.

// id: el mismo de la ficha en index.html (id="c-<id>") y de COMS en mapa/globo.js.
// cal: true cuando la dirección es un calendario de Luma de la propia comunidad.
const FUENTES = [
  { id: 'salta', n: 'SaltaDev', lugar: 'Salta', urls: ['https://salta.dev/'] },
  { id: 'jujuy', n: 'JujuyDev', lugar: 'Jujuy', urls: ['https://jujuy.dev.ar/', { u: 'https://luma.com/jujuydev', cal: true }] },
  { id: 'pcn', n: 'programaConNosotros', lugar: 'Tucumán', urls: ['https://programaconnosotros.com/'] },
  { id: 'formosa', n: 'Formosa.dev', lugar: 'Formosa', urls: ['https://formosa.dev.ar/'] },
  { id: 'corrientes', n: 'Corrientes Dev', lugar: 'Corrientes', urls: ['https://corrientes.dev.ar/'] },
  { id: 'misiones', n: 'Misiones Dev', lugar: 'Misiones', urls: ['https://misiones.dev.ar/'] },
  { id: 'iguazu', n: 'IguazúDev', lugar: 'Puerto Iguazú', urls: ['https://www.iguazu.dev/'] },
  { id: 'mardelplata', n: 'Mar del Plata Dev', lugar: 'Mar del Plata', urls: ['https://mardelplata.dev.ar/'] },
  { id: 'cuyo', n: 'CuyoConnect', lugar: 'Mendoza', urls: ['https://cuyoconnect.com/'] },
  { id: 'doctabuilders', n: 'doctabuilders', lugar: 'Córdoba', urls: ['https://doctabuilders.tech/'] },
  { id: 'superteam', n: 'Superteam Argentina', lugar: 'Buenos Aires', urls: ['https://superteam.ar/', { u: 'https://luma.com/superteamar', cal: true }] },
  { id: 'aitinkerers', n: 'AI Tinkerers Córdoba', lugar: 'Córdoba', urls: ['https://cordoba.aitinkerers.org/'] },
  { id: 'devros', n: 'Dev Ros', lugar: 'Rosario', urls: ['https://www.meetup.com/es-ES/DevRos/events/'] },
  { id: 'devopsmza', n: 'devs & dev-ops Mendoza', lugar: 'Mendoza', urls: ['https://www.meetup.com/es/dev-dev-ops-Mendoza/events/'] },
];

const UA = 'Mozilla/5.0 (compatible; ArgentinaDevEventos/1.0; +https://argentinadev.vercel.app)';
const MAX_HTML = 1_500_000;
const MAX_LUMA = 20; // links a Luma que se siguen por comunidad
const TRES_HORAS = 60 * 60 * 3;
const NO_EVENTO = /^(signin|signup|discover|home|create|pricing|explore|calendar|user|u|login|help|about|terms|privacy|ios|android|app)$/i;

async function bajar(url) {
  const r = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'es-AR,es;q=0.9' },
    redirect: 'follow',
    signal: AbortSignal.timeout(7000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.text()).slice(0, MAX_HTML);
}

const texto = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 160) : '');
const fecha = (v) => { const d = new Date(v); return typeof v === 'string' && !isNaN(d) ? d.toISOString() : ''; };

function lugarDe(loc) {
  const l = Array.isArray(loc) ? loc[0] : loc;
  if (!l) return '';
  if (typeof l === 'string') return texto(l);
  if (/Virtual/i.test(String(l['@type'] || ''))) return 'Online';
  const a = l.address;
  return texto(l.name) || (typeof a === 'string' ? texto(a) : texto(a && (a.addressLocality || a.streetAddress))) || '';
}

// Eventos en datos estructurados (schema.org Event y sus variantes).
function deJsonLd(html, base) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; try { j = JSON.parse(m[1]); } catch { continue; }
    const cola = [j];
    for (let i = 0; i < cola.length && i < 400; i++) {
      const o = cola[i];
      if (Array.isArray(o)) { cola.push(...o); continue; }
      if (!o || typeof o !== 'object') continue;
      if (o['@graph']) cola.push(o['@graph']);
      if (o.itemListElement) cola.push(o.itemListElement);
      if (o.item) cola.push(o.item);
      if (/Event$/.test([].concat(o['@type'] || []).join(' ')) && texto(o.name) && fecha(o.startDate)) {
        let u = ''; try { u = new URL(typeof o.url === 'string' && o.url ? o.url : base, base).href; } catch { u = base; }
        out.push({ t: texto(o.name), i: fecha(o.startDate), f: fecha(o.endDate), l: lugarDe(o.location), u });
      }
    }
  }
  return out;
}

// Eventos dentro de los datos de una página de Luma (calendario o evento).
function deLuma(html) {
  const m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!m) return [];
  let j; try { j = JSON.parse(m[1]); } catch { return []; }
  const out = [], cola = [j];
  for (let i = 0; i < cola.length && i < 20000; i++) {
    const o = cola[i];
    if (!o || typeof o !== 'object') continue;
    if (!Array.isArray(o) && typeof o.start_at === 'string' && texto(o.name) && typeof o.url === 'string' && fecha(o.start_at)) {
      const g = o.geo_address_info || {};
      const slug = o.url.replace(/^https?:\/\/[^/]+\//, '').replace(/^\//, '');
      out.push({ t: texto(o.name), i: fecha(o.start_at), f: fecha(o.end_at), slug,
        l: o.location_type === 'online' ? 'Online' : texto(g.city_state || g.city || g.address || ''), u: `https://luma.com/${slug}` });
    }
    for (const v of Array.isArray(o) ? o : Object.values(o)) if (v && typeof v === 'object') cola.push(v);
  }
  return out;
}

function linksLuma(html) {
  const s = new Set();
  for (const m of html.matchAll(/https?:\/\/(?:www\.)?(?:lu\.ma|luma\.com)\/([A-Za-z0-9][A-Za-z0-9_-]{2,40})(?=["'?#\s<)\\]|$)/g)) {
    if (!NO_EVENTO.test(m[1])) s.add(m[1]);
  }
  return [...s];
}

async function leerFuente(fuente) {
  const hallados = [], diag = [], slugs = new Set(), calendarios = new Set();
  await Promise.all(fuente.urls.map(async (x) => {
    const url = typeof x === 'string' ? x : x.u;
    const esLuma = /\/\/(lu\.ma|luma\.com)\//.test(url);
    if (esLuma) calendarios.add(url.split('/').pop());
    try {
      const html = await bajar(url);
      const ld = deJsonLd(html, url), lu = esLuma ? deLuma(html) : [], links = esLuma ? [] : linksLuma(html);
      hallados.push(...ld, ...lu);
      links.forEach((s) => slugs.add(s));
      diag.push({ url, ok: true, kb: Math.round(html.length / 1024), jsonld: ld.length, luma: lu.length, linksLuma: links.length });
    } catch (e) { diag.push({ url, ok: false, error: String(e.message || e).slice(0, 80) }); }
  }));
  // Segundo paso: cada link a Luma que la comunidad publica en su sitio.
  const seguir = [...slugs].filter((s) => !calendarios.has(s)).slice(0, MAX_LUMA);
  await Promise.all(seguir.map(async (slug) => {
    const url = `https://luma.com/${slug}`;
    try {
      const html = await bajar(url);
      const ld = deJsonLd(html, url);
      const todos = deLuma(html);
      const propio = todos.filter((e) => e.slug === slug);
      // Si no es un evento sino un calendario, valen todos sus eventos.
      const lu = ld.length ? [] : (propio.length ? propio : todos);
      hallados.push(...ld.map((e) => ({ ...e, u: url })), ...lu);
      diag.push({ url, ok: true, jsonld: ld.length, luma: lu.length });
    } catch (e) { diag.push({ url, ok: false, error: String(e.message || e).slice(0, 80) }); }
  }));
  return { hallados, diag };
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }
  const conDiag = req.query && req.query.diag === '1';
  const ahora = Date.now(), desde = ahora - 3 * 3600e3, hasta = ahora + 400 * 86400e3;
  const fuentes = await Promise.all(FUENTES.map(async (f) => ({ f, ...(await leerFuente(f)) })));

  const vistos = new Set(), eventos = [];
  for (const { f, hallados } of fuentes) {
    for (const e of hallados) {
      const t = Date.parse(e.i);
      if (!(t >= desde && t <= hasta)) continue;
      const clave = `${f.id}|${e.t.toLowerCase()}|${e.i.slice(0, 10)}`;
      if (vistos.has(clave) || vistos.has(e.u + e.i)) continue;
      vistos.add(clave); vistos.add(e.u + e.i);
      eventos.push({ c: f.id, cn: f.n, t: e.t, i: e.i, f: e.f || null, l: e.l || f.lugar, u: e.u });
    }
  }
  eventos.sort((a, b) => a.i.localeCompare(b.i));

  res.setHeader('Cache-Control', conDiag ? 'no-store' : `public, max-age=600, s-maxage=${TRES_HORAS}, stale-while-revalidate=${TRES_HORAS * 8}`);
  const cuerpo = { ok: true, actualizado: new Date(ahora).toISOString(), eventos };
  if (conDiag) cuerpo.fuentes = fuentes.map(({ f, hallados, diag }) => ({ id: f.id, hallados: hallados.length, paginas: diag }));
  return res.status(200).json(cuerpo);
}
