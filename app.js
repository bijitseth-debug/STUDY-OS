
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
// SUBJECTS SECTION
const subjectsButton = document.getElementById("subjectsBtn");
const mainContent = document.getElementById("mainContent");

subjectsButton.addEventListener("click", () => {
  let subjectsSection = document.getElementById("subjectsSection");

  if (subjectsSection) {
    subjectsSection.scrollIntoView({ behavior: "smooth" });
    return;
  }

  subjectsSection = document.createElement("section");
  subjectsSection.id = "subjectsSection";
  subjectsSection.className = "panel";

  subjectsSection.innerHTML = `
    <h3>My Subjects</h3>
    <p>Add and manage your academic subjects.</p>

    <form id="subjectForm">
      <input
        type="text"
        id="subjectInput"
        placeholder="Enter subject name"
        required
        maxlength="50"
      >
      <button type="submit">Add Subject</button>
    </form>

    <div id="subjectList"></div>
  `;

  mainContent.appendChild(subjectsSection);

  const subjectForm = document.getElementById("subjectForm");
  const subjectInput = document.getElementById("subjectInput");
  const subjectList = document.getElementById("subjectList");

  let subjects = JSON.parse(
    localStorage.getItem("studyOS-subjects") || "[]"
  );

  function renderSubjects() {
    subjectList.replaceChildren();

    subjects.forEach((subject, index) => {
      const item = document.createElement("p");
      item.textContent = subject + " ";

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", () => {
        subjects.splice(index, 1);
        localStorage.setItem(
          "studyOS-subjects",
          JSON.stringify(subjects)
        );
        renderSubjects();
        document.getElementById("subjectCount").textContent =
          subjects.length;
      });

      item.appendChild(deleteButton);
      subjectList.appendChild(item);
    });

    document.getElementById("subjectCount").textContent =
      subjects.length;
  }

  subjectForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = subjectInput.value.trim();

    if (!name) return;

    if (subjects.some(
      subject => subject.toLowerCase() === name.toLowerCase()
    )) {
      alert("This subject already exists.");
      return;
    }

    subjects.push(name);

    localStorage.setItem(
      "studyOS-subjects",
      JSON.stringify(subjects)
    );

    subjectInput.value = "";
    renderSubjects();
  });

  renderSubjects();
  subjectsSection.scrollIntoView({ behavior: "smooth" });
});
