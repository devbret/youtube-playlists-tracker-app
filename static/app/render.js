import { state } from "./state.js";
import { updatePlaylistCount, updateGameCount, updateYouTuberCount } from "./counters.js";
import {
  createLetterSection,
  letterFor,
  renderLetterNav,
  updateActiveLetter,
} from "./letters.js";
import { addEventListeners } from "./events.js";
import { deleteAllPlaylists, showLogsForGame } from "./api.js";

export function displayPlaylists(playlists, filter = "") {
  const playlistsDiv = document.getElementById("playlists");
  playlistsDiv.innerHTML = "";
  let visibleCount = 0;

  const gameMap = {};

  playlists.forEach((playlist) => {
    if (
      playlist.game.toLowerCase().includes(filter) ||
      playlist.youtuber.toLowerCase().includes(filter)
    ) {
      if (!gameMap[playlist.game]) {
        gameMap[playlist.game] = [];
      }
      gameMap[playlist.game].push(playlist);
    }
  });

  const letterSections = {};

  Object.keys(gameMap).forEach((game) => {
    const letter = letterFor(game);
    if (!letterSections[letter]) {
      letterSections[letter] = createLetterSection(letter, filter);
      playlistsDiv.appendChild(letterSections[letter].section);
    }

    const gameDiv = document.createElement("div");
    gameDiv.className = "game-group";

    const gameDivHeaderDiv = document.createElement("div");
    gameDivHeaderDiv.classList.add("game-group-header-div");
    gameDiv.appendChild(gameDivHeaderDiv);

    const gameColor = state.colorMap[game];
    const gameHeading = document.createElement("h2");
    gameHeading.style.color = gameColor;
    gameHeading.textContent = game;
    gameDivHeaderDiv.appendChild(gameHeading);

    const viewLogsButton = document.createElement("button");
    viewLogsButton.textContent = "View Activity";
    viewLogsButton.classList.add("view-logs-button");
    viewLogsButton.onclick = () => showLogsForGame(game);
    gameDivHeaderDiv.appendChild(viewLogsButton);

    const playlistCount = gameMap[game].length;
    const openAllButton = document.createElement("button");
    openAllButton.textContent = `Open ${playlistCount} Playlists`;
    openAllButton.classList.add("open-all-button");
    openAllButton.onclick = () => {
      let blockedCount = 0;
      gameMap[game].forEach((playlist) => {
        if (!window.open(playlist.link, "_blank")) {
          blockedCount++;
        }
      });
      if (blockedCount > 0) {
        alert(
          `Your browser blocked ${blockedCount} of ${playlistCount} playlist tabs. Allow popups for this site to open them all at once.`,
        );
      }
    };
    gameDivHeaderDiv.appendChild(openAllButton);

    const deleteAllButton = document.createElement("button");
    deleteAllButton.textContent = `Delete ${playlistCount} Playlists`;
    deleteAllButton.classList.add("delete-all-button");
    deleteAllButton.onclick = () => deleteAllPlaylists(game, gameDiv);
    gameDivHeaderDiv.appendChild(deleteAllButton);

    const playlistsInnerDiv = document.createElement("div");
    playlistsInnerDiv.classList.add("playlists-inner-div");
    gameDiv.appendChild(playlistsInnerDiv);

    gameMap[game].forEach((playlist) => {
      const playlistDiv = document.createElement("div");
      playlistDiv.className = "playlist";

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-btn";
      deleteButton.dataset.id = playlist.id;
      deleteButton.textContent = "X";
      deleteButton.setAttribute(
        "aria-label",
        `Delete ${playlist.youtuber} playlist for ${game}`,
      );
      playlistDiv.appendChild(deleteButton);

      const linkParagraph = document.createElement("p");
      const playlistLink = document.createElement("a");
      playlistLink.href = playlist.link;
      playlistLink.target = "_blank";
      playlistLink.rel = "noopener";
      playlistLink.className = "playlist-link";
      playlistLink.style.color = gameColor;
      playlistLink.textContent = playlist.youtuber;
      linkParagraph.appendChild(playlistLink);
      playlistDiv.appendChild(linkParagraph);

      const numberParagraph = document.createElement("p");
      numberParagraph.append(" - ");
      const videoNumberSpan = document.createElement("span");
      videoNumberSpan.className = "video-number";
      videoNumberSpan.dataset.id = playlist.id;
      videoNumberSpan.textContent = playlist.video_number;
      numberParagraph.appendChild(videoNumberSpan);
      playlistDiv.appendChild(numberParagraph);

      playlistsInnerDiv.appendChild(playlistDiv);
      visibleCount++;
    });

    letterSections[letter].games.appendChild(gameDiv);
  });

  Object.values(letterSections).forEach(({ games, countSpan }) => {
    const gameCount = games.children.length;
    countSpan.textContent = `${gameCount} game${gameCount === 1 ? "" : "s"}`;
  });

  if (visibleCount === 0) {
    const message = document.createElement("p");
    message.className = "status-message";
    message.textContent = filter
      ? `No playlists match "${filter}".`
      : "No playlists yet. Add your first one above.";
    playlistsDiv.appendChild(message);
  }

  renderLetterNav(new Set(Object.keys(letterSections)));
  updateActiveLetter();

  document.getElementById("total-playlists").textContent = visibleCount;
  updateGameCount();
  addEventListeners();
  updateYouTuberCount();
}