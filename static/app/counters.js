export function updatePlaylistCount() {
  const totalPlaylists = document.querySelectorAll(".playlist").length;
  document.getElementById("total-playlists").textContent = totalPlaylists;
}

export function updateGameCount() {
  const totalGames = document.querySelectorAll("h2").length;
  document.getElementById("total-games").textContent = totalGames;
}

export function updateYouTuberCount() {
  const totalYouTubers = [...document.querySelectorAll(".playlist-link")];
  const uniqueYouTubers = [];
  for (let p = 0; p < totalYouTubers.length; p += 1) {
    if (
      uniqueYouTubers.every((e) => e !== String(totalYouTubers[p].innerText))
    ) {
      uniqueYouTubers.push(String(totalYouTubers[p].innerText));
    }
  }
  document.getElementById("total-youtubers").textContent =
    uniqueYouTubers.length;
}