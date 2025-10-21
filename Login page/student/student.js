//find username
const user = JSON.parse(localStorage.getItem("loggedInUser"));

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

//display username
if (user && user.role === "student") {
  // Welcome Message
  document.getElementById("welcome-message").textContent =
    `Welcome, ${user.firstName} ${user.lastName}!`;
  
  //Dropdown Name
  document.getElementById("user-fullname").textContent=
    `${user.firstName} ${user.lastName}`
} else {
  window.location.href = "../login.html";
}

//remove user
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
});

// View Profile
document.getElementById("viewProfileBtn").addEventListener("click", () => {
  window.location.href = "student_profile.html";
});

// Dropdown toggle
const userBtn = document.querySelector(".user-btn")
const dropdown = document.querySelector(".dropdown-content")

userBtn.addEventListener("click",() =>{
    dropdown.classList.toggle("show");
});

// Close if clicked outside
window.addEventListener("click", (e) => {
  if (!userBtn.contains(e.target) && !dropdown.contains(e.target)) {
    dropdown.classList.remove("show");
  }
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
  window.location.href = "../login.html";
});

(async () => {
  const container = document.getElementById("course-status");
  const user = JSON.parse(localStorage.getItem("loggedInUser"));

  const { data, error } = await supabase
    .from("courses")
    .select("id, owner, lesson_ids, Students_Enrolled, description,title")
    .contains("Students_Enrolled", JSON.stringify([user.email]));

  if (error) {
    console.error("Error checking enrollment:", error);
    container.textContent = "Error loading course info.";
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = `
      <div class="no-course">
        <p>You are not enrolled in any course.</p>
        <a href="./course_enrol/course_enrol.html" class="enroll-btn">Enroll in a Course</a>
      </div>
    `;
  } else {
    const c = data[0];   
    let totalCredits = 0;
    if (c.lesson_ids && c.lesson_ids.length > 0) {
      const { data: lessons, error: lessonError } = await supabase
        .from("lessons")
        .select("creditPoints")
        .in("id", c.lesson_ids);

      if (lessonError) {
        console.error(`Error fetching lessons for course ${c.id}:`, lessonError);
      } else if(lessons){
        totalCredits = lessons.reduce((sum, lesson) => sum + (lesson.creditPoints || 0), 0);
      }
    container.innerHTML = `
      <div class="course-box" id="course-card" style="cursor:pointer">
        <p class="course-id"><strong>${c.id}</strong></p>
        <p><strong>Title:</strong> ${c.title || "Untitled Course"}</p>
        <p><strong>Total Credit Points:</strong> ${totalCredits}</p>
        <p><strong>Owner:</strong> ${c.owner}</p>
        <small>Click to view lessons</small><br>
        
      </div>
      <center><button id="unenroll-btn" class="unenroll-btn">Unenroll</button></center>
      
    `;

    document.getElementById("course-card").addEventListener("click", () => {
      window.location.href = `./lesson_students/student_lessons.html?courseId=${encodeURIComponent(c.id)}`;
    });

    document.getElementById("unenroll-btn").addEventListener("click", () => {
      if (confirm(`Are you sure you want to unenroll from ${c.id}?`)){
        unenroll(c.id, user.email);}
    });
  }
}
})();

(async () => {
  const classroomContainer = document.getElementById("classroom-status");
  const user = JSON.parse(localStorage.getItem("loggedInUser"));

  try {
    const { data: classrooms, error } = await supabase
      .from("classrooms")
      .select("classroom_id")
      .contains("students", JSON.stringify([user.email]))
      .eq("Archived", false)
      .eq("Draft Mode", false);

    if (error) throw error;

    const count = classrooms ? classrooms.length : 0;

    // Create a clickable card
    const card = document.createElement("div");
    card.classList.add("classroom-card");
    card.innerHTML = `Active Classrooms: ${count}`;

    // Redirect on click
    document.getElementById("classrooms-card").addEventListener("click", () => {
      window.location.href = `../../StudentAccessClassroom/student_access_classroom.html`;
    });

    classroomContainer.appendChild(card);

  } catch (err) {
    console.error("Error fetching classrooms:", err);
    classroomContainer.textContent = "Error loading classroom info.";
    classroomContainer.style.color = "red";
    classroomContainer.style.fontWeight = "bold";
  }
})();

async function unenroll(courseId, userEmail) {
  try {
    // 1. Remove student from course
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select("Students_Enrolled")
      .eq("id", courseId)
      .single();

    if (courseError) throw courseError;

    const updatedStudents = (course.Students_Enrolled || []).filter(email => email !== userEmail);

    const { error: updateCourseError } = await supabase
      .from("courses")
      .update({ Students_Enrolled: updatedStudents })
      .eq("id", courseId);

    if (updateCourseError) throw updateCourseError;

    // 2. Find all classrooms for this course where the student is enrolled
    const { data: classrooms, error: classroomError } = await supabase
      .from("classrooms")
      .select("classroom_id, students")
      .contains("students", JSON.stringify([userEmail]))  // use array, not JSON.stringify
      .eq("course_list", courseId);

    if (classroomError) throw classroomError;

    // 3. Remove student from classrooms and delete their grades
    for (const cls of classrooms) {
      // Remove student from classroom
      const updatedClassStudents = cls.students.filter(email => email !== userEmail);

      const { error: updateClassError } = await supabase
        .from("classrooms")
        .update({ students: updatedClassStudents })
        .eq("classroom_id", cls.classroom_id);

      if (updateClassError) console.error(`Failed to remove from classroom ${cls.classroom_id}:`, updateClassError);

      // Delete all grades in this classroom for this student
      const { error: gradesError } = await supabase
        .from("grades")
        .delete()
        .eq("classroom_id", cls.classroom_id)
        .eq("student_email", userEmail);

      if (gradesError) console.error(`Failed to delete grades in classroom ${cls.classroom_id}:`, gradesError);
    }

    alert("Successfully unenrolled from course, removed from classrooms, and all grades deleted.");
    window.location.reload();

  } catch (err) {
    console.error("Unenroll failed:", err);
    alert("Failed to unenroll. See console for details.");
  }
}


