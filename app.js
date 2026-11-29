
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
// SUBJECTS SECTION — PREMIUM STRUCTURE

const subjectsButton = document.getElementById("subjectsBtn");
const mainContent = document.getElementById("mainContent");

subjectsButton.addEventListener("click", openSubjects);

function openSubjects() {
  let section = document.getElementById("subjectsSection");

  if (section) {
    section.scrollIntoView({ behavior: "smooth" });
    return;
  }

  section = document.createElement("section");
  section.id = "subjectsSection";
  section.className = "subjects-section";

  section.innerHTML = `
    <div class="subjects-header">
      <div>
        <p class="eyebrow">YOUR ACADEMIC LIBRARY</p>
        <h2>My Subjects</h2>
        <p>Organise your learning, one subject at a time.</p>
      </div>
      <div class="subjects-total">
        <strong id="subjectsTotal">0</strong>
        <span>Subjects</span>
      </div>
    </div>

    <div class="subject-form-card">
      <h3>Add New Subject</h3>

      <form id="subjectForm">
        <input
          id="subjectInput"
          type="text"
          placeholder="Subject name"
          maxlength="50"
          required
        >

        <input
          id="subjectDescription"
          type="text"
          placeholder="Short description (optional)"
          maxlength="100"
        >

        <select id="subjectColor">
          <option value="blue">Blue</option>
          <option value="purple">Purple</option>
          <option value="green">Green</option>
          <option value="orange">Orange</option>
          <option value="pink">Pink</option>
        </select>

        <button type="submit">+ Add Subject</button>
      </form>
    </div>

    <div class="subjects-toolbar">
      <h3>Your Library</h3>
      <input
        id="subjectSearch"
        type="search"
        placeholder="Search subjects..."
      >
    </div>

    <div id="subjectList" class="subject-grid"></div>
  `;

  mainContent.appendChild(section);

  const form = document.getElementById("subjectForm");
  const nameInput = document.getElementById("subjectInput");
  const descriptionInput = document.getElementById("subjectDescription");
  const colorInput = document.getElementById("subjectColor");
  const searchInput = document.getElementById("subjectSearch");
  const list = document.getElementById("subjectList");

  // Support previously saved subjects
  let subjects = JSON.parse(
    localStorage.getItem("studyOS-subjects") || "[]"
  );

  subjects = subjects.map((subject, index) => {
    if (typeof subject === "string") {
      return {
        id: "subject-" + Date.now() + "-" + index,
        name: subject,
        description: "",
        color: "blue"
      };
    }

    return subject;
  });

  function saveSubjects() {
    localStorage.setItem(
      "studyOS-subjects",
      JSON.stringify(subjects)
    );

    document.getElementById("subjectCount").textContent =
      subjects.length;

    document.getElementById("subjectsTotal").textContent =
      subjects.length;
  }

  function renderSubjects(filter = "") {
    list.replaceChildren();

    const filtered = subjects.filter(subject =>
      subject.name.toLowerCase().includes(filter.toLowerCase())
    );

    filtered.forEach(subject => {
      const card = document.createElement("article");
      card.className = "subject-card color-" + subject.color;

      const icon = document.createElement("div");
      icon.className = "subject-icon";
      icon.textContent = subject.name.charAt(0).toUpperCase();

      const details = document.createElement("div");
      details.className = "subject-details";

      const title = document.createElement("h4");
      title.textContent = subject.name;

      const description = document.createElement("p");
      description.textContent =
        subject.description || "No description added yet.";

      const progress = document.createElement("div");
      progress.className = "subject-progress";

      const chapterInfo = document.createElement("span");
      chapterInfo.textContent = "Chapter tracking coming next";

      progress.appendChild(chapterInfo);

      const actions = document.createElement("div");
      actions.className = "subject-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";

      editButton.addEventListener("click", () => {
        const updatedName = prompt("Edit subject name:", subject.name);

        if (updatedName === null || !updatedName.trim()) return;

        if (subjects.some(item =>
          item.id !== subject.id &&
          item.name.toLowerCase() === updatedName.trim().toLowerCase()
        )) {
          alert("This subject already exists.");
          return;
        }

        const updatedDescription = prompt(
          "Edit description:",
          subject.description || ""
        );

        if (updatedDescription === null) return;

        subject.name = updatedName.trim();
        subject.description = updatedDescription.trim();

        saveSubjects();
        renderSubjects(searchInput.value);
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", () => {
        if (!confirm("Delete " + subject.name + "?")) return;

        subjects = subjects.filter(item => item.id !== subject.id);

        saveSubjects();
        renderSubjects(searchInput.value);
      });

      actions.append(editButton, deleteButton);
      details.append(title, description, progress);
      card.append(icon, details, actions);
      list.appendChild(card);
    });

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "subjects-empty";
      empty.textContent = filter
        ? "No matching subjects found."
        : "No subjects yet. Add your first subject above.";

      list.appendChild(empty);
    }

    saveSubjects();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const name = nameInput.value.trim();

    if (!name) return;

    if (subjects.some(subject =>
      subject.name.toLowerCase() === name.toLowerCase()
    )) {
      alert("This subject already exists.");
      return;
    }

    subjects.push({
      id: "subject-" + Date.now(),
      name,
      description: descriptionInput.value.trim(),
      color: colorInput.value
    });

    form.reset();
    saveSubjects();
    renderSubjects(searchInput.value);
  });

  searchInput.addEventListener("input", () => {
    renderSubjects(searchInput.value);
  });

  saveSubjects();
  renderSubjects();

  section.scrollIntoView({ behavior: "smooth" });
}
