const SUPABASE_URL = "https://mavdxyhwlfyzyarukwbr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hdmR4eWh3bGZ5enlhcnVrd2JyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxNjc3MjYsImV4cCI6MjA3Mzc0MzcyNn0.ZCvZ8IYV6QzXZN5dNC7NxZIXZl0YBI2ThjBLisfebYQ" ;

//  Use the global supabase object
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.getElementById("classroomForm").addEventListener("submit", async (event) => {
    event.preventDefault()

    const startDate1 = new Date(document.getElementById("startDate").value);
    const endDate1 = new Date(document.getElementById("endDate").value);

    // ✅ Check that end date is after start date
    if (endDate1 <= startDate1) {
        alert("End date must be later than Start date!");
        return;
    }

    const classroomID = document.getElementById("classroomID").value;
    const lesson = document.getElementById("lesson").value;
    const owner = document.getElementById("owner").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const duration = parseInt(document.getElementById("duration").value);
    const students = Array.from(document.getElementById("students").selectedOptions).map(opt => opt.value);
    const teacher = document.getElementById("teacher").value;

    const { data, error } = await supabase
        .from("classrooms")
        .insert([
            {
                classroom_id: classroomID,
                lesson: lesson,
                owner: owner,
                start_date: startDate,
                end_date: endDate,
                duration: duration,
                students: students,          // single student
                teacher: teacher,
            }
        ]);

    if (error) {
        alert("Error creating classroom: " + error.message);
        console.error(error);
    } else {
        alert("Classroom created successfully!");
        console.log(data);
        // redirect to classroom list page
        window.location.href = "../InstructorClassroomsPage/classroom_page.html";
    }
})