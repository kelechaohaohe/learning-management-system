document.addEventListener("DOMContentLoaded", function () {
  const themeToggle = document.querySelector(".theme-toggle input");

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.checked = true;
  }

  themeToggle.addEventListener("change", function () {
    if (this.checked) {
      // Turn ON dark mode
      document.body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      // Turn OFF dark mode
      document.body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  });
});