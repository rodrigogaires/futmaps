// Proxy para a API pública da ESPN (sem chave). Guarda respostas no cache da Vercel.
export default async function handler(req, res) {
  const kind = String(req.query.kind || '');
  const league = String(req.query.league || 'all');
  if (!['scoreboard', 'summary'].includes(kind) || !/^[a-z0-9._]+$/.test(league)) return res.status(400).json({ error: 'pedido inválido' });
  const q = new URLSearchParams();
  if (kind === 'scoreboard') { const d = String(req.query.dates || ''); if (!/^\d{8}$/.test(d)) return res.status(400).json({ error: 'data inválida' }); q.set('dates', d); }
  else { const e = String(req.query.event || ''); if (!/^\d+$/.test(e)) return res.status(400).json({ error: 'evento inválido' }); q.set('event', e); }
  try {
    const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${league}/${kind}?${q}`);
    if (!r.ok) return res.status(r.status).json({ error: 'espn ' + r.status });
    const j = await r.json();
    res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=86400');
    res.status(200).json(j);
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
}
