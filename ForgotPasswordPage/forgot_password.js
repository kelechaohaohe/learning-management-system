// forgot_password.js

const form = document.getElementById('forgotPasswordForm');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.getElementById('resetEmail').value;

  try {
    // Check if the email exists
    const { data: users, error: selectError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .limit(1);

    if (selectError) throw selectError;

    if (!users || users.length === 0) {
      alert('Email not found.');
      return;
    }

    // Generate a temporary password (or ask user to input new password)
    const tempPassword = Math.random().toString(36).slice(-8); // random 8-char password

    // Update the password in Supabase
    const { error: updateError } = await supabase
      .from('users')
      .update({ password: tempPassword })
      .eq('email', email);

    if (updateError) throw updateError;

    alert(`Password has been reset! Your temporary password is: ${tempPassword}`);
    form.reset();

  } catch (err) {
    console.error(err);
    alert('An error occurred. Please try again.');
  }
});
