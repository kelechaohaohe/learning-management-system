//find username
const user = JSON.parse(localStorage.getItem("loggedInUser"));

//display username
if (user && user.role === "Instructor") {
  document.getElementById("welcome-message").textContent =
  `Welcome, Instructor ${user.firstName} ${user.lastName}!`;} 
  
  else {
  window.location.href = "login.html";
}

//remove user
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
});