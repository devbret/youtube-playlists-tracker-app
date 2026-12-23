import { state } from "./state.js";
import { updatePlaylistCount, updateGameCount } from "./counters.js";
import { openLogModal } from "./modal.js";

export function updateVideoNumber(id, newVideoNumber) {
  fetch(`/api/playlists/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ video_number: newVideoNumber }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        const playlist = state.playlists.find((p) => p.id === id);
        if (playlist) {
          playlist.video_number = data.playlist.video_number;
        }
      } else {
        console.error("Error updating video number:", data.error);
      }
    })
    .catch((error) => console.error("Error updating video number:", error));
}

export function deletePlaylist(id, element) {
  fetch(`/api/playlists/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        element.remove();
        state.playlists = state.playlists.filter(
          (playlist) => playlist.id !== id,
        );
        updatePlaylistCount();
        updateGameCount();
      } else {
        console.error("Error deleting playlist:", data.error);
      }
    })
    .catch((error) => console.error("Error deleting playlist:", error));
}

export function deleteAllPlaylists(game, gameDiv) {
  if (!confirm("Are you sure you want to delete these playlists?")) {
    return;
  }
  fetch("/api/playlists/delete_by_game", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ game }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        state.playlists = state.playlists.filter(
          (playlist) => playlist.game !== game,
        );
        gameDiv.remove();
        updatePlaylistCount();
        updateGameCount();
      } else {
        console.error("Error deleting some playlists:", data.error);
      }
    })
    .catch((error) => console.error("Error deleting playlists:", error));
}

export function showLogsForGame(game) {
  fetch("/api/query_logs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ game }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        const logs = data.logs;
        const counts = {};
        logs.forEach((log) => {
          const date = log.timestamp;
          counts[date] = (counts[date] || 0) + 1;
        });
        const chartData = Object.keys(counts).map((date) => ({
          date,
          count: counts[date],
        }));
        openLogModal(game, chartData);
      } else {
        console.error("No log data returned:", data.error);
      }
    })
    .catch((error) => console.error("Error fetching logs:", error));
}