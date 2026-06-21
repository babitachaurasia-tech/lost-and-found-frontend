/* ==========================================================================
   FORM UTILITIES
   Shared helpers for any form on the site: clearing/showing field-level
   validation errors. Used by login.js, signup.js, and future forms
   (report item, profile edit, etc.) — written once, used everywhere.
   ========================================================================== */

function clearFieldErrors() {
  document.querySelectorAll(".form-error-text").forEach(el => {
    el.textContent = "";
    el.classList.remove("visible");
  });
  document.querySelectorAll(".form-input").forEach(el => el.classList.remove("input-error"));
}

function showFieldError(fieldName, message) {
  const input = document.getElementById(fieldName);
  const errorEl = document.getElementById(`${fieldName}-error`);
  if (input) input.classList.add("input-error");
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add("visible");
  }
}
