document.getElementById("lessonForm").addEventListener("submit", function(e) {
    e.preventDefault(); 
    const lesson = {
        id: document.getElementById("ID").value,
        title: document.getElementById("Title").value,
        description: document.getElementById("Description").value,
        objectives: document.getElementById("objectives").value,
        prerequisite: document.getElementById("prerequisite").value,
        hours: document.getElementById("hours").value,
        owner: document.getElementById("owner").value,
        readingList: document.getElementById("ReadingList").value,
        assignments: document.getElementById("Assignments").value,
        materials: document.getElementById("Materials").value
    };

    let lessons = JSON.parse(localStorage.getItem("lessons")) || [];

    lessons.push(lesson);

    localStorage.setItem("lessons", JSON.stringify(lessons));

    displayLessons();
    this.reset();
});
