import { put } from '@vercel/blob';

const PROVINCIAS = ['Buenos Aires','CABA','Catamarca','Chaco','Chubut','Córdoba','Corrientes','Entre Ríos','Formosa','Jujuy','La Pampa','La Rioja','Mendoza','Misiones','Neuquén','Río Negro','Salta','San Juan','San Luis','Santa Cruz','Santa Fe','Santiago del Estero','Tierra del Fuego','Tucumán'];
const TIPOS = ['dev', 'aliada', 'crear'];
const TAMANOS = ['', 'Menos de 50', '50 a 200', '200 a 500', '500 a 1.000', 'Más de 1.000'];

const limpio = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const esUrl = (v) => !v || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v);

// Aviso de solicitud nueva. Es opcional y nunca frena el formulario:
// - AVISO_WEBHOOK_URL: webhook de Discord o Slack.
// - RESEND_API_KEY + AVISO_EMAIL: mail por Resend (AVISO_REMITENTE para cambiar el remitente).
// El aviso solo lleva el nombre, el tipo y la provincia; los datos de contacto se ven en /admin.
async function avisar(d, host) {
  const que = { dev: 'Comunidad .dev', aliada: 'Comunidad aliada', crear: 'Quieren crear una .dev' }[d.tipo];
  const texto = `Nueva solicitud en Argentina.dev. ${que}: ${d.comunidad || 'sin nombre todavía'} (${d.provincia}). Mirala en https://${host}/admin`;
  const envios = [];
  const espera = () => AbortSignal.timeout(4000);
  if (process.env.AVISO_WEBHOOK_URL) {
    envios.push(fetch(process.env.AVISO_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: texto, text: texto, allowed_mentions: { parse: [] } }),
      signal: espera(),
    }));
  }
  if (process.env.RESEND_API_KEY && process.env.AVISO_EMAIL) {
    envios.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.AVISO_REMITENTE || 'Argentina.dev <onboarding@resend.dev>',
        to: [process.env.AVISO_EMAIL],
        subject: `Nueva solicitud: ${d.comunidad || d.provincia}`,
        text: texto,
      }),
      signal: espera(),
    }));
  }
  const r = await Promise.allSettled(envios);
  r.forEach((x) => { if (x.status === 'rejected' || (x.value && !x.value.ok)) console.error('No salió un aviso', x.reason || x.value.status); });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};

  // Trampa para bots: campo oculto que una persona deja vacío
  if (limpio(b.empresa)) return res.status(200).json({ ok: true });

  const d = {
    tipo: limpio(b.tipo, 10),
    comunidad: limpio(b.comunidad, 80),
    provincia: limpio(b.provincia, 40),
    ciudad: limpio(b.ciudad, 80),
    sitio: limpio(b.sitio, 200),
    instagram: limpio(b.instagram, 80),
    redes: limpio(b.redes, 300),
    miembros: limpio(b.miembros, 20),
    descripcion: limpio(b.descripcion, 600),
    contacto: limpio(b.contacto, 80),
    email: limpio(b.email, 120),
    telefono: limpio(b.telefono, 40),
    publicar: b.publicar === true || b.publicar === 'on',
  };

  const errores = [];
  if (!TIPOS.includes(d.tipo)) errores.push('tipo');
  if (d.tipo !== 'crear' && d.comunidad.length < 2) errores.push('comunidad');
  if (!PROVINCIAS.includes(d.provincia)) errores.push('provincia');
  if (d.contacto.length < 2) errores.push('contacto');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errores.push('email');
  if (!esUrl(d.sitio)) errores.push('sitio');
  if (!TAMANOS.includes(d.miembros)) errores.push('miembros');
  if (d.descripcion.length < 10) errores.push('descripcion');
  if (errores.length) return res.status(400).json({ ok: false, errores });

  const fecha = new Date().toISOString();
  const slug = (d.comunidad || 'nueva-' + d.provincia).toLowerCase().normalize('NFD')
    .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'comunidad';

  try {
    await put(`comunidades/${fecha.slice(0, 10)}-${slug}.json`, JSON.stringify({ ...d, fecha }, null, 2), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: true,
    });
    try { await avisar(d, req.headers.host || 'argentinadev.vercel.app'); } catch (e) { console.error('No salió el aviso', e); }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('No se pudo guardar la solicitud', e);
    return res.status(500).json({ ok: false, error: 'No pudimos guardar la solicitud' });
  }
}
