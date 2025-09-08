const lessonForm = document.getElementById("lessonForm");

const readingList = document.getElementById("ReadingList");
const readingContainer = document.createElement("div"); 
readingList.parentNode.insertBefore(readingContainer, readingList.nextSibling);

const assignmentList = document.getElementById("Assignments");
const assignmentContainer = document.createElement("div"); 
assignmentList.parentNode.insertBefore(assignmentContainer, assignmentList.nextSibling);

let assignments = JSON.parse(localStorage.getItem("Assignments")) || [];
assignments.forEach(item => addAssignment(item));

let readings = JSON.parse(localStorage.getItem("readingList")) || [];
readings.forEach(item => addReadingItem(item));

assignmentList.addEventListener("keydown", function(eve) {
    if (eve.key === "Enter"){
        eve.preventDefault();
        const val = assignmentList.value.trim();

        if (val) {
            addAssignment(val);
            assignments.push(val);
            localStorage.setItem("assignmentList", JSON.stringify(assignments));
            assignmentList.value = "";
        }
    }
})

function addAssignment(text){
    const box2 = document.createElement("div");
    box2.classList.add("tag-box2");
    box2.textContent = text;

    const removeBtn2 = document.createElement("button");
    removeBtn2.textContent = "x";
    removeBtn2.onclick = () => {
        box2.remove();
        assignments = assignments.filter(item => item !== text);
        localStorage.setItem("assignmentList", JSON.stringify(assignments))
    };

    box2.appendChild(removeBtn2);
    assignmentContainer.appendChild(box2);
}

readingList.addEventListener("keydown", function(e){
    if (e.key === "Enter"){
        e.preventDefault();
        const value = readingList.value.trim();

        if (value) {
            addReadingItem(value);
            readings.push(value); 
            localStorage.setItem("readingList", JSON.stringify(readings)); 
            readingList.value = "";
        }
    }
})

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
            document.getElementById("ReadingList").value = readings,
            document.getElementById("Assignments").value = assignments;
            document.getElementById("Materials").value = lesson.materials;

            document.querySelector("button[type='submit']").textContent = "Update Lesson";
        }
    }
});

function addReadingItem(text){
    const box = document.createElement("div");
    box.classList.add("tag-box");
    box.textContent = text;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "x";
    removeBtn.onclick = () => {
        box.remove();
        readings = readings.filter(item => item !== text);
        localStorage.setItem("readingList", JSON.stringify(readings))
    };

    box.appendChild(removeBtn);
    readingContainer.appendChild(box);
}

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
        readingList: readings,
        assignments: assignments,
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
