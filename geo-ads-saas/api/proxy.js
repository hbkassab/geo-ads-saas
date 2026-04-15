// api/proxy.js
export default async function handler(req, res) {
  const { method } = req;
  const GAS_URL = process.env.GAS_URL;
  const SECRET = process.env.GAS_SECRET;

  if (!GAS_URL || !SECRET) {
    return res.status(500).json({ error: 'Missing environment variables' });
  }

  // إعادة توجيه الطلبات لـ Google Apps Script مع حقن السر
  const url = new URL(GAS_URL);
  
  if (method === 'GET') {
    url.searchParams.set('secret', SECRET);
    const result = await fetch(url.toString(), { cache: 'no-store' });
    const data = await result.json();
    return res.status(result.status).json(data);
  }

  if (method === 'POST') {
    let body = {};
    try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch {}
    body.secret = SECRET;

    const result = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(body)
    });
    const data = await result.json();
    return res.status(result.status).json(data);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).json({ error: 'Method not allowed' });
}