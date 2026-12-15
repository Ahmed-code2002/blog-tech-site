/* PAGE D'UN ARTICLE (article.html?id=3) 
   Lit l'id dans l'adresse, charge data/articles.json avec fetch(),
   puis affiche l'article correspondant. */

const articleBox = document.getElementById("article-box");

// Transforme un bloc du JSON en HTML
function renderBlock(block) {
  switch (block.type) {
    case "p":
      return `<p>${formatText(block.text)}</p>`;
    case "h":
      return `<h5>${formatText(block.text)}</h5>`;
    case "ul":
      return `<ul>${block.items.map(i => `<li>${formatText(i)}</li>`).join("")}</ul>`;
    case "ol":
      return `<ol>${block.items.map(i => `<li>${formatText(i)}</li>`).join("")}</ol>`;
    case "code":
      return `<pre><code>${escapeHTML(block.text)}</code></pre>`;
    default:
      return "";
  }
}

function renderNotFound() {
  document.title = "Article introuvable — TechBlog";
  articleBox.innerHTML = `
    <div class="empty-state text-center p-5">
      <div class="fs-1">😕</div>
      <h4 class="mt-2">Article introuvable</h4>
      <p class="text-muted">Cet article n'existe pas ou a été supprimé.</p>
      <a href="index.html" class="btn btn-accent">← Retour aux articles</a>
    </div>`;
}

function renderArticle(articles, article) {
  document.title = article.title + " — TechBlog";

  // Articles précédent / suivant (dans l'ordre du fichier JSON)
  const pos = articles.findIndex(a => a.id === article.id);
  const prev = articles[pos - 1];
  const next = articles[pos + 1];

  // Articles de la même catégorie
  const related = articles.filter(a => a.category === article.category && a.id !== article.id).slice(0, 2);

  articleBox.innerHTML = `
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb small">
        <li class="breadcrumb-item"><a href="index.html">Accueil</a></li>
        <li class="breadcrumb-item"><a href="index.html?categorie=${encodeURIComponent(article.category)}">${escapeHTML(article.category)}</a></li>
        <li class="breadcrumb-item active" aria-current="page">Article</li>
      </ol>
    </nav>

    <div class="article-cover" style="background: ${article.gradient};">${article.icon}</div>

    <a class="card-category text-decoration-none" href="index.html?categorie=${encodeURIComponent(article.category)}">${escapeHTML(article.category)}</a>
    <h1 class="article-title">${formatText(article.title)}</h1>

    <div class="d-flex flex-wrap gap-3 small text-muted mb-3">
      <span><i class="bi bi-person-fill me-1"></i>${escapeHTML(article.author)}</span>
      <span><i class="bi bi-calendar3 me-1"></i>${escapeHTML(article.date)}</span>
      <span><i class="bi bi-clock me-1"></i>${escapeHTML(article.readTime)}</span>
      <span><i class="bi bi-eye me-1"></i>${formatViews(article.views)}</span>
    </div>

    <div class="tag-cloud mb-4">
      ${article.tags.map(t => `<a href="index.html?tag=${encodeURIComponent(t)}">${escapeHTML(t)}</a>`).join("")}
    </div>

    <div class="article-content">
      ${article.content.map(renderBlock).join("")}
    </div>

    <div class="row g-3 mt-4">
      <div class="col-6">
        ${prev ? `<a class="nav-article" href="${articleUrl(prev.id)}"><small>← Précédent</small><span>${formatText(prev.title)}</span></a>` : ""}
      </div>
      <div class="col-6 text-end">
        ${next ? `<a class="nav-article" href="${articleUrl(next.id)}"><small>Suivant →</small><span>${formatText(next.title)}</span></a>` : ""}
      </div>
    </div>

    ${related.length ? `
      <h6 class="sidebar-title mt-5">À lire aussi dans « ${escapeHTML(article.category)} »</h6>
      <div class="row g-3">
        ${related.map(a => `
          <div class="col-md-6">
            <div class="card article-card shadow-sm h-100">
              <div class="card-body">
                <p class="card-category">${escapeHTML(a.category)}</p>
                <h5 class="card-title">${formatText(a.title)}</h5>
                <a href="${articleUrl(a.id)}" class="btn btn-outline-primary btn-sm stretched-link" style="font-size:0.78rem">Lire →</a>
              </div>
            </div>
          </div>`).join("")}
      </div>` : ""}
  `;
}

async function init() {
  const id = Number(new URLSearchParams(window.location.search).get("id"));

  let articles;
  try {
    articles = await loadArticles();
  } catch (error) {
    console.error(error);
    articleBox.innerHTML = loadErrorHTML();
    return;
  }

  const article = articles.find(a => a.id === id);
  if (article) {
    renderArticle(articles, article);
  } else {
    renderNotFound();
  }
}

init();
