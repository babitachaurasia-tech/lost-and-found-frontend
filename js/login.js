/* ==========================================================================
   LOGIN PAGE LOGIC
   ========================================================================== */

const loginForm = document.getElementById("login-form");
const loginSubmitBtn = document.getElementById("login-submit-btn");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrors();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = "Logging in...";

  try {
    const response = await AuthAPI.login({ email, password });
    saveAuth(response);
    showToast(`Welcome back, ${response.name}!`, "success");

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
    loginSubmitBtn.disabled = false;
    loginSubmitBtn.textContent = "Log In";
  }
});
