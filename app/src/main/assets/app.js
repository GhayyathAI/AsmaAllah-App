(() => {
  "use strict";

  const source = (() => {
    try {
      if (typeof names !== "undefined" && Array.isArray(names)) return names;
    } catch (_) {}
    return Array.isArray(window.names) ? window.names : [];
  })();

  const normalized = source.map((item, index) => {
    if (typeof item === "string") {
      return { id:index, name:item, meaning:"تعرّف إلى هذا الاسم وتأمل معناه." };
    }
    item = item || {};
    return {
      id:index,
      name:String(item.name || item.arabic || item.title || item.name_ar || ""),
      meaning:String(item.meaning || item.description || item.explanation || item.meaning_ar || item.desc || "معنى موجز للتقريب.")
    };
  }).filter(item => item.name);

  const grid = document.getElementById("namesGrid");
  const search = document.getElementById("search");
  const count = document.getElementById("count");
  const empty = document.getElementById("empty");
  const allBtn = document.getElementById("allBtn");
  const favBtn = document.getElementById("favBtn");
  const modal = document.getElementById("detailModal");
  const detailName = document.getElementById("detailName");
  const detailMeaning = document.getElementById("detailMeaning");
  const modalFav = document.getElementById("modalFav");

  let favorites = new Set();
  let favoritesOnly = false;
  let selected = null;

  try {
    favorites = new Set(JSON.parse(localStorage.getItem("maarefa_favorites") || "[]"));
  } catch (_) {}

  const esc = value => String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));

  function saveFavorites() {
    try {
      localStorage.setItem("maarefa_favorites", JSON.stringify([...favorites]));
    } catch (_) {}
  }

  function render() {
    const term = search.value.trim().toLowerCase();
    const shown = normalized.filter(item => {
      const matches = (item.name + " " + item.meaning).toLowerCase().includes(term);
      return matches && (!favoritesOnly || favorites.has(item.id));
    });

    count.textContent = shown.length + " اسماً";
    empty.classList.toggle("hidden", shown.length !== 0);
    grid.innerHTML = shown.map(item => `
      <article class="name-card">
        <h3>${esc(item.name)}</h3>
        <p>${esc(item.meaning)}</p>
        <div class="card-actions">
          <button data-detail="${item.id}">اقرأ المعنى</button>
          <button class="${favorites.has(item.id) ? "saved" : ""}"
            data-fav="${item.id}">
            ${favorites.has(item.id) ? "إزالة من المفضلة" : "حفظ"}
          </button>
        </div>
      </article>
    `).join("");
  }

  function openDetail(id) {
    selected = normalized.find(item => item.id === Number(id));
    if (!selected) return;
    detailName.textContent = selected.name;
    detailMeaning.textContent = selected.meaning;
    modalFav.textContent = favorites.has(selected.id) ? "إزالة من المفضلة" : "إضافة إلى المفضلة";
    modal.classList.remove("hidden");
  }

  grid.addEventListener("click", event => {
    const detail = event.target.closest("[data-detail]");
    const fav = event.target.closest("[data-fav]");
    if (detail) openDetail(detail.dataset.detail);
    if (fav) {
      const id = Number(fav.dataset.fav);
      favorites.has(id) ? favorites.delete(id) : favorites.add(id);
      saveFavorites();
      render();
    }
  });

  modalFav.addEventListener("click", () => {
    if (!selected) return;
    favorites.has(selected.id) ? favorites.delete(selected.id) : favorites.add(selected.id);
    saveFavorites();
    modalFav.textContent = favorites.has(selected.id) ? "إزالة من المفضلة" : "إضافة إلى المفضلة";
    render();
  });

  document.getElementById("closeModal").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.classList.add("hidden");
  });

  search.addEventListener("input", render);
  allBtn.addEventListener("click", () => {
    favoritesOnly = false;
    allBtn.classList.add("active");
    favBtn.classList.remove("active");
    render();
  });
  favBtn.addEventListener("click", () => {
    favoritesOnly = true;
    favBtn.classList.add("active");
    allBtn.classList.remove("active");
    render();
  });

  document.getElementById("startBtn").addEventListener("click", () => {
    document.getElementById("content").scrollIntoView({behavior:"smooth"});
  });

  if (!normalized.length) {
    grid.innerHTML = '<p class="empty">تعذر قراءة قائمة الأسماء. يرجى مراجعة ملف names.js.</p>';
  }
  render();
})();
