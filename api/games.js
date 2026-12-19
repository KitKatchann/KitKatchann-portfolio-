const crypto = require("crypto");

const GAMES = [
  "Break and Steal an Egg",
  "Ride a Pet",
  "Drag an Egg",
  "Find the Anomaly",
  null,
  "Headliners",
  "Escape Tsunami For Brainrot"
];

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

async function findGame(name) {
  const url =
    "https://apis.roblox.com/search-api/omni-search?searchQuery=" +
    encodeURIComponent(name) +
    "&sessionId=" + crypto.randomUUID() + "&pageType=all";
  const j = await (await fetch(url)).json();
  const list = [];
  for (const g of j.searchResults || [])
    for (const c of g.contents || []) if (c.contentType === "Game") list.push(c);
  const n = norm(name);
  let m = list.filter((c) => norm(c.name) === n);
  if (!m.length) m = list.filter((c) => norm(c.name).includes(n) || n.includes(norm(c.name)));
  m.sort((a, b) => (b.playerCount || 0) - (a.playerCount || 0));
  return m[0] || null;
}

module.exports = async (req, res) => {
  try {
        const found = await Promise.all(GAMES.map((n) => (n ? findGame(n).catch(() => null) : null)));
    const ids = found.filter(Boolean).map((g) => g.universeId);
    let live = {};
    let icons = {};
    if (ids.length) {
      try {
        const r = await (await fetch("https://games.roblox.com/v1/games?universeIds=" + ids.join(","))).json();
        (r.data || []).forEach((d) => (live[d.id] = d.playing));
      } catch (e) {}
      try {
        const t = await (await fetch(
          "https://thumbnails.roblox.com/v1/games/icons?universeIds=" + ids.join(",") +
          "&size=150x150&format=Png&returnPolicy=PlaceHolder"
        )).json();
        (t.data || []).forEach((d) => (icons[d.targetId] = d.imageUrl));
      } catch (e) {}
    }
    const out = found.map((g) =>
      g
        ? {
            name: g.name,
            playing: typeof live[g.universeId] === "number" ? live[g.universeId] : g.playerCount,
            icon: icons[g.universeId] || null,
            url: g.rootPlaceId ? "https://www.roblox.com/games/" + g.rootPlaceId : null
          }
        : null
    );
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    res.status(200).json(out);
  } catch (e) {
    res.status(200).json([]);
  }
};
