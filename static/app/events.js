import { state } from "./state.js";
import { deletePlaylist, updateVideoNumber } from "./api.js";

export function addEventListeners() {
  document.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      if (!confirm("Are you sure you want to delete this playlist?")) {
        return;
      }
      const id = event.target.getAttribute("data-id");
      const playlistDiv = event.target.closest(".playlist");
      deletePlaylist(id, playlistDiv);
    });
  });

  document.querySelectorAll(".playlist-link").forEach((link) => {
    link.addEventListener("mouseover", (event) => {
      event.target.style.color = "black";
    });
    link.addEventListener("mouseout", (event) => {
      const gameGroup = event.target.closest(".game-group");
      if (gameGroup) {
        const parentContainer = gameGroup.closest("div");
        if (parentContainer) {
          const h2Element = parentContainer.querySelector("h2");
          if (h2Element) {
            const game = h2Element.innerText;
            if (state.colorMap[game]) {
              event.target.style.color = state.colorMap[game];
            }
          }
        }
      }
    });
  });

  document.querySelectorAll(".video-number").forEach((element) => {
    element.addEventListener("click", (event) => {
      event.stopPropagation();
      const target = event.target;

      if (
        target.nextSibling &&
        target.nextSibling.className === "editable-input"
      ) {
        target.nextSibling.focus();
        return;
      }

      const id = target.getAttribute("data-id");
      const currentNumber = target.textContent;

      const input = document.createElement("input");
      input.type = "number";
      input.value = currentNumber;
      input.step = 0.1;
      input.className = "editable-input";

      target.style.display = "none";

      input.addEventListener("blur", () => {
        const newVideoNumber = input.value || 1;
        updateVideoNumber(id, newVideoNumber);
        target.textContent = newVideoNumber;

        target.style.display = "inline";
        input.remove();
      });

      target.parentNode.insertBefore(input, target.nextSibling);
      input.focus();
    });
  });
}