/* Updates any navbar-actions element based on login state. Include on every page after api.js. */
document.addEventListener("DOMContentLoaded", () => {
  const actions = document.querySelector(".navbar-actions");
  if (!actions) return;

  if (isLoggedIn()) {
    const user = getCurrentUser();
    actions.innerHTML = `
      <a href="report.html" class="btn btn-secondary">Report Item</a>
      <a href="dashboard.html" class="btn btn-ghost">${user ? user.name.split(" ")[0] : "Dashboard"}</a>
      <button class="btn btn-primary" id="logout-btn">Log Out</button>
    `;
    document.getElementById("logout-btn").addEventListener("click", () => {
      clearAuth();
      window.location.href = "index.html";
    });
  }
});
