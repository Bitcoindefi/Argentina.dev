// Mapa 3D de la red: globo con imagen satelital, provincias y un pin por comunidad.
// Tocá un pin y el globo vuela hasta ahí; el panel muestra qué está haciendo esa comunidad.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ---------- Datos ----------
// tipo: dev | aliada | hermana. ev: eventos { i: fecha AAAA-MM-DD, f: fecha para mostrar, t: título, u: link }. Si "i" es hoy o más adelante, se marca solo como próximo.
const COMS = [
  { id: 'salta', n: 'SaltaDev', tipo: 'dev', prov: 'Salta', ciudad: 'Salta', lat: -24.78, lon: -65.42, logo: '/logos/salta.webp',
    d: 'Más de 1.000 miembros. Organizó PunaTech 2026, con ideathon y hackatón en Salta.',
    l: [['salta.dev', 'https://salta.dev'], ['Instagram', 'https://salta.dev/instagram/']],
    ev: [{ f: '28 y 29 may 2026', t: 'PunaTech 2026: ideathon y hackatón', u: 'https://luma.com/axubi8h9' },
         { f: '15 al 17 may 2026', t: 'Hackatón institucional de Avalanche LATAM', u: 'https://luma.com/to00mljr' }] },
  { id: 'jujuy', n: 'JujuyDev', tipo: 'dev', prov: 'Jujuy', ciudad: 'San Salvador de Jujuy', lat: -24.19, lon: -65.30, logo: '/logos/jujuy.webp',
    d: 'Más de 600 devs. Hizo un hackatón de Cursor a bordo del Tren Solar.',
    l: [['jujuy.dev.ar', 'https://jujuy.dev.ar'], ['Instagram', 'https://www.instagram.com/jujuy.dev/'], ['Luma', 'https://luma.com/jujuydev']],
    ev: [{ f: '22 nov 2026', t: 'Hackatón de Cursor a bordo del Tren Solar', u: 'https://jujuy.dev.ar' },
         { f: '3 sep 2026', t: 'Primer meetup: 51 personas en Fundación CIDEJ', u: 'https://jujuy.dev.ar' }] },
  { id: 'pcn', n: 'programaConNosotros', tipo: 'aliada', prov: 'Tucumán', ciudad: 'San Miguel de Tucumán', lat: -26.81, lon: -65.22, logo: '/logos/pcn.webp',
    d: 'Más de 500 miembros, 50 charlas y 20 eventos desde 2020.',
    l: [['programaconnosotros.com', 'https://programaconnosotros.com'], ['Instagram', 'https://www.instagram.com/programaconnosotros/']], ev: [] },
  { id: 'formosa', n: 'Formosa.dev', tipo: 'dev', prov: 'Formosa', ciudad: 'Formosa', lat: -26.18, lon: -58.18, logo: '/logos/formosa.webp',
    d: 'Meetups, mentorías y proyectos open source en Formosa capital.',
    l: [['formosa.dev.ar', 'https://formosa.dev.ar'], ['Instagram', 'https://www.instagram.com/formosa.dev.ar/']],
    ev: [{ f: '30 oct 2026', t: 'Meta Meetup: agentes de IA y APIs', u: 'https://formosa.dev.ar' },
         { f: '3 oct 2026', t: 'Hackatón Superteam: Road to Colosseum', u: 'https://formosa.dev.ar' }] },
  { id: 'corrientes', n: 'Corrientes Dev', tipo: 'dev', prov: 'Corrientes', ciudad: 'Corrientes', lat: -27.47, lon: -58.83, logo: '/logos/corrientes.webp',
    d: 'Meetups gratuitos y NEA TECH, con sede en el Parque Tecnológico.',
    l: [['corrientes.dev.ar', 'https://corrientes.dev.ar'], ['Instagram', 'https://instagram.com/corrientesdev']],
    ev: [{ f: '27 nov 2026', t: 'Cursor Meetup', u: 'https://corrientes.dev.ar' },
         { f: '15 al 17 oct 2026', t: 'NEA TECH: charlas, talleres y ronda de negocios', u: 'https://corrientes.dev.ar' },
         { f: '16 sep 2026', t: 'Grok Bot Meetup: 127 personas', u: 'https://corrientes.dev.ar' }] },
  { id: 'chaco', n: 'ChacoDev', tipo: 'dev', prov: 'Chaco', ciudad: 'Resistencia', lat: -27.45, lon: -58.99, logo: '/logos/chaco.webp',
    d: 'La comunidad dev de Chaco.', l: [['Instagram @chaco.dev', 'https://www.instagram.com/chaco.dev/']], ev: [] },
  { id: 'misiones', n: 'Misiones Dev', tipo: 'dev', prov: 'Misiones', ciudad: 'Posadas', lat: -27.37, lon: -55.90, logo: '/logos/misiones.webp',
    d: 'La comunidad tecnológica de la provincia: devs, estudiantes, diseñadores y emprendedores.',
    l: [['misiones.dev.ar', 'https://misiones.dev.ar']], ev: [] },
  { id: 'iguazu', n: 'IguazúDev', tipo: 'dev', prov: 'Misiones', ciudad: 'Puerto Iguazú', lat: -25.60, lon: -54.58, logo: '/logos/iguazu.webp',
    d: 'Código, comunidad y oportunidades desde Puerto Iguazú.',
    l: [['iguazu.dev', 'https://iguazu.dev'], ['Instagram', 'https://www.instagram.com/iguazudev/']], ev: [] },
  { id: 'mardelplata', n: 'Mar del Plata Dev', tipo: 'dev', prov: 'Buenos Aires', ciudad: 'Mar del Plata', lat: -38.00, lon: -57.55, logo: '/logos/mardelplata.webp',
    d: 'El club tech de la costa atlántica: cerca de 700 personas.',
    l: [['mardelplata.dev.ar', 'https://mardelplata.dev.ar']],
    ev: [{ i: '2026-12-19', f: '19 dic 2026', t: 'Happy Hour de fin de año', u: 'https://luma.com/dcnmv5a2' }] },
  { id: 'cuyo', n: 'CuyoConnect', tipo: 'aliada', prov: 'Mendoza', ciudad: 'Mendoza', lat: -32.89, lon: -68.85, logo: '/logos/cuyo.webp',
    d: 'Eventos, hackatones y meetups en Mendoza para toda la región de Cuyo.',
    l: [['cuyoconnect.com', 'https://cuyoconnect.com'], ['Instagram', 'https://www.instagram.com/cuyoconnect/']], ev: [] },
  { id: 'cordoba', n: 'CórdobaDev', tipo: 'dev', prov: 'Córdoba', ciudad: 'Córdoba', lat: -31.42, lon: -64.19,
    d: 'La comunidad dev de Córdoba. Su sitio está en camino.', l: [], ev: [] },
  { id: 'neuquen', n: 'NeuquénDev', tipo: 'dev', prov: 'Neuquén', ciudad: 'Neuquén', lat: -38.95, lon: -68.06,
    d: 'La comunidad dev de Neuquén y la Patagonia norte. Su sitio está en camino.', l: [], ev: [] },

  { id: 'doctabuilders', n: 'doctabuilders', tipo: 'aliada', prov: 'Córdoba', ciudad: 'Córdoba', lat: -31.41, lon: -64.20,
    d: 'La comunidad de builders de Córdoba: builders, founders y empresas mostrando lo que construyen.',
    l: [['doctabuilders.tech', 'https://doctabuilders.tech'], ['Instagram', 'https://www.instagram.com/doctabuilders'], ['Discord', 'https://discord.gg/aay5Uz86kT']],
    ev: [{ i: '2026-12-03', f: '3 dic 2026', t: 'Cimientos: el primer encuentro', u: 'https://doctabuilders.tech' }] },
  { id: 'jovenesporelclima', n: 'Jóvenes por el Clima', tipo: 'aliada', prov: 'CABA', ciudad: 'Buenos Aires', lat: -34.61, lon: -58.38,
    d: 'Movimiento climático juvenil nacido en Argentina en 2019. Trabaja en educación, comunicación, organización comunitaria e incidencia política.',
    l: [['jovenesporelclima.org.ar', 'https://jovenesporelclima.org.ar/'], ['Instagram', 'https://www.instagram.com/jovenesporelclimarg']], ev: [] },
  { id: 'frontier', n: 'Frontier', tipo: 'aliada', prov: 'CABA', ciudad: 'Buenos Aires', lat: -34.59, lon: -58.46, logo: '/logos/frontier.webp',
    d: 'Comunidad y ecosistema de IA en Argentina. Organiza Sessions, con charlas, demos en vivo y networking, y Frontier Hub, tardes de coworking.',
    l: [['frontierargentina.com', 'https://frontierargentina.com'], ['Instagram', 'https://www.instagram.com/frontierargentina/'], ['X', 'https://x.com/frontierar'], ['Eventos en Luma', 'https://luma.com/frontierargentina']],
    ev: [{ i: '2026-12-18', f: '18 dic 2026', t: 'Frontier Hub #01 End of Year', u: 'https://luma.com/0ks8zn1o' }] },
  { id: 'aitacos', n: 'AI Tacos', tipo: 'aliada', prov: 'CABA', ciudad: 'Buenos Aires', lat: -34.58, lon: -58.42,
    d: 'Meetups informales para quienes construyen con IA: founders muestran sus productos en vivo, con tacos de por medio. Nació en Toronto, pasó por San Francisco y ya tiene edición en Buenos Aires.',
    l: [['aitacos.io', 'https://aitacos.io'], ['Eventos en Luma', 'https://luma.com/aitacos'], ['LinkedIn', 'https://linkedin.com/company/aitacos']],
    ev: [{ i: '2026-12-15', f: '15 dic 2026', t: 'AI Tacos Tuesday: meetup de IA en Palermo', u: 'https://luma.com/lx30vcma' }] },
  { id: 'humasynk', n: 'HumaSynk', tipo: 'aliada', prov: 'Brasil', ciudad: 'São Paulo', lat: -23.62, lon: -46.72,
    d: "Plataforma brasileña que conecta comunidades de builders y developers con empresas e inversores. Impulsa DevConverge LATAM y AI Conf'Roll en São Paulo.",
    l: [['humasynk.com', 'https://www.humasynk.com/']], ev: [] },
  { id: 'superteam', n: 'Superteam Argentina', tipo: 'aliada', prov: 'CABA', ciudad: 'Buenos Aires', lat: -34.545, lon: -58.445,
    d: 'La casa de quienes construyen sobre Solana en Argentina. Conecta a founders, builders y equipos con oportunidades y financiamiento de ese ecosistema.',
    l: [['superteam.ar', 'https://superteam.ar/'], ['Instagram', 'https://instagram.com/superteamar'], ['Eventos en Luma', 'https://luma.com/superteamar']], ev: [] },
  { id: 'buidlers', n: 'Buidlers.tech', tipo: 'aliada', prov: 'CABA', ciudad: 'Buenos Aires', lat: -34.60, lon: -58.52, logo: '/logos/buidlers.webp',
    d: 'Comunidad web3 de Argentina, sin fines de lucro, gratis y abierta. Une a builders, proyectos y partners con matchmaking, workshops, mentorías y visibilidad.',
    l: [['buidlers.tech', 'https://www.buidlers.tech/'], ['X', 'https://x.com/buidlerstech']], ev: [] },
  { id: 'team1', n: 'Team1 Argentina', tipo: 'aliada', prov: 'CABA', ciudad: 'Buenos Aires', lat: -34.66, lon: -58.47,
    d: 'Capítulo argentino de Avalanche Team1, el programa global de comunidad de Avalanche: meetups, talleres y apoyo a quienes construyen en ese ecosistema.',
    l: [['Avalanche Team1', 'https://community.avax.network']], ev: [] },
  { id: 'aitinkerers', n: 'AI Tinkerers Córdoba', tipo: 'aliada', prov: 'Córdoba', ciudad: 'Córdoba', lat: -31.40, lon: -64.17,
    d: 'Meetups prácticos de IA con demos en vivo.', l: [['cordoba.aitinkerers.org', 'https://cordoba.aitinkerers.org']], ev: [] },
  { id: 'codear', n: 'CoDeAr', tipo: 'aliada', prov: 'Córdoba', ciudad: 'Córdoba', lat: -31.44, lon: -64.21,
    d: 'Comunidad de Desarrolladores de Argentina, con sede en Córdoba desde 2019.', l: [['codear.org', 'https://codear.org']], ev: [] },
  { id: 'larioja', n: 'Build La Rioja', tipo: 'aliada', prov: 'La Rioja', ciudad: 'La Rioja', lat: -29.41, lon: -66.86,
    d: 'Jornadas para construir soluciones a problemas reales de La Rioja.', l: [['Nota en Nerdearla', 'https://nerdearla.com/en/blog/build-la-rioja-2026/']], ev: [] },
  { id: 'devros', n: 'Dev Ros', tipo: 'aliada', prov: 'Santa Fe', ciudad: 'Rosario', lat: -32.94, lon: -60.65,
    d: 'Devs de Rosario: todas las tecnologías en un mismo lugar.', l: [['Meetup', 'https://www.meetup.com/es-ES/DevRos/']], ev: [] },
  { id: 'santafevalley', n: 'Santa Fe Valley', tipo: 'aliada', prov: 'Santa Fe', ciudad: 'Santa Fe', lat: -31.63, lon: -60.70,
    d: 'Comunidad tech independiente de Santa Fe Capital que reúne a builders, founders, developers y empresas del Litoral.',
    l: [['santafevalley.com.ar', 'https://santafevalley.com.ar'], ['Instagram', 'https://www.instagram.com/santafevalley']],
    ev: [{ i: '2026-12-17', f: '17 dic 2026', t: 'Encuentro 001: el primero de la comunidad', u: 'https://santafevalley.com.ar/encuentro-001' }] },
  { id: 'devopsmza', n: 'devs & dev-ops Mendoza', tipo: 'aliada', prov: 'Mendoza', ciudad: 'Mendoza', lat: -32.91, lon: -68.82,
    d: 'Meetups periódicas de front-end, back-end y operaciones.', l: [['Meetup', 'https://www.meetup.com/es/dev-dev-ops-Mendoza/']], ev: [] },
  { id: 'misionesit', n: 'Misiones IT', tipo: 'aliada', prov: 'Misiones', ciudad: 'Posadas', lat: -27.39, lon: -55.93,
    d: 'Comunidad de Posadas nacida en 2020, colaborativa y voluntaria.', l: [], ev: [] },
  { id: 'neanet', n: 'NEA.NET', tipo: 'aliada', prov: 'Chaco y Corrientes', ciudad: 'Resistencia y Corrientes', lat: -27.46, lon: -58.91,
    d: 'Comunidad .NET del nordeste. Organiza la .NET Conf regional.', l: [], ev: [] },
  { id: 'gamedevnqn', n: 'Gamedev Neuquén', tipo: 'aliada', prov: 'Neuquén', ciudad: 'Neuquén', lat: -38.97, lon: -68.09,
    d: 'Más de 200 personas que hacen videojuegos. Organiza DevPlay Neuquén.', l: [], ev: [] },

  { id: 'bolivia', n: 'Bolivia.dev', tipo: 'hermana', prov: 'Bolivia', ciudad: 'La Paz', lat: -16.50, lon: -68.12, logo: '/logos/bolivia.webp', d: 'Red nacional de comunidades dev de Bolivia. Todavía no tiene sitio: el contacto es su delegado fundador.', l: [['Instagram @aleregex', 'https://www.instagram.com/aleregex/']], ev: [] },
  { id: 'brasil', n: 'Brasil.dev', tipo: 'hermana', prov: 'Brasil', ciudad: 'São Paulo', lat: -23.55, lon: -46.63, d: 'Red nacional de comunidades dev de Brasil.', l: [], ev: [] },
  { id: 'chile', n: 'Chile.dev', tipo: 'hermana', prov: 'Chile', ciudad: 'Santiago', lat: -33.45, lon: -70.67, d: 'Red nacional de comunidades dev de Chile.', l: [], ev: [] },
  { id: 'paraguay', n: 'Paraguay.dev', tipo: 'hermana', prov: 'Paraguay', ciudad: 'Asunción', lat: -25.26, lon: -57.58, d: 'Red nacional de comunidades dev de Paraguay.', l: [], ev: [] },
  { id: 'boyaca', n: 'Boyacá Dev', tipo: 'hermana', prov: 'Colombia', ciudad: 'Tunja', lat: 5.54, lon: -73.37, logo: '/logos/boyaca.webp',
    d: 'Comunidad de Boyacá. Organiza BoyaConf en Tunja.', l: [['boyaca-dev.org', 'https://boyaca-dev.org']], ev: [] },
];
// Un evento es "próximo" si su fecha es hoy o más adelante (hora de Argentina).
const DIA = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(d);
const HOY = DIA(new Date());
for (const c of COMS) for (const e of c.ev) e.prox = !!e.i && e.i >= HOY;
// Eventos que /api/eventos lee solo de los sitios de cada comunidad.
fetch('/api/eventos').then(r => (r.ok ? r.json() : null)).then(j => {
  for (const e of (j && j.eventos) || []) {
    const c = COMS.find(x => x.id === e.c);
    if (!c || !/^https:\/\//.test(e.u)) continue;
    c.ev = c.ev.filter(x => x.u !== e.u);
    c.ev.unshift({ f: new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(e.i)), t: e.t, u: e.u, i: DIA(new Date(e.i)), prox: DIA(new Date(e.i)) >= HOY });
  }
}).catch(() => {});

const TIPO = { dev: 'Comunidad .dev', aliada: 'Comunidad aliada', hermana: 'Red hermana' };
const CON_COMUNIDAD = new Set(COMS.filter(c => c.tipo !== 'hermana').flatMap(c => c.prov.split(' y ')));

// ---------- Utilidades ----------
const RAD = Math.PI / 180;
function aVector(lat, lon, r = 1) {
  const phi = (90 - lat) * RAD, th = (lon + 180) * RAD;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}
function aLatLon(v) {
  const n = v.clone().normalize();
  const lat = 90 - Math.acos(n.y) / RAD;
  let lon = Math.atan2(n.z, -n.x) / RAD - 180;
  if (lon < -180) lon += 360;
  return [lat, lon];
}
function dentro(lon, lat, ring) { // punto en polígono, ring = [lon,lat,lon,lat,...]
  let ok = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) ok = !ok;
  }
  return ok;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Globo ----------
export async function iniciarGlobo(raiz) {
  const canvas = raiz.querySelector('canvas');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(36, 1, 0.01, 50);
  const inicio = aVector(-36, -63, 2.35);
  cam.position.copy(inicio);

  const controls = new OrbitControls(cam, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 1.18, maxDistance: 4, rotateSpeed: 0.45, zoomSpeed: 0.7 });

  const luz = new THREE.DirectionalLight(0xffffff, 2.2); cam.add(luz); luz.position.set(-0.6, 0.8, 0.4);
  scene.add(cam, new THREE.AmbientLight(0xffffff, 0.9));

  const tl = new THREE.TextureLoader();
  const mapa = tl.load('/mapa/tierra.webp'); mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const agua = tl.load('/mapa/tierra-agua.webp');
  const tierra = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120),
    new THREE.MeshPhongMaterial({ map: mapa, specularMap: agua, specular: new THREE.Color(0x3a5a7a), shininess: 18 }));
  scene.add(tierra);

  // Atmósfera
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.06, 96, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 vN;varying vec3 vP;void main(){float f=pow(max(0.,.72-dot(vN,normalize(-vP))),3.);gl_FragColor=vec4(.45,.72,1.,1.)*f*2.2;}'
  })));

  // Fronteras y provincias
  const geo = await (await fetch('/mapa/geo.json')).json();
  const lineas = (rings, r, color, op) => {
    const pts = [];
    for (const ring of rings) for (let i = 0; i < ring.length - 2; i += 2) {
      pts.push(aVector(ring[i + 1], ring[i], r), aVector(ring[i + 3], ring[i + 2], r));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }));
    scene.add(m); return m;
  };
  lineas(geo.fronteras, 1.0012, 0xffffff, 0.45);
  lineas(geo.prov.map(p => p[1]), 1.0016, 0xF5C451, 0.7);

  // Provincia resaltada al elegir una sin comunidad
  const resalte = new THREE.Group(); scene.add(resalte);
  const anillos = {}; // nombre -> anillos
  for (const [n, ring] of geo.prov) (anillos[n] ||= []).push(ring);

  // ---------- Pines (HTML para que se lean nítidos y se puedan tocar) ----------
  const capa = raiz.querySelector('.pines');
  const pines = COMS.map(c => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pin ' + c.tipo; b.dataset.id = c.id;
    b.setAttribute('aria-label', `${c.n}, ${c.ciudad}`);
    b.innerHTML = (c.logo ? `<img src="${c.logo}" alt="" width="30" height="30">` : `<i>${esc(c.n[0])}</i>`) + `<span>${esc(c.n)}</span>`;
    b.addEventListener('click', () => elegir(c.id));
    capa.appendChild(b);
    return { c, b, pos: aVector(c.lat, c.lon, 1.002) };
  });

  // ---------- Panel ----------
  const panel = raiz.querySelector('.panel');
  let actual = null;
  function mostrar(c) {
    const ev = c.ev.length
      ? `<ul class="g-ev">${c.ev.map(e => `<li class="${e.prox ? 'prox' : ''}"><span>${e.prox ? 'Próximo · ' : ''}${esc(e.f)}</span><a href="${e.u}" target="_blank" rel="noopener">${esc(e.t)}</a></li>`).join('')}</ul>`
      : `<p class="g-vacio">Todavía no cargamos sus eventos.${c.l.length ? ' Seguila en sus redes para enterarte.' : ''}</p>`;
    panel.innerHTML = `<button class="cerrar" type="button" aria-label="Cerrar">×</button>
      <div class="g-quien">${c.logo ? `<img src="${c.logo}" alt="" width="52" height="52">` : `<i>${esc(c.n[0])}</i>`}
      <div><p class="g-tipo ${c.tipo}">${TIPO[c.tipo]}</p><h3>${esc(c.n)}</h3><p class="g-donde">${esc(c.ciudad)}${c.prov !== c.ciudad ? ', ' + esc(c.prov) : ''}</p></div></div>
      <p class="g-desc">${esc(c.d)}</p>
      <h4>Qué están haciendo</h4>${ev}
      ${c.l.length ? `<p class="g-lks">${c.l.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</p>` : ''}
      <div class="g-nav"><button type="button" data-paso="-1">← Anterior</button><button type="button" data-paso="1">Siguiente →</button></div>`;
    panel.hidden = false;
  }
  function mostrarProvincia(nombre) {
    panel.innerHTML = `<button class="cerrar" type="button" aria-label="Cerrar">×</button>
      <p class="g-tipo falta">Provincia sin .dev</p><h3>${esc(nombre)}</h3>
      <p class="g-desc">${esc(nombre)} todavía no tiene su comunidad .dev. Si querés armarla, te ayudamos con la marca, la difusión y los primeros eventos.</p>
      <a class="btn" href="#sumar" data-crear="${esc(nombre)}">Crear la .dev de ${esc(nombre)}</a>`;
    panel.hidden = false;
  }
  panel.addEventListener('click', e => {
    if (e.target.closest('.cerrar')) { cerrar(); return; }
    const p = e.target.closest('[data-paso]');
    if (p) { const i = COMS.findIndex(c => c.id === actual); elegir(COMS[(i + +p.dataset.paso + COMS.length) % COMS.length].id); return; }
    const cr = e.target.closest('[data-crear]');
    if (cr) {
      const btn = document.querySelector(`.prov-btn[data-prov="${CSS.escape(cr.dataset.crear)}"]`);
      if (btn) { e.preventDefault(); btn.click(); }
    }
  });
  function cerrar() { panel.hidden = true; actual = null; resalte.clear(); pines.forEach(p => p.b.classList.remove('activo')); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) cerrar(); });

  // ---------- Vuelo de cámara ----------
  let vuelo = null;
  function volarA(lat, lon, dist) {
    vuelo = { t: 0, desde: cam.position.clone(), dirA: cam.position.clone().normalize(), dirB: aVector(lat, lon, 1),
      dA: cam.position.length(), dB: dist };
  }
  function elegir(id) {
    const c = COMS.find(x => x.id === id); if (!c) return;
    actual = id; resalte.clear();
    pines.forEach(p => p.b.classList.toggle('activo', p.c.id === id));
    mostrar(c);
    volarA(c.lat, c.lon, c.tipo === 'hermana' ? 2.2 : 1.75);
    raiz.querySelectorAll('.chips [aria-pressed]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  }

  // Lista de comunidades para elegir sin tocar el globo
  const chips = raiz.querySelector('.chips');
  chips.innerHTML = COMS.map(c => `<button type="button" class="chip ${c.tipo}" data-id="${c.id}" aria-pressed="false">${esc(c.n)}</button>`).join('');
  chips.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) elegir(b.dataset.id); });

  // Tocar una provincia sin comunidad
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let abajo = null;
  canvas.addEventListener('pointerdown', e => { abajo = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!abajo || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 6) return;
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObject(tierra)[0]; if (!hit) return;
    const [lat, lon] = aLatLon(hit.point);
    for (const [n, rings] of Object.entries(anillos)) {
      if (rings.some(rg => dentro(lon, lat, rg))) {
        if (CON_COMUNIDAD.has(n)) { const c = COMS.find(x => x.prov.includes(n)); if (c) elegir(c.id); }
        else {
          actual = null; pines.forEach(p => p.b.classList.remove('activo'));
          resalte.clear();
          const pts = []; for (const ring of rings) for (let i = 0; i < ring.length - 2; i += 2) pts.push(aVector(ring[i + 1], ring[i], 1.003), aVector(ring[i + 3], ring[i + 2], 1.003));
          resalte.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff })));
          mostrarProvincia(n);
          const nm = geo.nombres.find(x => x[0] === n); volarA(nm[2], nm[1], 1.8);
        }
        return;
      }
    }
  });

  // ---------- Bucle ----------
  const v = new THREE.Vector3(), camDir = new THREE.Vector3();
  let W = 0, H = 0, ult = performance.now(), visible = true;
  function medir() {
    const r = raiz.querySelector('.lienzo').getBoundingClientRect();
    W = r.width; H = r.height; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  new ResizeObserver(medir).observe(raiz.querySelector('.lienzo')); medir();
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(raiz);
  controls.addEventListener('start', () => { vuelo = null; });

  let corr = 0, ultPw = 0; // corrimiento de la vista cuando el panel tapa la derecha (escritorio) o abajo (celu)
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  function cuadro(now) {
    const dt = Math.min(.05, (now - ult) / 1000); ult = now;
    if (visible) {
      if (vuelo) {
        vuelo.t = Math.min(1, vuelo.t + dt / 1.4); const k = ease(vuelo.t);
        const dir = new THREE.Vector3().copy(vuelo.dirA).lerp(vuelo.dirB, k).normalize();
        const salto = Math.sin(k * Math.PI) * Math.min(.6, vuelo.dirA.angleTo(vuelo.dirB) * .5);
        cam.position.copy(dir.multiplyScalar(vuelo.dA + (vuelo.dB - vuelo.dA) * k + salto));
        if (vuelo.t >= 1) vuelo = null;
      }
      if (!panel.hidden) ultPw = panel.offsetWidth;
      const pw = ultPw, ancho = pw && pw < W * 0.8 ? 1 : 0;
      const meta = panel.hidden ? 0 : 1; corr += (meta - corr) * Math.min(1, dt * 6);
      if (corr > 0.001) cam.setViewOffset(W, H, ancho ? corr * (pw + 14) / 2 : 0, ancho ? 0 : corr * H * 0.26, W, H); else cam.clearViewOffset();
      controls.update();
      const dist = cam.position.length();
      camDir.copy(cam.position).normalize();
      const cerca = dist < 1.4;
      for (const p of pines) {
        const frente = p.pos.clone().normalize().dot(camDir);
        if (frente < 0.25) { p.b.style.visibility = 'hidden'; continue; }
        v.copy(p.pos).project(cam);
        const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
        p.b.style.visibility = 'visible';
        p.b.style.transform = `translate(${x}px,${y}px)`;
        p.b.classList.toggle('nombre', cerca || p.c.id === actual);
        p.b.style.zIndex = Math.round(frente * 100) + (p.c.id === actual ? 200 : 0);
      }
      renderer.render(scene, cam);
    }
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
  raiz.classList.add('listo');
  return true;
}
