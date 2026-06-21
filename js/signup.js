/* ==========================================================================
   SIGNUP PAGE LOGIC
   ========================================================================== */

const signupForm = document.getElementById("signup-form");
const signupSubmitBtn = document.getElementById("signup-submit-btn");

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrors();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  signupSubmitBtn.disabled = true;
  signupSubmitBtn.textContent = "Creating account...";

  try {
    const response = await AuthAPI.register({ name, email, password });
    saveAuth(response);
    showToast(`Welcome, ${response.name}! Your account is ready.`, "success");

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 800);

  } catch (error) {
    if (error.fieldErrors) {
      Object.entries(error.fieldErrors).forEach(([field, message]) => {
        showFieldError(field, message);
      });
    } else {
      showToast(error.message, "error");
    }
  } finally {
    signupSubmitBtn.disabled = false;
    signupSubmitBtn.textContent = "Create Account";
  }
});
