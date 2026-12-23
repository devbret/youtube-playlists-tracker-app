import { state } from "./state.js";

const collapsedLetters = new Set();

export const LETTERS = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

export function letterFor(game) {
  const first = game.charAt(0).toUpperCase();
  return first >= "A" && first <= "Z" ? first : "#";
}

export function sectionId(letter) {
  return letter === "#" ? "letter-num" : `letter-${letter}`;
}

export function createLetterSection(letter, filter) {
  const section = document.createElement("section");
  section.className = "letter-section";
  section.id = sectionId(letter);
  section.dataset.letter = letter;
  if (!filter && collapsedLetters.has(letter)) {
    section.classList.add("collapsed");
  }

  const header = document.createElement("button");
  header.type = "button";
  header.className = "letter-header";

  const chevron = document.createElement("span");
  chevron.className = "letter-chevron";
  chevron.textContent = "▾";
  const title = document.createElement("span");
  title.className = "letter-title";
  title.textContent = letter;
  const countSpan = document.createElement("span");
  countSpan.className = "letter-count";
  header.append(chevron, title, countSpan);

  header.addEventListener("click", () => {
    if (section.classList.toggle("collapsed")) {
      collapsedLetters.add(letter);
    } else {
      collapsedLetters.delete(letter);
    }
    updateActiveLetter();
  });

  const games = document.createElement("div");
  games.className = "letter-games";

  section.append(header, games);
  return { section, games, countSpan };
}

export function renderLetterNav(availableLetters) {
  const linksDiv = document.getElementById("letter-links");
  linksDiv.innerHTML = "";
  LETTERS.forEach((letter) => {
    const link = document.createElement("button");
    link.type = "button";
    link.className = "letter-link";
    link.textContent = letter;
    if (availableLetters.has(letter)) {
      link.addEventListener("click", () => jumpToLetter(letter));
    } else {
      link.disabled = true;
    }
    linksDiv.appendChild(link);
  });
}

export function updateActiveLetter() {
  const sections = document.querySelectorAll(".letter-section");
  const links = document.querySelectorAll(".letter-link");
  if (sections.length === 0) {
    links.forEach((link) => link.classList.remove("active"));
    return;
  }
  const headerHeight = document.querySelector("header").offsetHeight;
  let current = sections[0];
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= headerHeight + 12) {
      current = section;
    }
  });
  const activeLetter = current.dataset.letter;
  links.forEach((link) => {
    link.classList.toggle("active", link.textContent === activeLetter);
  });
}

export function jumpToLetter(letter) {
  const section = document.getElementById(sectionId(letter));
  if (!section) {
    return;
  }
  section.classList.remove("collapsed");
  collapsedLetters.delete(letter);
  const headerHeight = document.querySelector("header").offsetHeight;
  const top =
    section.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
  window.scrollTo({ top, behavior: "smooth" });
}