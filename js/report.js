/* ==========================================================================
   REPORT ITEM FORM LOGIC
   ========================================================================== */

if (!isLoggedIn()) {
  window.location.href = "login.html";
}

const urlParams = new URLSearchParams(window.location.search);
const preselectedType = urlParams.get("type");
if (preselectedType) {
  const radio = document.querySelector(`input[name="type"][value="${preselectedType}"]`);
  if (radio) radio.checked = true;
}

const reportForm = document.getElementById("report-form");
const reportSubmitBtn = document.getElementById("report-submit-btn");

reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrors();

  const payload = {
    type: document.querySelector('input[name="type"]:checked').value,
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    category: document.getElementById("category").value,
    eventDate: document.getElementById("eventDate").value,
    location: document.getElementById("location").value.trim()
  };

  const imageFile = document.getElementById("image").files[0];

  reportSubmitBtn.disabled = true;
  reportSubmitBtn.textContent = "Submitting...";

  try {
    const createdItem = await ItemsAPI.create(payload);

    if (imageFile) {
      reportSubmitBtn.textContent = "Uploading photo...";
      await ItemsAPI.uploadImage(createdItem.id, imageFile);
    }

    showToast("Item reported successfully!", "success");
    setTimeout(() => {
      window.location.href = `item-details.html?id=${createdItem.id}`;
    }, 800);

  } catch (error) {
    if (error.fieldErrors) {
      Object.entries(error.fieldErrors).forEach(([field, message]) => showFieldError(field, message));
    } else {
      showToast(error.message, "error");
    }
  } finally {
    reportSubmitBtn.disabled = false;
    reportSubmitBtn.textContent = "Submit Report";
  }
});
