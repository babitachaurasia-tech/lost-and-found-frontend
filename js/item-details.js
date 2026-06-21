/* ==========================================================================
   ITEM DETAILS PAGE LOGIC
   ========================================================================== */

const detailsContainer = document.getElementById("details-container");
const itemId = new URLSearchParams(window.location.search).get("id");

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function statusBadgeClass(status) {
  if (status === "ACTIVE") return "badge-active";
  if (status === "CLAIMED") return "badge-claimed";
  return "badge-resolved";
}

async function loadItem() {
  if (!itemId) {
    detailsContainer.innerHTML = `<p>No item specified.</p>`;
    return;
  }
  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }

  try {
    const item = await ItemsAPI.getById(itemId);
    renderItem(item);
  } catch (error) {
    detailsContainer.innerHTML = `<div class="empty-state"><p>${error.message}</p></div>`;
  }
}

function renderItem(item) {
  const currentUser = getCurrentUser();
  const isOwner = currentUser && currentUser.email === item.reportedBy.email;
  const typeBadge = item.type === "LOST" ? "badge-lost" : "badge-found";

  detailsContainer.innerHTML = `
    <a href="browse.html" class="back-link">&larr; Back to Browse</a>

    <div class="details-grid">
      <div class="details-image">
        ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.title}" />` : `<div class="no-image">No Photo Provided</div>`}
      </div>

      <div class="details-info">
        <div class="details-badges">
          <span class="badge ${typeBadge}">${item.type}</span>
          <span class="badge ${statusBadgeClass(item.status)}">${item.status}</span>
        </div>

        <h1>${item.title}</h1>
        <p class="details-desc">${item.description}</p>

        <div class="details-meta-list">
          <div class="meta-row"><span class="meta-label">Category</span><span>${item.category}</span></div>
          <div class="meta-row"><span class="meta-label">Location</span><span>${item.location}</span></div>
          <div class="meta-row"><span class="meta-label">Date</span><span>${formatDate(item.eventDate)}</span></div>
          <div class="meta-row"><span class="meta-label">Reported</span><span>${formatDate(item.createdAt)}</span></div>
        </div>

        <div class="reporter-card">
          <p class="meta-label">Reported By</p>
          <p class="reporter-name">${item.reportedBy.name}</p>
          ${!isOwner ? buildContactButton(item) : ""}
        </div>

        ${isOwner && item.status !== "RESOLVED" ? `
          <div class="owner-actions">
            <p class="meta-label" style="margin-bottom: var(--space-3);">Manage this listing</p>
            ${item.status === "ACTIVE" ? `<button class="btn btn-secondary" id="mark-claimed-btn">Mark as Claimed</button>` : ""}
            <button class="btn btn-primary" id="mark-resolved-btn">Mark as Resolved</button>
          </div>
        ` : ""}
      </div>
    </div>
  `;

  const claimedBtn = document.getElementById("mark-claimed-btn");
  const resolvedBtn = document.getElementById("mark-resolved-btn");
  if (claimedBtn) claimedBtn.addEventListener("click", () => updateStatus("CLAIMED"));
  if (resolvedBtn) resolvedBtn.addEventListener("click", () => updateStatus("RESOLVED"));

  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(item.reportedBy.email);
      showToast("Email address copied to clipboard.", "success");
    });
  }
}

function buildContactButton(item) {
  const currentUser = getCurrentUser();
  const verb = item.type === "LOST" ? "found" : "have information about";
  const subject = `Regarding your ${item.type === "LOST" ? "lost" : "found"} item: ${item.title}`;
  const body =
`Hi ${item.reportedBy.name},

I saw your ${item.type.toLowerCase()} item report on Lost & Found Portal — "${item.title}" (${item.location}, ${formatDate(item.eventDate)}).

I think I may have ${verb} this item. Let's connect to sort out the details.

Thanks,
${currentUser ? currentUser.name : ""}`;

  const mailtoUrl = `mailto:${item.reportedBy.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return `
    <div class="contact-actions">
      <a href="${mailtoUrl}" class="btn btn-primary">✉️ Contact ${item.reportedBy.name.split(" ")[0]}</a>
      <button class="btn btn-ghost" id="copy-email-btn" type="button">Copy Email</button>
    </div>
    <p class="form-helper">${item.reportedBy.email}</p>
  `;
}

async function updateStatus(newStatus) {
  try {
    await ItemsAPI.updateStatus(itemId, newStatus);
    showToast(`Marked as ${newStatus.toLowerCase()}.`, "success");
    loadItem();
  } catch (error) {
    showToast(error.message, "error");
  }
}

loadItem();
