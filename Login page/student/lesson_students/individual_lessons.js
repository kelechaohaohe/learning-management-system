

    const SUPABASE_URL = "https://mavdxyhwlfyzyarukwbr.supabase.co";
    const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hdmR4eWh3bGZ5enlhcnVrd2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxNjc3MjYsImV4cCI6MjA3Mzc0MzcyNn0.ZCvZ8IYV6QzXZN5dNC7NxZIXZl0YBI2ThjBLisfebYQ";
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    const params = new URLSearchParams(window.location.search);
    const lessonId = params.get("lessonId");

    const titleEl = document.getElementById("lesson-title");
    const contentEl = document.getElementById("lesson-content");

    if (!lessonId) {
      titleEl.textContent = "Lesson not found";
      contentEl.textContent = "Missing lessonId in URL.";
    } else {
      loadLesson();
    }

    async function loadLesson() {
      const { data: lesson, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("id", lessonId)
        .single();

      if (error || !lesson) {
        titleEl.textContent = "Error loading lesson";
        contentEl.textContent = error?.message || "Lesson not found.";
        return;
      }

      titleEl.textContent = lesson.title;
      contentEl.innerHTML = `
        <div class="lesson-basic-info">

        <p>ID: ${lesson.id}</p>
        <p>Prerequisites: ${
          Array.isArray(lesson.prerequisites) && lesson.prerequisites.length
            ? lesson.prerequisites.join(", ")
            : "None"
        }</p>
        <p>Owner: ${lesson.owner || "Not specified"}</p>
        <p>Credit Points:${lesson.creditPoints || "N/A"}</p>
        <p>Description: ${lesson.description || "No description available."}</p>
        </div>
        <div class="lesson-main-details">

        <div>Assignments:<br>${
          Array.isArray(lesson.assignments) && lesson.assignments.length
            ? lesson.assignments.map(a => `<div class="list-item"><li>${a}</li></div>`).join("")
            : "No assignments."
        }</div>
        <div>Reading List:<br>${
          Array.isArray(lesson.readingList) && lesson.readingList.length
            ? lesson.readingList.map(r => `<div class="list-item"><li>${r}</li></div>`).join("")
            : "No reading list."
        }</div>
        </div>
      `;
    }
