const lessonForm = document.getElementById("lessonForm")

window.addEventListener("DOMContentLoaded", () => {
    const editIndex = localStorage.getItem("editLessonIndex");

    if (editIndex !== null) {
        const lessons = JSON.parse(localStorage.getItem("lessons")) || [];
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

            document.querySelector("button[type='submit']").textContent = "Update Lesson";
        }
    }
});

lessonForm.addEventListener("submit", function(event){

    event.preventDefault();

    const lessonData = {
        id: document.getElementById("ID").value,
        title: document.getElementById("Title").value,
        description: document.getElementById("Description").value,
        objectives: document.getElementById("objectives").value,
        prerequisites: document.getElementById("prerequisite").value,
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
