// The ESP32 calls this. Returns "same", "none", or "version|rotation|hexdata".
// New-style Supabase keys (sb_secret_...) go in apikey only; old JWT keys also go in Authorization.
function sbHeaders(key, extra) {
  const h = Object.assign({ apikey: key }, extra || {});
  if (!key.startsWith('sb_')) h.Authorization = 'Bearer ' + key;
  return h;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.FRAME_KEY || req.query.k !== process.env.FRAME_KEY) {
    return res.status(401).send('no');
  }
  const key = process.env.SUPABASE_SERVICE_KEY;
  const resp = await fetch(process.env.SUPABASE_URL + '/rest/v1/frame?id=eq.1&select=version,r,d', {
    headers: sbHeaders(key)
  });
    if (!resp.ok) return res.status(500).send('db ' + resp.status + ' ' + (await resp.text()));
  const rows = await resp.json();
  const row = rows[0];
  if (!row || !row.d) return res.status(200).send('none');
  if (String(row.version) === String(req.query.v)) return res.status(200).send('same');
  res.status(200).send(row.version + '|' + row.r + '|' + row.d);
};
