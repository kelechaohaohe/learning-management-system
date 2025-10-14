document.addEventListener("DOMContentLoaded", () => {
  const themeCheckbox = document.querySelector(".theme-toggle input");
  const body = document.body;

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    body.classList.add("dark-mode");
    themeCheckbox.checked = true;
  }

  themeCheckbox.addEventListener("change", () => {
    if (themeCheckbox.checked) {
      // Enable dark mode
      body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      // Disable dark mode
      body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  });
});

document.addEventListener("DOMContentLoaded", async () => {
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
  
    // Only admins can access this page
    if (!user || user.role !== "admin") {
      window.location.href = "../login.html";
      return;
    }
  
    // Fill in admin profile info
    const profileInfo = document.querySelector(".profile-info");
    profileInfo.innerHTML = `
      <p><strong>First Name:</strong> ${user.firstName}</p>
      <p><strong>Last Name:</strong> ${user.lastName}</p>
      <p><strong>Email Address:</strong> ${user.email}</p>
    `;
  
    try {
      // Fetch all users from the users table
      const { data: users, error } = await supabase
        .from("users")
        .select("title, firstName, lastName, email, role");
  
      if (error) throw error;

      // Exclude the currently logged-in admin
      const filteredUsers = users.filter(u => u.email !== user.email);

      // Sort: instructors first, then admins, then students
      const sortedUsers = filteredUsers.sort((a, b) => {
        const order = { instructor: 1, admin: 2, student: 3 };
        const roleDiff = order[a.role] - order[b.role];
        if (roleDiff !== 0) return roleDiff;

        // Same role → sort alphabetically
        const lastNameA = (a.lastName || "").toLowerCase();
        const lastNameB = (b.lastName || "").toLowerCase();
        const lastNameCompare = lastNameA.localeCompare(lastNameB);
        if (lastNameCompare !== 0) return lastNameCompare;

        const firstNameA = (a.firstName || "").toLowerCase();
        const firstNameB = (b.firstName || "").toLowerCase();
        return firstNameA.localeCompare(firstNameB);
      });
  
      // Fill Registered Users table
      const tableBody = document.querySelector("#registrationsTable tbody");
      tableBody.innerHTML = ""; // clear existing
  
      sortedUsers.forEach((u) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${u.title || "-"}</td>
          <td>${u.firstName || "-"}</td>
          <td>${u.lastName || "-"}</td>
          <td>${u.email || "-"}</td>
          <td>${u.role || "-"}</td>
        `;
        tableBody.appendChild(row);
      });
  
    } catch (err) {
      console.error("Error loading admin profile:", err);
    }
  
    // Back button
    document.querySelector(".back-btn").addEventListener("click", () => {
      window.history.back();
    });
  });
  