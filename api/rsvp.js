import { put, get } from '@vercel/blob';

/* Backend de confirmaciones — Mariela & Amilcar
   POST   /api/rsvp                  → los invitados confirman (nombre, mensaje)
   GET    /api/rsvp?wall=1           → muro público: mensajes visibles, SIN nombres
   GET    /api/rsvp?key=CLAVE        → los novios ven la lista (protegido)
   PATCH  /api/rsvp?key=CLAVE&id=…&oculto=1 → ocultar/mostrar un mensaje (protegido)
   DELETE /api/rsvp?key=CLAVE        → vaciar la lista (protegido)
   Los datos viven en Vercel Blob (cuenta del proyecto, acceso privado). */

const LIST = 'rsvp-list.json';

async function readList(){
  try{
    const res = await get(LIST, { access: 'private', useCache: false });
    if(!res || res.statusCode !== 200) return [];
    const text = await new Response(res.stream).text();
    const arr = JSON.parse(text);
    return Array.isArray(arr) ? arr : [];
  }catch(_){
    return [];
  }
}

async function writeList(arr){
  await put(LIST, JSON.stringify(arr), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true
  });
}

export default async function handler(req, res){
  res.setHeader('Cache-Control', 'no-store');

  const url = new URL(req.url, 'http://localhost');
  const key = url.searchParams.get('key') || req.headers['x-admin-key'] || '';

  /* ---------- muro público: mensajes visibles, sin nombres ---------- */
  if(req.method === 'GET' && url.searchParams.get('wall') === '1'){
    try{
      const list = await readList();
      const mensajes = list
        .filter(r => r.mensaje && !r.oculto)
        .slice(-48)
        .reverse()
        .map(r => ({ mensaje: r.mensaje }));
      return res.status(200).json({ ok: true, mensajes });
    }catch(_){
      return res.status(200).json({ ok: true, mensajes: [] });
    }
  }

  /* ---------- invitados: agregar confirmación ---------- */
  if(req.method === 'POST' && !key){
    if(!req.body || typeof req.body !== 'object'){
      return res.status(400).json({ error: 'Cuerpo inválido' });
    }
    const nombre = String(req.body.nombre ?? '').trim().slice(0, 80);
    const mensaje = String(req.body.mensaje ?? '').trim().slice(0, 240);

    if(nombre.length < 2){
      return res.status(422).json({ error: 'Falta el nombre' });
    }
    try{
      const list = await readList();

      // evitar duplicados por doble clic (mismo nombre en los últimos 90s)
      const dup = list.some(r =>
        r.nombre.toLowerCase() === nombre.toLowerCase() &&
        Date.now() - new Date(r.fecha).getTime() < 90000
      );
      if(!dup){
        list.push({
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          nombre,
          mensaje,
          fecha: new Date().toISOString()
        });
        await writeList(list);
      }
      return res.status(200).json({ ok: true });
    }catch(_){
      return res.status(500).json({ error: 'No se pudo guardar la confirmación' });
    }
  }

  /* ---------- novios: ver / ocultar / vaciar (protegido con clave) ---------- */
  const admin = key && key === process.env.ADMIN_KEY;
  if(!admin){
    return res.status(401).json({ error: 'Clave incorrecta' });
  }
  if(req.method === 'PATCH'){
    try{
      const id  = url.searchParams.get('id') || '';
      const idxRaw = url.searchParams.get('index');
      const idx = idxRaw === null ? NaN : parseInt(idxRaw, 10);
      const list = await readList();
      const r = (id && list.find(x => x.id === id)) ||
                (Number.isInteger(idx) && list[idx]) || null;
      if(!r){
        return res.status(404).json({ error: 'Confirmación no encontrada' });
      }
      r.oculto = url.searchParams.get('oculto') === '1';
      await writeList(list);
      return res.status(200).json({ ok: true, oculto: r.oculto });
    }catch(_){
      return res.status(500).json({ error: 'No se pudo actualizar' });
    }
  }
  if(req.method === 'GET'){
    try{
      return res.status(200).json({ ok: true, confirmaciones: await readList() });
    }catch(_){
      return res.status(500).json({ error: 'No se pudo leer la lista' });
    }
  }
  if(req.method === 'DELETE'){
    try{
      await writeList([]);
      return res.status(200).json({ ok: true });
    }catch(_){
      return res.status(500).json({ error: 'No se pudo vaciar la lista' });
    }
  }
  return res.status(405).json({ error: 'Método no permitido' });
}
