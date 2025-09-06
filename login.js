// Force reset users (overwrite old LocalStorage)
const users = [
  { username: "student1.student", password: "C12345678.", role: "Student" },
  { username: "instructor1.instructor", password: "C12345678.", role: "Instructor" },
  { username: "admin1.admin", password: "C12345678.", role: "Admin" }
];
localStorage.setItem("users", JSON.stringify(users));


const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const usernameInput = document.getElementById("Username");
  const passwordInput = document.getElementById("Password");

  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  const users = JSON.parse(localStorage.getItem("users"));
  // Find user by username
  const user = users.find(u => u.username === username);

  if (!user) {
    alert("❌ Username not found!");
    usernameInput.value = "";
    passwordInput.value = "";
    usernameInput.focus();
    return;
  }

  // Check password
  if (user.password !== password) {
    alert("❌ Incorrect password!");
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  // Successful login
  alert(`✅ Login successful! Welcome, ${user.role}: ${user.username}`);

  if (user.role === "Student") window.location.href = "student.html";
  else if (user.role === "Instructor") window.location.href = "instructor.html";
  else if (user.role === "Admin") window.location.href = "admin.html";
});
