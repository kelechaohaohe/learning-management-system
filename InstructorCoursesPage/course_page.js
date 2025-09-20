const coursesContainer = document.getElementById("courses-container");
const noCoursesMsg = document.getElementById("no-courses-msg");

window.addEventListener("DOMContentLoaded", async () => {
    try {
        // Fetch all courses
        const { data: courses, error } = await supabase
            .from("courses")
            .select("*");
        if (error) throw error;

        // Clear container
        coursesContainer.innerHTML = "";

        if (!courses || courses.length === 0) {
            noCoursesMsg.style.display = "block";
            return;
        } else {
            noCoursesMsg.style.display = "none";
        }

        // Render each course
        courses.forEach(course => {
            const div = document.createElement("div");
            div.classList.add("course-card");
            div.innerHTML = `
                <h3>Course ID: ${course.id}</h3>
                <p><strong>Owner:</strong> ${course.owner}</p>
                <p><strong>Lessons Contains:</strong> ${course.lesson_ids ? course.lesson_ids.join(", ") : "None"}</p>
            `;
            coursesContainer.appendChild(div);
        });
    } catch (err) {
        console.error("Error fetching courses:", err);
        coursesContainer.innerHTML = "<p>Error loading courses. See console.</p>";
    }
});
