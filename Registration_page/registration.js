document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registerForm");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const userData = {
            title: document.getElementById("title").value,
            firstName: document.getElementById("firstName").value.trim(),
            lastName: document.getElementById("lastName").value.trim(),
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value,
            dob: document.getElementById("dob").value.trim(),
            role: document.querySelector("input[name='role']:checked")?.value,
        };

        let users = JSON.parse(localStorage.getItem("users")) || [];

        users.push(userData);

        localStorage.setItem("users", JSON.stringify(users));

        alert("User registered successfully!");
        
        window.location.href = "../Login page/login.html";
    })
})