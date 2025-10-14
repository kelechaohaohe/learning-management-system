// report_page.js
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

document.addEventListener("DOMContentLoaded", async () => {
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
  
    if (!user || user.role !== "instructor") {
      window.location.href = "../login.html";
      return;
    }
  
    const fullName = `${user.firstName} ${user.lastName}`;
  
    try {
      // Fetch courses owned by this instructor
      const { data: courses, error: courseError } = await supabase
        .from("courses")
        .select('id, title,lesson_ids, "Draft Mode", Archived')
        .eq("owner", fullName);
  
      if (courseError) throw courseError;
  
      const totalCourses = courses.length;
      const draftCourses = courses.filter(c => c["Draft Mode"]=== true).length;
      const archivedCourses = courses.filter(c => c.Archived === true).length;
      const activeCourses = totalCourses - draftCourses - archivedCourses;
  
      // Calculate total lessons and average credit per lesson (if lesson_ids contain credit)
      let totalLessons = 0;
      let totalCredits = 0;
  
      for (const course of courses) {
        const lessonsIds = course.lesson_ids || [];
  
        totalLessons += lessonsIds.length;
  
        if (lessonsIds.length > 0) {
          // Fetch lessons data if lesson_ids exist
          const { data: lessons, error: lessonError } = await supabase
            .from("lessons")
            .select("id, creditPoints")
            .in("id", lessonsIds);
  
          if (lessonError) {
            console.error(`Error fetching lessons for course ${course.id}:`, lessonError);
          } else {
            lessons.forEach(lesson => {
              totalCredits += lesson.creditPoints || 0;
            });
          }
        }
      }
  
      const avgLessons = totalCourses > 0 ? (totalLessons / totalCourses).toFixed(2) : 0;
      const avgCredit = totalLessons > 0 ? (totalCredits / totalLessons).toFixed(2) : 0;
  
      // Update the report page
      document.getElementById("num-courses").textContent = totalCourses;
      document.getElementById("active-courses").textContent = activeCourses;
      document.getElementById("archived-courses").textContent = archivedCourses;
      document.getElementById("avg-lessons").textContent = avgLessons;
      document.getElementById("avg-credit").textContent = avgCredit;
  
    } catch (err) {
      console.error("Error loading report:", err);
    }
  });
  