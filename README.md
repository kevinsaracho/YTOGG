# YT → OGG Opus · Powered by Cobalt API

Descarga audio de YouTube en formato `.ogg` con codec Opus.  
Funciona 100% en Vercel — **sin `yt-dlp`, sin `ffmpeg` en el servidor**.

## Cómo funciona

```
Usuario → Frontend (Vercel static)
       → /api/cobalt (Vercel serverless) → Cobalt API → URL de descarga
       → Descarga del archivo .ogg directamente en el navegador
```

La función serverless actúa como **proxy** para evitar CORS y mantener
la URL de la instancia Cobalt configurable via variables de entorno.

---

## Despliegue en Vercel (gratis)

### Opción A — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

### Opción B — GitHub + Vercel Dashboard

1. Sube el proyecto a GitHub
2. Ve a [vercel.com/new](https://vercel.com/new)
3. Importa tu repositorio
4. Clic en **Deploy** — ¡listo!

---

## Variables de entorno (opcionales)

En el panel de Vercel → Settings → Environment Variables:

| Variable          | Descripción                                      | Default                        |
|-------------------|--------------------------------------------------|--------------------------------|
| `COBALT_API_URL`  | URL de tu instancia Cobalt                       | `https://cobalt.imput.net`     |
| `COBALT_API_KEY`  | API key si tu instancia requiere autenticación   | *(vacío)*                      |

### Instancias Cobalt disponibles

- `https://cobalt.imput.net` — instancia oficial alternativa
- `https://api.cobalt.tools` — puede requerir Turnstile (navegador)
- Tu propia instancia con Docker (ver abajo)

---

## Alojar tu propia instancia Cobalt (opcional)

Si las instancias públicas fallan, puedes desplegar la tuya en Railway:

```bash
# railway.app → New Project → Deploy from template → busca "cobalt"
# O con Docker:
docker run -p 9000:9000 ghcr.io/imputnet/cobalt:10
```

Luego configura `COBALT_API_URL=https://tu-instancia.railway.app` en Vercel.

---

## Estructura del proyecto

```
cobalt-vercel/
├── public/
│   └── index.html      ← Frontend (HTML/CSS/JS, sin dependencias)
├── api/
│   └── cobalt.js       ← Proxy serverless hacia Cobalt API
├── vercel.json         ← Rutas y headers
└── package.json
```

## Notas

- Cobalt no soporta videos con restricción de edad sin autenticación
- La instancia pública tiene rate limiting — para uso intensivo, aloja la tuya
- El audio se descarga directamente desde los servidores de Cobalt/YouTube
