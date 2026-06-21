/* ==========================================================================
   DASHBOARD PAGE LOGIC
   ========================================================================== */

if (!isLoggedIn()) {
  window.location.href = "login.html";
}

const itemsGrid = document.getElementById("items-grid");
const emptyState = document.getElementById("empty-state");
const paginationEl = document.getElementById("pagination");
const statsRow = document.getElementById("stats-row");

let currentPage = 0;

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function statusBadgeClass(status) {
  if (status === "ACTIVE") return "badge-active";
  if (status === "CLAIMED") return "badge-claimed";
  return "badge-resolved";
}

function renderStats(items) {
  const active = items.filter(i => i.status === "ACTIVE").length;
  const claimed = items.filter(i => i.status === "CLAIMED").length;
  const resolved = items.filter(i => i.status === "RESOLVED").length;

  statsRow.innerHTML = `
    <div class="stat-box"><span class="stat-box-number">${items.length}</span><span class="stat-box-label">Total Reports</span></div>
    <div class="stat-box"><span class="stat-box-number">${active}</span><span class="stat-box-label">Active</span></div>
    <div class="stat-box"><span class="stat-box-number">${claimed}</span><span class="stat-box-label">Claimed</span></div>
    <div class="stat-box"><span class="stat-box-number">${resolved}</span><span class="stat-box-label">Resolved</span></div>
  `;
}

function renderItems(pageData) {
  const items = pageData.content || [];
  itemsGrid.innerHTML = "";

  if (items.length === 0) {
    emptyState.style.display = "block";
    paginationEl.innerHTML = "";
    statsRow.innerHTML = "";
    return;
  }

  emptyState.style.display = "none";
  renderStats(items);

  items.forEach(item => {
    const card = document.createElement("div");
    card.className = "item-card dashboard-card";

    const typeBadge = item.type === "LOST" ? "badge-lost" : "badge-found";

    card.innerHTML = `
      <a href="item-details.html?id=${item.id}" class="item-card-image">
        ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.title}" />` : "No Image"}
      </a>
      <div class="item-card-body">
        <div class="item-card-top">
          <a href="item-details.html?id=${item.id}" class="item-card-title">${item.title}</a>
          <span class="badge ${typeBadge}">${item.type}</span>
        </div>
        <div class="item-card-meta">
          <span>📍 ${item.location}</span>
          <span>📅 ${formatDate(item.eventDate)}</span>
        </div>
        <div class="dashboard-card-footer">
          <span class="badge ${statusBadgeClass(item.status)}">${item.status}</span>
          ${item.status !== "RESOLVED" ? `
            <div class="dashboard-card-actions">
              ${item.status === "ACTIVE" ? `<button class="btn btn-ghost" data-action="CLAIMED" data-id="${item.id}">Mark Claimed</button>` : ""}
              <button class="btn btn-ghost" data-action="RESOLVED" data-id="${item.id}">Mark Resolved</button>
            </div>
          ` : ""}
        </div>
      </div>
    `;
    itemsGrid.appendChild(card);
  });

  itemsGrid.querySelectorAll("[data-action]").forEach(btn => {
    btn.addEventListener("click", () => updateStatus(btn.dataset.id, btn.dataset.action));
  });

  renderPagination(pageData);
}

function renderPagination(pageData) {
  paginationEl.innerHTML = "";
  if (pageData.totalPages <= 1) return;

  const prevBtn = document.createElement("button");
  prevBtn.textContent = "Prev";
  prevBtn.disabled = pageData.first;
  prevBtn.onclick = () => { currentPage--; loadListings(); };
  paginationEl.appendChild(prevBtn);

  for (let i = 0; i < pageData.totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i + 1;
    if (i === pageData.number) btn.classList.add("active");
    btn.onclick = () => { currentPage = i; loadListings(); };
    paginationEl.appendChild(btn);
  }

  const nextBtn = document.createElement("button");
  nextBtn.textContent = "Next";
  nextBtn.disabled = pageData.last;
  nextBtn.onclick = () => { currentPage++; loadListings(); };
  paginationEl.appendChild(nextBtn);
}

async function updateStatus(itemId, newStatus) {
  try {
    await ItemsAPI.updateStatus(itemId, newStatus);
    showToast(`Marked as ${newStatus.toLowerCase()}.`, "success");
    loadListings();
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function loadListings() {
  try {
    const pageData = await ItemsAPI.getMyListings({ page: currentPage, size: 9 });
    renderItems(pageData);
  } catch (error) {
    showToast(error.message, "error");
  }
}

function setWelcomeHeading() {
  const user = getCurrentUser();
  if (user) {
    document.getElementById("welcome-heading").textContent = `Welcome back, ${user.name.split(" ")[0]}`;
  }
}

setWelcomeHeading();
loadListings();
