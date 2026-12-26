// Vercel serverless endpoint. Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const configured = Boolean(base && key);
  if (req.method === 'GET') return res.status(200).json({ready: configured});
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({error: 'Method not allowed.'});
  }
  if (!configured) return res.status(503).json({error: 'Reservations are not active yet. Please check back soon.'});
  if (!String(req.headers['content-type'] || '').includes('application/json')) return res.status(415).json({error: 'Invalid request format.'});
  if (+req.headers['content-length'] > 8192) return res.status(413).json({error: 'Request is too large.'});
  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { return res.status(400).json({error:'Invalid request.'}); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({error:'Invalid request.'});
  const str = (key) => typeof body[key] === 'string' ? body[key].trim() : '';
  const full_name = str('full_name'), rawPhone = str('phone'), email = str('email').toLowerCase();
  const digits = rawPhone.replace(/\D/g, '');
  if (str('website')) return res.status(400).json({error:'Invalid request.'});
  if (full_name.length < 2 || full_name.length > 100 || !/^[+\d\s().-]{7,30}$/.test(rawPhone) || digits.length < 7 || digits.length > 15 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || body.consent !== true) {
    return res.status(400).json({error:'Please check your name, phone, email and consent.'});
  }
  const phone = (rawPhone.startsWith('+') ? '+' : '') + digits;
  const row = {full_name, phone, email, consent:true, consent_version:'2026-12-27-v1'};
  for (const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) row[k] = str(k).slice(0, 200) || null;
  try {
    const response = await fetch(base.replace(/\/$/, '') + '/rest/v1/reservations?on_conflict=email,phone', {
      method:'POST', headers:{apikey:key, Authorization:'Bearer '+key, 'Content-Type':'application/json', Prefer:'resolution=ignore-duplicates,return=minimal'}, body:JSON.stringify(row),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) { console.error('Reservation storage failure', response.status); return res.status(503).json({error:'We could not save your reservation. Please try again shortly.'}); }
    return res.status(200).json({ok:true});
  } catch {
    return res.status(503).json({error:'We could not save your reservation. Please try again shortly.'});
  }
};
