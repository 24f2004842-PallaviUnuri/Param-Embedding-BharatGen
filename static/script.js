const queryInput = document.getElementById("queryInput");
const languageSelect = document.getElementById("languageSelect");
const searchButton = document.getElementById("searchButton");
const resultsSection = document.getElementById("resultsSection");
const resultsList = document.getElementById("resultsList");
const resultSummary = document.getElementById("resultSummary");
const resultCount = document.getElementById("resultCount");
const statusMessage = document.getElementById("statusMessage");
let currentSchemes = [];

const examplesByLanguage = {
  English: {
    hint: "Try an example:",
    placeholder: "Example: I am a farmer and need financial support for seeds...",
    examples: {
      farmer: ["Farmer support", "I am a farmer and need financial help"],
      health: ["Health support", "I need health insurance for my family"],
      education: ["Education support", "I need a scholarship for college"]
    }
  },
  Hindi: {
    hint: "एक उदाहरण आज़माएँ:",
    placeholder: "उदाहरण: मैं एक किसान हूँ और मुझे बीज खरीदने के लिए आर्थिक सहायता चाहिए...",
    examples: {
      farmer: ["किसान सहायता", "मैं एक किसान हूँ और मुझे आर्थिक सहायता चाहिए"],
      health: ["स्वास्थ्य सहायता", "मुझे अपने परिवार के लिए स्वास्थ्य बीमा चाहिए"],
      education: ["शिक्षा सहायता", "मुझे कॉलेज की पढ़ाई के लिए छात्रवृत्ति चाहिए"]
    }
  },
  Marathi: {
    hint: "उदाहरण वापरून पाहा:",
    placeholder: "उदाहरण: मी शेतकरी आहे आणि मला बियाण्यांसाठी आर्थिक मदत हवी आहे...",
    examples: {
      farmer: ["शेतकरी सहाय्य", "मी शेतकरी आहे आणि मला आर्थिक मदत हवी आहे"],
      health: ["आरोग्य सहाय्य", "माझ्या कुटुंबासाठी मला आरोग्य विमा हवा आहे"],
      education: ["शिक्षण सहाय्य", "मला महाविद्यालयासाठी शिष्यवृत्ती हवी आहे"]
    }
  },
  Gujarati: {
    hint: "એક ઉદાહરણ અજમાવો:",
    placeholder: "ઉદાહરણ: હું ખેડૂત છું અને મને બિયારણ માટે આર્થિક સહાય જોઈએ છે...",
    examples: {
      farmer: ["ખેડૂત સહાય", "હું ખેડૂત છું અને મને આર્થિક મદદ જોઈએ છે"],
      health: ["આરોગ્ય સહાય", "મારા પરિવાર માટે મને આરોગ્ય વીમો જોઈએ છે"],
      education: ["શિક્ષણ સહાય", "મને કોલેજ માટે શિષ્યવૃત્તિ જોઈએ છે"]
    }
  }
};

function updateExamples() {
  const content = examplesByLanguage[languageSelect.value] || examplesByLanguage.English;
  document.getElementById("exampleHint").textContent = content.hint;
  queryInput.placeholder = content.placeholder;
  document.querySelectorAll(".example-chip").forEach(button => {
    const [label, query] = content.examples[button.dataset.example];
    button.textContent = label;
    button.dataset.query = query;
  });
}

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
languageSelect.addEventListener("change", updateExamples);
updateExamples();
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
