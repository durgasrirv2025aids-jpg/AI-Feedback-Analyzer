const { createHash } = require('node:crypto');
function summaryKey(owner, rows) {
  const content = rows.map(r => [String(r._id), r.product, r.category, r.comment, r.rating, r.sentiment]);
  return `feedback:v1:${owner}:${createHash('sha256').update(JSON.stringify([process.env.GEMINI_MODEL || 'gemini-2.5-flash',content])).digest('hex')}`;
}
async function command(args) {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const response = await fetch(url, { method:'POST', headers:{ Authorization:`Bearer ${token}`, 'Content-Type':'application/json' }, body:JSON.stringify(args), signal:AbortSignal.timeout(3000) });
    if (!response.ok) return null;
    const data = await response.json(); return data.error ? null : data.result;
  } catch { return null; }
}
module.exports = {
  summaryKey,
  async get(key) { try { const value = await command(['GET',key]); return value ? JSON.parse(value) : null; } catch { return null; } },
  async set(key,value) { await command(['SET',key,JSON.stringify(value),'EX',300]); }
};
