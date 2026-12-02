// Lista las solicitudes del formulario para la página /admin.
// Solo responde con la clave de ADMIN_PASSWORD (variable de entorno en Vercel,
// de 12 caracteres o más). Sin esa variable, la página queda cerrada.
import { list, get } from '@vercel/blob';
import { createHash, timingSafeEqual } from 'node:crypto';

const MAX = 200;
const huella = (v) => createHash('sha256').update(String(v)).digest();
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }
  const clave = process.env.ADMIN_PASSWORD || '';
  if (clave.length < 12) return res.status(503).json({ ok: false, error: 'sin_configurar' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const dada = b && typeof b.clave === 'string' ? b.clave : '';
  if (!dada || !timingSafeEqual(huella(dada), huella(clave))) {
    await esperar(700); // frena los intentos de adivinar la clave
    return res.status(401).json({ ok: false, error: 'clave' });
  }

  try {
    const todas = [];
    let cursor;
    do {
      const r = await list({ prefix: 'comunidades/', limit: 1000, cursor });
      todas.push(...r.blobs);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor && todas.length < 5000);
    todas.sort((x, y) => new Date(y.uploadedAt) - new Date(x.uploadedAt));

    const leidas = await Promise.all(todas.slice(0, MAX).map(async (blob) => {
      try {
        const r = await get(blob.pathname, { access: 'private', useCache: false });
        if (!r || !r.stream) return null;
        const d = JSON.parse(await new Response(r.stream).text());
        return { ...d, id: blob.pathname, fecha: d.fecha || new Date(blob.uploadedAt).toISOString() };
      } catch (e) {
        console.error('No se pudo leer', blob.pathname, e);
        return null;
      }
    }));
    const solicitudes = leidas.filter(Boolean);
    return res.status(200).json({ ok: true, total: todas.length, ilegibles: Math.min(todas.length, MAX) - solicitudes.length, solicitudes });
  } catch (e) {
    console.error('No se pudieron listar las solicitudes', e);
    return res.status(500).json({ ok: false, error: 'lectura' });
  }
}
