document.addEventListener("DOMContentLoaded", async () => {
  const classroomId = localStorage.getItem("viewClassroomId");

  if (!classroomId) {
    alert("No classroom selected!");
    window.location.href = "../InstructorClassroomPage/classroomPage.html";
    return;
  }

  try {
    // Fetch classroom
    const { data: classroom, error: classroomError } = await supabase
      .from("classrooms")
      .select("*")
      .eq("classroom_id", classroomId)
      .single();

    if (classroomError) throw classroomError;

    // Fill classroom info
    document.getElementById("classroom-title").textContent = classroom.title || "Untitled Classroom";
    document.getElementById("classroom-id").textContent = classroom.classroom_id;
    document.getElementById("classroom-owner").textContent = classroom.owner;
    document.getElementById("classroom-start-date").textContent = classroom.start_date;
    document.getElementById("classroom-duration").textContent =
      `${classroom.duration} week${classroom.duration > 1 ? "s" : ""}`;

    // Handle students
    let students = classroom.students;
    if (typeof students === "string") {
      try { students = JSON.parse(students); } catch { students = []; }
    }
    if (!Array.isArray(students)) students = [];

    const allUserIds = [classroom.owner, ...students];

    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("email, firstName, lastName")
      .in("email", allUserIds);

    if (usersError) throw usersError;

    const userMap = {};
    users.forEach(u => {
      const fullName = [u.firstName, u.lastName].filter(Boolean).join(" ");
      userMap[u.email] = {
        name: fullName || u.email,
        display: fullName ? `${fullName} - ${u.email}` : u.email
      };
    });

    const studentsEl = document.getElementById("classroom-students");
    studentsEl.innerHTML = "";
    if (students.length > 0) {
      const ul = document.createElement("ul");
      students.forEach(s => {
        const li = document.createElement("li");
        li.textContent = userMap[s]?.display || s;
        ul.appendChild(li);
      });
      studentsEl.appendChild(ul);
    } else {
      studentsEl.textContent = "No students yet.";
    }

    // =========================
    // 🔹 FETCH COURSE DETAILS 🔹
    // =========================
    const coursesList = document.getElementById("classroom-course_list");
    let courseNames = classroom.course_list;
    // Parse the stored courses (array or string)
    if (typeof courseNames === "string") {
      try {
        courseNames = JSON.parse(courseNames);
      } catch {
        courseNames = [courseNames];
      }
    }

    if (!Array.isArray(courseNames)) courseNames = [];
    courseNames = courseNames.filter(n => n && n.trim() !== "");

    if (courseNames.length === 0) {
      coursesList.innerHTML = "<p>No courses yet.</p>";
    } else {
      // ✅ Properly fetch courses by multiple names
      const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("*")
        .in("id", courseNames);

      if (coursesError) throw coursesError;

      const ul = document.createElement("ul");
      courses.forEach(course => {
        const li = document.createElement("li");
        li.textContent = `${course.id} - ${course.description || ""}`;
        li.style.cursor = "pointer";
        li.classList.add("course-item");

        li.addEventListener("click", () => {
          localStorage.setItem("viewCourseName", course.name);
          localStorage.setItem("cameFrom", "classroom");
          window.location.href = "../CourseDetails/course_detail.html";
        });

        ul.appendChild(li);
      });

      coursesList.appendChild(ul);
    }

    // =========================
    // 🔹 FETCH GRADES 🔹
    // =========================
    const { data: existingGrades, error: gradesError } = await supabase
      .from("grades")
      .select("student_email, grade")
      .eq("classroom_id", classroomId);

    if (gradesError) throw gradesError;

    const gradeMap = {};
    existingGrades?.forEach(g => {
      gradeMap[g.student_email] = g.grade;
    });

    const tbody = document.querySelector("#grades-table tbody");
    tbody.innerHTML = "";

    students.forEach(email => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${userMap[email]?.name || email}</td>
        <td>${email}</td>
        <td>
          <select class="grade-select" data-email="${email}">
            <option value="">--Select--</option>
            <option value="Pass">Pass</option>
            <option value="Fail">Fail</option>
          </select>
        </td>
      `;
      tbody.appendChild(tr);

      const select = tr.querySelector(".grade-select");
      if (gradeMap[email]) select.value = gradeMap[email];
    });

    document.querySelectorAll(".grade-select").forEach(select => {
      select.addEventListener("change", async () => {
        const email = select.dataset.email;
        const grade = select.value;
        try {
          const { error } = await supabase
            .from("grades")
            .upsert([{ classroom_id: classroomId, student_email: email, grade }]);
          if (error) throw error;
          console.log(`Grade saved for ${email}: ${grade}`);
        } catch (err) {
          console.error("Error saving grade:", err);
          alert(`Failed to save grade for ${email}`);
        }
      });
    });

  } catch (err) {
    console.error("Error loading classroom details:", err);
    alert("Failed to load classroom details.");
  }
});