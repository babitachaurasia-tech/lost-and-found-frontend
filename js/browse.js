/* ==========================================================================
   BROWSE PAGE LOGIC
   ========================================================================== */

const itemsGrid = document.getElementById("items-grid");
const emptyState = document.getElementById("empty-state");
const resultsMeta = document.getElementById("results-meta");
const paginationEl = document.getElementById("pagination");
const keywordInput = document.getElementById("keyword-input");
const categorySelect = document.getElementById("category-select");
const typeTabs = document.querySelectorAll(".filter-tab");

let state = {
  type: "LOST",
  category: "",
  keyword: "",
  page: 0
};

// Read initial filters from the URL (so the hero search bar on index.html works)
function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("keyword")) {
    state.keyword = params.get("keyword");
    keywordInput.value = state.keyword;
  }
  if (params.get("type")) {
    state.type = params.get("type");
  }
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function statusBadgeClass(status) {
  if (status === "ACTIVE") return "badge-active";
  if (status === "CLAIMED") return "badge-claimed";
  return "badge-resolved";
}

function renderSkeletons(count = 6) {
  itemsGrid.innerHTML = "";
  emptyState.style.display = "none";
  for (let i = 0; i < count; i++) {
    const div = document.createElement("div");
    div.className = "skeleton-card";
    itemsGrid.appendChild(div);
  }
}

function renderItems(pageData) {
  const items = pageData.content || [];
  itemsGrid.innerHTML = "";

  if (items.length === 0) {
    emptyState.style.display = "block";
    resultsMeta.textContent = "";
    paginationEl.innerHTML = "";
    return;
  }

  emptyState.style.display = "none";
  resultsMeta.textContent = `${pageData.totalElements} item${pageData.totalElements === 1 ? "" : "s"} found`;

  items.forEach(item => {
    const card = document.createElement("a");
    card.className = "item-card";
    card.href = `item-details.html?id=${item.id}`;

    const typeBadge = item.type === "LOST" ? "badge-lost" : "badge-found";

    card.innerHTML = `
      <div class="item-card-image">
        ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.title}" />` : "No Image"}
      </div>
      <div class="item-card-body">
        <div class="item-card-top">
          <span class="item-card-title">${item.title}</span>
          <span class="badge ${typeBadge}">${item.type}</span>
        </div>
        <p class="item-card-desc">${item.description || ""}</p>
        <div class="item-card-meta">
          <span>📍 ${item.location}</span>
          <span>📅 ${formatDate(item.eventDate)}</span>
        </div>
        <div style="margin-top: var(--space-3);">
          <span class="badge ${statusBadgeClass(item.status)}">${item.status}</span>
        </div>
      </div>
    `;
    itemsGrid.appendChild(card);
  });

  renderPagination(pageData);
}

function renderPagination(pageData) {
  paginationEl.innerHTML = "";
  if (pageData.totalPages <= 1) return;

  const prevBtn = document.createElement("button");
  prevBtn.textContent = "Prev";
  prevBtn.disabled = pageData.first;
  prevBtn.onclick = () => { state.page--; loadItems(); };
  paginationEl.appendChild(prevBtn);

  for (let i = 0; i < pageData.totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i + 1;
    if (i === pageData.number) btn.classList.add("active");
    btn.onclick = () => { state.page = i; loadItems(); };
    paginationEl.appendChild(btn);
  }

  const nextBtn = document.createElement("button");
  nextBtn.textContent = "Next";
  nextBtn.disabled = pageData.last;
  nextBtn.onclick = () => { state.page++; loadItems(); };
  paginationEl.appendChild(nextBtn);
}

async function loadItems() {
  if (!isLoggedIn()) {
    itemsGrid.innerHTML = "";
    emptyState.style.display = "block";
    emptyState.querySelector("p").textContent = "Please log in to browse items.";
    resultsMeta.textContent = "";
    paginationEl.innerHTML = "";
    return;
  }

  renderSkeletons();

  try {
    const params = {
      type: state.type,
      category: state.category || undefined,
      page: state.page
    };

    const pageData = state.keyword.trim()
      ? await ItemsAPI.search({ ...params, keyword: state.keyword.trim() })
      : await ItemsAPI.browse(params);

    renderItems(pageData);
  } catch (error) {
    itemsGrid.innerHTML = "";
    emptyState.style.display = "block";
    emptyState.querySelector("p").textContent = "Couldn't load items right now.";
    showToast(error.message, "error");
  }
}

typeTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    typeTabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    state.type = tab.dataset.type;
    state.page = 0;
    loadItems();
  });
});

document.getElementById("apply-filters-btn").addEventListener("click", () => {
  state.category = categorySelect.value;
  state.keyword = keywordInput.value;
  state.page = 0;
  loadItems();
});

keywordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    document.getElementById("apply-filters-btn").click();
  }
});

readUrlParams();
typeTabs.forEach(t => t.classList.toggle("active", t.dataset.type === state.type));
loadItems();
