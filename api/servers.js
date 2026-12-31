
const CODES = [
  "ilgames",
  "qRzxvrDxZ",
  "CpaupMMVP",
  "findtheanomaly",
  "monkeyrivals",
  "5PDPuKFwq",
  "escape-tsunami-for-brainrots-1457898509377343500",
  "ascensionhero",
  "bladerun",
  "MbSCjVWDq" // Spear and Hatch
];

module.exports = async (req, res) => {
  const out = await Promise.all(
    CODES.map(async (code) => {
      try {
        const r = await fetch(
          "https://discord.com/api/v10/invites/" +
          encodeURIComponent(code) +
          "?with_counts=true"
        );

        if (!r.ok) return null;

        const j = await r.json();
        const g = j.guild;

        return {
          members: j.approximate_member_count,
          online: j.approximate_presence_count,
          icon: g && g.icon
            ? "https://cdn.discordapp.com/icons/" +
              g.id + "/" + g.icon + ".png?size=256"
            : null
        };
      } catch (e) {
        return null;
      }
    })
  );

  res.setHeader(
    "Cache-Control",
    "s-maxage=300, stale-while-revalidate=600"
  );

  res.status(200).json(out);
};
