document.addEventListener("DOMContentLoaded", async () => {
    const lessonId = localStorage.getItem("viewLessonId");
  
    if (!lessonId) {
      alert("No lesson selected!");
      window.location.href = "../InstructorLessonsPage/lesson_page.html";
      return;
    }
  
    try {
      // Fetch lesson details
      const { data: lesson, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("id", lessonId)
        .single();
  
      if (error) throw error;
  
      // Fill lesson info
      document.getElementById("lesson-title").textContent = lesson.title || "Untitled Lesson";
      document.getElementById("lesson-id").textContent = lesson.id;
      document.getElementById("lesson-description").textContent = lesson.description || "No description provided.";
      document.getElementById("lesson-objective").textContent = lesson.objectives || "N/A";
      document.getElementById("lesson-hours").textContent = lesson.hours|| "N/A";
      document.getElementById("lesson-cp").textContent = lesson.creditPoints || "0";
      document.getElementById("lesson-prerequisites").textContent = lesson.prerequisites || "None";
      document.getElementById("lesson-owner").textContent = lesson.owner || "N/A";
      document.getElementById("lesson-reading-list").textContent = lesson.readingList?.join(", ") || "None";
      document.getElementById("lesson-assignments").textContent = lesson.assignments?.join(", ") || "None";
  
    } catch (err) {
      console.error("Error loading lesson details:", err);
      alert("Failed to load lesson details.");
    }
  });
  