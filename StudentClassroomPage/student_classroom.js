document.addEventListener("DOMContentLoaded", () => {
  const themeCheckbox = document.querySelector(".theme-toggle input");
  const body = document.body;

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    body.classList.add("dark-mode");
    themeCheckbox.checked = true;
  }

  themeCheckbox.addEventListener("change", () => {
    if (themeCheckbox.checked) {
      // Enable dark mode
      body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      // Disable dark mode
      body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  });
});

// Classroom Fetching & Allocation Logic

// Get references to DOM elements
const classroomList = document.getElementById("classroom-list");
const messageDiv = document.getElementById("message");

// Run when page finishes loading
window.addEventListener("DOMContentLoaded", async () => {
  await loadClassrooms();
});


// Load classroom data from Supabase

async function loadClassrooms() {
  classroomList.innerHTML = `<tr><td colspan="4">Loading classrooms...</td></tr>`;

  const { data, error } = await supabase
    .from("classrooms") // your Supabase table name
    .select("*");

  if (error) {
    console.error("Error loading classrooms:", error);
    classroomList.innerHTML = `<tr><td colspan="4">Failed to load classrooms.</td></tr>`;
    return;
  }

  if (!data || data.length === 0) {
    classroomList.innerHTML = `<tr><td colspan="4">No classrooms found.</td></tr>`;
    return;
  }

  // Clear and populate table rows
  classroomList.innerHTML = "";
  data.forEach((classroom) => {
    const row = document.createElement("tr");

    const idCell = document.createElement("td");
    idCell.textContent = classroom.classroom_id;

    const titleCell = document.createElement("td");
    titleCell.textContent = classroom.title;

    const lessonsCell = document.createElement("td");
    lessonsCell.textContent = classroom.lessons || "0";

    const allocateCell = document.createElement("td");
    const allocateBtn = document.createElement("button");
    allocateBtn.textContent = "Allocate";
    allocateBtn.classList.add("allocate-btn");
    allocateBtn.addEventListener("click", () => allocateClassroom(classroom.id));
    allocateCell.appendChild(allocateBtn);

    row.appendChild(idCell);
    row.appendChild(titleCell);
    row.appendChild(lessonsCell);
    row.appendChild(allocateCell);

    classroomList.appendChild(row);
  });
}


// Handle Allocate Button

async function allocateClassroom(classroomId) {
  // Example: use stored student_id (replace this with your real student session logic)
  const studentId = localStorage.getItem("student_id");

  if (!studentId) {
    showMessage("No student ID found. Please log in.", "error");
    return;
  }

  const { error } = await supabase
    .from("student_classrooms")
    .insert([{ student_id: studentId, classroom_id: classroomId }]);

  if (error) {
    console.error("Allocation error:", error);
    showMessage("Failed to allocate classroom.", "error");
    return;
  }

  showMessage(`Successfully allocated to classroom ${classroomId}!`, "success");
}


// Utility: Show temporary message

function showMessage(text, type = "info") {
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;

  setTimeout(() => {
    messageDiv.textContent = "";
    messageDiv.className = "message";
  }, 3000);
}

