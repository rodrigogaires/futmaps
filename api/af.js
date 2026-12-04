// Proxy seguro para a API-Football. A chave fica na variável de ambiente APIFOOTBALL_KEY da Vercel.
const PATHS = new Set(['status', 'teams', 'fixtures']);
const PARAMS = new Set(['search', 'country', 'team', 'season', 'date', 'ids', 'id', 'timezone', 'from', 'to']);

export default async function handler(req, res) {
  const key = process.env.APIFOOTBALL_KEY;
  if (!key) return res.status(500).json({ errors: { key: 'APIFOOTBALL_KEY não configurada na Vercel' } });
  const path = String(req.query.path || '');
  if (!PATHS.has(path)) return res.status(400).json({ errors: { path: 'caminho não permitido' } });
  const url = new URL('https://v3.football.api-sports.io/' + path);
  for (const [k, v] of Object.entries(req.query)) if (PARAMS.has(k)) url.searchParams.set(k, String(v));
  try {
    const r = await fetch(url, { headers: { 'x-apisports-key': key } });
    const j = await r.json();
    const ok = r.ok && (!j.errors || (Array.isArray(j.errors) ? j.errors.length === 0 : Object.keys(j.errors).length === 0));
    // Respostas boas ficam 30 dias no cache da Vercel: o mesmo jogo não gasta cota de novo, para ninguém.
    res.setHeader('Cache-Control', ok && path !== 'status' ? 's-maxage=2592000, stale-while-revalidate=86400' : 'no-store');
    res.status(200).json(j);
  } catch (e) {
    res.status(502).json({ errors: { fetch: String(e) } });
  }
}
