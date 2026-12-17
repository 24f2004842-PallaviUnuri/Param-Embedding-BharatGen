const queryInput = document.getElementById("queryInput");
const languageSelect = document.getElementById("languageSelect");
const searchButton = document.getElementById("searchButton");
const resultsSection = document.getElementById("resultsSection");
const resultsList = document.getElementById("resultsList");
const resultSummary = document.getElementById("resultSummary");
const resultCount = document.getElementById("resultCount");
const statusMessage = document.getElementById("statusMessage");
let currentSchemes = [];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderResults(schemes, query, language) {
  currentSchemes = schemes;
  resultsList.innerHTML = "";
  schemes.forEach(scheme => {
    const card = document.createElement("article");
    card.className = "scheme-card";
    card.innerHTML = `
      <div class="scheme-card-top"><div><h3>${escapeHTML(scheme.name)}</h3>
        <div class="category-text">${escapeHTML(scheme.category)}</div></div>
        <span class="match-score">Similarity: ${Number(scheme.score).toFixed(3)}</span></div>
      <p class="scheme-benefit">${escapeHTML(scheme.benefits)}</p>
      <div class="card-actions">
        <button class="details-button" type="button" data-scheme-id="${escapeHTML(scheme.id)}">View details</button>
        <a class="details-button" href="${escapeHTML(scheme.official_url)}" target="_blank" rel="noopener noreferrer">Official website ↗</a>
      </div>`;
    resultsList.appendChild(card);
  });
  resultSummary.textContent = `Results for “${query}” · Language: ${language}`;
  resultCount.textContent = `${schemes.length} schemes`;
  resultsSection.hidden = false;
}

function showSchemeDetails(schemeId) {
  const scheme = currentSchemes.find(item => item.id === schemeId);
  if (!scheme) return;
  document.getElementById("schemeModalTitle").textContent = scheme.name;
  document.getElementById("schemeModalBody").innerHTML = `
    <p class="detail-label">Benefits</p><p class="detail-value">${escapeHTML(scheme.benefits)}</p>
    <p class="detail-label">Eligibility</p><p class="detail-value">${escapeHTML(scheme.eligibility)}</p>
    <p class="detail-label">Documents commonly required</p>
    <ul>${scheme.documents.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
    <p class="detail-label">Scheme ID</p><p class="detail-value">${escapeHTML(scheme.id)}</p>`;
  document.getElementById("officialLink").href = scheme.official_url;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("schemeModal")).show();
}

async function performSearch() {
  const query = queryInput.value.trim();
  const language = languageSelect.value;
  if (!query) {
    statusMessage.textContent = "Please describe what kind of help you are looking for.";
    queryInput.focus();
    return;
  }
  searchButton.disabled = true;
  searchButton.textContent = "Searching...";
  statusMessage.textContent = "Searching schemes...";
  try {
    const response = await fetch("/api/search", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, language })
    });
    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      if (!response.ok) {
        throw new Error(`Search service returned an HTML or invalid response (HTTP ${response.status}). Check the Render service status and deploy logs.`);
      }
      throw new Error("Search service returned an invalid response. Check the Render deploy logs.");
    }
    if (!response.ok) throw new Error(data.error || "Search failed.");
    renderResults(data.results, query, language);
    statusMessage.textContent = data.results.length ? `Search completed in ${data.latency_ms} ms.` : "No matching schemes found.";
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    statusMessage.textContent = error.message || "Could not reach the search service.";
  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Find schemes";
  }
}

searchButton.addEventListener("click", performSearch);
queryInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) performSearch();
});
document.querySelectorAll(".example-chip").forEach(button => {
  button.addEventListener("click", () => {
    queryInput.value = button.dataset.query;
    queryInput.focus();
  });
});
resultsList.addEventListener("click", event => {
  const button = event.target.closest("[data-scheme-id]");
  if (button) showSchemeDetails(button.dataset.schemeId);
});
