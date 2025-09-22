const createClassroomButton = document.getElementById("createClassroomBtn");
const classroomsContainer = document.getElementById("classroom-container");

// Fetch all classrooms
async function fetchClassrooms() {
  const { data, error } = await supabase.from("classrooms").select("*");
  if (error) {
    console.error("Error fetching classrooms:", error);
    return [];
  }
  return data;
}

// Display classrooms in the container
async function displayClassrooms() {
  const classrooms = await fetchClassrooms();
  classroomsContainer.innerHTML = "";

  if (classrooms.length > 0) {
    classrooms.forEach((classroom) => {
      const classroomDiv = document.createElement("div");
      classroomDiv.classList.add("card");

      classroomDiv.innerHTML = `
        <div class="dots-container">
          <button class="dots-btn">&#x22EE;</button>
          <div class="menu-content">
            <button class="edit-btn" data-id="${classroom.id}">Edit</button>
            <button class="delete-btn" data-id="${classroom.id}">Delete</button>
          </div>
        </div>
        <div class="classroom-header">
          <span class="classroom-id-title">${classroom.classroom_id} - ${classroom.lesson}</span>
        </div>
        <p><strong>Owner:</strong> ${classroom.owner}</p>
        <p><strong>Teacher:</strong> ${classroom.teacher}</p>
        <p><strong>Start Date:</strong> ${classroom.start_date}</p>
        <p><strong>End Date:</strong> ${classroom.end_date}</p>
      `;
      classroomsContainer.appendChild(classroomDiv);
    });
  } else {
    classroomsContainer.innerHTML = "<p>No classrooms yet. Click below to create one.</p>";
  }
}

// Handle clicks (dots menu, edit, delete)
document.addEventListener("click", async (e) => {
  if (e.target.classList.contains("dots-btn")) {
    const menu = e.target.nextElementSibling;
    menu.style.display = menu.style.display === "flex" ? "none" : "flex";
  } else {
    document.querySelectorAll(".menu-content").forEach(menu => menu.style.display = "none");
  }

  // Delete classroom
  if (e.target.classList.contains("delete-btn")) {
    const classroomId = e.target.getAttribute("data-id");
    const { error } = await supabase.from("classrooms").delete().eq("id", classroomId);
    if (error) {
      console.error("Error deleting classroom:", error);
    } else {
      await displayClassrooms();
    }
  }

  // Edit classroom
  if (e.target.classList.contains("edit-btn")) {
    const classroomId = e.target.getAttribute("data-id");
    localStorage.setItem("editClassroomId", classroomId);
    window.location.href = "../ClassroomPage/classroom_page.html";
  }
});

// Initial load
displayClassrooms();

// Create new classroom
createClassroomButton.addEventListener("click", () => {
  localStorage.removeItem("editClassroomId");
  window.location.href = "../CreateClassroom/create_classroom.html";
});
