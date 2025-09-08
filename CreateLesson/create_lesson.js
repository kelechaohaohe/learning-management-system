const lessonForm = document.getElementById("lessonForm")

window.addEventListener("DOMContentLoaded", () => {
    const lessons = JSON.parseJSON.parse(localStorage.getItem("lessons")) || [];
    const prereqSelect = document.getElementById("prerequisite");

    // Fill dropdown with all lessons
    lessons.forEach((lesson) => {
        const option = document.createElement("option");
        option.value = lesson.id;        // store ID
        option.textContent = lesson.title; // show title
        prereqSelect.appendChild(option);
    });

     // --- Edit mode handling (your old code) ---
    const editIndex = localStorage.getItem("editLessonIndex");
    if (editIndex !== null) {
        const lesson = lessons[editIndex];

        if (lesson) {
            document.getElementById("ID").value = lesson.id;
            document.getElementById("Title").value = lesson.title;
            document.getElementById("Description").value = lesson.description;
            document.getElementById("objectives").value = lesson.objectives;
            document.getElementById("prerequisite").value = lesson.prerequisites;
            document.getElementById("hours").value = lesson.hours;
            document.getElementById("owner").value = lesson.owner;
            document.getElementById("ReadingList").value = lesson.readingList;
            document.getElementById("Assignments").value = lesson.assignments;
            document.getElementById("Materials").value = lesson.materials;

            // Restore selected prerequisites
            if (lesson.prerequisites) {
                lesson.prerequisites.split(",").forEach(id => {
                    const option = [...prereqSelect.options].find(o => o.value === id);
                    if (option) option.selected = true;
                });
            }

            document.querySelector("button[type='submit']").textContent = "Update Lesson";
        }
    }
});

lessonForm.addEventListener("submit", function(event){

    event.preventDefault();
    // Collect selected prerequisites
    const prereqSelect = document.getElementById("prerequisite");
    const selectedPrereqs = [...prereqSelect.selectedOptions].map(opt => opt.value);

    const lessonData = {
        id: document.getElementById("ID").value,
        title: document.getElementById("Title").value,
        description: document.getElementById("Description").value,
        objectives: document.getElementById("objectives").value,
        prerequisites: selectedPrereqs.join(","), // save as CSV string
        hours: document.getElementById("hours").value,
        owner: document.getElementById("owner").value,
        readingList: document.getElementById("ReadingList").value,
        assignments: document.getElementById("Assignments").value,
        materials: document.getElementById("Materials").value
    };

    let lessons = JSON.parse(localStorage.getItem("lessons")) || [];

    const editIndex = localStorage.getItem("editLessonIndex");

    if (editIndex !== null) {
        lessons[editIndex] = lessonData;
        localStorage.removeItem("editLessonIndex"); 
    } else {
        lessons.push(lessonData);
    }

    localStorage.setItem("lessons", JSON.stringify(lessons));

    console.log("Lesson Created:", lessonData);
    alert("Lesson created successfully!");

    window.location.href = "../InstructorCoursePage/course_page.html";
});
