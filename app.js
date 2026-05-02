/**
 * OpenRouter API Tester - JavaScript
 * Handles API key, model loading, and request/response
 */

// ===== DOM Elements =====
const elements = {
  // API Key
  apiKey: document.getElementById("apiKey"),
  toggleApiKey: document.getElementById("toggleApiKey"),
  loadModels: document.getElementById("loadModels"),
  saveKey: document.getElementById("saveKey"),
  apiStatus: document.getElementById("apiStatus"),

  // Model Selection
  modelSection: document.getElementById("modelSection"),
  modelSearch: document.getElementById("modelSearch"),
  modelCount: document.getElementById("modelCount"),
  modelSelect: document.getElementById("modelSelect"),
  selectedModelId: document.getElementById("selectedModelId"),

  // Request
  requestSection: document.getElementById("requestSection"),
  systemPrompt: document.getElementById("systemPrompt"),
  userMessage: document.getElementById("userMessage"),
  temperature: document.getElementById("temperature"),
  maxTokens: document.getElementById("maxTokens"),
  tempValue: document.getElementById("tempValue"),
  tokenValue: document.getElementById("tokenValue"),
  sendRequest: document.getElementById("sendRequest"),
  requestStatus: document.getElementById("requestStatus"),

  // Response
  responseSection: document.getElementById("responseSection"),
  responseTime: document.getElementById("responseTime"),
  responseStatus: document.getElementById("responseStatus"),
  responseContent: document.getElementById("responseContent"),
  jsonDisplay: document.getElementById("jsonDisplay"),
  copyResponse: document.getElementById("copyResponse"),

  // Tabs
  tabBtns: document.querySelectorAll(".tab-btn"),
  responseTab: document.getElementById("responseTab"),
  rawTab: document.getElementById("rawTab"),

  // Particles
  particles: document.getElementById("particles"),
};

// ===== State =====
let apiKey = "";
let availableModels = [];
let filteredModels = [];
let lastResponse = null;
let savedRequests = [];

// ===== API Endpoints =====
const API_BASE = "https://openrouter.ai/api/v1";

// ===== Initialize =====
function init() {
  createParticles();
  loadSavedApiKey();
  loadSavedRequests();
  setupEventListeners();
  setupTabs();
}

// ===== Create Floating Particles =====
function createParticles() {
  const particleCount = 12;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 10}s`;
    particle.style.animationDuration = `${15 + Math.random() * 15}s`;
    elements.particles.appendChild(particle);
  }
}

// ===== Load Saved API Key =====
function loadSavedApiKey() {
  const savedKey = localStorage.getItem("openrouter_api_key");
  if (savedKey) {
    elements.apiKey.value = savedKey;
    apiKey = savedKey;
    showStatus("apiStatus", "API key loaded from storage", "success");
  }
}

// ===== Load Saved Requests =====
function loadSavedRequests() {
  const saved = localStorage.getItem("openrouter_requests");
  if (saved) {
    try {
      savedRequests = JSON.parse(saved);
    } catch (e) {
      savedRequests = [];
    }
  }
}

// ===== Save Request to Local Storage =====
function saveRequestToLocal(requestData) {
  const request = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    model: requestData.model,
    systemPrompt: requestData.systemPrompt,
    userMessage: requestData.userMessage,
    temperature: requestData.temperature,
    maxTokens: requestData.maxTokens,
    response: requestData.response,
    success: requestData.success,
  };

  savedRequests.unshift(request); // Add to beginning

  // Keep only last 50 requests
  if (savedRequests.length > 50) {
    savedRequests = savedRequests.slice(0, 50);
  }

  localStorage.setItem("openrouter_requests", JSON.stringify(savedRequests));
}

// ===== Setup Event Listeners =====
function setupEventListeners() {
  // Toggle API key visibility
  elements.toggleApiKey.addEventListener("click", () => {
    const type = elements.apiKey.type === "password" ? "text" : "password";
    elements.apiKey.type = type;
  });

  // Save API key
  elements.saveKey.addEventListener("click", () => {
    apiKey = elements.apiKey.value.trim();
    if (apiKey) {
      localStorage.setItem("openrouter_api_key", apiKey);
      showStatus("apiStatus", "API key saved to local storage", "success");
    } else {
      showStatus("apiStatus", "Please enter a valid API key", "error");
    }
  });

  // Load models
  elements.loadModels.addEventListener("click", loadModels);

  // Model search
  elements.modelSearch.addEventListener("input", (e) => {
    filterModels(e.target.value);
  });

  // Model selection change
  elements.modelSelect.addEventListener("change", (e) => {
    const modelId = e.target.value;
    if (modelId) {
      elements.selectedModelId.textContent = modelId;
      elements.requestSection.style.display = "block";
      elements.requestSection.style.animation = "fadeInUp 0.5s ease forwards";
    } else {
      elements.selectedModelId.textContent = "";
      elements.requestSection.style.display = "none";
    }
  });

  // Temperature slider
  elements.temperature.addEventListener("input", (e) => {
    elements.tempValue.textContent = e.target.value;
  });

  // Max tokens slider
  elements.maxTokens.addEventListener("input", (e) => {
    elements.tokenValue.textContent = e.target.value;
  });

  // Send request
  elements.sendRequest.addEventListener("click", sendChatRequest);

  // Copy response
  elements.copyResponse.addEventListener("click", copyToClipboard);

  // Enter key in textarea sends request (Ctrl+Enter)
  elements.userMessage.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "Enter") {
      sendChatRequest();
    }
  });
}

// ===== Setup Tabs =====
function setupTabs() {
  elements.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove active class from all
      elements.tabBtns.forEach((b) => b.classList.remove("active"));
      document
        .querySelectorAll(".tab-pane")
        .forEach((p) => p.classList.remove("active"));

      // Add active to clicked
      btn.classList.add("active");
      const tabId = btn.dataset.tab + "Tab";
      document.getElementById(tabId).classList.add("active");
    });
  });
}

// ===== Show Status Message =====
function showStatus(elementId, message, type) {
  const element = document.getElementById(elementId);
  element.textContent = message;
  element.className = `status-message ${type}`;
  element.style.display = "block";

  // Auto-hide after 5 seconds for success/info
  if (type === "success" || type === "info") {
    setTimeout(() => {
      element.style.display = "none";
    }, 5000);
  }
}

// ===== Load Available Models =====
async function loadModels() {
  apiKey = elements.apiKey.value.trim();

  if (!apiKey) {
    showStatus(
      "apiStatus",
      "Please enter your OpenRouter API key first",
      "error",
    );
    return;
  }

  // Show loading state
  elements.loadModels.classList.add("loading");
  showStatus("apiStatus", "Loading available models...", "info");

  try {
    const response = await fetch(`${API_BASE}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    availableModels = data.data || [];
    filteredModels = [...availableModels];

    // Populate model select
    populateModelSelect();
    updateModelCount();

    showStatus(
      "apiStatus",
      `Loaded ${availableModels.length} models successfully!`,
      "success",
    );
    elements.modelSection.style.display = "block";
    elements.modelSection.style.animation = "fadeInUp 0.5s ease forwards";
  } catch (error) {
    showStatus("apiStatus", `Error: ${error.message}`, "error");
    console.error("Failed to load models:", error);
  } finally {
    elements.loadModels.classList.remove("loading");
  }
}

// ===== Filter Models by Search =====
function filterModels(searchTerm) {
  const term = searchTerm.toLowerCase().trim();

  if (!term) {
    filteredModels = [...availableModels];
  } else {
    filteredModels = availableModels.filter((model) => {
      const name = (model.name || "").toLowerCase();
      const id = (model.id || "").toLowerCase();
      return name.includes(term) || id.includes(term);
    });
  }

  populateModelSelect();
  updateModelCount();
}

// ===== Update Model Count =====
function updateModelCount() {
  const count = filteredModels.length;
  const total = availableModels.length;
  if (count === total) {
    elements.modelCount.textContent = `${total} models`;
  } else {
    elements.modelCount.textContent = `${count} of ${total} models`;
  }
}

// ===== Known Free Models on OpenRouter =====
// These models have the :free suffix and are available at no cost
const FREE_MODELS = [
  "nvidia/nemotron-3-super:free",
  "qwen/qwen3-next-80b:free",
  "mistralai/devstral-2:free",
  "qwen/qwen3-coder:free",
  "xiaomi/mimo-v2-flash:free",
  "nvidia/nemotron-3-nano:free",
  "stepfun/step-3.5-flash:free",
  "minimax/minimax-m2.5:free",
  "deepseek/deepseek-r1-0528:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "nousresearch/hermes-3-405b:free",
  "openai/gpt-oss-120b:free",
  "openai/gpt-oss-20b:free",
  "zhipuai/glm-4.5-air:free",
  "google/gemma-3-27b:free",
  "arcee-ai/arcee-trinity-large:free",
  "arcee-ai/arcee-trinity-mini:free",
  "meta-llama/llama-3.2-3b:free",
  "nvidia/nemotron-nano-12b-v2-vl:free",
  "nvidia/nemotron-nano-9b-v2:free",
  "mistralai/mistral-small-3.1:free",
  "qwen/qwen3-4b:free",
  "venice/dolphin-mistral-24b:free",
  "google/gemma-3-12b:free",
  "google/gemma-3-4b:free",
  "liquidai/lfm2.5-1.2b-thinking:free",
  "liquidai/lfm2.5-1.2b-instruct:free",
  "google/gemma-3n-e4b:free",
  "google/gemma-3n-e2b:free",
];

// ===== Check if Model is Free =====
function isFreeModel(model) {
  // Check if model ID ends with :free
  const modelId = (model.id || "").toLowerCase();
  if (modelId.endsWith(":free")) {
    return true;
  }

  // Check if model is in our known free models list
  if (FREE_MODELS.includes(modelId)) {
    return true;
  }

  // Check if model has zero pricing
  const pricing = model.pricing || {};
  const promptPrice = parseFloat(pricing.prompt) || 0;
  const completionPrice = parseFloat(pricing.completion) || 0;

  // Model is free if both prices are 0
  return promptPrice === 0 && completionPrice === 0;
}

// ===== Populate Model Select =====
function populateModelSelect() {
  // Clear existing options
  elements.modelSelect.innerHTML = "";

  // Separate free and premium models
  const freeModels = filteredModels.filter((model) => isFreeModel(model));
  const premiumModels = filteredModels.filter((model) => !isFreeModel(model));

  // Sort each group by name
  const sortedFree = [...freeModels].sort((a, b) =>
    (a.name || a.id).localeCompare(b.name || b.id),
  );
  const sortedPremium = [...premiumModels].sort((a, b) =>
    (a.name || a.id).localeCompare(b.name || b.id),
  );

  // Add default option
  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "-- Select a model --";
  elements.modelSelect.appendChild(defaultOption);

  // Add Free Models Group
  if (sortedFree.length > 0) {
    const freeGroup = document.createElement("optgroup");
    freeGroup.label = `🟢 Free Models (${sortedFree.length})`;
    freeGroup.className = "free-models-group";

    sortedFree.forEach((model) => {
      const option = document.createElement("option");
      option.value = model.id;
      option.textContent = "✓ " + (model.name || model.id);
      option.title = model.id;
      option.dataset.pricing = "free";
      freeGroup.appendChild(option);
    });

    elements.modelSelect.appendChild(freeGroup);
  }

  // Add Premium Models Group
  if (sortedPremium.length > 0) {
    const premiumGroup = document.createElement("optgroup");
    premiumGroup.label = `⭐ Premium Models (${sortedPremium.length})`;
    premiumGroup.className = "premium-models-group";

    sortedPremium.forEach((model) => {
      const option = document.createElement("option");
      option.value = model.id;
      option.textContent = "★ " + (model.name || model.id);
      option.title = model.id;
      option.dataset.pricing = "premium";
      premiumGroup.appendChild(option);
    });

    elements.modelSelect.appendChild(premiumGroup);
  }
}

// ===== Send Chat Request =====
async function sendChatRequest() {
  const modelId = elements.modelSelect.value;
  const systemPrompt = elements.systemPrompt.value.trim();
  const userMessage = elements.userMessage.value.trim();

  // Validation
  if (!modelId) {
    showStatus("requestStatus", "Please select a model first", "error");
    return;
  }

  if (!userMessage) {
    showStatus("requestStatus", "Please enter a message", "error");
    return;
  }

  // Build messages array
  const messages = [];
  if (systemPrompt) {
    messages.push({ role: "system", content: systemPrompt });
  }
  messages.push({ role: "user", content: userMessage });

  // Request params
  const params = {
    model: modelId,
    messages: messages,
    temperature: parseFloat(elements.temperature.value),
    max_tokens: parseInt(elements.maxTokens.value),
  };

  // Show loading state
  elements.sendRequest.classList.add("loading");
  showStatus("requestStatus", "Sending request...", "info");
  elements.responseSection.style.display = "none";

  const startTime = Date.now();

  try {
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.href,
        "X-Title": "OpenRouter API Tester",
      },
      body: JSON.stringify(params),
    });

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    lastResponse = data;

    // Save request to local storage
    saveRequestToLocal({
      model: modelId,
      systemPrompt: systemPrompt,
      userMessage: userMessage,
      temperature: parseFloat(elements.temperature.value),
      maxTokens: parseInt(elements.maxTokens.value),
      response: data,
      success: true,
    });

    // Display response
    displayResponse(data, duration, true);

    showStatus("requestStatus", "Request completed and saved!", "success");
  } catch (error) {
    showStatus("requestStatus", `Error: ${error.message}`, "error");
    console.error("Request failed:", error);

    // Save failed request to local storage
    saveRequestToLocal({
      model: modelId,
      systemPrompt: systemPrompt,
      userMessage: userMessage,
      temperature: parseFloat(elements.temperature.value),
      maxTokens: parseInt(elements.maxTokens.value),
      response: { error: error.message },
      success: false,
    });

    // Show error in response section
    displayResponse({ error: error.message }, "0.00", false);
  } finally {
    elements.sendRequest.classList.remove("loading");
  }
}

// ===== Display Response =====
function displayResponse(data, duration, isSuccess) {
  elements.responseSection.style.display = "block";
  elements.responseSection.style.animation = "fadeInUp 0.5s ease forwards";

  // Show meta info
  elements.responseTime.textContent = `${duration}s`;
  elements.responseStatus.textContent = isSuccess ? "Success" : "Error";
  elements.responseStatus.className = `response-status ${isSuccess ? "success" : "error"}`;

  // Extract the response content
  let content = "";

  if (data.error) {
    content = `Error: ${data.error}`;
  } else if (data.choices && data.choices.length > 0) {
    content = data.choices[0].message?.content || "No content in response";
  } else {
    content = "No response content available";
  }

  // Set formatted response
  elements.responseContent.textContent = content;

  // Set raw JSON
  elements.jsonDisplay.innerHTML = syntaxHighlight(
    JSON.stringify(data, null, 2),
  );

  // Show response section
  elements.responseSection.style.display = "block";
}

// ===== Syntax Highlight JSON =====
function syntaxHighlight(json) {
  // Escape HTML
  json = json
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Apply syntax highlighting
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    function (match) {
      let cls = "json-number";
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = "json-key";
        } else {
          cls = "json-string";
        }
      } else if (/true|false/.test(match)) {
        cls = "json-boolean";
      } else if (/null/.test(match)) {
        cls = "json-null";
      }
      return '<span class="' + cls + '">' + match + "</span>";
    },
  );
}

// ===== Copy to Clipboard =====
async function copyToClipboard() {
  if (!lastResponse) {
    showStatus("requestStatus", "No response to copy", "error");
    return;
  }

  try {
    const text = JSON.stringify(lastResponse, null, 2);
    await navigator.clipboard.writeText(text);
    showStatus("requestStatus", "Response copied to clipboard!", "success");
  } catch (error) {
    showStatus("requestStatus", "Failed to copy to clipboard", "error");
    console.error("Copy failed:", error);
  }
}

// ===== Initialize on DOM Ready =====
document.addEventListener("DOMContentLoaded", init);
