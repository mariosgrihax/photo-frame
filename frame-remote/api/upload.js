// Receives a converted photo from the web page and stores it in Supabase.
// New-style Supabase keys (sb_secret_...) go in apikey only; old JWT keys also go in Authorization.
function sbHeaders(key, extra) {
  const h = Object.assign({ apikey: key }, extra || {});
  if (!key.startsWith('sb_')) h.Authorization = 'Bearer ' + key;
  return h;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('POST only');
  const body = req.body || {};
  const password = body.password;
  const r = Number(body.r) & 3;
  const d = body.d;

  if (!process.env.UPLOAD_PASSWORD || password !== process.env.UPLOAD_PASSWORD) {
    return res.status(401).send('wrong password');
  }
  if (typeof d !== 'string' || d.length !== 2048 || !/^[0-9a-fA-F]+$/.test(d)) {
    return res.status(400).send('bad image');
  }

  const key = process.env.SUPABASE_SERVICE_KEY;
  const resp = await fetch(process.env.SUPABASE_URL + '/rest/v1/frame?id=eq.1', {
    method: 'PATCH',
    headers: sbHeaders(key, { 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
    body: JSON.stringify({ r: r, d: d.toLowerCase(), version: Date.now() })
  });
  if (!resp.ok) return res.status(500).send('database error');
  res.status(200).send('ok');
};
