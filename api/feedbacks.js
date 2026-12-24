// Vercel function: GET /api/feedbacks
module.exports = async (req, res) => {
  const { DISCORD_BOT_TOKEN, FEEDBACKS_CHANNEL_ID } = process.env;
  try {
    const r = await fetch(
      `https://discord.com/api/v10/channels/${FEEDBACKS_CHANNEL_ID}/messages?limit=50`,
      { headers: { Authorization: `Bot ${DISCORD_BOT_TOKEN}` } }
    );
    if (!r.ok) throw new Error(`Discord ${r.status}`);
    const reviews = (await r.json())
      .filter(m => !m.author.bot && (m.type === 0 || m.type === 19) && m.content.trim())
      .map(m => ({
        name: m.author.global_name || m.author.username,
        id: m.author.id,
        avatar: m.author.avatar
          ? `https://cdn.discordapp.com/avatars/${m.author.id}/${m.author.avatar}.png?size=64`
          : 'https://cdn.discordapp.com/embed/avatars/0.png',
        text: m.content.slice(0, 600),
        date: m.timestamp
      }));
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json(reviews);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Could not load reviews' });
  }
};
