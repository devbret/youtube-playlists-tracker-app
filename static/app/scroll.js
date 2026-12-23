import { updateActiveLetter } from "./letters.js";

export function throttle(fn, wait) {
  let lastTime = 0;
  let trailing;
  return function (...args) {
    const now = Date.now();
    clearTimeout(trailing);
    if (now - lastTime >= wait) {
      fn.apply(this, args);
      lastTime = now;
    } else {
      trailing = setTimeout(
        () => {
          fn.apply(this, args);
          lastTime = Date.now();
        },
        wait - (now - lastTime),
      );
    }
  };
}

function updateProgressBar() {
  const progressBar = document.getElementById("progress-bar");
  const scrollTop =
    document.documentElement.scrollTop || document.body.scrollTop;
  const scrollHeight =
    document.documentElement.scrollHeight -
    document.documentElement.clientHeight;
  const scrollPercentage = (scrollTop / scrollHeight) * 100;
  progressBar.style.width = scrollPercentage + "%";
}

export function initScrollTracking() {
  document.getElementById("scrollToTop").addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  document.addEventListener(
    "scroll",
    throttle(() => {
      updateProgressBar();
      updateActiveLetter();
    }, 50),
  );
}