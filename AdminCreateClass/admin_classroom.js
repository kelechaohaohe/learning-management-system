// admin_classroom.js
const SUPABASE_URL = "https://mavdxyhwlfyzyarukwbr.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hdmR4eWh3bGZ5enlhcnVrd2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxNjc3MjYsImV4cCI6MjA3Mzc0MzcyNn0.ZCvZ8IYV6QzXZN5dNC7NxZIXZl0YBI2ThjBLisfebYQ";

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await Promise.all([loadStudents(), loadTeachers(), loadCourses()]);
  } catch (err) {
    console.error("Error loading initial data:", err);
  }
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
// Handle Form Submission
// -------------------------
document
  .getElementById("classroomForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const selectedCourses = Array.from(
      document.querySelectorAll("#lessonContainer input:checked")
    ).map((cb) => cb.value);

    const classroomData = {
      classroom_id: document.getElementById("classroomID").value,
      title: document.getElementById("classroomTitle").value,
      start_date: document.getElementById("startDate").value,
      duration: parseInt(document.getElementById("duration").value),
      owner: document.getElementById("owner").value,
      course_list: selectedCourses, //  Store JSON array into course_list
      students: Array.from(
        document.querySelectorAll("#students-container input:checked")
      ).map((cb) => cb.value),
    };

    const { data, error } = await supabase
      .from("classrooms")
      .insert([classroomData]);

    if (error) {
      alert("Error creating classroom: " + error.message);
      console.error(error);
    } else {
      alert("Classroom created successfully!");
      window.location.href = "../AdminPage/admin_dashboard.html";
    }
  });
