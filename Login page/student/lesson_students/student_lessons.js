const SUPABASE_URL = "https://mavdxyhwlfyzyarukwbr.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hdmR4eWh3bGZ5enlhcnVrd2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxNjc3MjYsImV4cCI6MjA3Mzc0MzcyNn0.ZCvZ8IYV6QzXZN5dNC7NxZIXZl0YBI2ThjBLisfebYQ";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const courseTitleEl = document.getElementById("course-title");
const lessonsContainer = document.getElementById("lessons-container");

// Get courseId 
const params = new URLSearchParams(window.location.search);
const courseId = params.get("courseId");

if (!courseId) {
  courseTitleEl.textContent = "No course selected";
  lessonsContainer.textContent = "Missing courseId in URL.";
} else {
  loadLessons();


}

async function loadLessons() {
  //  get lesson_ids
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, lesson_ids")
    .eq("id", courseId)
    .single();

  if (courseError || !course) {
    courseTitleEl.textContent = "Error loading course";
    lessonsContainer.textContent =
      courseError?.message || "No course found.";
    return;
  }

  courseTitleEl.textContent = `Lessons for Course: ${course.id}`;

  // lesson rows
  const lessonIds = course.lesson_ids || [];
  if (lessonIds.length === 0) {
    lessonsContainer.textContent = "No lessons found for this course.";
    return;
  }

  const { data: lessons, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, title, description")
    .in("id", lessonIds);

  if (lessonsError) {
    lessonsContainer.textContent = "Error loading lessons.";
    console.error(lessonsError);
    return;
  }

  lessons.forEach((lesson) => {
  lessonsContainer.innerHTML += `
    <a href="individual_lessons.html?lessonId=${lesson.id}" class="lesson-link">
      <div class="lesson-card">
        <h3>${lesson.title}</h3>
        <p>${lesson.description || "No description"}</p>
      </div>
    </a>
  `;
});

}