import { attachTypeahead } from "./utilities/typeahead.js";
import { state } from "./app/state.js";
import { assignColors } from "./app/colors.js";
import { displayPlaylists } from "./app/render.js";
import { updatePlaylistCount, updateGameCount } from "./app/counters.js";
import { initScrollTracking } from "./app/scroll.js";

document.addEventListener("DOMContentLoaded", () => {
  let debounceTimer;

  const uniqueValues = (key) => [
    ...new Set(state.playlists.map((playlist) => playlist[key])),
  ];
  attachTypeahead(document.getElementById("game"), () => uniqueValues("game"));
  attachTypeahead(document.getElementById("youtuber"), () =>
    uniqueValues("youtuber"),
  );

  fetch("/api/playlists")
    .then((response) => response.json())
    .then((data) => {
      state.playlists = data.playlists;
      assignColors(state.playlists);
      displayPlaylists(state.playlists);
      updatePlaylistCount();
      updateGameCount();
    })
    .catch((error) => {
      console.error("Error fetching playlists:", error);
      const playlistsDiv = document.getElementById("playlists");
      playlistsDiv.innerHTML = "";
      const message = document.createElement("p");
      message.className = "status-message";
      message.textContent = "Failed to load playlists. Is the server running?";
      playlistsDiv.appendChild(message);
    });

  document
    .getElementById("addPlaylistForm")
    .addEventListener("submit", (event) => {
      event.preventDefault();

      const newPlaylist = {
        game: event.target.game.value,
        video_number: event.target.video_number.value || 1,
        youtuber: event.target.youtuber.value,
        link: event.target.link.value,
      };

      fetch("/api/playlists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPlaylist),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.success) {
            state.playlists.push(data.playlist);
            state.playlists.sort((a, b) => {
              if (a.game.localeCompare(b.game) === 0) {
                return a.youtuber.localeCompare(b.youtuber);
              }
              return a.game.localeCompare(b.game);
            });
            assignColors(state.playlists);
            displayPlaylists(state.playlists, state.filter);
            clearForm();
            updatePlaylistCount();
            updateGameCount();
          } else {
            console.error("Error adding playlist:", data.error);
          }
        })
        .catch((error) => console.error("Error adding playlist:", error));
    });

  document.getElementById("search").addEventListener("input", (event) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      state.filter = event.target.value.toLowerCase();
      displayPlaylists(state.playlists, state.filter);
      fetch("/api/search_log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ search_term: state.filter }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.success) {
            console.log(data);
          }
        })
        .catch((error) => console.error("Error adding playlist:", error));
    }, 430);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "c" || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const hoveredLink = document.querySelector(".playlist-link:hover");
    if (!hoveredLink) {
      return;
    }
    navigator.clipboard
      .writeText(hoveredLink.href)
      .then(() => {
        console.log(`Copied URL to clipboard: ${hoveredLink.href}`);
      })
      .catch((err) => {
        console.error("Failed to copy URL to clipboard", err);
      });
  });

  initScrollTracking();

  function clearForm() {
    document.getElementById("game").value = "";
    document.getElementById("game").focus();
    document.getElementById("video_number").value = 1;
    document.getElementById("youtuber").value = "";
    document.getElementById("link").value = "";
  }
});