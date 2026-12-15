/* PAGE D'ACCUEIL (index.html)
   Charge data/articles.json, affiche les cartes, gère les filtres.
   Un clic sur un article ouvre sa propre page : article.html?id=... */

let articles = [];
let currentCategory = "Tout";
let currentTag = null;
let currentSearch = "";

const featuredBox = document.getElementById("featured");
const container   = document.getElementById("articles-container");
const resultsInfo = document.getElementById("results-info");
const popularList = document.getElementById("popular-list");
const tagCloud    = document.getElementById("tag-cloud");
const searchInput = document.getElementById("search-input");
const searchBtn   = document.getElementById("search-btn");
const catButtons  = document.querySelectorAll(".cat-btn");

//  Filtres 
function getFilteredArticles() {
  const q = currentSearch.trim().toLowerCase();
  return articles.filter(a => {
    const okCategory = currentCategory === "Tout" || a.category === currentCategory;
    const okTag = !currentTag || a.tags.includes(currentTag);
    const okSearch = !q ||
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.tags.some(t => t.toLowerCase().includes(q));
    return okCategory && okTag && okSearch;
  });
}

function filtersAreActive() {
  return currentCategory !== "Tout" || currentTag !== null || currentSearch.trim() !== "";
}

//  Affichage 
function renderFeatured() {
  const featured = articles.find(a => a.featured);
  if (!featured || filtersAreActive()) {
    featuredBox.classList.add("d-none");
    return;
  }
  featuredBox.classList.remove("d-none");
  featuredBox.innerHTML = `
    <span class="featured-badge"><i class="bi bi-fire me-1"></i>À la une</span>
    <h2 class="mt-3 mb-2 fw-bold fs-4">${formatText(featured.title)}</h2>
    <p class="text-light opacity-75 small mb-3">${formatText(featured.excerpt)}</p>
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
      <div class="d-flex gap-3 small opacity-75 flex-wrap">
        <span><i class="bi bi-person-fill me-1"></i>${escapeHTML(featured.author)}</span>
        <span><i class="bi bi-calendar3 me-1"></i>${escapeHTML(featured.date)}</span>
        <span><i class="bi bi-clock me-1"></i>${escapeHTML(featured.readTime)}</span>
      </div>
      <a href="${articleUrl(featured.id)}" class="btn btn-accent btn-sm">Lire l'article →</a>
    </div>`;
}

function renderArticles() {
  let list = getFilteredArticles();
  if (!filtersAreActive()) {
    list = list.filter(a => !a.featured);
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div class="col-12">
        <div class="empty-state text-center p-5">
          <div class="fs-1">🔍</div>
          <h5 class="mt-2">Aucun article trouvé</h5>
          <p class="text-muted small mb-0">Essaie un autre mot-clé ou une autre catégorie.</p>
        </div>
      </div>`;
  } else {
    // "stretched-link" (Bootstrap) rend toute la carte cliquable
    container.innerHTML = list.map(a => `
      <div class="col-md-6">
        <div class="card article-card shadow-sm h-100">
          <div class="card-img-placeholder" style="background: ${a.gradient};">${a.icon}</div>
          <div class="card-body">
            <p class="card-category">${escapeHTML(a.category)}</p>
            <h5 class="card-title">${formatText(a.title)}</h5>
            <p class="card-text">${formatText(a.excerpt)}</p>
          </div>
          <div class="card-footer bg-white border-0 pb-3">
            <div class="d-flex justify-content-between align-items-center">
              <span class="author-info"><i class="bi bi-calendar3 me-1"></i>${escapeHTML(a.date)}</span>
              <a href="${articleUrl(a.id)}" class="btn btn-outline-primary btn-sm stretched-link" style="font-size:0.78rem">Lire →</a>
            </div>
          </div>
        </div>
      </div>`).join("");
  }

  let info = `${list.length} article${list.length > 1 ? "s" : ""}`;
  if (currentCategory !== "Tout") info += ` · catégorie « ${escapeHTML(currentCategory)} »`;
  if (currentTag) info += ` · tag « ${escapeHTML(currentTag)} »`;
  if (currentSearch.trim()) info += ` · recherche « ${escapeHTML(currentSearch.trim())} »`;
  if (filtersAreActive()) {
    info += ` <a href="#" id="clear-filters" class="ms-2">Effacer les filtres</a>`;
  }
  resultsInfo.innerHTML = info;
}

function renderPopular() {
  const top = [...articles].sort((a, b) => b.views - a.views).slice(0, 4);
  popularList.innerHTML = top.map((a, i) => `
    <a href="${articleUrl(a.id)}" class="top-article d-flex gap-3 align-items-start">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <div>
        <div class="title">${formatText(a.title)}</div>
        <div class="meta"><i class="bi bi-eye me-1"></i>${formatViews(a.views)}</div>
      </div>
    </a>`).join("");
}

function renderTags() {
  const allTags = [...new Set(articles.flatMap(a => a.tags))].sort((a, b) => a.localeCompare(b, "fr"));
  tagCloud.innerHTML = allTags.map(t =>
    `<a href="#" data-tag="${escapeHTML(t)}" class="${t === currentTag ? "active" : ""}">${escapeHTML(t)}</a>`
  ).join("");
}

function renderAll() {
  renderFeatured();
  renderArticles();
  renderPopular();
  renderTags();
  catButtons.forEach(b => b.classList.toggle("active", b.dataset.category === currentCategory));
}

//  Événements -
document.addEventListener("click", function (e) {
  if (e.target.id === "clear-filters") {
    e.preventDefault();
    currentCategory = "Tout";
    currentTag = null;
    currentSearch = "";
    searchInput.value = "";
    renderAll();
    return;
  }
  const tagLink = e.target.closest("[data-tag]");
  if (tagLink) {
    e.preventDefault();
    currentTag = (currentTag === tagLink.dataset.tag) ? null : tagLink.dataset.tag;
    renderAll();
  }
});

catButtons.forEach(btn => {
  btn.addEventListener("click", function () {
    currentCategory = this.dataset.category;
    renderAll();
  });
});

searchInput.addEventListener("input", function () {
  currentSearch = this.value;
  renderAll();
});
searchBtn.addEventListener("click", function () {
  currentSearch = searchInput.value;
  renderAll();
});
searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    currentSearch = this.value;
    renderAll();
  }
});

// Newsletter
const newsletterBtn = document.getElementById("newsletter-btn");
const newsletterEmail = document.getElementById("newsletter-email");
const newsletterMsg = document.getElementById("newsletter-msg");
newsletterBtn.addEventListener("click", function () {
  const email = newsletterEmail.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (emailOk) {
    newsletterMsg.textContent = "Merci ! Tu es abonné(e) avec " + email + " ✅";
    newsletterMsg.className = "small mt-3 text-success-emphasis fw-semibold";
    newsletterEmail.value = "";
  } else {
    newsletterMsg.textContent = "Entre une adresse email valide.";
    newsletterMsg.className = "small mt-3 text-warning fw-semibold";
  }
});

// Démarrage 
async function init() {
  container.innerHTML = `
    <div class="col-12 text-center p-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="text-muted small mt-2 mb-0">Chargement des articles...</p>
    </div>`;
  featuredBox.classList.add("d-none");

  try {
    articles = await loadArticles();
  } catch (error) {
    console.error(error);
    container.innerHTML = `<div class="col-12">${loadErrorHTML()}</div>`;
    return;
  }

  // Filtres venant de l'adresse : index.html?categorie=Bootstrap  ou  ?tag=Débutant
  const params = new URLSearchParams(window.location.search);
  const cat = params.get("categorie");
  if (cat && [...catButtons].some(b => b.dataset.category === cat)) currentCategory = cat;
  const tag = params.get("tag");
  if (tag && articles.some(a => a.tags.includes(tag))) currentTag = tag;

  renderAll();

  // Les cartes viennent d'être créées : on se place sur l'ancre demandée (ex. #articles)
  if (window.location.hash) {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
}

init();
