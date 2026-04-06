const STORAGE_KEY = "context-news-tracker-v2";
const CLOUD_PREFS_KEY = "context-news-tracker-cloud-prefs";

const CURATED_SOURCE_PACKS = {
  global_affairs: [
    {
      name: "US National Security",
      description: "Track policy, defense developments, and geopolitical escalations tied to US security.",
      keywords: ["security", "defense", "intel", "geopolitics"],
      sources: [
        "https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml",
        "https://www.reutersagency.com/feed/?taxonomy=best-regions&post_type=best",
      ],
    },
    {
      name: "Middle East Conflict Updates",
      description: "Track ceasefire status, diplomacy, humanitarian impact, and strategic shifts.",
      keywords: ["ceasefire", "humanitarian", "diplomacy", "regional security"],
      sources: [
        "https://feeds.bbci.co.uk/news/world/middle_east/rss.xml",
        "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
      ],
    },
  ],
  tech_policy: [
    {
      name: "AI Regulation",
      description: "Monitor government rules, safety standards, and major AI policy proposals.",
      keywords: ["AI Act", "NIST", "policy", "compliance"],
      sources: [
        "https://www.theverge.com/rss/index.xml",
        "https://feeds.arstechnica.com/arstechnica/index",
      ],
    },
    {
      name: "Big Tech Antitrust",
      description: "Track lawsuits, merger reviews, and market-structure interventions.",
      keywords: ["FTC", "DOJ", "antitrust", "competition"],
      sources: [
        "https://www.ft.com/technology?format=rss",
        "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
      ],
    },
  ],
  business_markets: [
    {
      name: "Fed & Rates",
      description: "Track Fed signals, inflation prints, and market reaction context.",
      keywords: ["FOMC", "inflation", "rates", "Treasuries"],
      sources: [
        "https://www.cnbc.com/id/100003114/device/rss/rss.html",
        "https://feeds.bloomberg.com/markets/news.rss",
      ],
    },
    {
      name: "Earnings Watch",
      description: "Track major company earnings, guidance changes, and sector read-throughs.",
      keywords: ["earnings", "guidance", "quarterly", "revenue"],
      sources: [
        "https://www.investing.com/rss/news_25.rss",
        "https://feeds.marketwatch.com/marketwatch/topstories/",
      ],
    },
  ],
};

const state = {
  topics: [],
  selectedTopicId: null,
  focusedTopicIds: [],
  showFocusedOnly: false,
  statusFilter: "all",
  sortBy: "newest",
  updatedAt: null,
};

const cloudState = {
  enabled: false,
  syncKeyHash: null,
  db: null,
  docRef: null,
  ready: false,
};

const els = {
  topicList: document.querySelector("#topicList"),
  newTopicBtn: document.querySelector("#newTopicBtn"),
  sourcePackSelect: document.querySelector("#sourcePackSelect"),
  applySourcePackBtn: document.querySelector("#applySourcePackBtn"),
  focusOnlyToggle: document.querySelector("#focusOnlyToggle"),
  focusTopicBtn: document.querySelector("#focusTopicBtn"),
  topicDialog: document.querySelector("#topicDialog"),
  topicForm: document.querySelector("#topicForm"),
  topicDialogTitle: document.querySelector("#topicDialogTitle"),
  topicId: document.querySelector("#topicId"),
  topicNameInput: document.querySelector("#topicNameInput"),
  topicDescriptionInput: document.querySelector("#topicDescriptionInput"),
  topicKeywordsInput: document.querySelector("#topicKeywordsInput"),
  topicSourcesInput: document.querySelector("#topicSourcesInput"),
  cancelTopicBtn: document.querySelector("#cancelTopicBtn"),
  emptyState: document.querySelector("#emptyState"),
  topicDetails: document.querySelector("#topicDetails"),
  topicTitle: document.querySelector("#topicTitle"),
  topicDescription: document.querySelector("#topicDescription"),
  topicKeywords: document.querySelector("#topicKeywords"),
  topicSources: document.querySelector("#topicSources"),
  editTopicBtn: document.querySelector("#editTopicBtn"),
  deleteTopicBtn: document.querySelector("#deleteTopicBtn"),
  newEventBtn: document.querySelector("#newEventBtn"),
  eventList: document.querySelector("#eventList"),
  eventDialog: document.querySelector("#eventDialog"),
  eventForm: document.querySelector("#eventForm"),
  eventDialogTitle: document.querySelector("#eventDialogTitle"),
  eventId: document.querySelector("#eventId"),
  eventDateInput: document.querySelector("#eventDateInput"),
  eventHeadlineInput: document.querySelector("#eventHeadlineInput"),
  eventDetailsInput: document.querySelector("#eventDetailsInput"),
  eventSourceInput: document.querySelector("#eventSourceInput"),
  eventImportanceInput: document.querySelector("#eventImportanceInput"),
  eventStatusInput: document.querySelector("#eventStatusInput"),
  cancelEventBtn: document.querySelector("#cancelEventBtn"),
  statusFilter: document.querySelector("#statusFilter"),
  sortBy: document.querySelector("#sortBy"),
  fetchRssBtn: document.querySelector("#fetchRssBtn"),
  exportBtn: document.querySelector("#exportBtn"),
  importInput: document.querySelector("#importInput"),
  syncHint: document.querySelector("#syncHint"),
  syncKeyInput: document.querySelector("#syncKeyInput"),
  cloudStatus: document.querySelector("#cloudStatus"),
  connectCloudBtn: document.querySelector("#connectCloudBtn"),
  disconnectCloudBtn: document.querySelector("#disconnectCloudBtn"),
};

function uid() {
  return crypto.randomUUID();
}

function markUpdated() {
  state.updatedAt = new Date().toISOString();
}

function persistLocalState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data.topics)) return;

    state.topics = data.topics;
    state.selectedTopicId = data.selectedTopicId || data.topics[0]?.id || null;
    state.focusedTopicIds = Array.isArray(data.focusedTopicIds) ? data.focusedTopicIds : [];
    state.showFocusedOnly = Boolean(data.showFocusedOnly);
    state.statusFilter = data.statusFilter || "all";
    state.sortBy = data.sortBy || "newest";
    state.updatedAt = data.updatedAt || null;
  } catch {
    console.warn("Saved data could not be parsed.");
  }
}

function getSelectedTopic() {
  return state.topics.find((topic) => topic.id === state.selectedTopicId) || null;
}

function getVisibleTopics() {
  if (!state.showFocusedOnly) return state.topics;
  return state.topics.filter((topic) => state.focusedTopicIds.includes(topic.id));
}

function saveState() {
  markUpdated();
  persistLocalState();
  scheduleCloudPush();
}

function renderTopics() {
  els.topicList.innerHTML = "";

  const visibleTopics = getVisibleTopics();

  for (const topic of visibleTopics) {
    const li = document.createElement("li");
    const activeCount = topic.events.filter((event) => event.status !== "resolved").length;
    const focused = state.focusedTopicIds.includes(topic.id);
    li.className = `${topic.id === state.selectedTopicId ? "active" : ""} ${focused ? "focused" : ""}`.trim();

    li.innerHTML = `
      <div class="event-top">
        <strong>${escapeHtml(topic.name)}</strong>
        ${focused ? '<span class="badge focus">Focused</span>' : ""}
      </div>
      <div class="topic-meta">${topic.events.length} items · ${activeCount} open</div>
    `;

    li.addEventListener("click", () => {
      state.selectedTopicId = topic.id;
      persistLocalState();
      render();
    });

    els.topicList.appendChild(li);
  }

  if (!visibleTopics.length) {
    const li = document.createElement("li");
    li.textContent = "No topics match current focus filter.";
    els.topicList.appendChild(li);
  }
}

function renderTopicDetails() {
  const topic = getSelectedTopic();

  if (!topic) {
    els.emptyState.classList.remove("hidden");
    els.topicDetails.classList.add("hidden");
    return;
  }

  els.emptyState.classList.add("hidden");
  els.topicDetails.classList.remove("hidden");

  els.topicTitle.textContent = topic.name;
  els.topicDescription.textContent = topic.description;
  els.topicKeywords.textContent = topic.keywords.length ? topic.keywords.join(", ") : "No keywords added.";
  els.topicSources.textContent = topic.sources.length ? topic.sources.join(" | ") : "No RSS sources added.";
  els.focusTopicBtn.textContent = state.focusedTopicIds.includes(topic.id) ? "★ Focused" : "☆ Focus";

  renderEvents(topic);
}

function renderEvents(topic) {
  let events = [...topic.events];

  if (state.statusFilter !== "all") {
    events = events.filter((event) => event.status === state.statusFilter);
  }

  events.sort((a, b) => {
    if (state.sortBy === "importance") return b.importance - a.importance;
    if (state.sortBy === "oldest") return a.date.localeCompare(b.date);
    return b.date.localeCompare(a.date);
  });

  els.eventList.innerHTML = "";

  for (const item of events) {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="event-top">
        <strong>${escapeHtml(item.headline)}</strong>
        <span class="badge ${item.status}">${item.status}</span>
      </div>
      <div class="topic-meta">${item.date} · Importance ${item.importance}/5</div>
      <p>${escapeHtml(item.details)}</p>
      ${item.source ? `<p><a href="${item.source}" target="_blank" rel="noopener">Source link</a></p>` : ""}
      <div class="actions-row">
        <button data-action="edit" data-id="${item.id}">Edit</button>
        <button data-action="delete" data-id="${item.id}" class="danger">Delete</button>
      </div>
    `;

    li.addEventListener("click", (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "edit") openEventDialog(id);
      if (action === "delete") deleteEvent(id);
    });

    els.eventList.appendChild(li);
  }

  if (!events.length) {
    const li = document.createElement("li");
    li.textContent = "No items match this filter yet.";
    els.eventList.appendChild(li);
  }
}

function render() {
  els.statusFilter.value = state.statusFilter;
  els.sortBy.value = state.sortBy;
  els.focusOnlyToggle.checked = state.showFocusedOnly;
  renderTopics();
  renderTopicDetails();
}

function openTopicDialog(topicId = null) {
  if (!topicId) {
    els.topicDialogTitle.textContent = "New Topic";
    els.topicId.value = "";
    els.topicForm.reset();
  } else {
    const topic = state.topics.find((item) => item.id === topicId);
    if (!topic) return;
    els.topicDialogTitle.textContent = "Edit Topic";
    els.topicId.value = topic.id;
    els.topicNameInput.value = topic.name;
    els.topicDescriptionInput.value = topic.description;
    els.topicKeywordsInput.value = topic.keywords.join(", ");
    els.topicSourcesInput.value = topic.sources.join("\n");
  }

  els.topicDialog.showModal();
}

function upsertTopic(event) {
  event.preventDefault();
  const id = els.topicId.value || uid();
  const payload = {
    id,
    name: els.topicNameInput.value.trim(),
    description: els.topicDescriptionInput.value.trim(),
    keywords: csvToArray(els.topicKeywordsInput.value),
    sources: linesToArray(els.topicSourcesInput.value),
    events: [],
  };

  const existing = state.topics.find((topic) => topic.id === id);
  if (existing) {
    payload.events = existing.events;
    Object.assign(existing, payload);
  } else {
    state.topics.push(payload);
    state.selectedTopicId = id;
  }

  els.topicDialog.close();
  saveState();
  render();
}

function deleteTopic() {
  const topic = getSelectedTopic();
  if (!topic) return;

  const confirmed = confirm(`Delete topic "${topic.name}" and all its items?`);
  if (!confirmed) return;

  state.topics = state.topics.filter((item) => item.id !== topic.id);
  state.focusedTopicIds = state.focusedTopicIds.filter((id) => id !== topic.id);
  state.selectedTopicId = state.topics[0]?.id || null;
  saveState();
  render();
}

function toggleFocusedTopic() {
  const topic = getSelectedTopic();
  if (!topic) return;

  if (state.focusedTopicIds.includes(topic.id)) {
    state.focusedTopicIds = state.focusedTopicIds.filter((id) => id !== topic.id);
  } else {
    state.focusedTopicIds.push(topic.id);
  }

  saveState();
  render();
}

function applyCuratedSourcePack() {
  const key = els.sourcePackSelect.value;
  if (!key) {
    alert("Choose a source pack first.");
    return;
  }

  const templates = CURATED_SOURCE_PACKS[key] || [];
  let added = 0;

  for (const template of templates) {
    const exists = state.topics.some((topic) => topic.name.toLowerCase() === template.name.toLowerCase());
    if (exists) continue;

    state.topics.push({
      id: uid(),
      name: template.name,
      description: template.description,
      keywords: template.keywords,
      sources: template.sources,
      events: [],
    });
    added += 1;
  }

  if (!state.selectedTopicId && state.topics[0]) {
    state.selectedTopicId = state.topics[0].id;
  }

  saveState();
  render();
  alert(added ? `Added ${added} curated topics.` : "Pack already added.");
}

function openEventDialog(eventId = null) {
  const topic = getSelectedTopic();
  if (!topic) return;

  if (!eventId) {
    els.eventDialogTitle.textContent = "New Event";
    els.eventId.value = "";
    els.eventForm.reset();
    els.eventDateInput.valueAsDate = new Date();
    els.eventImportanceInput.value = "3";
    els.eventStatusInput.value = "active";
  } else {
    const item = topic.events.find((event) => event.id === eventId);
    if (!item) return;

    els.eventDialogTitle.textContent = "Edit Event";
    els.eventId.value = item.id;
    els.eventDateInput.value = item.date;
    els.eventHeadlineInput.value = item.headline;
    els.eventDetailsInput.value = item.details;
    els.eventSourceInput.value = item.source || "";
    els.eventImportanceInput.value = String(item.importance);
    els.eventStatusInput.value = item.status;
  }

  els.eventDialog.showModal();
}

function upsertEvent(event) {
  event.preventDefault();
  const topic = getSelectedTopic();
  if (!topic) return;

  const id = els.eventId.value || uid();
  const payload = {
    id,
    date: els.eventDateInput.value,
    headline: els.eventHeadlineInput.value.trim(),
    details: els.eventDetailsInput.value.trim(),
    source: els.eventSourceInput.value.trim(),
    importance: Number(els.eventImportanceInput.value),
    status: els.eventStatusInput.value,
    createdAt: new Date().toISOString(),
  };

  const existing = topic.events.find((item) => item.id === id);
  if (existing) {
    Object.assign(existing, payload, { createdAt: existing.createdAt });
  } else {
    topic.events.push(payload);
  }

  els.eventDialog.close();
  saveState();
  render();
}

function deleteEvent(eventId) {
  const topic = getSelectedTopic();
  if (!topic) return;

  const confirmed = confirm("Delete this event item?");
  if (!confirmed) return;

  topic.events = topic.events.filter((item) => item.id !== eventId);
  saveState();
  render();
}

async function fetchRssHeadlines() {
  const topic = getSelectedTopic();
  if (!topic || !topic.sources.length) {
    alert("Add at least one RSS source URL to this topic first.");
    return;
  }

  els.fetchRssBtn.disabled = true;
  els.fetchRssBtn.textContent = "Fetching...";

  try {
    let added = 0;
    for (const rssUrl of topic.sources) {
      const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
      const response = await fetch(endpoint);
      if (!response.ok) continue;

      const data = await response.json();
      const items = (data.items || []).slice(0, 5);
      for (const item of items) {
        const headline = item.title?.trim();
        if (!headline) continue;

        const exists = topic.events.some((event) => event.headline === headline);
        if (exists) continue;

        topic.events.push({
          id: uid(),
          date: (item.pubDate || "").slice(0, 10) || new Date().toISOString().slice(0, 10),
          headline,
          details: stripHtml(item.description || "Imported from RSS."),
          source: item.link || "",
          importance: 3,
          status: "monitoring",
          createdAt: new Date().toISOString(),
        });

        added += 1;
      }
    }

    if (added) saveState();
    render();
    alert(added ? `Added ${added} new RSS items.` : "No new RSS items found.");
  } catch {
    alert("Failed to fetch RSS headlines. Check source URLs and try again.");
  } finally {
    els.fetchRssBtn.disabled = false;
    els.fetchRssBtn.textContent = "Fetch RSS Headlines";
  }
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `news-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function importData(file) {
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!Array.isArray(data.topics)) throw new Error("Invalid format");

    state.topics = data.topics;
    state.selectedTopicId = data.selectedTopicId || data.topics[0]?.id || null;
    state.focusedTopicIds = Array.isArray(data.focusedTopicIds) ? data.focusedTopicIds : [];
    state.showFocusedOnly = Boolean(data.showFocusedOnly);
    state.statusFilter = data.statusFilter || "all";
    state.sortBy = data.sortBy || "newest";
    markUpdated();
    persistLocalState();
    scheduleCloudPush();
    render();
    els.syncHint.textContent = "Import complete.";
  } catch {
    els.syncHint.textContent = "Import failed: file is not valid tracker JSON.";
  }
}

function csvToArray(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function linesToArray(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function stripHtml(value) {
  const div = document.createElement("div");
  div.innerHTML = value;
  return div.textContent?.trim().slice(0, 300) || "";
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      console.warn("Service worker registration failed.");
    });
  }
}

async function hashSyncKey(syncKey) {
  const bytes = new TextEncoder().encode(syncKey);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function setCloudStatus(message) {
  els.cloudStatus.textContent = message;
}

async function connectCloudSync(syncKey) {
  const firebaseCfg = window.NEWS_TRACKER_FIREBASE_CONFIG;
  if (!firebaseCfg?.enabled) {
    setCloudStatus("Firebase is disabled. Update firebase-config.js to enable cloud sync.");
    return;
  }

  if (!syncKey?.trim()) {
    setCloudStatus("Enter your private sync key first.");
    return;
  }

  try {
    setCloudStatus("Connecting to Firebase...");

    const [{ initializeApp }, { getFirestore, doc, getDoc, setDoc }] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.7.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.7.1/firebase-firestore.js"),
    ]);

    const app = initializeApp(firebaseCfg.firebaseConfig, `news-tracker-${firebaseCfg.firebaseConfig.projectId}`);
    const db = getFirestore(app);
    const syncKeyHash = await hashSyncKey(syncKey.trim());
    const docRef = doc(db, "singleUserTrackers", syncKeyHash);

    cloudState.enabled = true;
    cloudState.syncKeyHash = syncKeyHash;
    cloudState.db = db;
    cloudState.docRef = docRef;
    cloudState.ready = true;
    cloudState.setDoc = setDoc;

    const snap = await getDoc(docRef);

    if (snap.exists()) {
      const remoteState = snap.data()?.state;
      if (remoteState?.updatedAt && (!state.updatedAt || remoteState.updatedAt > state.updatedAt)) {
        state.topics = Array.isArray(remoteState.topics) ? remoteState.topics : [];
        state.selectedTopicId = remoteState.selectedTopicId || state.topics[0]?.id || null;
        state.focusedTopicIds = Array.isArray(remoteState.focusedTopicIds) ? remoteState.focusedTopicIds : [];
        state.showFocusedOnly = Boolean(remoteState.showFocusedOnly);
        state.statusFilter = remoteState.statusFilter || "all";
        state.sortBy = remoteState.sortBy || "newest";
        state.updatedAt = remoteState.updatedAt;
        persistLocalState();
      } else {
        await cloudState.setDoc(docRef, { state }, { merge: true });
      }
    } else {
      await cloudState.setDoc(docRef, { state }, { merge: true });
    }

    localStorage.setItem(CLOUD_PREFS_KEY, JSON.stringify({ enabled: true }));
    setCloudStatus("Cloud sync connected (single-user mode).");
    render();
  } catch {
    cloudState.enabled = false;
    cloudState.ready = false;
    setCloudStatus("Cloud sync failed. Verify firebase-config.js values and try again.");
  }
}

function disconnectCloudSync() {
  cloudState.enabled = false;
  cloudState.ready = false;
  cloudState.syncKeyHash = null;
  cloudState.db = null;
  cloudState.docRef = null;
  localStorage.setItem(CLOUD_PREFS_KEY, JSON.stringify({ enabled: false }));
  setCloudStatus("Cloud sync disabled. Using local-only mode.");
}

let cloudPushTimer = null;

function scheduleCloudPush() {
  if (!cloudState.enabled || !cloudState.ready || !cloudState.docRef || !cloudState.setDoc) return;

  if (cloudPushTimer) clearTimeout(cloudPushTimer);
  cloudPushTimer = setTimeout(async () => {
    try {
      await cloudState.setDoc(cloudState.docRef, { state }, { merge: true });
      setCloudStatus("Cloud synced.");
    } catch {
      setCloudStatus("Cloud update failed. Changes still saved locally.");
    }
  }, 400);
}

function setupEventListeners() {
  els.newTopicBtn.addEventListener("click", () => openTopicDialog());
  els.editTopicBtn.addEventListener("click", () => openTopicDialog(state.selectedTopicId));
  els.deleteTopicBtn.addEventListener("click", deleteTopic);
  els.focusTopicBtn.addEventListener("click", toggleFocusedTopic);
  els.topicForm.addEventListener("submit", upsertTopic);
  els.cancelTopicBtn.addEventListener("click", () => els.topicDialog.close());

  els.applySourcePackBtn.addEventListener("click", applyCuratedSourcePack);
  els.focusOnlyToggle.addEventListener("change", () => {
    state.showFocusedOnly = els.focusOnlyToggle.checked;
    saveState();
    render();
  });

  els.newEventBtn.addEventListener("click", () => openEventDialog());
  els.eventForm.addEventListener("submit", upsertEvent);
  els.cancelEventBtn.addEventListener("click", () => els.eventDialog.close());

  els.statusFilter.addEventListener("change", () => {
    state.statusFilter = els.statusFilter.value;
    saveState();
    render();
  });

  els.sortBy.addEventListener("change", () => {
    state.sortBy = els.sortBy.value;
    saveState();
    render();
  });

  els.fetchRssBtn.addEventListener("click", fetchRssHeadlines);
  els.exportBtn.addEventListener("click", exportData);

  els.importInput.addEventListener("change", async () => {
    const file = els.importInput.files?.[0];
    if (!file) return;
    await importData(file);
    els.importInput.value = "";
  });

  els.connectCloudBtn.addEventListener("click", async () => {
    await connectCloudSync(els.syncKeyInput.value);
  });

  els.disconnectCloudBtn.addEventListener("click", disconnectCloudSync);
}

async function restoreCloudIfEnabled() {
  const prefsRaw = localStorage.getItem(CLOUD_PREFS_KEY);
  if (!prefsRaw) return;

  try {
    const prefs = JSON.parse(prefsRaw);
    if (prefs.enabled) {
      setCloudStatus("Cloud preference enabled. Enter sync key and click Connect Cloud.");
    }
  } catch {
    setCloudStatus("Cloud preferences not readable. Using local mode.");
  }
}

async function init() {
  loadState();
  setupEventListeners();
  render();
  registerServiceWorker();
  setCloudStatus("Local-only mode. Configure Firebase + sync key for cloud sync.");
  await restoreCloudIfEnabled();

  els.syncHint.textContent =
    "Tip: with single-user cloud mode enabled, you can sync Mac+iPhone automatically using one private key.";
}

init();
