
const dateElement = document.getElementById("todayDate");
const themeButton = document.getElementById("themeToggle");

// Display today's date
const today = new Date();

dateElement.textContent = today.toLocaleDateString("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

// Load saved theme
const savedTheme = localStorage.getItem("studyOS-theme");

if (savedTheme === "light") {
  document.body.classList.add("light");
  themeButton.textContent = "🌙";
} else {
  themeButton.textContent = "☀️";
}

// Toggle theme
themeButton.addEventListener("click", () => {
  document.body.classList.toggle("light");

  const isLight = document.body.classList.contains("light");

  themeButton.textContent = isLight ? "🌙" : "☀️";

  localStorage.setItem(
    "studyOS-theme",
    isLight ? "light" : "dark"
  );
});
// Register service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => {
        console.log("STUDY OS: Offline support registered.");
      })
      .catch((error) => {
        console.error("Service worker registration failed:", error);
      });
  });
}
