/* =========================================================
   FindIt AI – Campus Lost & Found
   Beginner-Friendly JavaScript Application
   ========================================================= */

const STORAGE_KEY = "findit_ai_items_v1";

// Stop words ignored when comparing item names and descriptions
const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of",
  "with", "near", "my", "is", "it", "was", "has", "have", "by", "from",
  "this", "that", "found", "lost", "item", "campus", "please", "very"
]);

// Application state
let items = [];
let activeTypeFilter = "all";
let focusedMatchItemId = null;
let lostUploadedImage = "";
let foundUploadedImage = "";

/* =========================================================
   SVG Placeholder Illustrations (Works 100% Offline)
   ========================================================= */
function createIllustration(category, label, accentColor) {
  const rawLabel = (label || category || "Item").replace(/[<>&"']/g, "").trim();
  const safeLabel = rawLabel.length > 24 ? rawLabel.slice(0, 21) + "..." : rawLabel;
  const icons = {
    "ID Card": `<rect x="44" y="42" width="112" height="72" rx="10" fill="#ffffff" stroke="${accentColor}" stroke-width="5"/>
                <circle cx="74" cy="72" r="13" fill="${accentColor}" opacity="0.25"/>
                <rect x="96" y="60" width="44" height="8" rx="4" fill="${accentColor}"/>
                <rect x="96" y="76" width="32" height="7" rx="3.5" fill="#94a3b8"/>
                <rect x="58" y="96" width="84" height="6" rx="3" fill="#cbd5e1"/>`,
    "Wallet": `<rect x="44" y="44" width="112" height="72" rx="12" fill="${accentColor}" opacity="0.9"/>
               <rect x="116" y="68" width="46" height="24" rx="8" fill="#ffffff" stroke="${accentColor}" stroke-width="4"/>
               <circle cx="132" cy="80" r="4" fill="${accentColor}"/>`,
    "Mobile Phone": `<rect x="70" y="24" width="60" height="108" rx="12" fill="#0f172a" stroke="${accentColor}" stroke-width="4"/>
                     <rect x="78" y="36" width="44" height="76" rx="4" fill="#ffffff"/>
                     <circle cx="100" cy="122" r="4" fill="#94a3b8"/>`,
    "Book": `<rect x="48" y="32" width="98" height="92" rx="8" fill="${accentColor}"/>
             <rect x="58" y="32" width="10" height="92" fill="#0f295c" opacity="0.25"/>
             <rect x="78" y="52" width="50" height="10" rx="4" fill="#ffffff"/>
             <rect x="78" y="70" width="38" height="7" rx="3.5" fill="#dbeafe"/>`,
    "Bag": `<path d="M78 44 C78 28, 122 28, 122 44" fill="none" stroke="${accentColor}" stroke-width="6"/>
            <rect x="56" y="44" width="88" height="80" rx="18" fill="${accentColor}"/>
            <rect x="72" y="74" width="56" height="32" rx="8" fill="#ffffff" opacity="0.25"/>`,
    "Electronics": `<rect x="48" y="40" width="104" height="68" rx="10" fill="#ffffff" stroke="${accentColor}" stroke-width="5"/>
                    <path d="M36 114 H164" stroke="${accentColor}" stroke-width="7" stroke-linecap="round"/>`,
    "Keys": `<circle cx="76" cy="76" r="22" fill="none" stroke="${accentColor}" stroke-width="7"/>
             <path d="M98 76 H154 M134 76 V92 M148 76 V88" stroke="${accentColor}" stroke-width="7" stroke-linecap="round"/>`,
    "Other": `<circle cx="100" cy="76" r="36" fill="${accentColor}" opacity="0.18" stroke="${accentColor}" stroke-width="5"/>
              <path d="M100 58 V94 M82 76 H118" stroke="${accentColor}" stroke-width="6" stroke-linecap="round"/>`
  };

  const shape = icons[category] || icons["Other"];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 156" width="400" height="312">
      <rect width="200" height="156" fill="#eaf2ff"/>
      ${shape}
      <text x="100" y="146" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11" font-weight="700" fill="#1e3a8a">${safeLabel}</text>
    </svg>
  `.trim();

  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

/* =========================================================
   Sample Data
   ========================================================= */
function getSampleItems() {
  return [
    {
      id: "sample-1",
      type: "lost",
      name: "Blue Samsonite Backpack",
      category: "Bag",
      color: "Blue",
      location: "Central Library 2nd Floor",
      date: "2026-12-08",
      contact: "aarav.k@campus.edu",
      description: "Navy blue Samsonite laptop backpack with a silver zipper and physics lab notebook inside.",
      image: createIllustration("Bag", "Blue Backpack", "#2563eb"),
      status: "active"
    },
    {
      id: "sample-2",
      type: "found",
      name: "Navy Blue Laptop Backpack",
      category: "Bag",
      color: "Navy Blue",
      location: "Central Library Quiet Study Area",
      date: "2026-12-08",
      contact: "Library Front Desk",
      description: "Found a blue Samsonite bag near table 14 containing a physics notebook and silver water bottle.",
      image: createIllustration("Bag", "Found Blue Bag", "#1d4ed8"),
      status: "active"
    },
    {
      id: "sample-3",
      type: "lost",
      name: "Student ID Card - Priya Nair",
      category: "ID Card",
      color: "White",
      location: "Engineering Block C Corridor",
      date: "2026-12-09",
      contact: "priya.n@campus.edu",
      description: "University student ID card in a clear plastic holder with a blue campus lanyard.",
      image: createIllustration("ID Card", "Student ID Card", "#0284c7"),
      status: "active"
    },
    {
      id: "sample-4",
      type: "found",
      name: "Campus Student ID Card with Lanyard",
      category: "ID Card",
      color: "White",
      location: "Engineering Block C Stairs",
      date: "2026-12-09",
      contact: "Security Desk Gate 1",
      description: "White university student ID card inside a transparent sleeve with a blue lanyard.",
      image: createIllustration("ID Card", "Found ID Card", "#0369a1"),
      status: "active"
    },
    {
      id: "sample-5",
      type: "lost",
      name: "Black iPhone 14",
      category: "Mobile Phone",
      color: "Black",
      location: "Main Cafeteria",
      date: "2026-12-09",
      contact: "rohan.m@campus.edu",
      description: "Black Apple iPhone 14 with a dark matte protective case and cracked corner screen protector.",
      image: createIllustration("Mobile Phone", "Black iPhone 14", "#1e293b"),
      status: "active"
    },
    {
      id: "sample-6",
      type: "found",
      name: "Black Apple Smartphone",
      category: "Mobile Phone",
      color: "Black",
      location: "Cafeteria Counter 2",
      date: "2026-12-09",
      contact: "Student Union Room 104",
      description: "Found a black iPhone in a matte dark case near the juice counter; screen protector has a small crack.",
      image: createIllustration("Mobile Phone", "Found Smartphone", "#334155"),
      status: "active"
    },
    {
      id: "sample-7",
      type: "lost",
      name: "Brown Leather Wallet",
      category: "Wallet",
      color: "Brown",
      location: "Sports Complex Bleachers",
      date: "2026-12-07",
      contact: "neha.s@campus.edu",
      description: "Small brown leather bifold wallet containing metro card and library pass.",
      image: createIllustration("Wallet", "Brown Wallet", "#92400e"),
      status: "active"
    },
    {
      id: "sample-8",
      type: "found",
      name: "Data Structures Textbook",
      category: "Book",
      color: "Blue",
      location: "Auditorium Row F",
      date: "2026-12-08",
      contact: "CS Department Office",
      description: "Blue hardcover Data Structures and Algorithms textbook with yellow sticky notes.",
      image: createIllustration("Book", "CS Textbook", "#2563eb"),
      status: "active"
    }
  ];
}

/* =========================================================
   LocalStorage Helpers
   ========================================================= */
function loadItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        items = parsed;
        return;
      }
    }
  } catch (error) {
    console.warn("Could not read from localStorage, loading sample items:", error);
  }

  items = getSampleItems();
  saveItems();
}

function saveItems() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch (error) {
    console.error("Could not save items to localStorage:", error);
    showToast("Storage limit reached. Try removing large images or old items.");
    return false;
  }
}

/* =========================================================
   Utility Functions
   ========================================================= */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return "Unknown date";
  const parsed = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function getTodayDateInput() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3400);
}

/* Compress uploaded images slightly so localStorage stays fast and reliable */
function readAndResizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image format."));
      img.onload = () => {
        const maxDimension = 720;
        let { width, height } = img;

        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/* =========================================================
   Smart Matching Algorithm (Rule-Based Local Comparison)
   ========================================================= */
function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function normalizeColor(colorText) {
  return (colorText || "")
    .toLowerCase()
    .replace(/grey/g, "gray")
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function computeWordSimilarity(wordsA, wordsB) {
  const uniqueA = [...new Set(wordsA)];
  const setB = new Set(wordsB);
  if (uniqueA.length === 0 || setB.size === 0) return 0;

  let matches = 0;

  for (const wordA of uniqueA) {
    if (setB.has(wordA)) {
      matches += 1;
      continue;
    }
    // Partial substring match (e.g., "phone" & "smartphone", "backpack" & "pack")
    for (const wordB of setB) {
      if (wordA.length >= 4 && wordB.length >= 4 && (wordA.includes(wordB) || wordB.includes(wordA))) {
        matches += 0.7;
        break;
      }
    }
  }

  return Math.min(1, matches / Math.max(1, Math.min(uniqueA.length, setB.size)));
}

function evaluateMatch(lostItem, foundItem) {
  let score = 0;
  const reasons = [];

  // 1. Category Comparison (up to 30 points)
  if (lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) {
    score += 30;
    reasons.push("Same Category");
  } else {
    const electronicPair = ["Mobile Phone", "Electronics"];
    if (electronicPair.includes(lostItem.category) && electronicPair.includes(foundItem.category)) {
      score += 12;
      reasons.push("Related Category");
    }
  }

  // 2. Colour Comparison (up to 20 points)
  const lostColors = normalizeColor(lostItem.color);
  const foundColors = normalizeColor(foundItem.color);
  if (lostColors.length > 0 && foundColors.length > 0) {
    const exactColor = lostItem.color.trim().toLowerCase() === foundItem.color.trim().toLowerCase();
    const sharedColor = lostColors.some((c) => foundColors.includes(c));
    if (exactColor) {
      score += 20;
      reasons.push("Exact Colour Match");
    } else if (sharedColor) {
      score += 16;
      reasons.push("Similar Colour");
    }
  }

  // 3. Item Name Comparison (up to 25 points)
  const nameSim = computeWordSimilarity(tokenize(lostItem.name), tokenize(foundItem.name));
  if (nameSim > 0) {
    const namePoints = Math.round(nameSim * 25);
    score += namePoints;
    if (namePoints >= 10) {
      reasons.push("Name Keywords Match");
    }
  }

  // 4. Description Comparison (up to 25 points)
  const descSim = computeWordSimilarity(tokenize(lostItem.description), tokenize(foundItem.description));
  if (descSim > 0) {
    const descPoints = Math.round(descSim * 25);
    score += descPoints;
    if (descPoints >= 8) {
      reasons.push("Description Overlap");
    }
  }

  // 5. Location Bonus (up to 5 points)
  const locSim = computeWordSimilarity(tokenize(lostItem.location), tokenize(foundItem.location));
  if (locSim >= 0.4) {
    score += 5;
    reasons.push("Nearby Location");
  }

  return {
    lostItem,
    foundItem,
    score: Math.min(100, Math.round(score)),
    reasons
  };
}

function findSmartMatches(minScore = 50, focusItemId = null) {
  const activeLost = items.filter((item) => item.type === "lost" && item.status === "active");
  const activeFound = items.filter((item) => item.type === "found" && item.status === "active");
  const matches = [];

  for (const lostItem of activeLost) {
    for (const foundItem of activeFound) {
      if (focusItemId && lostItem.id !== focusItemId && foundItem.id !== focusItemId) {
        continue;
      }

      const result = evaluateMatch(lostItem, foundItem);
      if (result.score >= minScore) {
        matches.push(result);
      }
    }
  }

  matches.sort((a, b) => b.score - a.score);
  return matches;
}

/* =========================================================
   Rendering Functions
   ========================================================= */
function updateStats() {
  const activeItems = items.filter((item) => item.status === "active");
  const lostCount = activeItems.filter((item) => item.type === "lost").length;
  const foundCount = activeItems.filter((item) => item.type === "found").length;
  const matchCount = findSmartMatches(50).length;

  document.getElementById("statTotal").textContent = items.length;
  document.getElementById("statLost").textContent = lostCount;
  document.getElementById("statFound").textContent = foundCount;
  document.getElementById("statMatches").textContent = matchCount;
}

function renderItems() {
  const grid = document.getElementById("itemsGrid");
  const summary = document.getElementById("browseSummary");
  const categoryValue = document.getElementById("browseCategoryFilter").value;
  const searchQuery = document.getElementById("browseSearchInput").value.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (activeTypeFilter !== "all" && item.type !== activeTypeFilter) {
      return false;
    }
    if (categoryValue !== "all" && item.category !== categoryValue) {
      return false;
    }
    if (searchQuery) {
      const searchableText = [
        item.name,
        item.category,
        item.color,
        item.location,
        item.description
      ].join(" ").toLowerCase();

      if (!searchableText.includes(searchQuery)) {
        return false;
      }
    }
    return true;
  });

  summary.textContent = `Showing ${filtered.length} of ${items.length} reported item${items.length === 1 ? "" : "s"}`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching items found</h3>
        <p>Try clearing your search filter or submit a new lost/found report above.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const typeLabel = item.type === "lost" ? "Lost" : "Found";
      const typeClass = item.type === "lost" ? "pill-lost" : "pill-found";
      const statusLabel = item.status === "resolved" ? "Resolved" : "Active";
      const resolveLabel = item.status === "resolved" ? "Reopen" : "Mark Resolved";
      const imgSrc = item.image || createIllustration(item.category, item.name, "#2563eb");

      return `
        <article class="item-card">
          <div class="item-card-media">
            <img src="${imgSrc}" alt="${escapeHtml(item.name)}" />
            <span class="item-type-pill ${typeClass}">${typeLabel}</span>
            <span class="item-status-pill">${statusLabel}</span>
          </div>
          <div class="item-card-body">
            <h3 class="item-card-title">${escapeHtml(item.name)}</h3>
            <div class="item-meta-tags">
              <span class="meta-tag">${escapeHtml(item.category)}</span>
              <span class="meta-tag">Colour: ${escapeHtml(item.color)}</span>
            </div>
            <p class="item-card-desc">${escapeHtml(item.description)}</p>
            <div class="item-card-details">
              <span><strong>Location:</strong> ${escapeHtml(item.location)}</span>
              <span><strong>Date:</strong> ${formatDate(item.date)}</span>
            </div>
            <div class="item-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-action="view" data-id="${item.id}">
                Details
              </button>
              <button type="button" class="btn btn-soft btn-sm" data-action="match" data-id="${item.id}">
                Match
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-action="toggle-status" data-id="${item.id}">
                ${resolveLabel}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderMatches() {
  const container = document.getElementById("matchesList");
  const minScore = Number(document.getElementById("minScoreFilter").value) || 50;
  const banner = document.getElementById("matchFilterBanner");
  const bannerText = document.getElementById("matchFilterText");

  if (focusedMatchItemId) {
    const focusedItem = items.find((i) => i.id === focusedMatchItemId);
    if (focusedItem) {
      banner.classList.remove("hidden");
      bannerText.textContent = `Showing smart matches for: "${focusedItem.name}" (${focusedItem.type.toUpperCase()})`;
    } else {
      focusedMatchItemId = null;
      banner.classList.add("hidden");
    }
  } else {
    banner.classList.add("hidden");
  }

  const matches = findSmartMatches(minScore, focusedMatchItemId);

  if (matches.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No matches above ${minScore}% right now</h3>
        <p>Lower the minimum match percentage or report more lost/found details to see potential pairs.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = matches
    .map((match) => {
      const lostImg = match.lostItem.image || createIllustration(match.lostItem.category, match.lostItem.name, "#dc2626");
      const foundImg = match.foundItem.image || createIllustration(match.foundItem.category, match.foundItem.name, "#16a34a");
      const reasonsHtml = match.reasons.length > 0
        ? match.reasons.map((r) => `<span class="reason-chip">${escapeHtml(r)}</span>`).join("")
        : `<span class="reason-chip">General Similarity</span>`;

      return `
        <article class="match-card">
          <div class="match-card-top">
            <div class="match-score-wrap">
              <span class="match-score-pill">${match.score}% Match</span>
              <div class="match-reasons">${reasonsHtml}</div>
            </div>
            <button
              type="button"
              class="btn btn-outline btn-sm"
              data-compare-lost="${match.lostItem.id}"
              data-compare-found="${match.foundItem.id}"
            >
              Compare &amp; Contact
            </button>
          </div>

          <div class="match-pair">
            <div class="match-item-box">
              <img src="${lostImg}" alt="${escapeHtml(match.lostItem.name)}" />
              <div class="match-item-info">
                <span class="badge badge-red">Lost</span>
                <h4>${escapeHtml(match.lostItem.name)}</h4>
                <p><strong>Colour:</strong> ${escapeHtml(match.lostItem.color)} &middot; ${escapeHtml(match.lostItem.category)}</p>
                <p><strong>Where:</strong> ${escapeHtml(match.lostItem.location)}</p>
              </div>
            </div>

            <div class="match-connector" aria-hidden="true">&#8596;</div>

            <div class="match-item-box">
              <img src="${foundImg}" alt="${escapeHtml(match.foundItem.name)}" />
              <div class="match-item-info">
                <span class="badge badge-green">Found</span>
                <h4>${escapeHtml(match.foundItem.name)}</h4>
                <p><strong>Colour:</strong> ${escapeHtml(match.foundItem.color)} &middot; ${escapeHtml(match.foundItem.category)}</p>
                <p><strong>Where:</strong> ${escapeHtml(match.foundItem.location)}</p>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderAll() {
  updateStats();
  renderItems();
  renderMatches();
}

/* =========================================================
   Modal Dialogs
   ========================================================= */
function openModal(htmlContent) {
  const modal = document.getElementById("itemModal");
  document.getElementById("modalBody").innerHTML = htmlContent;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const modal = document.getElementById("itemModal");
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

function openItemDetailModal(itemId) {
  const item = items.find((i) => i.id === itemId);
  if (!item) return;

  const badgeClass = item.type === "lost" ? "badge-red" : "badge-green";
  const badgeText = item.type === "lost" ? "Lost Item" : "Found Item";
  const imgSrc = item.image || createIllustration(item.category, item.name, "#2563eb");

  openModal(`
    <img class="modal-image" src="${imgSrc}" alt="${escapeHtml(item.name)}" />
    <span class="badge ${badgeClass}">${badgeText}</span>
    <h2 id="modalTitle">${escapeHtml(item.name)}</h2>
    <p>${escapeHtml(item.description)}</p>
    <ul class="modal-meta-list">
      <li><strong>Category:</strong> ${escapeHtml(item.category)}</li>
      <li><strong>Colour:</strong> ${escapeHtml(item.color)}</li>
      <li><strong>Location:</strong> ${escapeHtml(item.location)}</li>
      <li><strong>Date:</strong> ${formatDate(item.date)}</li>
      <li><strong>Status:</strong> ${item.status === "resolved" ? "Resolved / Returned" : "Active"}</li>
      <li><strong>Contact:</strong> ${escapeHtml(item.contact || "Central Lost & Found Desk (Room 104)")}</li>
    </ul>
    <div class="form-actions">
      <button type="button" class="btn btn-primary btn-sm" id="modalMatchBtn" data-id="${item.id}">
        Find Smart Matches
      </button>
      <button type="button" class="btn btn-outline btn-sm" id="modalToggleStatusBtn" data-id="${item.id}">
        ${item.status === "resolved" ? "Reopen Listing" : "Mark as Resolved"}
      </button>
      <button type="button" class="btn btn-danger-outline btn-sm" id="modalDeleteBtn" data-id="${item.id}">
        Delete Report
      </button>
    </div>
  `);

  document.getElementById("modalMatchBtn").addEventListener("click", () => {
    closeModal();
    focusSmartMatchForItem(item.id);
  });

  document.getElementById("modalToggleStatusBtn").addEventListener("click", () => {
    toggleItemStatus(item.id);
    closeModal();
  });

  document.getElementById("modalDeleteBtn").addEventListener("click", () => {
    deleteItem(item.id);
    closeModal();
  });
}

function openComparisonModal(lostId, foundId) {
  const lostItem = items.find((i) => i.id === lostId);
  const foundItem = items.find((i) => i.id === foundId);
  if (!lostItem || !foundItem) return;

  const evaluation = evaluateMatch(lostItem, foundItem);

  openModal(`
    <span class="badge badge-blue">${evaluation.score}% Smart Match</span>
    <h2 id="modalTitle">Compare Lost &amp; Found Reports</h2>
    <p>Verify the description and contact the campus desk or reporter to confirm ownership.</p>
    <ul class="modal-meta-list">
      <li><strong>Lost Item:</strong> ${escapeHtml(lostItem.name)} (${escapeHtml(lostItem.color)} ${escapeHtml(lostItem.category)})</li>
      <li><strong>Lost Description:</strong> ${escapeHtml(lostItem.description)}</li>
      <li><strong>Lost Contact:</strong> ${escapeHtml(lostItem.contact || "Campus Lost & Found Desk")}</li>
    </ul>
    <ul class="modal-meta-list">
      <li><strong>Found Item:</strong> ${escapeHtml(foundItem.name)} (${escapeHtml(foundItem.color)} ${escapeHtml(foundItem.category)})</li>
      <li><strong>Found Description:</strong> ${escapeHtml(foundItem.description)}</li>
      <li><strong>Found Location / Contact:</strong> ${escapeHtml(foundItem.location)} (${escapeHtml(foundItem.contact || "Security Desk")})</li>
    </ul>
    <div class="form-actions">
      <button type="button" class="btn btn-primary btn-sm" id="resolvePairBtn">
        Mark Both as Resolved
      </button>
      <button type="button" class="btn btn-outline btn-sm" id="closeCompareBtn">
        Close
      </button>
    </div>
  `);

  document.getElementById("resolvePairBtn").addEventListener("click", () => {
    lostItem.status = "resolved";
    foundItem.status = "resolved";
    saveItems();
    renderAll();
    closeModal();
    showToast("Both items marked as resolved!");
  });

  document.getElementById("closeCompareBtn").addEventListener("click", closeModal);
}

/* =========================================================
   Item Actions (Add, Toggle Status, Delete, Focus Match)
   ========================================================= */
function toggleItemStatus(itemId) {
  const item = items.find((i) => i.id === itemId);
  if (!item) return;
  item.status = item.status === "resolved" ? "active" : "resolved";
  saveItems();
  renderAll();
  showToast(`Item marked as ${item.status === "resolved" ? "resolved" : "active"}.`);
}

function deleteItem(itemId) {
  items = items.filter((i) => i.id !== itemId);
  if (focusedMatchItemId === itemId) {
    focusedMatchItemId = null;
  }
  saveItems();
  renderAll();
  showToast("Report deleted.");
}

function focusSmartMatchForItem(itemId) {
  focusedMatchItemId = itemId;
  document.getElementById("minScoreFilter").value = "30";
  renderMatches();
  document.getElementById("smart-matching").scrollIntoView({ behavior: "smooth" });
}

function setupImageInput(inputId, previewWrapId, previewImgId, type) {
  const input = document.getElementById(inputId);
  const previewWrap = document.getElementById(previewWrapId);
  const previewImg = document.getElementById(previewImgId);

  input.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.");
      input.value = "";
      return;
    }

    try {
      const dataUrl = await readAndResizeImage(file);
      if (type === "lost") {
        lostUploadedImage = dataUrl;
      } else {
        foundUploadedImage = dataUrl;
      }
      previewImg.src = dataUrl;
      previewWrap.classList.remove("hidden");
    } catch (error) {
      showToast("Could not load that image. Please try another photo.");
    }
  });
}

function clearImagePreview(type) {
  if (type === "lost") {
    lostUploadedImage = "";
    document.getElementById("lostImage").value = "";
    document.getElementById("lostImagePreviewWrap").classList.add("hidden");
    document.getElementById("lostImagePreview").removeAttribute("src");
  } else {
    foundUploadedImage = "";
    document.getElementById("foundImage").value = "";
    document.getElementById("foundImagePreviewWrap").classList.add("hidden");
    document.getElementById("foundImagePreview").removeAttribute("src");
  }
}

function handleFormSubmit(event, type) {
  event.preventDefault();
  const prefix = type === "lost" ? "lost" : "found";

  const name = document.getElementById(`${prefix}Name`).value.trim();
  const category = document.getElementById(`${prefix}Category`).value;
  const color = document.getElementById(`${prefix}Color`).value.trim();
  const date = document.getElementById(`${prefix}Date`).value;
  const location = document.getElementById(`${prefix}Location`).value.trim();
  const contact = document.getElementById(`${prefix}Contact`).value.trim();
  const description = document.getElementById(`${prefix}Description`).value.trim();
  const uploadedImage = type === "lost" ? lostUploadedImage : foundUploadedImage;

  if (!name || !category || !color || !date || !location || !description) {
    showToast("Please fill in all required fields.");
    return;
  }

  const newItem = {
    id: `${type}-${Date.now()}`,
    type,
    name,
    category,
    color,
    date,
    location,
    contact: contact || (type === "lost" ? "Student Reporter" : "Campus Lost & Found Desk"),
    description,
    image: uploadedImage || createIllustration(category, name, type === "lost" ? "#dc2626" : "#16a34a"),
    status: "active"
  };

  items.unshift(newItem);
  saveItems();

  event.target.reset();
  document.getElementById(`${prefix}Date`).value = getTodayDateInput();
  clearImagePreview(type);

  // Show all items so the newly submitted report is immediately visible
  activeTypeFilter = "all";
  document.querySelectorAll(".filter-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.type === "all");
  });
  document.getElementById("browseCategoryFilter").value = "all";
  document.getElementById("browseSearchInput").value = "";
  document.getElementById("homeSearchInput").value = "";
  document.getElementById("clearHomeSearchBtn").classList.add("hidden");

  renderAll();

  const quickMatches = findSmartMatches(50, newItem.id);
  if (quickMatches.length > 0) {
    showToast(`${type === "lost" ? "Lost" : "Found"} item submitted! ${quickMatches.length} smart match(es) found.`);
  } else {
    showToast(`${type === "lost" ? "Lost" : "Found"} item submitted and saved!`);
  }
}

/* =========================================================
   Event Listeners & Initialization
   ========================================================= */
function setupEventListeners() {
  // Mobile navbar toggle
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Home search bar synced with Browse Items
  const homeSearchInput = document.getElementById("homeSearchInput");
  const browseSearchInput = document.getElementById("browseSearchInput");
  const clearHomeSearchBtn = document.getElementById("clearHomeSearchBtn");

  function syncSearchFromHome() {
    const value = homeSearchInput.value;
    browseSearchInput.value = value;
    clearHomeSearchBtn.classList.toggle("hidden", !value.trim());
    renderItems();
  }

  homeSearchInput.addEventListener("input", syncSearchFromHome);

  clearHomeSearchBtn.addEventListener("click", () => {
    homeSearchInput.value = "";
    syncSearchFromHome();
    homeSearchInput.focus();
  });

  document.getElementById("homeSearchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    syncSearchFromHome();
    document.getElementById("browse-items").scrollIntoView({ behavior: "smooth" });
  });

  browseSearchInput.addEventListener("input", () => {
    homeSearchInput.value = browseSearchInput.value;
    clearHomeSearchBtn.classList.toggle("hidden", !browseSearchInput.value.trim());
    renderItems();
  });

  // Browse type tabs & category dropdown
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTypeFilter = tab.dataset.type;
      document.querySelectorAll(".filter-tab").forEach((btn) => btn.classList.remove("active"));
      tab.classList.add("active");
      renderItems();
    });
  });

  document.getElementById("browseCategoryFilter").addEventListener("change", renderItems);

  // Restore sample data button
  document.getElementById("resetSampleBtn").addEventListener("click", () => {
    items = getSampleItems();
    focusedMatchItemId = null;
    saveItems();
    renderAll();
    showToast("Sample campus data restored.");
  });

  // Report Lost & Report Found forms
  setupImageInput("lostImage", "lostImagePreviewWrap", "lostImagePreview", "lost");
  setupImageInput("foundImage", "foundImagePreviewWrap", "foundImagePreview", "found");

  document.querySelectorAll(".remove-img-btn").forEach((btn) => {
    btn.addEventListener("click", () => clearImagePreview(btn.dataset.target));
  });

  const lostForm = document.getElementById("lostItemForm");
  const foundForm = document.getElementById("foundItemForm");

  lostForm.addEventListener("submit", (e) => handleFormSubmit(e, "lost"));
  foundForm.addEventListener("submit", (e) => handleFormSubmit(e, "found"));

  lostForm.addEventListener("reset", () => {
    setTimeout(() => {
      clearImagePreview("lost");
      document.getElementById("lostDate").value = getTodayDateInput();
    }, 0);
  });

  foundForm.addEventListener("reset", () => {
    setTimeout(() => {
      clearImagePreview("found");
      document.getElementById("foundDate").value = getTodayDateInput();
    }, 0);
  });

  // Item card action buttons (Event Delegation)
  document.getElementById("itemsGrid").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === "view") openItemDetailModal(id);
    if (action === "match") focusSmartMatchForItem(id);
    if (action === "toggle-status") toggleItemStatus(id);
  });

  // Smart Matching controls
  document.getElementById("minScoreFilter").addEventListener("change", renderMatches);
  document.getElementById("runMatchingBtn").addEventListener("click", () => {
    renderMatches();
    showToast("Smart matching refreshed!");
  });

  document.getElementById("clearMatchFocusBtn").addEventListener("click", () => {
    focusedMatchItemId = null;
    renderMatches();
  });

  document.getElementById("matchesList").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-compare-lost]");
    if (!btn) return;
    openComparisonModal(btn.dataset.compareLost, btn.dataset.compareFound);
  });

  // Contact form
  document.getElementById("contactForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const senderName = document.getElementById("contactName").value.trim();
    event.target.reset();
    showToast(`Thanks, ${senderName}! Your message has been logged for the Campus Desk.`);
  });

  // Modal close handlers
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("modalBackdrop").addEventListener("click", closeModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  });
}

// Start the app when the DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("lostDate").value = getTodayDateInput();
  document.getElementById("foundDate").value = getTodayDateInput();

  loadItems();
  setupEventListeners();
  renderAll();
});
