import { state } from "./state.js";

export function assignColors(playlists) {
  const uniqueGames = [
    ...new Set(playlists.map((playlist) => playlist.game)),
  ];
  const GOLDEN_RATIO = 0.618033988749895;
  const lightnessSteps = [44, 36, 50];
  uniqueGames.forEach((game, index) => {
    let hue = ((index * GOLDEN_RATIO) % 1) * 315;
    if (hue > 45) {
      hue += 45;
    }
    const lightness = lightnessSteps[index % lightnessSteps.length];
    state.colorMap[game] = `hsl(${hue.toFixed(1)}, 95%, ${lightness}%)`;
  });
}