document.addEventListener("DOMContentLoaded", async () => {
  const courseId = localStorage.getItem("viewCourseId");

  if (!courseId) {
    alert("No course selected!");
    window.location.href = "../InstructorCoursesPage/course_page.html";
    return;
  }

  try {
    // Fetch course details
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select("*")
      .eq("id", courseId)
      .single();

    if (courseError) throw courseError;

    // Fill course info
    document.getElementById("course-title").textContent = course.title;
    document.getElementById("course-id").textContent = course.id;
    document.getElementById("course-description").textContent = course.description || "No description provided.";

    // Prepare lesson IDs
    let lessonIds = course.lesson_ids;
    if (typeof lessonIds === "string") {
      lessonIds = JSON.parse(lessonIds);
    }

    const lessonsList = document.getElementById("lessons-list");
    lessonsList.innerHTML = "";

    if (!lessonIds || lessonIds.length === 0) {
      lessonsList.innerHTML = "<p>No lessons yet.</p>";
    } else {
      // Fetch lessons using the IDs
      const { data: lessons, error: lessonsError } = await supabase
        .from("lessons")
        .select("*")
        .in("id", lessonIds);

      if (lessonsError) throw lessonsError;

      // Create bullet list
      const ul = document.createElement("ul");
      lessons.forEach(lesson => {
        const li = document.createElement("li");
        li.textContent = lesson.id + (lesson.title ? ` - ${lesson.description}` : "");
        ul.appendChild(li);
      });

      lessonsList.appendChild(ul);
    }

  } catch (err) {
    console.error("Error loading course details:", err);
    alert("Failed to load course details.");
  }
});