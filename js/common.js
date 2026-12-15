/* ===== FONCTIONS COMMUNES AUX DEUX PAGES (index.html et article.html) ===== */

// Chemin du fichier JSON qui contient tous les articles
const DATA_URL = "data/articles.json";

// Charge les articles avec fetch(). Renvoie le tableau d'articles.
async function loadArticles() {
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error("Impossible de lire " + DATA_URL + " (code " + response.status + ")");
  }
  return await response.json();
}

// Message affiché si le chargement échoue
function loadErrorHTML() {
  return `
    <div class="empty-state text-center p-5">
      <div class="fs-1">⚠️</div>
      <h5 class="mt-2">Impossible de charger les articles</h5>
      <p class="text-muted small mb-2">
        Le navigateur bloque <code>fetch()</code> quand la page est ouverte directement depuis un fichier.
      </p>
      <p class="text-muted small mb-0">
        Lance le site avec un serveur local : dans VS Code, clic droit sur <strong>index.html</strong>
        puis <strong>Open with Live Server</strong>.
      </p>
    </div>`;
}

// Protège le texte : transforme < > & " en texte affichable (et non en balises)
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Texte du JSON -> HTML : **gras** et `code` sont transformés en balises
function formatText(text) {
  return escapeHTML(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>");
}

function formatViews(n) {
  return n.toLocaleString("fr-FR") + " vues";
}

// Adresse de la page d'un article : article.html?id=3
function articleUrl(id) {
  return "article.html?id=" + id;
}
