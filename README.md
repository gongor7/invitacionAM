# Invitación Virtual — Amilcar & Mariela 💍

Invitación web para la boda de **Amilcar y Mariela** — sábado 12 de diciembre de 2026, La Paz, Bolivia.

**En vivo:** https://invitacion-web-nu.vercel.app

## Qué incluye

- **`index.html`** — La invitación completa en un solo archivo:
  - Sobre cerrado con cinta esmeralda y sello de lacre dorado (Árbol de la Vida) que se abre al tocarlo
  - Nombres en caligrafía con animación letra por letra, polvo dorado y hojas de eucalipto cayendo
  - Fecha protagónica: el día en numerales doradas grandes, como en la tarjeta física
  - Cuenta regresiva en vivo
  - Ceremonia y recepción con enlaces a Google Maps
  - **Confirmación de asistencia (RSVP)** con modal y formulario, en banda esmeralda tras el itinerario
  - **El Árbol de los Deseos**: muro público y anónimo de mensajes de los invitados; ramas y recuadros se dibujan con el scroll y cada mensaje se escribe al final
- **`admin.html`** — Panel privado de los novios (`/admin`, protegido con clave):
  - Lista de confirmaciones con búsqueda, estadísticas y mensajes
  - Botón "Ocultar del árbol" para moderar mensajes públicos
  - Exportación a Excel con formato (título, encabezado verde esmeralda, filas alternadas)
- **`api/rsvp.js`** — API serverless (Vercel Functions):
  - `POST /api/rsvp` — los invitados confirman
  - `GET /api/rsvp?wall=1` — muro público (solo texto de mensajes, sin nombres)
  - `GET/PATCH/DELETE /api/rsvp?key=…` — panel protegido con `ADMIN_KEY`

## Despliegue

El proyecto está desplegado en **Vercel** con:

- **Vercel Blob** (almacén privado `boda-mya-rsvp`) como base de datos de confirmaciones
- Variable de entorno `ADMIN_KEY` (clave del panel) — *configurar en el proyecto de Vercel*
- `@vercel/blob` como única dependencia

Para desplegar tu propia copia:

```bash
npm install
vercel link
vercel blob create-store boda-mya-rsvp --access private --yes
vercel env add ADMIN_KEY production --value "TU_CLAVE" --yes
vercel deploy --prod
```

## Configuración local

```bash
python -m http.server 8155   # servir index.html y admin.html
```

La API requiere desplegar en Vercel (usa Vercel Blob y Variables de Entorno).

---

Hecho con cariño para Amilcar & Mariela 🥂
