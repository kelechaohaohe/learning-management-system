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
  const { data: lessons, error } = await supabase
    .from("lessons")
    .select("id, title");  // adjust column names

  if (error) {
    console.error("Error fetching lessons:", error);
    return;
  }

  const lessonSelect = document.getElementById("lesson");
  lessonSelect.innerHTML = '<option value="">-- Choose a lesson --</option>';

  lessons.forEach(l => {
    const opt = document.createElement("option");
    opt.value = l.id;
    opt.textContent = l.title;
    lessonSelect.appendChild(opt);
  });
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

    const startDate1 = new Date(document.getElementById("startDate").value);
    const endDate1 = new Date(document.getElementById("endDate").value);

    // ✅ Check that end date is after start date
    if (endDate1 <= startDate1) {
        alert("End date must be later than Start date!");
        return;
    }

    const classroomID = document.getElementById("classroomID").value;
    const lesson = document.getElementById("lesson").value;
    const owner = document.getElementById("owner").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const duration = parseInt(document.getElementById("duration").value);
    const students = Array.from(
        document.querySelectorAll("#students-container input[type=checkbox]:checked")
    ).map(cb => cb.value);
    const teacher = document.getElementById("teacher").value;

    const { data, error } = await supabase
        .from("classrooms")
        .insert([
            {
                classroom_id: classroomID,
                lesson: lesson,
                owner: owner,
                start_date: startDate,
                end_date: endDate,
                duration: duration,
                students: students,          // single student
                teacher: teacher,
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
});