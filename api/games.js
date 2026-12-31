
const crypto = require("crypto");

const ENTRIES = [
  { place: "114326934417838" }, // Break and Steal an Egg
  { place: "124216119978534" }, // Ride a Pet
  { place: "129522611302751" }, // Drag an Egg
  { search: "Find the Anomaly" },
  null, // Monkey Rivals
  { place: "111516271682005" }, // Headliners
  { place: "131623223084840" }, // Escape Tsunami For Brainrot
  { place: "135915509643222" }, // Ascension Hero
  null, // Blade Run
  { place: "110001648522881" } // Spear and Hatch
];

const norm = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

async function universeOf(place) {
  const j = await (
    await fetch(
      "https://apis.roblox.com/universes/v1/places/" +
      place + "/universe"
    )
  ).json();

  return j.universeId ? String(j.universeId) : null;
}

async function searchGame(name) {
  const url =
    "https://apis.roblox.com/search-api/omni-search?searchQuery=" +
    encodeURIComponent(name) +
    "&sessionId=" + crypto.randomUUID() +
    "&pageType=all";

  const j = await (await fetch(url)).json();
  const list = [];

  for (const g of j.searchResults || []) {
    for (const c of g.contents || []) {
      if (c.contentType === "Game") list.push(c);
    }
  }

  const n = norm(name);
  let m = list.filter((c) => norm(c.name) === n);

  if (!m.length) {
    m = list.filter(
      (c) => norm(c.name).includes(n) ||
             n.includes(norm(c.name))
    );
  }

  m.sort(
    (a, b) => (b.playerCount || 0) - (a.playerCount || 0)
  );

  return m[0] ? String(m[0].universeId) : null;
}

async function idFor(e) {
  if (!e) return null;

  try {
    if (e.place) return await universeOf(e.place);
  } catch (x) {}

  try {
    if (e.search) return await searchGame(e.search);
  } catch (x) {}

  return null;
}

module.exports = async (req, res) => {
  try {
    const uids = await Promise.all(ENTRIES.map(idFor));
    const ids = [...new Set(uids.filter(Boolean))];

    if (!ids.length) return res.status(200).json([]);

    const byId = {};
    const icons = {};

    try {
      const r = await (
        await fetch(
          "https://games.roblox.com/v1/games?universeIds=" +
          ids.join(",")
        )
      ).json();

      (r.data || []).forEach(
        (d) => (byId[String(d.id)] = d)
      );
    } catch (e) {}

    try {
      const t = await (
        await fetch(
          "https://thumbnails.roblox.com/v1/games/icons?universeIds=" +
          ids.join(",") +
          "&size=150x150&format=Png&returnPolicy=PlaceHolder"
        )
      ).json();

      (t.data || []).forEach(
        (d) => (icons[String(d.targetId)] = d.imageUrl)
      );
    } catch (e) {}

    const out = uids.map((u) => {
      const d = u && byId[u];

      if (!d) return null;

      return {
        name: d.name,
        playing:
          typeof d.playing === "number" ? d.playing : null,
        visits:
          typeof d.visits === "number" ? d.visits : null,
        favs:
          typeof d.favoritedCount === "number"
            ? d.favoritedCount
            : null,
        icon: icons[u] || null,
        url: d.rootPlaceId
          ? "https://www.roblox.com/games/" + d.rootPlaceId
          : null
      };
    });

    res.setHeader(
      "Cache-Control",
      "s-maxage=60, stale-while-revalidate=120"
    );

    res.status(200).json(out);
  } catch (e) {
    res.status(200).json([]);
  }
};
