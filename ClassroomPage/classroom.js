const SUPABASE_URL = "https://mavdxyhwlfyzyarukwbr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hdmR4eWh3bGZ5enlhcnVrd2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxNjc3MjYsImV4cCI6MjA3Mzc0MzcyNn0.ZCvZ8IYV6QzXZN5dNC7NxZIXZl0YBI2ThjBLisfebYQ" ;

//  Use the global supabase object
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const studentsContainer = document.getElementById("students-container");
const teacherSelect = document.getElementById("teacher");

// -------------------------
// 2. Load Students from DB
// -------------------------
async function loadStudents(courseId) {
  const { data: students, error } = await supabase
    .from("users")
    .select("firstName, lastName, email")
    .eq("role", "student");

  if (error) {
    console.error("Error fetching students:", error);
    return;
  }

  studentsContainer.innerHTML = "";
  students.forEach(s => {
    const fullName = `${s.firstName} ${s.lastName}`;
    const div = document.createElement("div");
    div.classList.add("student-box");
    div.innerHTML = `
      <input type="checkbox" id="student-${s.email}" value="${s.email}">
      <label for="student-${s.email}">${fullName} (${s.email})</label>
    `;
    studentsContainer.appendChild(div);
  });
}

async function loadLessons() {
  const lessonContainer = document.getElementById("lessonContainer");
  lessonContainer.innerHTML = "";

  try {
    const { data: lessons, error } = await supabase
      .from("lessons")
      .select("id, title");

    if (error) throw error;

    lessons.forEach((lesson) => {
      const wrapper = document.createElement("div");
      wrapper.classList.add("lesson-box");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `lesson-${lesson.id}`;
      checkbox.value = lesson.id;

      const label = document.createElement("label");
      label.htmlFor = checkbox.id;
      label.textContent = lesson.title;

      wrapper.appendChild(checkbox);
      wrapper.appendChild(label);
      lessonContainer.appendChild(wrapper);
    });
  } catch (err) {
    console.error("Error loading lessons:", err);
  }
}
async function loadTeachers() {
  const { data: teachers, error } = await supabase
    .from("users")
    .select("firstName, lastName, email")
    .eq("role", "instructor");

  if (error) {
    console.error("Error fetching teachers:", error);
    return;
  }

  
  const teacherSelect = document.getElementById("teacher");
  teacherSelect.innerHTML = '<option value="">-- Choose a teacher --</option>';

  teachers.forEach(t => {
    const fullName = `${t.firstName} ${t.lastName}`;
    const opt = document.createElement("option");
    opt.value = t.email;
    opt.textContent = `${fullName} (${t.email})`;
    teacherSelect.appendChild(opt);
  });
}

document.getElementById("classroomForm").addEventListener("submit", async (event) => {
    event.preventDefault()

    const classroomID = document.getElementById("classroomID").value;
    const lessons = Array.from(
      document.querySelectorAll("#lessonContainer input[type=checkbox]:checked")
    ).map(cb => cb.value);
    const startDate = document.getElementById("startDate").value;
    const duration = parseInt(document.getElementById("duration").value);
    const students = Array.from(
        document.querySelectorAll("#students-container input[type=checkbox]:checked")
    ).map(cb => cb.value);
    const teacher = document.getElementById("teacher").value;

    let owner = document.getElementById("owner").value;
    if (teacher) {
      owner = teacher;  // now works fine
      }

    const { data, error } = await supabase
        .from("classrooms")
        .insert([
            {
                classroom_id: classroomID,
                lessons: lessons,
                owner: owner,
                start_date: startDate,
                duration: duration,
                duration: duration,
                students: students,          // single student
            }
        ]);

    if (error) {
        alert("Error creating classroom: " + error.message);
        console.error(error);
    } else {
        alert("Classroom created successfully!");
        console.log(data);
        // redirect to classroom list page
        window.location.href = "../InstructorClassroomPage/classroomPage.html";
    }
});

document.addEventListener("DOMContentLoaded", async () => {
    await loadStudents();
    await loadTeachers();
    await loadLessons();
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if (user && user.role === "instructor") {
    document.getElementById("owner").value = `${user.firstName} ${user.lastName}`;
  }
});

document.querySelector(".cancel-link").addEventListener("click", (e) => {
  e.preventDefault(); // stop default navigation
  window.history.back(); // go back to previous page
});