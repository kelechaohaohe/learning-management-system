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

            // === Edit button (redirect to create_course.html?id=course.id) ===
            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => {
                window.location.href = `../CreateCourse/create_course.html?id=${course.id}`;
            });

            // === Delete button ===
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.style.marginLeft = "10px";
            deleteBtn.addEventListener("click", async () => {
                if (!confirm(`Are you sure you want to delete course "${course.id}"?`)) return;
                try {
                    const { error: deleteError } = await supabase
                        .from("courses")
                        .delete()
                        .eq("id", course.id);

                    if (deleteError) throw deleteError;

                    alert("Course deleted successfully!");
                    div.remove(); // remove from DOM immediately
                    if (coursesContainer.children.length === 0) {
                        noCoursesMsg.style.display = "block";
                    }
                } catch (err) {
                    console.error("Error deleting course:", err);
                    alert("Failed to delete course. See console for details.");
                }
            });

            div.appendChild(editBtn);
            div.appendChild(deleteBtn);

            coursesContainer.appendChild(div);
        });
    } catch (err) {
        console.error("Error fetching courses:", err);
        coursesContainer.innerHTML = "<p>Error loading courses. See console.</p>";
    }
});
