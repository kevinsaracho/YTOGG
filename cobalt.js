/**
 * /api/cobalt.js
 * Proxy serverless hacia la API de Cobalt.
 * Actúa como intermediario para evitar problemas de CORS
 * y mantener la API key segura (si se configura).
 *
 * Instancias públicas de cobalt (sin API key):
 *   - https://api.cobalt.tools      (oficial, puede requerir Turnstile)
 *   - https://cobalt.imput.net      (instancia alternativa)
 *
 * Para usar tu propia instancia, despliega cobalt con Docker
 * y pon la URL en la variable de entorno COBALT_API_URL.
 */

const COBALT_API = process.env.COBALT_API_URL || 'https://cobalt.imput.net';
const COBALT_API_KEY = process.env.COBALT_API_KEY || ''; // opcional

export default async function handler(req, res) {
  // Solo POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { url, downloadMode, audioFormat, audioBitrate, filenameStyle } = req.body || {};

  // Validación básica
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL requerida' });
  }

  const ytRegex = /^https?:\/\/(www\.)?(youtube\.com\/(watch\?.*v=|shorts\/|playlist)|youtu\.be\/)[\w\-?=&]+/;
  if (!ytRegex.test(url)) {
    return res.status(400).json({ error: 'URL de YouTube no válida' });
  }

  const validBitrates = ['64', '96', '128', '256', '320'];
  const validFormats  = ['ogg', 'opus', 'mp3', 'wav', 'best'];

  const cobaltBody = {
    url,
    downloadMode: downloadMode || 'audio',
    audioFormat:  validFormats.includes(audioFormat)   ? audioFormat  : 'ogg',
    audioBitrate: validBitrates.includes(audioBitrate) ? audioBitrate : '128',
    filenameStyle: filenameStyle || 'pretty',
  };

  const headers = {
    'Content-Type':  'application/json',
    'Accept':        'application/json',
    'User-Agent':    'Mozilla/5.0 (compatible; YT-OGG-Downloader/1.0)',
  };

  if (COBALT_API_KEY) {
    headers['Authorization'] = `Api-Key ${COBALT_API_KEY}`;
  }

  try {
    const cobaltRes = await fetch(`${COBALT_API}/`, {
      method: 'POST',
      headers,
      body: JSON.stringify(cobaltBody),
      signal: AbortSignal.timeout(20000), // 20s timeout
    });

    const data = await cobaltRes.json();

    // Propagar el status HTTP de cobalt
    return res.status(cobaltRes.ok ? 200 : cobaltRes.status).json(data);

  } catch (err) {
    console.error('[cobalt proxy error]', err.message);

    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      return res.status(504).json({ error: 'Cobalt no respondió a tiempo. Intenta de nuevo.' });
    }

    return res.status(502).json({ error: 'No se pudo conectar con Cobalt API. Intenta de nuevo.' });
  }
}
