export function buildGraphData(playlists) {
  const nodes = [];
  const links = [];

  const gameMap = new Map();
  const youtuberMap = new Map();

  playlists.forEach((d) => {
    if (!gameMap.has(d.game)) {
      gameMap.set(d.game, { id: d.game, type: "game" });
      nodes.push(gameMap.get(d.game));
    }
    if (!youtuberMap.has(d.youtuber)) {
      youtuberMap.set(d.youtuber, { id: d.youtuber, type: "youtuber" });
      nodes.push(youtuberMap.get(d.youtuber));
    }
    links.push({ source: d.game, target: d.youtuber });
  });

  return { nodes, links };
}