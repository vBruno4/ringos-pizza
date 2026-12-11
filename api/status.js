// api/status.js — diz ao site se a pizzaria está "aberta" (bot ligado) ou "fechada" (bot desligado).
// O bot edita uma mensagem num canal privado do Discord a cada minuto. Aqui lemos essa mensagem.
// Variáveis de ambiente: DISCORD_BOT_TOKEN e STATUS_CHANNEL_ID (podem ser escritas em minúsculas).

const env = (nome) => process.env[nome] || process.env[nome.toLowerCase()];
const LIMITE_MS = 150000; // sem sinal do bot há mais de 2,5 minutos = fechada

module.exports = async (req, res) => {
  const token = env('DISCORD_BOT_TOKEN');
  const canal = env('STATUS_CHANNEL_ID');
  if (!token || !canal) return res.status(500).json({ aberta: false, erro: 'configuracao' });

  try {
    const r = await fetch(`https://discord.com/api/v10/channels/${canal}/messages?limit=1`, {
      headers: { Authorization: `Bot ${token}` },
    });
    if (!r.ok) return res.status(502).json({ aberta: false, erro: 'discord' });

    const mensagens = await r.json();
    const m = Array.isArray(mensagens) ? mensagens[0] : null;
    let aberta = false;
    if (m) {
      const quando = Date.parse(m.edited_timestamp || m.timestamp);
      aberta = String(m.content || '').startsWith('ABERTA') && Date.now() - quando < LIMITE_MS;
    }
    // Guarda a resposta por 20 s no cache da Vercel: muitos visitantes não sobrecarregam o Discord.
    res.setHeader('Cache-Control', 'public, s-maxage=20, stale-while-revalidate=40');
    return res.status(200).json({ aberta });
  } catch (_) {
    return res.status(502).json({ aberta: false, erro: 'discord' });
  }
};
