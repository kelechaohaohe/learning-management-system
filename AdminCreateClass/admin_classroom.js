// admin_classroom.js
const SUPABASE_URL = "https://mavdxyhwlfyzyarukwbr.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hdmR4eWh3bGZ5enlhcnVrd2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxNjc3MjYsImV4cCI6MjA3Mzc0MzcyNn0.ZCvZ8IYV6QzXZN5dNC7NxZIXZl0YBI2ThjBLisfebYQ";

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// -------------------------
// Get classroom ID if editing
// -------------------------
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  }
  const editId = getQueryParam("id");
  
// -------------------------
// Theme toggle setup
// -------------------------
document.addEventListener("DOMContentLoaded", () => {
    const themeCheckbox = document.querySelector(".theme-toggle input");
    const body = document.body;
  
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      body.classList.add("dark-mode");
      themeCheckbox.checked = true;
    }
  
    themeCheckbox.addEventListener("change", () => {
      body.classList.toggle("dark-mode", themeCheckbox.checked);
      localStorage.setItem("theme", themeCheckbox.checked ? "dark" : "light");
    });
  });

// -------------------------
// Load Students from DB
// -------------------------
async function loadStudents() {
  const { data: students, error } = await supabase
    .from("users")
    .select("firstName, lastName, email")
    .eq("role", "student");

  if (error) {
    console.error("Error fetching students:", error);
    return;
  }

  const container = document.getElementById("students-container");
  container.innerHTML = "";
  students.forEach((s) => {
    const fullName = `${s.firstName} ${s.lastName}`;
    const div = document.createElement("div");
    div.classList.add("student-box");
    div.innerHTML = `
      <input type="checkbox" id="student-${s.email}" value="${s.email}">
      <label for="student-${s.email}">${fullName} (${s.email})</label>
    `;
    container.appendChild(div);
  });
}

// -------------------------
// Load Courses (instead of lessons)
// -------------------------
async function loadCourses() {
  const { data: courses, error } = await supabase.from("courses").select("*");

  if (error) {
    console.error("Error fetching courses:", error);
    return;
  }

  const container = document.getElementById("lessonContainer");
  container.innerHTML = "";

  courses.forEach((course) => {
    const box = document.createElement("div");
    box.classList.add("lesson-box");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `course-${course.id}`;
    checkbox.value = course.id;

    const label = document.createElement("label");
    label.setAttribute("for", checkbox.id);
    label.textContent = course.title || course.course_name || `Course ${course.id}`;

    box.appendChild(checkbox);
    box.appendChild(label);
    container.appendChild(box);
  });
}

// -------------------------
// Load Instructors + Admins
// -------------------------
async function loadTeachers() {
  const { data: teachers, error } = await supabase
    .from("users")
    .select("firstName, lastName, email, role")
    .in("role", ["instructor", "admin"]);

  if (error) {
    console.error("Error fetching teachers:", error);
    return;
  }

  const select = document.getElementById("owner");
  select.innerHTML =
    '<option value="" disabled selected>-- Choose owner of classroom --</option>';

  teachers.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.email;
    opt.textContent = `${t.firstName} ${t.lastName} (${t.role})`;
    select.appendChild(opt);
  });

  // Prefill current admin/instructor
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  if (user) {
    select.value = user.email;
  }
}

// -------------------------
// Load Classroom if Editing
// -------------------------
async function loadClassroomForEdit(editId) {
    const { data, error } = await supabase
      .from("classrooms")
      .select("*")
      .eq("id", editId)
      .single();
  
    if (error) {
      console.error("Error loading classroom for edit:", error);
      return;
    }
  
    document.getElementById("classroomID").value = data.classroom_id;
    document.getElementById("classroomTitle").value = data.title;
    document.getElementById("startDate").value = data.start_date;
    document.getElementById("duration").value = data.duration;
    document.getElementById("owner").value = data.owner;
  
    // Prefill courses
    const selectedCourses = Array.isArray(data.course_list)
      ? data.course_list
      : JSON.parse(data.course_list || "[]");
  
    selectedCourses.forEach((id) => {
      const checkbox = document.getElementById(`course-${id}`);
      if (checkbox) checkbox.checked = true;
    });
  
    // Prefill students
    (data.students || []).forEach((email) => {
      const cb = document.getElementById(`student-${email}`);
      if (cb) cb.checked = true;
    });
  
    // Change button label
    document.querySelector("#classroomForm button[type=submit]").textContent =
      "Update Classroom";
  }
  
  // -------------------------
  // Handle Save (Draft or Publish)
  // -------------------------
  async function handleSave(isDraft) {
    const selectedCourses = Array.from(
      document.querySelectorAll("#lessonContainer input:checked")
    ).map((cb) => cb.value);
  
    const classroomData = {
      classroom_id: document.getElementById("classroomID").value,
      title: document.getElementById("classroomTitle").value,
      start_date: document.getElementById("startDate").value,
      duration: parseInt(document.getElementById("duration").value),
      owner: document.getElementById("owner").value,
      course_list: selectedCourses,
      students: Array.from(
        document.querySelectorAll("#students-container input:checked")
      ).map((cb) => cb.value),
      "Draft Mode": isDraft,
    };
  
    let result;
    if (editId) {
      result = await supabase
        .from("classrooms")
        .update(classroomData)
        .eq("id", editId);
    } else {
      result = await supabase.from("classrooms").insert([classroomData]);
    }
  
    const { error } = result;
    if (error) {
      alert("Error saving classroom: " + error.message);
      console.error(error);
    } else {
      alert(isDraft ? "Draft saved successfully!" : "Classroom published!");
      window.location.href = "../AdminClassroomPage/admin_classroom_page.html";
    }
  }
  
  // -------------------------
  // Hook up Save + Submit
  // -------------------------
  document.querySelector(".save-link").addEventListener("click", (e) => {
    e.preventDefault();
    handleSave(true); // Save draft
  });
  
  document.querySelector("#classroomForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleSave(false); // Publish
  });
  
  // -------------------------
  // Initialize
  // -------------------------
  document.addEventListener("DOMContentLoaded", async () => {
    await Promise.all([loadStudents(), loadTeachers(), loadCourses()]);
    if (editId) await loadClassroomForEdit(editId);
  });