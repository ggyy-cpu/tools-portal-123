// Light/dark theme, shared by every page. Light is the default.
// Loaded in <head> so the saved theme applies before the page is drawn.
(function () {
  const STORAGE_KEY = "theme";
  const root = document.documentElement;

  // Browsers can block storage. The button then still works for the current page.
  function readSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Nothing to do: the choice just isn't remembered.
    }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme === "dark" ? "dark" : "light";
    const button = document.getElementById("theme-button");
    if (button) {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      button.textContent = `Switch to ${next} theme`;
      button.hidden = false;
    }
  }

  applyTheme(readSavedTheme());

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(root.dataset.theme);
    document.getElementById("theme-button").addEventListener("click", function () {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      saveTheme(next);
      applyTheme(next);
    });
  });

  // The Back button can restore an old copy of a page, so check the theme again.
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
      applyTheme(readSavedTheme() || root.dataset.theme);
    }
  });
})();
