// Function to parse the CSV data
function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',').map(header => header.trim());
  const users = lines.slice(1).map(line => {
    const values = line.split(',').map(value => value.trim());
    const user = {};
    headers.forEach((header, index) => {
      user[header] = values[index];
    });
    return user;
  });
  return users;
}

// Fetch the CSV file and handle login logic
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const emailInput = document.getElementById("Email");
  const passwordInput = document.getElementById("Password");

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  // Fetch the CSV file
    fetch('./login_details.csv')
    .then(response => {
  
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.text()
    
    })
    .then(csvText => {
      // Parse the CSV and get the users
      const users = parseCSV(csvText);
      
      // Find user by email
      const user = users.find(u => u.email === email);
      if (!user) {
        alert("Email not found!");
        emailInput.value = "";
        passwordInput.value = "";
        emailInput.focus();
        return;
      }

      // Check password
      if (user.password !== password) {
        alert("Incorrect password!");
        passwordInput.value = "";
        passwordInput.focus();
        return;
      }

      
      localStorage.setItem("loggedInUser", JSON.stringify(user));
      if (user.role === "Student") window.location.href = "./student/student.html";
      else if (user.role === "Instructor") window.location.href = "./instructor/instructor.html";
      else if (user.role === "Admin") window.location.href = "./admin/admin.html";
    })
    .catch(error => {
      console.error('There was a problem with the fetch operation:', error);
      alert('Failed to load user data. Please try again later.');
    });
    
});

document.getElementById("registerBtn").addEventListener("click", () => {
  window.location.href = "../Registration_page/registration.html";
});