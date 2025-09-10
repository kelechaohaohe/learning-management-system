const lessonForm = document.getElementById("lessonForm");

// const readingList = document.getElementById("ReadingList");
const readingList = document.getElementById("ReadingList");
const readingContainer = document.createElement("div"); 
readingList.parentNode.insertBefore(readingContainer, readingList.nextSibling);

const assignmentList = document.getElementById("Assignments");
const assignmentContainer = document.createElement("div"); 
assignmentList.parentNode.insertBefore(assignmentContainer, assignmentList.nextSibling);

let assignments = [];
let readings = [];

assignmentList.addEventListener("keydown", function(eve) {
    if (eve.key === "Enter"){
        eve.preventDefault();
        const sel=window.getSelection()
        const textNode=sel.anchorNode;

        if (textNode.nodeType==3 && textNode.parentNode==assignmentList) {
            const val = textNode.textContent.trim();

            if (val) {
                addAssignment(val);
                assignments.push(val);
                textNode.textContent = "";
                setCursorToEnd(assignmentList)
            }
        }
    }
})

function addAssignment(text){
    const box2 = document.createElement("div");
    box2.classList.add("tag-box2");
    box2.textContent = text;
    box2.setAttribute('contenteditable','false')

    const removeBtn2 = document.createElement("button");
    removeBtn2.textContent = "x";
    removeBtn2.onclick = () => {
        box2.remove();
        assignments = assignments.filter(item => item !== text);
    };

    box2.appendChild(removeBtn2);
    assignmentList.appendChild(box2);
}

readingList.addEventListener("keydown", function(e){
    if (e.key === "Enter"){
        e.preventDefault();
        const selection=window.getSelection()
        const textNode=selection.anchorNode;
        if (textNode.nodeType==3 && textNode.parentNode == readingList) {
            const value = textNode.textContent.trim();
            if (value) {
                addReadingItem(value);
                readings.push(value); 
                textNode.textContent = "";
                setCursorToEnd(readingList)
            }
        }
    }
})

window.addEventListener("DOMContentLoaded", () => {
    const lessons = JSON.parse(localStorage.getItem("lessons")) || [];
    const prereqSelect = document.getElementById("prerequisite");

    // Fill dropdown with all lessons
    lessons.forEach((lesson) => {
        const option = document.createElement("option");
        option.value = lesson.id;        // store ID
        option.textContent = lesson.title; // show title
        prereqSelect.appendChild(option);
    });

    //autofill instructor as owner
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if (user && user.role === "Instructor") {
        document.getElementById("owner").value = `${user.firstName} ${user.lastName}`;
    }

    const editIndex = localStorage.getItem("editLessonIndex");
    if (editIndex !== null) {
        const lesson = lessons[editIndex];

        if (lesson) {
            const lessonId = lesson.id;

            assignments = lesson.assignments || [];
            readings = lesson.readingList || [];

            document.getElementById("ID").value = lesson.id;
            document.getElementById("Title").value = lesson.title;
            document.getElementById("Description").value = lesson.description;
            document.getElementById("objectives").value = lesson.objectives;
            document.getElementById("hours-per-week").value = lesson.hours;
            document.getElementById("owner").value = lesson.owner;
            document.getElementById("creditPoints").value = lesson.creditPoints;

CreateLesson/create_lesson.js
        readings.forEach(item => addReadingItem(item));
        assignments.forEach(item => addAssignment(item));
        // Restore selected prerequisites
        if (lesson.prerequisites) {
            lesson.prerequisites.split(",").forEach(id => {
                const option = [...prereqSelect.options].find(o => o.value === id);
                if (option) option.selected = true;
            });
        }
CreateLesson/create_lesson.js

            document.querySelector("button[type='submit']").textContent = "Update Lesson";
        }
    }
});

function addReadingItem(text){
    const box = document.createElement("div");
    box.classList.add("tag-box");
    box.textContent = text;
    box.setAttribute('contenteditable','false')

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "|   x";
    removeBtn.onclick = () => {
        box.remove();
        readings = readings.filter(item => item !== text);
    };

    box.appendChild(removeBtn);
    readingList.appendChild(box);
}

lessonForm.addEventListener("submit", function(event){

    event.preventDefault();
    // Collect selected prerequisites
    const prereqSelect = document.getElementById("prerequisite");
    const selectedPrereqs = prereqSelect.selectedOptions 
    ? [...prereqSelect.selectedOptions].map(opt => opt.value)
    : [];

    const lessonData = {
        id: document.getElementById("ID").value,
        title: document.getElementById("Title").value,
        description: document.getElementById("Description").value,
        objectives: document.getElementById("objectives").value,
        prerequisites: selectedPrereqs.join(","), // save as CSV string
        hours: document.getElementById("hours-per-week").value,
        owner: document.getElementById("owner").value,
        creditPoints: document.getElementById("creditPoints").value,
        assignments: assignments,
        readingList: readings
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

    window.location.href = "../InstructorLessonsPage/lesson_page.html";
});

function setCursorToEnd(element) {
    const range = document.createRange();
    const selection = window.getSelection();

    // Selects the contents of the entire element
    range.selectNodeContents(element);

    // Collapses the range to the end, moving the cursor to the end of the content
    range.collapse(false);

    // Removes any existing selections
    selection.removeAllRanges();

    // Adds the new range, placing the cursor at the end
    selection.addRange(range);
}
