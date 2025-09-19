//find username
const user = JSON.parse(localStorage.getItem("loggedInUser"));

//display username
if (user && user.role === "student") {
  // Welcome Message
  document.getElementById("welcome-message").textContent =
    `Welcome, ${user.firstName} ${user.lastName}!`;
  
  //Dropdown Name
  document.getElementById("user-fullname").textContent=
    `${user.firstName} ${user.lastName}`
} else {
  window.location.href = "../login.html";
}

//remove user
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
});

