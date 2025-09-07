const lessonForm = document.getElementById("lessonForm")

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

    lessons.push(lessonData);

    localStorage.setItem("lessons", JSON.stringify(lessons));

    console.log("Lesson Created:", lessonData);
    alert("Lesson created successfully!");

    window.location.href = "../InstructorCoursePage/course_page.html";
});
