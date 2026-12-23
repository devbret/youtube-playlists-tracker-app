export function countYoutuberPlaylists(playlists) {
  const youtuberPlaylistsMap = new Map();

  playlists.forEach((d) => {
    if (!youtuberPlaylistsMap.has(d.youtuber)) {
      youtuberPlaylistsMap.set(d.youtuber, {
        youtuber: d.youtuber,
        count: 0,
      });
    }
    const currentCount = youtuberPlaylistsMap.get(d.youtuber).count;
    youtuberPlaylistsMap.set(d.youtuber, {
      youtuber: d.youtuber,
      count: currentCount + 1,
    });
  });

  return Array.from(youtuberPlaylistsMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 23);
}