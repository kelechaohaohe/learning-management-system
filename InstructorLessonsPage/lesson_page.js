const createLessonButton = document.getElementById("createLessonBtn");
const lessonsContainer = document.getElementById("lessons-container");

function displayLessons(){
    let lessons = JSON.parse(localStorage.getItem("lessons")) || [];
    lessons = lessons.filter(lesson => lesson !== null);

    if (lessons.length > 0) {
        lessonsContainer.innerHTML = "";
        lessons.forEach((lesson, index) => {
            const lessonDiv = document.createElement("div");
            lessonDiv.classList.add("lesson-card");
            lessonDiv.innerHTML = `
                <div class="dots-container">
                    <button class="dots-btn">&#x22EE;</button>
                    <div class="menu-content">
                        <button class="edit-btn" data-index="${index}">Edit</button>
                        <button class="delete-btn" data-index="${index}">Delete</button>
                    </div>
                </div>
                <h2>${lesson.title}</h2>
                <p><strong>Lesson ID:</strong> ${lesson.id}</p>
                <p><strong>Credit Points:</strong> ${lesson.creditPoints}</p>
                <p><strong>Owner:</strong> ${lesson.owner}</p>
            `;
            lessonsContainer.appendChild(lessonDiv);
        });
    }else {
        lessonsContainer.innerHTML = "<p>No lessons yet. Click below to create one.</p>";
    }
    
}

document.addEventListener("click", (e) => {
    if (e.target.classList.contains("dots-btn")) {
        const menu = e.target.nextElementSibling; 
        menu.style.display = menu.style.display === "flex" ? "none" : "flex";
    } else {
        document.querySelectorAll(".menu-content").forEach(menu => menu.style.display = "none");
    }


    if (e.target.classList.contains("delete-btn")) {
        const index = e.target.getAttribute("data-index");
        let lessons = JSON.parse(localStorage.getItem("lessons")) || [];
        const deletedLesson = lessons[index];

        // Remove the lesson
        lessons.splice(index, 1);

        lessons = lessons.map(lesson => {
            if (lesson.prerequisites){
                const updated = lesson.prerequisites.split(",")
                .filter(id => id !== deletedLesson.id) // remove deleted ID
                .join(",");
                
                return { ...lesson, prerequisites: updated };
            }
            return lesson;
        })
        localStorage.setItem("lessons", JSON.stringify(lessons));
        displayLessons();
    }


    if (e.target.classList.contains("edit-btn")){
        const index = e.target.getAttribute("data-index");
        localStorage.setItem("editLessonIndex", index);
        window.location.href = "../CreateLesson/create_lesson.html";
    }
});

displayLessons();

createLessonButton.addEventListener("click", () => {
    localStorage.removeItem('editLessonIndex')
    window.location.href = "../CreateLesson/create_lesson.html";
});