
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

      
// SUBJECTS SECTION — INLINE CHAPTER MANAGEMENT

const subjectsButton = document.getElementById("subjectsBtn");
const mainContent = document.getElementById("mainContent");
// FLOATING SCROLL-TO-TOP BUTTON
const scrollTopButton = document.createElement("button");

scrollTopButton.id = "scrollTopButton";
scrollTopButton.type = "button";
scrollTopButton.textContent = "↑";
scrollTopButton.setAttribute("aria-label", "Scroll to top");

document.body.appendChild(scrollTopButton);

scrollTopButton.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

function updateScrollButton() {
  scrollTopButton.classList.toggle(
    "visible",
    window.scrollY > 250
  );
}

window.addEventListener("scroll", updateScrollButton);
updateScrollButton();
// Load subject count immediately when the app opens
function updateDashboardSubjectCount() {
  try {
    const savedSubjects = JSON.parse(
      localStorage.getItem("studyOS-subjects") || "[]"
    );

    document.getElementById("subjectCount").textContent =
      savedSubjects.length;
  } catch (error) {
    document.getElementById("subjectCount").textContent = "0";
  }
}

updateDashboardSubjectCount();

function updateDashboardTaskCount() {
  try {
    const savedAssignments = JSON.parse(
      localStorage.getItem("studyOS-assignments") || "[]"
    );

    const pending = Array.isArray(savedAssignments)
      ? savedAssignments.filter(item => !item.completed).length
      : 0;

    document.getElementById("taskCount").textContent = pending;
  } catch (error) {
    document.getElementById("taskCount").textContent = "0";
  }
}

updateDashboardTaskCount();

/* =================================
   STUDY OS — ANALYTICS DASHBOARD
================================= */

function getAnalyticsHistory() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("studyOS-study-history") || "[]"
    );

    if (!Array.isArray(saved)) return [];

    return saved.filter(session =>
      session &&
      typeof session.subject === "string" &&
      session.subject.trim() &&
      Number.isFinite(Number(session.seconds)) &&
      Number(session.seconds) > 0
    ).map(session => ({
      subject: session.subject.trim(),
      seconds: Math.floor(Number(session.seconds)),
      date: session.date || ""
    }));
  } catch (error) {
    console.error("Could not read study history:", error);
    return [];
  }
}

function formatAnalyticsDuration(seconds, showSeconds = false) {
  seconds = Math.max(0, Math.floor(seconds));

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (showSeconds) {
    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    }

    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    }

    return `${remainingSeconds}s`;
  }

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${remainingSeconds}s`;
}

function updateDashboardStudyHours() {
  const history = getAnalyticsHistory();

  const totalSeconds = history.reduce(
    (total, session) => total + session.seconds,
    0
  );

  const counter = document.getElementById("studyHours");

  if (counter) {
    counter.textContent = formatAnalyticsDuration(totalSeconds);
  }
}

updateDashboardStudyHours();

const analyticsButton = document.getElementById("analyticsBtn");

analyticsButton.addEventListener("click", openAnalytics);

function openAnalytics() {
  let section = document.getElementById("analyticsSection");

  if (!section) {
    section = document.createElement("section");
    section.id = "analyticsSection";
    section.className = "analytics-section";
    mainContent.appendChild(section);
  }

  renderAnalytics(section);

  section.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function renderAnalytics(section) {
  const history = getAnalyticsHistory();

  const totalSeconds = history.reduce(
    (total, session) => total + session.seconds,
    0
  );

  const subjectTotals = {};

  history.forEach(session => {
    subjectTotals[session.subject] =
      (subjectTotals[session.subject] || 0) + session.seconds;
  });

  const subjects = Object.entries(subjectTotals)
    .sort((a, b) => b[1] - a[1]);

  const mostStudied = subjects.length
    ? subjects[0][0]
    : "—";

  section.replaceChildren();

  function createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;

    return element;
  }

  const header = createElement("div", "analytics-header");

  const headingArea = createElement("div");
  headingArea.append(
    createElement("p", "eyebrow", "YOUR STUDY PERFORMANCE"),
    createElement("h2", "", "Study Analytics"),
    createElement(
      "p",
      "",
      "Understand your study habits and track your progress."
    )
  );

  header.appendChild(headingArea);

  const summary = createElement("div", "analytics-summary");

  const cards = [
    {
      label: "Total Study Time",
      value: formatAnalyticsDuration(totalSeconds)
    },
    {
      label: "Completed Sessions",
      value: history.length
    },
    {
      label: "Most Studied Subject",
      value: mostStudied
    }
  ];

  cards.forEach(item => {
    const card = createElement("article", "analytics-card");

    card.append(
      createElement("span", "", item.label),
      createElement("strong", "", item.value)
    );

    summary.appendChild(card);
  });

  const subjectPanel = createElement(
    "div",
    "analytics-panel"
  );

  subjectPanel.appendChild(
    createElement("h3", "", "Subject-wise Study Time")
  );

  const subjectList = createElement(
    "div",
    "analytics-subject-list"
  );

  if (subjects.length === 0) {
    subjectList.appendChild(
      createElement(
        "p",
        "analytics-empty",
        "No subject-wise study data available yet."
      )
    );
  } else {
    subjects.forEach(([name, seconds]) => {
      const row = createElement(
        "div",
        "analytics-subject-row"
      );

      const details = createElement(
        "div",
        "analytics-subject-details"
      );

      details.append(
        createElement("strong", "", name),
        createElement(
          "span",
          "",
          formatAnalyticsDuration(seconds)
        )
      );

      const track = createElement(
        "div",
        "analytics-progress-track"
      );

      const fill = createElement(
        "div",
        "analytics-progress-fill"
      );

      fill.style.width =
        `${Math.round((seconds / totalSeconds) * 100)}%`;

      track.appendChild(fill);
      row.append(details, track);
      subjectList.appendChild(row);
    });
  }

  subjectPanel.appendChild(subjectList);

  const recentPanel = createElement(
    "div",
    "analytics-panel"
  );

  recentPanel.appendChild(
    createElement("h3", "", "Recent Study Sessions")
  );

  const recentList = createElement(
    "div",
    "analytics-recent-list"
  );

  const recentSessions = [...history]
    .sort((a, b) => {
      return (Date.parse(b.date) || 0) -
             (Date.parse(a.date) || 0);
    })
    .slice(0, 10);

  if (recentSessions.length === 0) {
    recentList.appendChild(
      createElement(
        "p",
        "analytics-empty",
        "Your completed study sessions will appear here."
      )
    );
  } else {
    recentSessions.forEach(session => {
      const row = createElement(
        "article",
        "analytics-session"
      );

      const details = createElement(
        "div",
        "analytics-session-details"
      );

      const timestamp = Date.parse(session.date);

      const dateText = Number.isFinite(timestamp)
        ? new Date(timestamp).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
          })
        : "Date unavailable";

      details.append(
        createElement("strong", "", session.subject),
        createElement("span", "", dateText)
      );

      const duration = createElement(
        "span",
        "analytics-session-duration",
        formatAnalyticsDuration(session.seconds, true)
      );

      row.append(details, duration);
      recentList.appendChild(row);
    });
  }

  recentPanel.appendChild(recentList);

  section.append(
    header,
    summary,
    subjectPanel,
    recentPanel
  );
}



subjectsButton.addEventListener("click", openSubjects);

function openSubjects() {
  let section = document.getElementById("subjectsSection");

  if (section) {
  section.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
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
        <input id="subjectInput" type="text"
          placeholder="Subject name" maxlength="50" required>
        <input id="subjectDescription" type="text"
          placeholder="Short description (optional)" maxlength="100">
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
      <input id="subjectSearch" type="search"
        placeholder="Search subjects...">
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

  let subjects = JSON.parse(
    localStorage.getItem("studyOS-subjects") || "[]"
  );

  // Preserve old subject data and add chapter storage.
  subjects = subjects.map((subject, index) => {
    if (typeof subject === "string") {
      subject = {
        id: "subject-" + Date.now() + "-" + index,
        name: subject,
        description: "",
        color: "blue"
      };
    }

    return {
      ...subject,
      chapters: Array.isArray(subject.chapters)
        ? subject.chapters.map((chapter, chapterIndex) => {
            if (typeof chapter === "string") {
              return {
                id: "chapter-" + Date.now() + "-" + chapterIndex,
                name: chapter,
                completed: false
              };
            }

            return {
              id: chapter.id || "chapter-" + Date.now() + "-" + chapterIndex,
              name: chapter.name || "",
              completed: Boolean(chapter.completed)
            };
          })
        : []
    };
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

  function createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;

    return element;
  }

  function renderSubjects(filter = "") {
    list.replaceChildren();

    const filtered = subjects.filter(subject =>
      subject.name.toLowerCase().includes(filter.toLowerCase())
    );

    filtered.forEach(subject => {
      const card = createElement(
        "article",
        "subject-card color-" + subject.color
      );

      const top = createElement("div", "subject-card-top");

      const icon = createElement(
        "div",
        "subject-icon",
        subject.name.charAt(0).toUpperCase()
      );

      const details = createElement("div", "subject-details");

      const title = createElement("h4", "", subject.name);

      const description = createElement(
        "p",
        "",
        subject.description || "No description added yet."
      );

      details.append(title, description);

      const actions = createElement("div", "subject-actions");

      const editButton = createElement("button", "", "Edit");
      editButton.type = "button";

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

      const deleteButton = createElement("button", "", "Delete");
      deleteButton.type = "button";

      deleteButton.addEventListener("click", () => {
        if (!confirm("Delete " + subject.name + " and its chapters?")) {
          return;
        }

        subjects = subjects.filter(item => item.id !== subject.id);

        saveSubjects();
        renderSubjects(searchInput.value);
      });

      actions.append(editButton, deleteButton);
      top.append(icon, details, actions);

      // Chapter management area
      const chapterArea = createElement(
        "div",
        "subject-chapter-area"
      );

      const chapterHeading = createElement(
        "div",
        "chapter-heading"
      );

      const chapterTitle = createElement("h5", "", "Chapters");

      const completed = subject.chapters.filter(
        chapter => chapter.completed
      ).length;

      const total = subject.chapters.length;

      const chapterCount = createElement(
        "span",
        "chapter-count",
        `${completed}/${total} completed`
      );

      chapterHeading.append(chapterTitle, chapterCount);

      const progressTrack = createElement(
        "div",
        "chapter-progress-track"
      );

      const progressFill = createElement(
        "div",
        "chapter-progress-fill"
      );

      const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

      progressFill.style.width = percentage + "%";
      progressTrack.appendChild(progressFill);

      const chapterList = createElement(
        "div",
        "chapter-list"
      );

      subject.chapters.forEach(chapter => {
        const chapterRow = createElement(
          "div",
          "chapter-row"
        );

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = chapter.completed;
        checkbox.setAttribute(
          "aria-label",
          "Mark " + chapter.name + " completed"
        );

        checkbox.addEventListener("change", () => {
          chapter.completed = checkbox.checked;
          saveSubjects();
          renderSubjects(searchInput.value);
        });

        const chapterName = createElement(
          "span",
          chapter.completed ? "chapter-name completed" : "chapter-name",
          chapter.name
        );

        const removeButton = createElement(
          "button",
          "chapter-delete",
          "×"
        );

        removeButton.type = "button";
        removeButton.setAttribute("aria-label", "Delete chapter");

        removeButton.addEventListener("click", () => {
          subject.chapters = subject.chapters.filter(
            item => item.id !== chapter.id
          );

          saveSubjects();
          renderSubjects(searchInput.value);
        });

        chapterRow.append(checkbox, chapterName, removeButton);
        chapterList.appendChild(chapterRow);
      });

      if (total === 0) {
        chapterList.appendChild(
          createElement(
            "p",
            "chapter-empty",
            "No chapters added yet."
          )
        );
      }

      const chapterForm = createElement(
        "form",
        "chapter-form"
      );

      const chapterInput = document.createElement("input");
      chapterInput.type = "text";
      chapterInput.placeholder = "Enter chapter name...";
      chapterInput.maxLength = 100;
      chapterInput.required = true;

      const addChapterButton = createElement(
        "button",
        "",
        "+ Add"
      );

      addChapterButton.type = "submit";

      chapterForm.append(chapterInput, addChapterButton);

      chapterForm.addEventListener("submit", event => {
        event.preventDefault();

        const chapterName = chapterInput.value.trim();

        if (!chapterName) return;

        if (subject.chapters.some(chapter =>
          chapter.name.toLowerCase() === chapterName.toLowerCase()
        )) {
          alert("This chapter already exists.");
          return;
        }

        subject.chapters.push({
          id: "chapter-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
          name: chapterName,
          completed: false
        });

        saveSubjects();
        renderSubjects(searchInput.value);
      });

      chapterArea.append(
        chapterHeading,
        progressTrack,
        chapterList,
        chapterForm
      );

      card.append(top, chapterArea);
      list.appendChild(card);
    });

    if (filtered.length === 0) {
      list.appendChild(
        createElement(
          "p",
          "subjects-empty",
          filter
            ? "No matching subjects found."
            : "No subjects yet. Add your first subject above."
        )
      );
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
      color: colorInput.value,
      chapters: []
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

/* =================================
   STUDY OS — ASSIGNMENTS
================================= */

const assignmentsButton = document.getElementById("assignmentsBtn");

assignmentsButton.addEventListener("click", openAssignments);

function openAssignments() {
  let section = document.getElementById("assignmentsSection");

  if (section) {
    section.scrollIntoView({ behavior: "smooth" });
    return;
  }

  section = document.createElement("section");
  section.id = "assignmentsSection";
  section.className = "assignments-section";

  section.innerHTML = `
    <div class="assignments-header">
      <div>
        <p class="eyebrow">STAY ON TOP OF YOUR WORK</p>
        <h2>My Assignments</h2>
        <p>Keep track of what needs to get done.</p>
      </div>
      <div class="assignments-total">
        <strong id="assignmentsPendingCount">0</strong>
        <span>Pending</span>
      </div>
    </div>

    <div class="assignment-form-card">
      <h3 id="assignmentFormTitle">Add New Assignment</h3>

      <form id="assignmentForm">
        <label for="assignmentTitle">Assignment Title</label>
        <input
          id="assignmentTitle"
          type="text"
          placeholder="e.g. Complete Accounts Chapter 5"
          maxlength="100"
          required
        >

        <label for="assignmentSubject">Subject</label>
        <select id="assignmentSubject" required>
          <option value="">Choose a subject</option>
        </select>

        <label for="assignmentDueDate">Due Date</label>
        <input id="assignmentDueDate" type="date" required>

        <label for="assignmentDescription">
          Description (Optional)
        </label>
        <textarea
          id="assignmentDescription"
          placeholder="Add assignment details..."
          maxlength="500"
          rows="3"
        ></textarea>

        <div class="assignment-form-actions">
          <button type="submit" id="saveAssignmentButton">
            Add Assignment
          </button>
          <button type="button" id="cancelAssignmentButton" hidden>
            Cancel
          </button>
        </div>
      </form>
    </div>

    <div class="assignments-toolbar">
      <h3>Your Assignments</h3>
    </div>

    <div id="assignmentList" class="assignment-list"></div>
  `;

  mainContent.appendChild(section);

  const form = document.getElementById("assignmentForm");
  const titleInput = document.getElementById("assignmentTitle");
  const subjectInput = document.getElementById("assignmentSubject");
  const dateInput = document.getElementById("assignmentDueDate");
  const descriptionInput = document.getElementById("assignmentDescription");
  const saveButton = document.getElementById("saveAssignmentButton");
  const cancelButton = document.getElementById("cancelAssignmentButton");
  const formTitle = document.getElementById("assignmentFormTitle");
  const list = document.getElementById("assignmentList");
  const pendingCount = document.getElementById("assignmentsPendingCount");

  let assignments = [];

  try {
    assignments = JSON.parse(
      localStorage.getItem("studyOS-assignments") || "[]"
    );

    if (!Array.isArray(assignments)) assignments = [];
  } catch (error) {
    assignments = [];
  }

  let editingAssignmentId = null;

  function loadAssignmentSubjects() {
    const subjects = JSON.parse(
      localStorage.getItem("studyOS-subjects") || "[]"
    );

    subjectInput.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose a subject";
    subjectInput.appendChild(defaultOption);

    subjects.forEach(subject => {
      const option = document.createElement("option");
      option.value = subject.id;
      option.textContent = subject.name;
      subjectInput.appendChild(option);
    });
  }

  function saveAssignments() {
    localStorage.setItem(
      "studyOS-assignments",
      JSON.stringify(assignments)
    );

    const pending = assignments.filter(
      assignment => !assignment.completed
    ).length;

    pendingCount.textContent = pending;
    document.getElementById("taskCount").textContent = pending;
  }

  function resetAssignmentForm() {
    form.reset();
    editingAssignmentId = null;
    formTitle.textContent = "Add New Assignment";
    saveButton.textContent = "Add Assignment";
    cancelButton.hidden = true;
  }

  function renderAssignments() {
    list.replaceChildren();

    const pending = assignments.filter(
      assignment => !assignment.completed
    ).length;

    pendingCount.textContent = pending;

    assignments.sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate)
    );

    assignments.forEach(assignment => {
      const card = document.createElement("article");
      card.className = assignment.completed
        ? "assignment-card assignment-completed"
        : "assignment-card";

      const heading = document.createElement("div");
      heading.className = "assignment-card-header";

      const title = document.createElement("h4");
      title.textContent = assignment.title;

      const status = document.createElement("span");
      status.className = "assignment-status";
      status.textContent = assignment.completed
        ? "Completed"
        : "Pending";

      heading.append(title, status);

      const subject = document.createElement("p");
      subject.className = "assignment-subject";
      subject.textContent = assignment.subjectName;

      const dueDate = document.createElement("p");
      dueDate.className = "assignment-due-date";

      const date = new Date(assignment.dueDate + "T00:00:00");
      dueDate.textContent = "Due: " + date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });

      card.append(heading, subject, dueDate);

      if (assignment.description) {
        const description = document.createElement("p");
        description.className = "assignment-description";
        description.textContent = assignment.description;
        card.appendChild(description);
      }

      const actions = document.createElement("div");
      actions.className = "assignment-actions";

      const completeButton = document.createElement("button");
      completeButton.type = "button";
      completeButton.textContent = assignment.completed
        ? "Undo"
        : "Mark Complete";

      completeButton.className = "assignment-complete-btn";

      completeButton.addEventListener("click", () => {
        assignment.completed = !assignment.completed;
        saveAssignments();
        renderAssignments();
      });

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.className = "assignment-edit-btn";

      editButton.addEventListener("click", () => {
        editingAssignmentId = assignment.id;

        titleInput.value = assignment.title;
        subjectInput.value = assignment.subjectId;
        dateInput.value = assignment.dueDate;
        descriptionInput.value = assignment.description || "";

        formTitle.textContent = "Edit Assignment";
        saveButton.textContent = "Save Changes";
        cancelButton.hidden = false;

        form.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.className = "assignment-delete-btn";

      deleteButton.addEventListener("click", () => {
        if (!confirm("Delete this assignment?")) return;

        assignments = assignments.filter(
          item => item.id !== assignment.id
        );

        saveAssignments();
        renderAssignments();
      });

      actions.append(completeButton, editButton, deleteButton);
      card.appendChild(actions);
      list.appendChild(card);
    });

    if (assignments.length === 0) {
      const empty = document.createElement("p");
      empty.className = "assignments-empty";
      empty.textContent = "No assignments yet. Add your first assignment above.";
      list.appendChild(empty);
    }

    saveAssignments();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const subjectId = subjectInput.value;
    const subjectName = subjectInput.options[
      subjectInput.selectedIndex
    ].textContent;
    const dueDate = dateInput.value;
    const description = descriptionInput.value.trim();

    if (!title || !subjectId || !dueDate) {
      alert("Please fill in all required fields.");
      return;
    }

    if (editingAssignmentId) {
      const assignment = assignments.find(
        item => item.id === editingAssignmentId
      );

      if (!assignment) return;

      assignment.title = title;
      assignment.subjectId = subjectId;
      assignment.subjectName = subjectName;
      assignment.dueDate = dueDate;
      assignment.description = description;
    } else {
      assignments.push({
        id: "assignment-" + Date.now(),
        title,
        subjectId,
        subjectName,
        dueDate,
        description,
        completed: false
      });
    }

    resetAssignmentForm();
    saveAssignments();
    renderAssignments();
  });

  cancelButton.addEventListener("click", resetAssignmentForm);

  loadAssignmentSubjects();
  renderAssignments();

  section.scrollIntoView({ behavior: "smooth" });
}


/* =================================
   STUDY OS — FOCUS MODE TIMER
================================= */

const focusButton = document.getElementById("focusBtn");

let focusInterval = null;
let focusEndTime = null;
let focusRemaining = 0;
let focusDuration = 0;
let focusRunning = false;
let focusStartedAt = null;
let focusLastQuote = -1;
let focusSubjectName = "";
let focusAccumulatedMs = 0;
let focusSegmentStartedAt = null;
let focusSessionSaved = false;
function getFocusElapsedMs() {
  let elapsed = focusAccumulatedMs;

  if (focusRunning && focusSegmentStartedAt) {
    elapsed += Date.now() - focusSegmentStartedAt;
  }

  return elapsed;
}

function saveFocusStudySession() {
  if (focusSessionSaved) return;

  if (focusRunning && focusSegmentStartedAt) {
    focusAccumulatedMs += Date.now() - focusSegmentStartedAt;
    focusSegmentStartedAt = null;
  }

  const elapsedSeconds = Math.floor(
    focusAccumulatedMs / 1000
  );

  if (elapsedSeconds <= 0 || !focusSubjectName) {
    focusSessionSaved = true;
    return;
  }

  const history = JSON.parse(
    localStorage.getItem("studyOS-study-history") || "[]"
  );

  history.push({
    subject: focusSubjectName,
    seconds: elapsedSeconds,
    date: new Date().toISOString()
  });

  localStorage.setItem(
    "studyOS-study-history",
    JSON.stringify(history)
  );
  updateDashboardStudyHours()
  focusSessionSaved = true;
}
const focusQuotes = [
  "Small progress is still progress.",
  "Focus on the task, not the clock.",
  "Your future is built by what you do today.",
  "One step at a time. Keep going.",
  "Discipline creates freedom.",
  "Stay consistent. Results will follow.",
  "You are closer than you think.",
  "Give this moment your full attention.",
  "Make this session count.",
  "The work you do today matters."
];

focusButton.addEventListener("click", openFocusMode);

function openFocusMode() {
  let section = document.getElementById("focusSection");

  if (section) {
    section.scrollIntoView({ behavior: "smooth" });
    return;
  }

  section = document.createElement("section");
  section.id = "focusSection";
  section.className = "focus-section";

      section.innerHTML = `
    <div class="focus-header">
      <div>
        <p class="eyebrow">YOUR PERSONAL STUDY SPACE</p>
        <h2>Focus Mode</h2>
        <p>Set your time. Remove distractions. Get started.</p>
      </div>
    </div>

    <div class="focus-setup">
      <h3>Choose your subject</h3>

      <select id="focusSubject">
        <option value="">Select a subject</option>
      </select>

      <h3>Set your focus duration</h3>

      <div class="focus-time-inputs">
        <div>
          <label for="focusHours">Hours</label>
          <input id="focusHours" type="number"
            min="0" max="99" value="0">
        </div>

        <div>
          <label for="focusMinutes">Minutes</label>
          <input id="focusMinutes" type="number"
            min="0" max="59" value="25">
        </div>
      </div>

      <p class="focus-hint">
        Choose any duration that works for your study session.
      </p>

      <button type="button" id="startFocusButton">
        Start Focus Session
      </button>
    </div>
  `;

  mainContent.appendChild(section);
    const focusSubject = document.getElementById("focusSubject");

  const savedSubjects = JSON.parse(
    localStorage.getItem("studyOS-subjects") || "[]"
  );

  savedSubjects.forEach(subject => {
    const option = document.createElement("option");
    option.value = typeof subject === "string" ? subject : subject.name;
    option.textContent = option.value;
    focusSubject.appendChild(option);
  });

  const hoursInput = document.getElementById("focusHours");
  const minutesInput = document.getElementById("focusMinutes");

    document.getElementById("startFocusButton")
    .addEventListener("click", () => {
      const selectedSubject = focusSubject.value;

      if (!selectedSubject) {
        alert("Please select a subject first.");
        return;
      }

      const hours = Number(hoursInput.value);
      const minutes = Number(minutesInput.value);

      if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 || hours > 99 ||
        minutes < 0 || minutes > 59
      ) {
        alert("Enter valid hours and minutes.");
        return;
      }

      const totalSeconds = (hours * 3600) + (minutes * 60);

      if (totalSeconds <= 0) {
        alert("Please choose a duration greater than zero.");
        return;
      }

      startFocusTimer(totalSeconds, selectedSubject);
    });

  section.scrollIntoView({ behavior: "smooth" });
}

function createFocusDisplay() {
  if (document.getElementById("focusOverlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "focusOverlay";
  overlay.className = "focus-overlay";

  overlay.innerHTML = `
    <button type="button" id="minimiseFocus"
      class="focus-minimise" aria-label="Minimise timer">
      ↓
    </button>

    <div class="focus-screen-content">
      <p class="focus-screen-label">FOCUS SESSION</p>

      <div id="focusCountdown" class="focus-countdown">
        00:25:00
      </div>

      <p id="focusQuote" class="focus-quote">
        Small progress is still progress.
      </p>

      <p id="focusStatus" class="focus-status">
        Stay focused.
      </p>
<div class="focus-controls">
  <button type="button" id="pauseFocus">Pause</button>
  <button type="button" id="resetFocus">Reset</button>
  <button type="button" id="endFocus">End Session</button>
</div>
    </div>
  `;

  document.body.appendChild(overlay);

  const mini = document.createElement("button");
  mini.type = "button";
  mini.id = "miniFocusTimer";
  mini.className = "mini-focus-timer";
  mini.innerHTML = `
    <span id="miniFocusCountdown">00:25:00</span>
    <span class="mini-focus-expand">↗</span>
  `;

  document.body.appendChild(mini);

  document.getElementById("minimiseFocus")
    .addEventListener("click", minimiseFocusTimer);

  document.getElementById("miniFocusTimer")
    .addEventListener("click", expandFocusTimer);

  document.getElementById("pauseFocus")
    .addEventListener("click", toggleFocusPause);

  document.getElementById("resetFocus")
    .addEventListener("click", resetFocusTimer);
  document.getElementById("endFocus")
  .addEventListener("click", endFocusSession);
}

function formatFocusTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(secs).padStart(2, "0")
  ].join(":");
}

function saveFocusState() {
  localStorage.setItem("studyOS-focus", JSON.stringify({
    duration: focusDuration,
    remaining: focusRemaining,
    endTime: focusEndTime,
    running: focusRunning,
    quoteIndex: focusLastQuote
  }));
}

function startFocusTimer(seconds, subject) {
  clearInterval(focusInterval);

  focusDuration = seconds;
  focusRemaining = seconds;
  focusSubjectName = subject;
  focusAccumulatedMs = 0;
  focusSegmentStartedAt = Date.now();
  focusSessionSaved = false;
  focusRunning = true;
  focusEndTime = Date.now() + seconds * 1000;
  focusLastQuote = 0;

  createFocusDisplay();
  showFocusOverlay();
  updateFocusDisplay();

  saveFocusState();

  focusInterval = setInterval(updateFocusTimer, 250);
}

function updateFocusTimer() {
  if (!focusRunning || !focusEndTime) return;

  focusRemaining = Math.max(
    0,
    Math.ceil((focusEndTime - Date.now()) / 1000)
  );

  updateFocusDisplay();
  saveFocusState();

  if (focusRemaining <= 0) {
    finishFocusTimer();
  }
}

function updateFocusDisplay() {
  const formatted = formatFocusTime(focusRemaining);

  const countdown = document.getElementById("focusCountdown");
  const miniCountdown = document.getElementById("miniFocusCountdown");

  if (countdown) countdown.textContent = formatted;
  if (miniCountdown) miniCountdown.textContent = formatted;

  const pauseButton = document.getElementById("pauseFocus");
  if (pauseButton) {
    pauseButton.textContent = focusRunning ? "Pause" : "Resume";
  }

  const status = document.getElementById("focusStatus");

  if (status) {
    status.textContent = focusRunning
      ? "Stay focused."
      : "Session paused.";
  }

  if (focusRunning) {
    const elapsed = focusDuration - focusRemaining;
    const quoteIndex = Math.floor(elapsed / 300);

    if (
      quoteIndex > focusLastQuote &&
      quoteIndex < focusQuotes.length
    ) {
      focusLastQuote = quoteIndex;

      const quote = document.getElementById("focusQuote");
      if (quote) {
        quote.textContent = focusQuotes[
          quoteIndex % focusQuotes.length
        ];
      }
    }
  }
}

function showFocusOverlay() {
  document.getElementById("focusOverlay")
    ?.classList.add("active");

  document.getElementById("miniFocusTimer")
    ?.classList.remove("visible");

  document.body.classList.add("focus-active");
}

function minimiseFocusTimer() {
  document.getElementById("focusOverlay")
    ?.classList.remove("active");

  document.getElementById("miniFocusTimer")
    ?.classList.add("visible");

  document.body.classList.remove("focus-active");
}

function expandFocusTimer() {
  showFocusOverlay();
}

function toggleFocusPause() {
  if (focusRunning) {
    focusRemaining = Math.max(
      0,
      Math.ceil((focusEndTime - Date.now()) / 1000)
    );

    focusAccumulatedMs += Date.now() - focusSegmentStartedAt;
    focusSegmentStartedAt = null;

    focusRunning = false;
    focusEndTime = null;
    clearInterval(focusInterval);

    if (focusRemaining <= 0) {
      finishFocusTimer();
      return;
    }
  } else {
    focusRunning = true;
    focusSegmentStartedAt = Date.now();
    focusEndTime = Date.now() + focusRemaining * 1000;

    clearInterval(focusInterval);
    focusInterval = setInterval(updateFocusTimer, 250);
  }

  updateFocusDisplay();
  saveFocusState();
}

function resetFocusTimer() {
  clearInterval(focusInterval);

  focusRemaining = focusDuration;
  focusRunning = false;
  focusEndTime = null;
  focusSegmentStartedAt = null;
  focusAccumulatedMs = 0;
  focusSessionSaved = false;
  focusLastQuote = 0;

  updateFocusDisplay();
  saveFocusState();
}

function finishFocusTimer() {
  saveFocusStudySession();

  clearInterval(focusInterval);

  focusRemaining = 0;
  focusRunning = false;
  focusEndTime = null;
  focusSegmentStartedAt = null;

  updateFocusDisplay();
  saveFocusState();

  const status = document.getElementById("focusStatus");

  if (status) {
    status.textContent = "Focus session completed!";
  }

  const pauseButton = document.getElementById("pauseFocus");

  if (pauseButton) {
    pauseButton.disabled = true;
  }
}

function endFocusSession() {
  const confirmEnd = confirm(
    "Are you sure you want to end this focus session?"
  );

  if (!confirmEnd) return;

  saveFocusStudySession();

  clearInterval(focusInterval);

  focusRunning = false;
  focusSegmentStartedAt = null;
  focusEndTime = null;
  focusRemaining = 0;
  focusDuration = 0;
  focusLastQuote = 0;

  localStorage.removeItem("studyOS-focus");

  document.getElementById("focusOverlay")?.remove();
  document.getElementById("miniFocusTimer")?.remove();

  document.body.classList.remove("focus-active");
}

function handleFocusPageHide() {
  if (!focusSubjectName || focusSessionSaved) return;

  // Save only the time actually spent studying.
  saveFocusStudySession();

  clearInterval(focusInterval);

  focusRunning = false;
  focusSegmentStartedAt = null;
  focusEndTime = null;

  // Prevent an old timer from being restored.
  localStorage.removeItem("studyOS-focus");
}

window.addEventListener("pagehide", handleFocusPageHide);

window.addEventListener("pageshow", event => {
  if (!event.persisted || !focusSessionSaved) return;

  // Clean up an old session restored from browser cache.
  clearInterval(focusInterval);

  document.getElementById("focusOverlay")?.remove();
  document.getElementById("miniFocusTimer")?.remove();
  document.body.classList.remove("focus-active");

  focusRunning = false;
  focusRemaining = 0;
  focusDuration = 0;
  focusEndTime = null;
  focusSegmentStartedAt = null;
  focusSubjectName = "";
  focusAccumulatedMs = 0;
  focusSessionSaved = false;

  localStorage.removeItem("studyOS-focus");
});



/* =================================
   STUDY OS — TIMETABLE FOUNDATION
================================= */

const timetableButton = document.getElementById("timetableBtn");

timetableButton.addEventListener("click", openTimetable);

function openTimetable() {
  let section = document.getElementById("timetableSection");

  if (section) {
    section.scrollIntoView({ behavior: "smooth" });
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastDate = new Date(today);
  lastDate.setDate(lastDate.getDate() + 29);

  let selectedDate = new Date(today);

  function dateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getWeekStart(date) {
    const result = new Date(date);
    const day = result.getDay();
    result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
    result.setHours(0, 0, 0, 0);
    return result;
  }

  function formatDate(date, options) {
    return date.toLocaleDateString("en-IN", options);
  }

  section = document.createElement("section");
  section.id = "timetableSection";
  section.className = "timetable-section";

  section.innerHTML = `
    <div class="timetable-header">
      <div>
        <p class="eyebrow">PLAN YOUR NEXT 30 DAYS</p>
        <h2>My Timetable</h2>
        <p>Build your schedule, one time slot at a time.</p>
      </div>
      <div class="timetable-range">
        <strong>30</strong>
        <span>Days</span>
      </div>
    </div>

    <div class="timetable-calendar">
      <div class="timetable-week-heading">
        <button id="previousWeek" type="button"
          aria-label="Previous week">‹</button>
        <div>
          <h3 id="timetableWeekLabel">This week</h3>
          <p id="timetableRangeLabel"></p>
        </div>
        <button id="nextWeek" type="button"
          aria-label="Next week">›</button>
      </div>

      <div id="timetableDays" class="timetable-days"></div>
    </div>

    <div class="timetable-day-panel">
      <div class="timetable-day-heading">
        <div>
          <p class="eyebrow">SELECTED DATE</p>
          <h3 id="selectedDayTitle"></h3>
        </div>
        <span id="selectedDayLabel"></span>
      </div>

      <button
        type="button"
        id="addSessionToggle"
        class="add-session-toggle">
        + Add Study Session
      </button>

      <form id="sessionForm" class="session-form" hidden>
        <h4 id="sessionFormTitle">New Study Session</h4>

        <label for="sessionSubject">Subject</label>
        <select id="sessionSubject" required>
          <option value="">Choose a subject</option>
        </select>

        <label for="sessionTitle">Session Title</label>
        <input
          type="text"
          id="sessionTitle"
          placeholder="e.g. Chapter 3 Revision"
          maxlength="100"
          required
        />

        <div class="session-time-fields">
          <div>
            <label for="sessionStart">Start Time</label>
            <input type="time" id="sessionStart" required />
          </div>

          <div>
            <label for="sessionEnd">End Time</label>
            <input type="time" id="sessionEnd" required />
          </div>
        </div>

        <label for="sessionNotes">Notes (Optional)</label>
        <textarea
          id="sessionNotes"
          placeholder="What do you plan to study?"
          maxlength="300"
          rows="3"
        ></textarea>

        <div class="session-form-actions">
          <button type="submit" id="saveSessionButton">
            Save Session
          </button>
          <button type="button" id="cancelSessionButton">
            Cancel
          </button>
        </div>
      </form>

      <div id="timetableSessions" class="timetable-sessions">
      
        <div class="timetable-empty">
          <span class="timetable-empty-icon">◷</span>
          <h4>No sessions planned</h4>
          <p>Your time slots for this date will appear here.</p>
        </div>
      </div>
    </div>
      `;

  mainContent.appendChild(section);

  const daysContainer = document.getElementById("timetableDays");
  const weekLabel = document.getElementById("timetableWeekLabel");
  const rangeLabel = document.getElementById("timetableRangeLabel");
  const selectedTitle = document.getElementById("selectedDayTitle");
  const selectedLabel = document.getElementById("selectedDayLabel");

  const previousButton = document.getElementById("previousWeek");
  const nextButton = document.getElementById("nextWeek");

  function renderTimetableCalendar() {
    daysContainer.replaceChildren();

    const weekStart = getWeekStart(selectedDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    weekLabel.textContent =
      formatDate(weekStart, { day: "numeric", month: "short" }) +
      " – " +
      formatDate(weekEnd, { day: "numeric", month: "short" });

    const visibleStart = new Date(
      Math.max(weekStart.getTime(), today.getTime())
    );

    const visibleEnd = new Date(
      Math.min(weekEnd.getTime(), lastDate.getTime())
    );

    rangeLabel.textContent =
      "Available until " +
      formatDate(lastDate, {
        day: "numeric",
        month: "long"
      });

    const cursor = new Date(visibleStart);

    while (cursor <= visibleEnd) {
      const date = new Date(cursor);

      const dayButton = document.createElement("button");
      dayButton.type = "button";
      dayButton.className = "timetable-day";

      if (dateKey(date) === dateKey(selectedDate)) {
        dayButton.classList.add("active");
      }

      const dayName = document.createElement("span");
      dayName.textContent = formatDate(date, {
        weekday: "short"
      });

      const dayNumber = document.createElement("strong");
      dayNumber.textContent = date.getDate();

      dayButton.append(dayName, dayNumber);

      dayButton.addEventListener("click", () => {
        selectedDate = new Date(date);
        renderTimetableCalendar();
      });

      daysContainer.appendChild(dayButton);
      cursor.setDate(cursor.getDate() + 1);
    }

    selectedTitle.textContent = formatDate(selectedDate, {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

    selectedLabel.textContent =
      dateKey(selectedDate) === dateKey(today)
        ? "TODAY"
        : "PLANNED DAY";

    previousButton.disabled =
      weekStart <= getWeekStart(today);

    const nextWeekStart = new Date(weekStart);
    nextWeekStart.setDate(nextWeekStart.getDate() + 7);

    nextButton.disabled = nextWeekStart > lastDate;
    renderSessions();
  }

  previousButton.addEventListener("click", () => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() - 7);

    if (nextDate < today) return;

    selectedDate = nextDate;
    renderTimetableCalendar();
  });

  nextButton.addEventListener("click", () => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() + 7);

    if (nextDate > lastDate) return;

    selectedDate = nextDate;
    renderTimetableCalendar();
  });
    
  const addSessionButton = document.getElementById("addSessionToggle");
  const sessionForm = document.getElementById("sessionForm");
  const cancelSessionButton = document.getElementById("cancelSessionButton");
  const subjectSelect = document.getElementById("sessionSubject");
  let editingSessionId = null;
  let editingSessionDateKey = null;
  let timetableSessions = {};

  try {
    timetableSessions = JSON.parse(
      localStorage.getItem("studyOS-timetable") || "{}"
    );
  } catch (error) {
    timetableSessions = {};
  }

  function saveTimetableSessions() {
    localStorage.setItem(
      "studyOS-timetable",
      JSON.stringify(timetableSessions)
    );
  }

function renderSessions() {
  const container = document.getElementById("timetableSessions");
  container.replaceChildren();

  const key = dateKey(selectedDate);
  const sessions = timetableSessions[key] || [];

  if (sessions.length === 0) {
    const empty = document.createElement("div");
    empty.className = "timetable-empty";
    empty.innerHTML = `
      <span class="timetable-empty-icon">◷</span>
      <h4>No sessions planned</h4>
      <p>Your time slots for this date will appear here.</p>
    `;
    container.appendChild(empty);
    return;
  }

  sessions.sort((a, b) => a.start.localeCompare(b.start));

  sessions.forEach(session => {
    const card = document.createElement("div");
    card.className = "session-card";

    const header = document.createElement("div");
    header.className = "session-card-header";

    const title = document.createElement("h4");
    title.textContent = session.title;

    const actions = document.createElement("div");
    actions.className = "session-card-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "session-edit-btn";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      editingSessionId = session.id;
      editingSessionDateKey = key;
      loadSessionSubjects();

      subjectSelect.value = session.subject;
      document.getElementById("sessionTitle").value = session.title;
      document.getElementById("sessionStart").value = session.start;
      document.getElementById("sessionEnd").value = session.end;
      document.getElementById("sessionNotes").value = session.notes || "";

      document.getElementById("sessionFormTitle").textContent =
        "Edit Study Session";

      document.getElementById("saveSessionButton").textContent =
        "Update Session";

      sessionForm.hidden = false;
      addSessionButton.hidden = true;

      sessionForm.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "session-delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      if (!confirm("Are you sure you want to delete this study session?")) {
        return;
      }

      timetableSessions[key] = timetableSessions[key].filter(
        item => item.id !== session.id
      );

      saveTimetableSessions();
      renderSessions();
    });

    actions.append(editButton, deleteButton);
    header.append(title, actions);

    const time = document.createElement("p");
    time.textContent = `${session.start} – ${session.end}`;

    const subject = document.createElement("p");
    subject.textContent = session.subject;

    card.append(header, time, subject);

    if (session.notes) {
      const notes = document.createElement("p");
      notes.textContent = session.notes;
      card.appendChild(notes);
    }

    container.appendChild(card);
  });
}
  

  
function loadSessionSubjects() {
  const subjects = JSON.parse(
    localStorage.getItem("studyOS-subjects") || "[]"
  );

  subjectSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Choose a subject";
  subjectSelect.appendChild(placeholder);

  subjects.forEach(subject => {
    const option = document.createElement("option");
    option.value = subject.name;
    option.textContent = subject.name;
    subjectSelect.appendChild(option);
  });
}

function resetSessionForm() {
  editingSessionId = null;
  editingSessionDateKey = null;

  sessionForm.reset();
  sessionForm.hidden = true;
  addSessionButton.hidden = false;

  document.getElementById("sessionFormTitle").textContent =
    "New Study Session";

  document.getElementById("saveSessionButton").textContent =
    "Save Session";
}

addSessionButton.addEventListener("click", () => {
  resetSessionForm();
  loadSessionSubjects();

  sessionForm.hidden = false;
  addSessionButton.hidden = true;
});

cancelSessionButton.addEventListener("click", () => {
  resetSessionForm();
});

sessionForm.addEventListener("submit", event => {
  event.preventDefault();

  const subject = subjectSelect.value;
  const title = document.getElementById("sessionTitle").value.trim();
  const start = document.getElementById("sessionStart").value;
  const end = document.getElementById("sessionEnd").value;
  const notes = document.getElementById("sessionNotes").value.trim();

  if (!subject) {
    alert("Please choose a subject.");
    return;
  }

  if (start >= end) {
    alert("End time must be later than start time.");
    return;
  }

  const key = editingSessionDateKey || dateKey(selectedDate);
  const sessions = timetableSessions[key] || [];

  const overlaps = sessions.some(session =>
    session.id !== editingSessionId &&
    start < session.end &&
    end > session.start
  );

  if (overlaps) {
    alert("This session overlaps with another session.");
    return;
  }

  if (editingSessionId) {
    const index = sessions.findIndex(
      session => session.id === editingSessionId
    );

    if (index === -1) {
      alert("Session not found. Please try again.");
      resetSessionForm();
      return;
    }

    sessions[index] = {
      ...sessions[index],
      subject,
      title,
      start,
      end,
      notes
    };
  } else {
    sessions.push({
      id: "session-" + Date.now(),
      subject,
      title,
      start,
      end,
      notes
    });
  }

  timetableSessions[key] = sessions;
  saveTimetableSessions();

  resetSessionForm();
  renderSessions();
});

  renderSessions();
  
  renderTimetableCalendar();

  section.scrollIntoView({ behavior: "smooth" });
}


/* ==============================
   STUDY OS — NOTES MODULE
================================= */

const notesButton = document.getElementById("notesBtn");

notesButton.addEventListener("click", openNotes);

function openNotes() {
  let section = document.getElementById("notesSection");

  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  section = document.createElement("section");
  section.id = "notesSection";
  section.className = "notes-section";

    section.innerHTML = `
    <div class="notes-header">
      <div>
        <p class="eyebrow">YOUR PERSONAL LIBRARY</p>
        <h2>My Notes</h2>
        <p>Keep your study material organised.</p>
      </div>

      <div class="notes-total">
        <strong id="notesFolderCount">0</strong>
        <span>Folders</span>
      </div>
    </div>

    <div id="notesView"></div>
  `;

  mainContent.appendChild(section);


  let folders = [];
  let notes = [];

  try {
    folders = JSON.parse(
      localStorage.getItem("studyOS-note-folders") || "[]"
    );

    notes = JSON.parse(
      localStorage.getItem("studyOS-notes") || "[]"
    );

    if (!Array.isArray(folders)) folders = [];
    if (!Array.isArray(notes)) notes = [];
  } catch (error) {
    folders = [];
    notes = [];
  }

  function saveFolders() {
    try {
      localStorage.setItem(
        "studyOS-note-folders",
        JSON.stringify(folders)
      );
      return true;
    } catch (error) {
      alert("Could not save folders. Check available storage.");
      return false;
    }
  }

  
  function saveNotes() {
    try {
      localStorage.setItem(
        "studyOS-notes",
        JSON.stringify(notes)
      );
      return true;
    } catch (error) {
      alert("Could not save notes. Check available storage.");
      return false;
    }
  }
  
  // NOTES ATTACHMENT STORAGE — IndexedDB

  let attachmentDBPromise = null;

  function getAttachmentDB() {
    if (!("indexedDB" in window)) {
      return Promise.reject(
        new Error("IndexedDB is not supported.")
      );
    }

    if (!attachmentDBPromise) {
      attachmentDBPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(
          "studyOS-attachments",
          1
        );

        request.onupgradeneeded = () => {
          const db = request.result;

          if (!db.objectStoreNames.contains("attachments")) {
            const store = db.createObjectStore(
              "attachments",
              { keyPath: "id" }
            );

            store.createIndex(
              "noteId",
              "noteId",
              { unique: false }
            );
          }
        };

        request.onsuccess = () => resolve(request.result);

        request.onerror = () => reject(request.error);
      });
    }

    return attachmentDBPromise;
  }

  async function storeNoteAttachment(file, noteId) {
    const db = await getAttachmentDB();

    const attachment = {
      id: "attachment-" + Date.now() + "-" +
        Math.random().toString(36).slice(2, 8),
      noteId,
      name: file.name,
      type: file.type,
      size: file.size,
      blob: file,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        "attachments",
        "readwrite"
      );

      transaction.objectStore("attachments").put(attachment);

      transaction.oncomplete = () => resolve(attachment);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  async function getNoteAttachments(noteId) {
    const db = await getAttachmentDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        "attachments",
        "readonly"
      );

      const request = transaction
        .objectStore("attachments")
        .index("noteId")
        .getAll(noteId);

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async function deleteNoteAttachments(noteId) {
    const db = await getAttachmentDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        "attachments",
        "readwrite"
      );

      const store = transaction.objectStore("attachments");
      const request = store.index("noteId").openCursor(noteId);

      request.onsuccess = () => {
        const cursor = request.result;

        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }
   async function deleteNoteAttachmentById(attachmentId) {
    const db = await getAttachmentDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        "attachments",
        "readwrite"
      );

      transaction.objectStore("attachments").delete(attachmentId);

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
   }
  function createButton(text, className, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = className;
    button.addEventListener("click", action);
    return button;
  }

  function renderFolders() {
    notesView.replaceChildren();

    document.getElementById("notesFolderCount").textContent =
      folders.length;

    const toolbar = document.createElement("div");
    toolbar.className = "notes-toolbar";

    const heading = document.createElement("h3");
    heading.textContent = "Your Folders";

    const addButton = createButton(
      "+ New Folder",
      "notes-primary-btn",
      addFolder
    );

    toolbar.append(heading, addButton);

    const grid = document.createElement("div");
    grid.className = "notes-folder-grid";

    if (folders.length === 0) {
      const empty = document.createElement("div");
      empty.className = "notes-empty";
      empty.textContent =
        "No folders yet. Create your first subject folder.";
      grid.appendChild(empty);
    }

    folders.forEach(folder => {
      const card = document.createElement("article");
      card.className = "notes-folder-card notes-folder-clickable";

      const icon = document.createElement("div");
      icon.className = "notes-folder-icon";
      icon.textContent = "📁";

      const name = document.createElement("h4");
      name.textContent = folder.name;

      const count = document.createElement("p");
      const folderNoteCount = notes.filter(
        note => note.folderId === folder.id
      ).length;

      count.textContent =
        folderNoteCount + (folderNoteCount === 1 ? " note" : " notes");

      const actions = document.createElement("div");
      actions.className = "notes-folder-actions";

      const renameButton = createButton(
        "Rename",
        "",
        event => {}
      );

      // Replace the temporary handler with the rename action.
      renameButton.addEventListener("click", event => {
        event.stopPropagation();

        const updatedName = prompt(
          "Enter the new folder name:",
          folder.name
        );

        if (!updatedName || !updatedName.trim()) return;

        const cleanName = updatedName.trim();

        if (folders.some(item =>
          item.id !== folder.id &&
          item.name.toLowerCase() === cleanName.toLowerCase()
        )) {
          alert("A folder with this name already exists.");
          return;
        }

        folder.name = cleanName;

        if (saveFolders()) renderFolders();
      });

            const deleteButton = createButton(
        "Delete",
        "",
        async event => {
          event.stopPropagation();

          if (!confirm(
            "Delete this folder, all its notes and attachments?"
          )) return;

          const oldFolders = folders;
          const oldNotes = notes;

          const folderNotes = notes.filter(
            note => note.folderId === folder.id
          );

          folders = folders.filter(item => item.id !== folder.id);
          notes = notes.filter(note => note.folderId !== folder.id);

          if (!saveFolders()) {
            folders = oldFolders;
            notes = oldNotes;
            return;
          }

          if (!saveNotes()) {
            folders = oldFolders;
            notes = oldNotes;
            saveFolders();
            return;
          }

          try {
            for (const note of folderNotes) {
              await deleteNoteAttachments(note.id);
            }
          } catch (error) {
            console.error("Folder attachment cleanup failed:", error);
            alert("Folder deleted, but some attachments could not be removed.");
          }

          renderFolders();
        }
      );

      actions.append(renameButton, deleteButton);
      card.append(icon, name, count, actions);

      card.addEventListener("click", () => {
        renderFolder(folder);
      });

      grid.appendChild(card);
    });

    notesView.append(toolbar, grid);
  }

  function addFolder() {
    const folderName = prompt("Enter subject folder name:");

    if (!folderName || !folderName.trim()) return;

    const cleanName = folderName.trim();

    if (folders.some(folder =>
      folder.name.toLowerCase() === cleanName.toLowerCase()
    )) {
      alert("This folder already exists.");
      return;
    }

    folders.push({
      id: "note-folder-" + Date.now(),
      name: cleanName,
      createdAt: new Date().toISOString()
    });

    if (!saveFolders()) {
      folders.pop();
      return;
    }

    renderFolders();
  }

  function renderFolder(folder) {
    notesView.replaceChildren();

    const toolbar = document.createElement("div");
    toolbar.className = "notes-toolbar notes-folder-toolbar";

    const backButton = createButton(
      "← Back to folders",
      "notes-back-btn",
      renderFolders
    );

    const addButton = createButton(
      "+ Add Note",
      "notes-primary-btn",
      () => renderEditor(folder, null)
    );

    toolbar.append(backButton, addButton);

    const heading = document.createElement("h3");
    heading.className = "notes-folder-heading";
    heading.textContent = folder.name;

    const list = document.createElement("div");
    list.className = "notes-list";

    const folderNotes = notes
      .filter(note => note.folderId === folder.id)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    if (folderNotes.length === 0) {
      const empty = document.createElement("div");
      empty.className = "notes-empty";
      empty.textContent =
        "This folder is empty. Tap + Add Note to create your first note.";
      list.appendChild(empty);
    }

    folderNotes.forEach(note => {
      const card = document.createElement("article");
      card.className = "notes-note-card";

      const title = document.createElement("h4");
      title.textContent = note.title;

      const preview = document.createElement("p");
      preview.textContent =
        note.content.trim().slice(0, 120) || "No text added yet.";

      const date = document.createElement("small");
      date.textContent =
        "Updated " + new Date(note.updatedAt).toLocaleDateString();

      const actions = document.createElement("div");
      actions.className = "notes-folder-actions";
             const viewButton = createButton(
        "View",
        "",
        () => renderNoteViewer(folder, note)
      );
      const editButton = createButton(
        "Edit",
        "",
        () => renderEditor(folder, note)
      );

            const deleteButton = createButton(
        "Delete",
        "",
        async () => {
          if (!confirm("Delete this note and all its attachments?")) return;

          const oldNotes = notes;
          notes = notes.filter(item => item.id !== note.id);

          if (!saveNotes()) {
            notes = oldNotes;
            return;
          }

          try {
            await deleteNoteAttachments(note.id);
          } catch (error) {
            console.error("Attachment cleanup failed:", error);
            alert("Note deleted, but some attachments could not be removed.");
          }

          renderFolder(folder);
        }
      );
      actions.append(viewButton, editButton, deleteButton);
      card.append(title, preview, date, actions);
      list.appendChild(card);
    });

    notesView.append(toolbar, heading, list);
  }
  function renderNoteViewer(folder, note) {
    notesView.replaceChildren();

    const viewer = document.createElement("article");
    viewer.className = "notes-reading-view";

    const toolbar = document.createElement("div");
    toolbar.className = "notes-toolbar notes-reading-toolbar";

    const backButton = createButton(
      "← Back to notes",
      "notes-back-btn",
      () => {
        document.body.classList.remove(
          "notes-reading-fullscreen-active"
        );
        renderFolder(folder);
      }
    );

    const fullscreenButton = document.createElement("button");
    fullscreenButton.className = "notes-fullscreen-toggle";
    fullscreenButton.type = "button";
    fullscreenButton.innerHTML = "↖↗<br>↙↘";
    fullscreenButton.setAttribute(
      "aria-label",
      "Open note fullscreen"
    );
    fullscreenButton.title = "Open fullscreen";

    fullscreenButton.addEventListener("click", () => {
      const isFullscreen = viewer.classList.toggle(
        "notes-reading-fullscreen"
      );

      document.body.classList.toggle(
        "notes-reading-fullscreen-active",
        isFullscreen
      );

      fullscreenButton.innerHTML = isFullscreen
        ? "↘↙<br>↗↖"
        : "↖↗<br>↙↘";

      fullscreenButton.setAttribute(
        "aria-label",
        isFullscreen
          ? "Exit note fullscreen"
          : "Open note fullscreen"
      );

      fullscreenButton.title = isFullscreen
        ? "Exit fullscreen"
        : "Open fullscreen";
    });

    toolbar.append(backButton, fullscreenButton);

    const title = document.createElement("h2");
    title.className = "notes-reading-title";
    title.textContent = note.title;

    const updated = document.createElement("small");
    updated.className = "notes-reading-date";
    updated.textContent =
      "Updated " + new Date(note.updatedAt).toLocaleDateString();

    const content = document.createElement("div");
    content.className = "notes-reading-content";
        if (note.contentFormat === "html") {
  const template = document.createElement("template");
  template.innerHTML = note.content || "";

  const allowedTags = [
    "P", "BR", "B", "STRONG", "I", "EM", "U",
    "H2", "H3", "H4", "UL", "OL", "LI", "BLOCKQUOTE"
  ];

  template.content.querySelectorAll("*").forEach(element => {
    if (!allowedTags.includes(element.tagName)) {
      element.replaceWith(...element.childNodes);
    } else {
      [...element.attributes].forEach(attribute => {
        element.removeAttribute(attribute.name);
      });
    }
  });

  content.appendChild(template.content);
} else {
  content.textContent = note.content || "No text added yet.";
        }
     const savedImagesSection = document.createElement("div");
    savedImagesSection.className = "notes-attachment-section";

    const savedImagesHeading = document.createElement("h4");
    savedImagesHeading.textContent = "Attached Images";

    const savedImagesGrid = document.createElement("div");
    savedImagesGrid.className = "notes-attachment-grid";

    savedImagesSection.append(
      savedImagesHeading,
      savedImagesGrid
    );

        getNoteAttachments(note.id)
      .then(attachments => {
        const images = attachments.filter(item =>
          item.type && item.type.startsWith("image/")
        );

        const pdfs = attachments.filter(item =>
          item.type === "application/pdf" ||
          item.name.toLowerCase().endsWith(".pdf")
        );
                const createRemoveButton = item => {
          return createButton(
            "Remove",
            "notes-attachment-remove",
            async () => {
              if (!confirm(
                `Remove "${item.name}" from this note?`
              )) return;

              try {
                await deleteNoteAttachmentById(item.id);
                renderNoteViewer(folder, note);
              } catch (error) {
                console.error("Attachment removal failed:", error);
                alert("Could not remove this attachment. Please try again.");
              }
            }
          );
        };

        if (images.length > 0) {
                    images.forEach(item => {
            const card = document.createElement("div");
            card.className = "notes-attachment-card";

            const image = document.createElement("img");
            image.className = "notes-attachment-preview";
            image.src = URL.createObjectURL(item.blob);
            image.alt = item.name;
            image.style.height = "auto";

            const removeButton = createRemoveButton(item);

            card.append(image, removeButton);
            savedImagesGrid.appendChild(card);
          });

          viewer.appendChild(savedImagesSection);
        }

        if (pdfs.length > 0) {
          const pdfSection = document.createElement("div");
          pdfSection.className = "notes-attachment-section";

          const pdfHeading = document.createElement("h4");
          pdfHeading.textContent = "Attached PDFs";

          const pdfGrid = document.createElement("div");
          pdfGrid.className = "notes-attachment-grid notes-pdf-grid";

          pdfs.forEach(item => {
  const card = document.createElement("div");
  card.className = "notes-attachment-card notes-pdf-card";

  const pdfBadge = document.createElement("span");
  pdfBadge.className = "notes-pdf-badge";
  pdfBadge.textContent = "PDF";

  const fileName = document.createElement("p");
  fileName.className = "notes-pdf-name";
  fileName.textContent = item.name;

  const pdfUrl = URL.createObjectURL(item.blob);

  const openLink = document.createElement("a");
  openLink.href = pdfUrl;
  openLink.target = "_blank";
  openLink.rel = "noopener";
  openLink.className = "notes-pdf-open";
  openLink.textContent = "Open";

  const removeButton = createRemoveButton(item);

  card.append(pdfBadge, fileName, openLink, removeButton);
  pdfGrid.appendChild(card);
});

          pdfSection.append(pdfHeading, pdfGrid);
          viewer.appendChild(pdfSection);
        }
      })
      .catch(error => {
        console.error("Could not load note attachments:", error);
      });
    viewer.append(toolbar, title, updated, content);
    notesView.appendChild(viewer);
  }
  function renderEditor(folder, existingNote) {
    notesView.replaceChildren();

    const toolbar = document.createElement("div");
    toolbar.className = "notes-toolbar";

    const backButton = createButton(
      "← Back to notes",
      "notes-back-btn",
      () => renderFolder(folder)
    );

    toolbar.appendChild(backButton);

    const editor = document.createElement("div");
    editor.className = "notes-editor";

    const titleLabel = document.createElement("label");
    titleLabel.textContent = "Note title";

    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.placeholder = "e.g. Psychology Chapter 1 Notes";
    titleInput.value = existingNote ? existingNote.title : "";

    const contentLabel = document.createElement("label");
    contentLabel.textContent = "Your notes";

        const contentInput = document.createElement("div");
    contentInput.className = "notes-rich-editor";
    contentInput.contentEditable = "true";
    contentInput.setAttribute("role", "textbox");
    contentInput.setAttribute("aria-multiline", "true");
    contentInput.setAttribute("aria-label", "Your notes");
    contentInput.setAttribute(
      "data-placeholder",
      "Start writing your notes here..."
    );
    contentInput.spellcheck = true;
    if (existingNote) {
  if (existingNote.contentFormat === "html") {
    const template = document.createElement("template");
    template.innerHTML = existingNote.content || "";

    const allowedTags = [
      "P", "BR", "B", "STRONG", "I", "EM", "U",
      "H2", "H3", "H4", "UL", "OL", "LI", "BLOCKQUOTE"
    ];

    template.content.querySelectorAll("*").forEach(element => {
      if (!allowedTags.includes(element.tagName)) {
        element.replaceWith(...element.childNodes);
      } else {
        [...element.attributes].forEach(attribute => {
          element.removeAttribute(attribute.name);
        });
      }
    });

    contentInput.appendChild(template.content);
  } else {
    contentInput.textContent = existingNote.content || "";
  }
    }
    
  // NOTES ATTACHMENT STORAGE — IndexedDB

  let attachmentDBPromise = null;

  function getAttachmentDB() {
    if (!("indexedDB" in window)) {
      return Promise.reject(
        new Error("IndexedDB is not supported.")
      );
    }

    if (!attachmentDBPromise) {
      attachmentDBPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(
          "studyOS-attachments",
          1
        );

        request.onupgradeneeded = () => {
          const db = request.result;

          if (!db.objectStoreNames.contains("attachments")) {
            const store = db.createObjectStore(
              "attachments",
              { keyPath: "id" }
            );

            store.createIndex(
              "noteId",
              "noteId",
              { unique: false }
            );
          }
        };

        request.onsuccess = () => resolve(request.result);

        request.onerror = () => reject(request.error);
      });
    }

    return attachmentDBPromise;
  }

  async function storeNoteAttachment(file, noteId) {
    const db = await getAttachmentDB();

    const attachment = {
      id: "attachment-" + Date.now() + "-" +
        Math.random().toString(36).slice(2, 8),
      noteId,
      name: file.name,
      type: file.type,
      size: file.size,
      blob: file,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        "attachments",
        "readwrite"
      );

      transaction.objectStore("attachments").put(attachment);

      transaction.oncomplete = () => resolve(attachment);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  async function getNoteAttachments(noteId) {
    const db = await getAttachmentDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        "attachments",
        "readonly"
      );

      const request = transaction
        .objectStore("attachments")
        .index("noteId")
        .getAll(noteId);

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async function deleteNoteAttachments(noteId) {
    const db = await getAttachmentDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        "attachments",
        "readwrite"
      );

      const store = transaction.objectStore("attachments");
      const request = store.index("noteId").openCursor(noteId);

      request.onsuccess = () => {
        const cursor = request.result;

        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
          }
  
    
    // IMAGE ATTACHMENT PICKER

    const pendingImageFiles = [];

    const attachmentSection = document.createElement("div");
    attachmentSection.className = "notes-attachment-section";

    const attachmentHeading = document.createElement("h4");
    attachmentHeading.textContent = "Images & Screenshots";

    const imageInput = document.createElement("input");
    imageInput.type = "file";
    imageInput.accept = "image/*";
    imageInput.multiple = true;
    imageInput.className = "notes-attachment-input";

    const imagePreviewGrid = document.createElement("div");
    imagePreviewGrid.className = "notes-attachment-grid";

    imageInput.addEventListener("change", () => {
      const selectedFiles = Array.from(imageInput.files || []);

      selectedFiles.forEach(file => {
        if (!file.type.startsWith("image/")) return;

        if (file.size > 10 * 1024 * 1024) {
          alert(file.name + " is larger than 10 MB.");
          return;
        }

        if (pendingImageFiles.length >= 10) {
          alert("You can add up to 10 images per note.");
          return;
        }

        pendingImageFiles.push(file);

        const previewCard = document.createElement("div");
        previewCard.className = "notes-attachment-card";

        const previewImage = document.createElement("img");
        previewImage.className = "notes-attachment-preview";
        previewImage.src = URL.createObjectURL(file);
        previewImage.alt = file.name;

        const fileName = document.createElement("p");
        fileName.textContent = file.name;

        const removeButton = createButton(
          "Remove",
          "notes-attachment-remove",
          () => {
            const index = pendingImageFiles.indexOf(file);

            if (index !== -1) {
              pendingImageFiles.splice(index, 1);
            }

            URL.revokeObjectURL(previewImage.src);
            previewCard.remove();
          }
        );

        previewCard.append(
          previewImage,
          fileName,
          removeButton
        );

        imagePreviewGrid.appendChild(previewCard);
      });

      imageInput.value = "";
    });
    // PDF ATTACHMENT PICKER

    const pendingPdfFiles = [];

    const pdfHeading = document.createElement("h4");
    pdfHeading.textContent = "PDF Documents";

    const pdfInput = document.createElement("input");
    pdfInput.type = "file";
    pdfInput.accept = "application/pdf,.pdf";
    pdfInput.multiple = true;
    pdfInput.className = "notes-attachment-input";

    const pdfPreviewGrid = document.createElement("div");
    pdfPreviewGrid.className = "notes-attachment-grid";

    pdfInput.addEventListener("change", () => {
      const selectedFiles = Array.from(pdfInput.files || []);

      selectedFiles.forEach(file => {
        if (file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")) {
          return;
        }

        if (file.size > 20 * 1024 * 1024) {
          alert(file.name + " is larger than 20 MB.");
          return;
        }

        if (pendingPdfFiles.length >= 5) {
          alert("You can add up to 5 PDFs per note.");
          return;
        }

        pendingPdfFiles.push(file);

        const card = document.createElement("div");
        card.className = "notes-attachment-card";

        const fileName = document.createElement("p");
        fileName.textContent = "📄 " + file.name;

        const removeButton = createButton(
          "Remove",
          "notes-attachment-remove",
          () => {
            const index = pendingPdfFiles.indexOf(file);

            if (index !== -1) {
              pendingPdfFiles.splice(index, 1);
            }

            card.remove();
          }
        );

        card.append(fileName, removeButton);
        pdfPreviewGrid.appendChild(card);
      });

      pdfInput.value = "";
    });
        attachmentSection.append(
      attachmentHeading,
      imageInput,
      imagePreviewGrid,
      pdfHeading,
      pdfInput,
      pdfPreviewGrid
    );
    
        const formattingToolbar = document.createElement("div");
    formattingToolbar.className = "notes-formatting-toolbar";

    const formatButtons = [
      { label: "B", command: "bold", title: "Bold" },
      { label: "I", command: "italic", title: "Italic" },
      { label: "U", command: "underline", title: "Underline" },
      { label: "H2", command: "formatBlock", value: "h2", title: "Heading" },
      { label: "H3", command: "formatBlock", value: "h3", title: "Subheading" },
      { label: "• List", command: "insertUnorderedList", title: "Bullet list" },
      { label: "1. List", command: "insertOrderedList", title: "Numbered list" }
    ];

    const formatButtonElements = [];


function updateFormatButtonStates() {
  const selection = window.getSelection();
  let currentElement = selection && selection.anchorNode
    ? selection.anchorNode.nodeType === 1
      ? selection.anchorNode
      : selection.anchorNode.parentElement
    : null;

  if (currentElement && !contentInput.contains(currentElement)) {
    currentElement = null;
  }

  const blockElement = currentElement
    ? currentElement.closest("h2, h3, h4, p, li, div")
    : null;

  const isInside = tag => {
    return currentElement
      ? Boolean(currentElement.closest(tag))
      : false;
  };

  formatButtonElements.forEach(({ button, item }) => {
    let isActive = false;

    if (item.command === "formatBlock") {
      isActive = Boolean(
        blockElement &&
        blockElement.tagName.toLowerCase() === item.value
      );
    } else if (item.command === "insertUnorderedList") {
      isActive = isInside("ul");
    } else if (item.command === "insertOrderedList") {
      isActive = isInside("ol");
    } else {
      isActive = document.queryCommandState(item.command);
    }

    button.classList.toggle("is-active", isActive);
  });
}

formatButtons.forEach(item => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = item.label;
  button.title = item.title;
  button.className = "notes-format-btn";

  button.addEventListener("mousedown", event => {
    event.preventDefault();
  });

  button.addEventListener("click", () => {
    contentInput.focus();

    document.execCommand(
      item.command,
      false,
      item.value || null
    );

    updateFormatButtonStates();
  });

  formatButtonElements.push({ button, item });

  formattingToolbar.appendChild(button);
});

contentInput.addEventListener("keyup", updateFormatButtonStates);
contentInput.addEventListener("mouseup", updateFormatButtonStates);
contentInput.addEventListener("input", updateFormatButtonStates);

document.addEventListener("selectionchange", () => {
  if (contentInput.contains(document.activeElement)) {
    updateFormatButtonStates();
  }
});
    
    const actions = document.createElement("div");
    actions.className = "notes-editor-actions";

    const cancelButton = createButton(
      "Cancel",
      "notes-back-btn",
      () => renderFolder(folder)
    );

  
    const saveButton = createButton(
      "Save Note",
      "notes-primary-btn",
      async () => {
        const title = titleInput.value.trim();
        const content = contentInput.innerHTML;

        if (!title) {
          alert("Please enter a note title.");
          titleInput.focus();
          return;
        }

        const oldNoteData = existingNote ? { ...existingNote } : null;
        let noteId;
        if (existingNote) {
          noteId = existingNote.id;
          existingNote.title = title;
          existingNote.content = content;
          existingNote.contentFormat = "html";
          existingNote.updatedAt = new Date().toISOString();
        } else {
          noteId = "note-" + Date.now();

          const newNote = {
            id: noteId,
            folderId: folder.id,
            title,
            content,
            contentFormat: "html",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          notes.push(newNote);
          existingNote = newNote;
        }

        if (!saveNotes()) {
  if (existingNote && oldNoteData) {
    Object.assign(existingNote, oldNoteData);
  } else {
    notes = notes.filter(note => note.id !== noteId);
    existingNote = null;
  }
  return;
        }

        try {
                    while (pendingPdfFiles.length > 0) {
            const file = pendingPdfFiles[0];

            await storeNoteAttachment(file, noteId);

            pendingPdfFiles.shift();
                    }
          while (pendingImageFiles.length > 0) {
            const file = pendingImageFiles[0];

            await storeNoteAttachment(file, noteId);

            pendingImageFiles.shift();
          }
        } catch (error) {
          console.error("Image attachment save failed:", error);
          alert("Your note was saved, but some images could not be saved. Please try again.");
          return;
        }

        renderFolder(folder);
      }
    );
        actions.append(cancelButton, saveButton);

    editor.append(
  titleLabel,
  titleInput,
  contentLabel,
  formattingToolbar,
  contentInput,
  attachmentSection,
  actions
);


    notesView.append(toolbar, editor);
    titleInput.focus();
  }

  renderFolders();

  section.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}
