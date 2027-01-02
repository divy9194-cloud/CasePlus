
import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

// =====================================
// 1. SUPABASE CONFIGURATION
// =====================================

const SUPABASE_URL =
  "https://haulepeegafwjhvrdfuk.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_EN1x9VcREqtiiDwN0gFUqA_CN5IgLIA";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// =====================================
// 2. ELEMENTS AND STATE
// =====================================

const $ = id => document.getElementById(id);

const authSection = $("authSection");
const dashboard = $("dashboard");
const authForm = $("authForm");
const caseForm = $("caseForm");
const caseList = $("caseList");
const searchInput = $("searchInput");
const chatForm = $("chatForm");
const chatMessages = $("chatMessages");

let currentUser = null;
let cases = [];
let chatHistory = [];
let busy = false;

// =====================================
// 3. HELPERS
// =====================================

function message(element, text, error = false) {
  if (!element) return;
  element.textContent = text;
  element.classList.toggle("error", error);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatDate(value) {
  if (!value) return "Not scheduled";

  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function setBusy(button, state, label) {
  if (!button) return;

  button.disabled = state;

  if (state) {
    button.dataset.originalText = button.textContent;
    button.textContent = label;
  } else {
    button.textContent =
      button.dataset.originalText || button.textContent;
  }
}
// =====================================
// LEGAL JUDGMENT SEARCH
// =====================================

function createLegalSourcesPanel() {
  if (!dashboard) {
    console.error("Dashboard element not found.");
    return;
  }

  if (document.getElementById("legalSourcesPanel")) {
    return;
  }

  const panel = document.createElement("section");
  panel.id = "legalSourcesPanel";
  panel.className = "case-card";

  panel.innerHTML = `
    <h2>Legal Judgment Search</h2>
    <p>Search Indian legal research websites.</p>

    <input
      id="legalSearchInput"
      type="text"
      placeholder="Enter case name, citation or section"
      style="width:100%;padding:12px;margin:10px 0;"
    />

    <button id="searchSupremeCourtBtn" type="button">
      Search Supreme Court
    </button>

    <button id="searchEcourtsBtn" type="button">
      Search eCourts Judgments
    </button>

    <button id="searchIndiaCodeBtn" type="button">
      Search India Code
    </button>

    <button id="searchKanoonBtn" type="button">
      Search Indian Kanoon
    </button>

    <button id="copyLegalSearchBtn" type="button">
      Copy Search Text
    </button>

    <p>
      Check original judgments and current legislation before
      relying on any search result.
    </p>
  `;

  dashboard.prepend(panel);

  const sites = {
    searchSupremeCourtBtn: "site:sci.gov.in",
    searchEcourtsBtn: "site:judgments.ecourts.gov.in",
    searchIndiaCodeBtn: "site:indiacode.nic.in",
    searchKanoonBtn: "site:indiankanoon.org"
  };

  Object.entries(sites).forEach(([id, site]) => {
    const button = document.getElementById(id);

    if (!button) return;

    button.addEventListener("click", () => {
      const input = document.getElementById("legalSearchInput");
      const query = input.value.trim();

      if (!query) {
        alert("Enter a search topic first.");
        input.focus();
        return;
      }

      const url =
        "https://www.google.com/search?q=" +
        encodeURIComponent(site + " " + query);

      window.open(url, "_blank", "noopener,noreferrer");
    });
  });

  const copyButton =
    document.getElementById("copyLegalSearchBtn");

  copyButton.addEventListener("click", async () => {
    const input = document.getElementById("legalSearchInput");
    const query = input.value.trim();

    if (!query) {
      alert("Enter a search topic first.");
      input.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(query);
      alert("Search text copied.");
    } catch (error) {
      console.error("Clipboard error:", error);
      alert("Clipboard unavailable. Please copy the text manually.");
    }
  });
}

// =====================================
// 4. HEARING REMINDER INTERFACE
// =====================================

function createReminderPanel() {
  if ($("hearingReminderPanel")) return;

  const panel = document.createElement("section");

  panel.id = "hearingReminderPanel";
  panel.className = "case-card";

  panel.innerHTML = `
    <div class="case-top">
      <div>
        <h2>Hearing Notifications</h2>
        <p class="muted">
          Upcoming hearing reminders for your cases.
        </p>
      </div>

      <button
        type="button"
        class="secondary"
        id="refreshRemindersBtn">
        Refresh
      </button>
    </div>

    <div id="hearingReminderList">
      <p class="muted">Loading reminders...</p>
    </div>
  `;

  dashboard.prepend(panel);

  $("refreshRemindersBtn").addEventListener(
    "click",
    refreshHearingReminders
  );
}

// =====================================
// CASEPULSE VERIFIED LEGAL SOURCES
// =====================================

function createLegalSourcesPanel() {
  if ($("legalSourcesPanel")) return;

  const panel = document.createElement("section");

  panel.id = "legalSourcesPanel";
  panel.className = "case-card";

  panel.innerHTML = `
    <h2>Verified Legal Citations</h2>

    <p class="muted">
      Research Indian laws and judgments using trusted legal sources.
    </p>

    <label for="legalSearchInput">
      Case name, citation, Act or section
    </label>

    <input
      id="legalSearchInput"
      type="text"
      placeholder="Example: Article 21 or case citation"
      style="width:100%;margin:10px 0;padding:12px;"
    />

    <button
      type="button"
      id="copyLegalSearchBtn"
      class="secondary">
      Copy Search Text
    </button>

    <div style="margin-top:18px;">
      <h3>Research Sources</h3>

      <article class="case-card">
        <h3>Supreme Court Reports (SCR)</h3>
        <p class="muted">
          Official Supreme Court judgment reports.
        </p>
        <a
          href="https://scr.sci.gov.in/scrsearch/"
          target="_blank"
          rel="noopener noreferrer">
          Open SCR Portal
        </a>
      </article>

      <article class="case-card">
        <h3>eCourts Judgments</h3>
        <p class="muted">
          Search judgments and orders from Indian courts.
        </p>
        <a
          href="https://judgments.ecourts.gov.in/pdfsearch/"
          target="_blank"
          rel="noopener noreferrer">
          Open eCourts Judgment Search
        </a>
      </article>

      <article class="case-card">
        <h3>India Code</h3>
        <p class="muted">
          Government repository of legislation.
        </p>
        <a
          href="https://www.indiacode.nic.in/indiacode/home.jsp"
          target="_blank"
          rel="noopener noreferrer">
          Open India Code
        </a>
      </article>
    </div>

    <p class="muted" style="margin-top:14px;">
      Important: Check the original judgment or current legislation
      before relying on a citation. These links do not automatically
      verify an AI-generated reference.
    </p>
  `;

  dashboard.prepend(panel);

  $("copyLegalSearchBtn").addEventListener("click", async () => {
    const value = $("legalSearchInput").value.trim();

    if (!value) {
      alert("Enter a case name, citation or Act first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      alert("Search text copied. Paste it into a legal research portal.");
    } catch {
      $("legalSearchInput").select();
      alert("Select and copy the search text manually.");
    }
  });
}

// =====================================
// 5. CREATE REMINDER RECORDS
// =====================================

async function generateHearingReminders() {
  if (!currentUser) return;

  const activeCases = cases.filter(item =>
    item.next_hearing &&
    item.status !== "Disposed"
  );

  const reminderRecords = [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const item of activeCases) {
    const hearing = new Date(
      `${item.next_hearing}T00:00:00`
    );

    if (Number.isNaN(hearing.getTime())) continue;

    const daysBefore = [7, 1, 0];

    for (const days of daysBefore) {
      const reminderDay = new Date(hearing);
      reminderDay.setDate(
        reminderDay.getDate() - days
      );

      if (reminderDay < today) continue;

      const reminderDate = new Date(
        `${reminderDay.toISOString().slice(0, 10)}T03:30:00.000Z`
      );

      reminderRecords.push({
        user_id: currentUser.id,
        case_id: item.id,
        hearing_date: item.next_hearing,
        reminder_date: reminderDate.toISOString(),
        notification_type: "in_app",
        status: "pending"
      });
    }
  }

  if (!reminderRecords.length) return;

  const { error } = await supabase
    .from("hearing_notifications")
    .upsert(reminderRecords, {
      onConflict:
        "case_id,hearing_date,reminder_date,notification_type",
      ignoreDuplicates: true
    });

  if (error) {
    console.error(
      "Could not create hearing reminders:",
      error.message
    );
  }
}

// =====================================
// 6. LOAD AND DISPLAY REMINDERS
// =====================================

async function loadHearingReminders() {
  const list = $("hearingReminderList");

  if (!list || !currentUser) return;

  list.innerHTML =
    '<p class="muted">Loading hearing reminders...</p>';

  const { data, error } = await supabase
    .from("hearing_notifications")
    .select("*")
    .eq("user_id", currentUser.id)
    .eq("notification_type", "in_app")
    .eq("status", "pending")
    .order("reminder_date", { ascending: true });

  if (error) {
    list.innerHTML = `
      <p class="error">
        Could not load reminders: ${escapeHTML(error.message)}
      </p>
    `;
    return;
  }

  const now = new Date();

  const due = (data || []).filter(item =>
    new Date(item.reminder_date) <= now
  );

  const upcoming = (data || []).filter(item =>
    new Date(item.reminder_date) > now
  );

  if (!due.length && !upcoming.length) {
    list.innerHTML =
      '<p class="muted">No hearing reminders yet. Add a future hearing date to a case.</p>';
    return;
  }

  const renderReminder = item => {
    const relatedCase = cases.find(
      record => record.id === item.case_id
    );

    const hearing = new Date(
      `${item.hearing_date}T00:00:00`
    );

    const daysLeft = Math.round(
      (hearing - new Date(
        `${new Date().toISOString().slice(0, 10)}T00:00:00`
      )) / 86400000
    );

    let label = "Hearing reminder";

    if (daysLeft === 0) {
      label = "Hearing is today";
    } else if (daysLeft === 1) {
      label = "Hearing is tomorrow";
    } else if (daysLeft > 1) {
      label = `Hearing in ${daysLeft} days`;
    }

    return `
      <article class="case-card">
        <h3>${escapeHTML(
          relatedCase?.title || "Case"
        )}</h3>

        <p>${escapeHTML(label)}</p>

        <p class="case-meta">
          Court: ${escapeHTML(
            relatedCase?.court || "Not specified"
          )}
          <br>
          Hearing date: ${escapeHTML(
            formatDate(item.hearing_date)
          )}
        </p>
      </article>
    `;
  };

  list.innerHTML = `
    ${due.length ? `
      <h3>Due reminders</h3>
      ${due.map(renderReminder).join("")}
    ` : ""}

    ${upcoming.length ? `
      <h3>Upcoming reminders</h3>
      ${upcoming.map(renderReminder).join("")}
    ` : ""}
  `;
}

async function refreshHearingReminders() {
  if (!currentUser) return;

  const button = $("refreshRemindersBtn");

  setBusy(button, true, "Refreshing...");

  try {
    await generateHearingReminders();
    await loadHearingReminders();
  } finally {
    setBusy(button, false);
  }
}

// =====================================
// 7. LOGIN AND ACCOUNT CREATION
// =====================================
authForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("loginBtn");

  if (!email || !password) {
    message(
      $("authMessage"),
      "Please enter your email and password.",
      true
    );
    return;
  }

  setBusy(button, true, "Signing in...");

  try {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

    if (error) throw error;

    if (!data.session || !data.user) {
      throw new Error("Login session was not created.");
    }

    message($("authMessage"), "Login successful!");

    await showDashboard(data.user);

  } catch (error) {
    message(
      $("authMessage"),
      error.message || "Login failed. Please try again.",
      true
    );

  } finally {
    setBusy(button, false);
  }
});


// CREATE NEW ACCOUNT
$("signupBtn").addEventListener("click", async () => {

  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("signupBtn");

  if (!email || !password) {
    message(
      $("authMessage"),
      "Please enter your email and password.",
      true
    );
    return;
  }

  if (password.length < 8) {
    message(
      $("authMessage"),
      "Password must contain at least 8 characters.",
      true
    );
    return;
  }

  setBusy(button, true, "Creating account...");

  try {
    const { data, error } =
      await supabase.auth.signUp({
        email: email,
        password: password
      });

    if (error) throw error;

    if (data.session && data.user) {

      message(
        $("authMessage"),
        "Account created successfully!"
      );

      await showDashboard(data.user);

    } else {

      message(
        $("authMessage"),
        "Account created! Please check your email and confirm your account before logging in."
      );

    }

  } catch (error) {

    message(
      $("authMessage"),
      error.message || "Account creation failed.",
      true
    );

  } finally {

    setBusy(button, false);

  }
});


// =====================================
// 8. SESSION AND DASHBOARD
// =====================================

async function showDashboard(user) {
  currentUser = user;

  authSection.classList.add("hidden");
  dashboard.classList.remove("hidden");

  $("logoutBtn").classList.remove("hidden");
  $("userEmail").textContent =
    user.email || "Signed-in user";

  createReminderPanel();
createDocumentPanel();
createLegalSourcesPanel();

await loadCases();
}

function showLogin() {
  currentUser = null;
  cases = [];
  chatHistory = [];

  authSection.classList.remove("hidden");
  dashboard.classList.add("hidden");

  $("logoutBtn").classList.add("hidden");

  caseList.innerHTML = "";
  chatMessages.innerHTML = "";

  caseForm.reset();
  $("caseId").value = "";
}

$("logoutBtn").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  showLogin();
});

supabase.auth.onAuthStateChange((_event, session) => {
  setTimeout(async () => {
    if (session?.user) {
      if (currentUser?.id !== session.user.id) {
        await showDashboard(session.user);
      }
    } else if (currentUser) {
      showLogin();
    }
  }, 0);
});

// =====================================
// 9. LOAD CASES
// =====================================

async function loadCases() {
  if (!currentUser) return;

  caseList.innerHTML =
    '<p class="muted">Loading your cases...</p>';

  const { data, error } = await supabase
    .from("cases")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    caseList.innerHTML = "";
    message($("formMessage"), error.message, true);
    return;
  }

  cases = data || [];

  renderCases();
  updateStats();

  await generateHearingReminders();
  await loadHearingReminders();
}

// =====================================
// 10. DASHBOARD STATISTICS
// =====================================

function updateStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const pending = cases.filter(
    item => item.status === "Pending"
  ).length;

  const upcoming = cases.filter(item => {
    if (!item.next_hearing || item.status === "Disposed") {
      return false;
    }

    return new Date(
      `${item.next_hearing}T00:00:00`
    ) >= today;
  }).length;

  $("totalCases").textContent = cases.length;
  $("pendingCases").textContent = pending;
  $("upcomingCases").textContent = upcoming;
}

// =====================================
// 11. DISPLAY CASES
// =====================================

function renderCases() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = cases.filter(item => {
    const searchable = [
      item.title,
      item.case_number,
      item.cnr_number,
      item.court,
      item.client_name,
      item.status
    ].join(" ").toLowerCase();

    return searchable.includes(query);
  });

  if (!filtered.length) {
    caseList.innerHTML = query
      ? '<p class="muted">No matching cases found.</p>'
      : '<p class="muted">No cases yet. Add your first case above.</p>';
    return;
  }

  caseList.innerHTML = filtered.map(item => `
    <article class="case-card">
      <div class="case-top">
        <div>
          <h3>${escapeHTML(item.title)}</h3>

          <div class="case-meta">
            Case number: ${escapeHTML(item.case_number)}<br>
            CNR: ${escapeHTML(item.cnr_number || "Not entered")}<br>
            Court: ${escapeHTML(item.court)}<br>
            Party: ${escapeHTML(item.client_name || "Not specified")}<br>
            Next hearing: ${escapeHTML(formatDate(item.next_hearing))}
          </div>
        </div>

        <span class="status">
          ${escapeHTML(item.status)}
        </span>
      </div>

      ${item.notes ? `
        <p class="case-notes">${escapeHTML(item.notes)}</p>
      ` : ""}

      <div class="card-actions">
        <button class="secondary"
          data-action="edit"
          data-id="${escapeHTML(item.id)}">Edit</button>

        <button class="delete-btn"
          data-action="delete"
          data-id="${escapeHTML(item.id)}">Delete</button>
      </div>
    </article>
  `).join("");
}

searchInput.addEventListener("input", renderCases);

// =====================================
// 12. ADD AND UPDATE CASE
// =====================================

caseForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) return;

  const id = $("caseId").value;

  const record = {
    title: $("title").value.trim(),
    case_number: $("caseNumber").value.trim(),
    cnr_number: $("cnrNumber").value.trim() || null,
    court: $("court").value.trim(),
    client_name: $("clientName").value.trim(),
    next_hearing: $("hearingDate").value || null,
    status: $("status").value,
    notes: $("notes").value.trim(),
    updated_at: new Date().toISOString()
  };

  if (!record.title ||
      !record.case_number ||
      !record.court) {
    message($("formMessage"),
      "Complete the required fields.", true);
    return;
  }

  const button = $("saveBtn");
  setBusy(button, true, "Saving...");

  try {
    let result;

    if (id) {
      result = await supabase
        .from("cases")
        .update(record)
        .eq("id", id)
        .eq("user_id", currentUser.id);
    } else {
      result = await supabase
        .from("cases")
        .insert({
          ...record,
          user_id: currentUser.id
        });
    }

    if (result.error) throw result.error;

    caseForm.reset();
    $("caseId").value = "";

    $("formHeading").textContent = "Add a case";
    $("cancelEditBtn").classList.add("hidden");

    message($("formMessage"),
      "Case saved successfully.");

    await loadCases();

  } catch (error) {
    message($("formMessage"), error.message, true);

  } finally {
    setBusy(button, false);
  }
});

// =====================================
// 13. EDIT CASE
// =====================================

function editCase(id) {
  const item = cases.find(record => record.id === id);
  if (!item) return;

  $("caseId").value = item.id;
  $("title").value = item.title || "";
  $("caseNumber").value = item.case_number || "";
  $("cnrNumber").value = item.cnr_number || "";
  $("court").value = item.court || "";
  $("clientName").value = item.client_name || "";
  $("hearingDate").value = item.next_hearing || "";
  $("status").value = item.status || "Pending";
  $("notes").value = item.notes || "";

  $("formHeading").textContent = "Edit case";
  $("cancelEditBtn").classList.remove("hidden");

  caseForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// =====================================
// 14. DELETE CASE
// =====================================

async function deleteCase(id) {
  const item = cases.find(record => record.id === id);
  if (!item) return;

  if (!confirm(`Delete "${item.title}"?`)) return;

  const { error } = await supabase
    .from("cases")
    .delete()
    .eq("id", id)
    .eq("user_id", currentUser.id);

  if (error) {
    alert("Could not delete case: " + error.message);
    return;
  }

  await loadCases();
}

caseList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "edit") editCase(id);
  if (action === "delete") deleteCase(id);
});

// =====================================
// 15. CANCEL EDIT
// =====================================

$("cancelEditBtn").addEventListener("click", () => {
  caseForm.reset();

  $("caseId").value = "";
  $("formHeading").textContent = "Add a case";

  $("cancelEditBtn").classList.add("hidden");

  message($("formMessage"), "");
});

// =====================================
// 16. AI ASSISTANT
// =====================================

function addChatBubble(text, sender) {
  const bubble = document.createElement("div");

  bubble.className = `chat-bubble ${sender}`;
  bubble.textContent = text;

  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  return bubble;
}

chatForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser || busy) return;

  const input = $("chatInput");
  const question = input.value.trim();

  if (!question) return;

  if (question.length > 1500) {
    message($("chatMessage"),
      "Please keep your question shorter.", true);
    return;
  }

  busy = true;
  $("chatSendBtn").disabled = true;

  message($("chatMessage"), "");

  addChatBubble(question, "user");
  input.value = "";

  const thinking = addChatBubble(
    "Thinking...", "assistant"
  );

  chatHistory.push({
    role: "user",
    text: question
  });

  chatHistory = chatHistory.slice(-10);

  try {
    const { data, error } =
      await supabase.functions.invoke(
        "legal-assistant",
        {
          body: {
            messages: chatHistory
          }
        }
      );

    if (error) throw error;

    if (!data?.reply) {
      throw new Error(
        "The assistant returned an empty response."
      );
    }

    thinking.textContent = data.reply;

    chatHistory.push({
      role: "model",
      text: data.reply
    });

    chatHistory = chatHistory.slice(-10);

  } catch (error) {
    thinking.textContent =
      "I couldn't connect to the AI assistant. Error: " +
      error.message;

    chatHistory.pop();

    message($("chatMessage"),
      "Assistant connection failed.", true);

  } finally {
    busy = false;
    $("chatSendBtn").disabled = false;

    chatMessages.scrollTop =
      chatMessages.scrollHeight;
  }
});

// =====================================
// 17. START APPLICATION
// =====================================

async function initialise() {
  if (
    SUPABASE_URL.includes("YOUR_SUPABASE") ||
    SUPABASE_KEY.includes("YOUR_SUPABASE")
  ) {
    message(
      $("authMessage"),
      "Add your Supabase project URL and publishable key in app.js.",
      true
    );
    return;
  }

  try {
    const { data, error } =
      await supabase.auth.getSession();

    if (error) throw error;

    if (data.session?.user) {
      await showDashboard(data.session.user);
    } else {
      showLogin();
    }

  } catch (error) {
    message($("authMessage"), error.message, true);
  }
}

initialise();

// =====================================
// 18. CASEPULSE DOCUMENT OCR
// =====================================

function loadExternalScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(
      `script[src="${src}"]`
    );

    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
      } else {
        existing.addEventListener(
          "load", resolve, { once: true }
        );
        existing.addEventListener(
          "error", reject, { once: true }
        );
      }
      return;
    }

    const script = document.createElement("script");
    script.src = src;

    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };

    script.onerror = () => reject(
      new Error("Could not load a required document-reading library.")
    );

    document.head.appendChild(script);
  });
}

// =====================================
// 19. OCR PANEL
// =====================================

function createDocumentPanel() {
  if (!dashboard || $("documentOcrPanel")) return;

  const panel = document.createElement("section");

  panel.id = "documentOcrPanel";
  panel.className = "case-card";

  panel.innerHTML = `
    <h2>Document OCR</h2>

    <p class="muted">
      Upload a PDF or image to extract readable text.
      Supported formats: PDF, JPG and PNG. Maximum size: 10 MB.
    </p>

    <label for="ocrFile">Choose a document</label>

    <input
      id="ocrFile"
      type="file"
      accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
    />

    <button type="button" id="ocrUploadBtn">
      Upload and Extract Text
    </button>

    <p id="ocrStatus" class="muted" aria-live="polite">
      Your document will be stored in your private Supabase bucket.
    </p>

    <label for="ocrResult">Extracted text</label>

    <textarea
      id="ocrResult"
      rows="12"
      placeholder="Extracted document text will appear here..."
      style="width:100%;margin-top:8px;"
    ></textarea>

    <button type="button" id="ocrCopyBtn" class="secondary">
      Copy Extracted Text
    </button>
  `;

  dashboard.prepend(panel);

  $("ocrUploadBtn").addEventListener(
    "click",
    processOcrDocument
  );

  $("ocrCopyBtn").addEventListener("click", async () => {
    const text = $("ocrResult").value;

    if (!text.trim()) {
      message(
        $("ocrStatus"),
        "There is no extracted text to copy.",
        true
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(text);

      message(
        $("ocrStatus"),
        "Extracted text copied."
      );

    } catch (error) {
      $("ocrResult").focus();
      $("ocrResult").select();

      message(
        $("ocrStatus"),
        "Automatic copying is unavailable. Copy the selected text manually."
      );
    }
  });
}

// =====================================
// 20. OCR PROCESSING
// =====================================

async function processOcrDocument() {
  const fileInput = $("ocrFile");
  const status = $("ocrStatus");
  const output = $("ocrResult");
  const button = $("ocrUploadBtn");

  const file = fileInput?.files?.[0];

  if (!currentUser) {
    message(status, "Please log in first.", true);
    return;
  }

  if (!file) {
    message(
      status,
      "Please select a PDF, JPG or PNG file.",
      true
    );
    return;
  }

  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png"
  ];

  if (!allowedTypes.includes(file.type)) {
    message(
      status,
      "Only PDF, JPG and PNG files are supported.",
      true
    );
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    message(
      status,
      "The file is larger than the 10 MB limit.",
      true
    );
    return;
  }

  setBusy(button, true, "Processing...");
  output.value = "";

  let worker = null;

  try {
    message(
      status,
      "Uploading document to your private storage..."
    );

    const safeName = file.name.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    const filePath =
      `${currentUser.id}/${crypto.randomUUID()}-${safeName}`;

    const { error: uploadError } = await supabase
      .storage
      .from("case-documents")
      .upload(filePath, file, {
        upsert: false,
        contentType: file.type
      });

    if (uploadError) throw uploadError;

    message(
      status,
      "Loading document recognition tools..."
    );

    await loadExternalScript(
      "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"
    );

    if (!window.Tesseract) {
      throw new Error("The OCR library did not load.");
    }

    worker = await window.Tesseract.createWorker("eng+hin");

    let extractedText = "";

    if (file.type === "application/pdf") {
      await loadExternalScript(
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
      );

      if (!window.pdfjsLib) {
        throw new Error("The PDF reader did not load.");
      }

      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

      const buffer = await file.arrayBuffer();

      const pdf = await window.pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
      }).promise;

      if (pdf.numPages > 10) {
        throw new Error(
          "This first version supports PDFs with up to 10 pages."
        );
      }

      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        message(
          status,
          `Recognising text on PDF page ${pageNumber} of ${pdf.numPages}...`
        );

        const page = await pdf.getPage(pageNumber);

        const viewport = page.getViewport({
          scale: 1.5
        });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error(
            "Could not prepare the PDF page for OCR."
          );
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        await page.render({
          canvasContext: context,
          viewport
        }).promise;

        const result = await worker.recognize(canvas);

        extractedText +=
          `\n\n--- Page ${pageNumber} ---\n\n` +
          result.data.text;

        canvas.width = 0;
        canvas.height = 0;
      }

    } else {
      message(
        status,
        "Recognising text in the image..."
      );

      const result = await worker.recognize(file);

      extractedText = result.data.text;
    }

    output.value = extractedText.trim();

    message(
      status,
      output.value
        ? "Text extraction completed. Review the result for recognition errors."
        : "Processing finished, but no readable text was detected."
    );

  } catch (error) {
    console.error("CasePulse OCR error:", error);

    message(
      status,
      "OCR failed: " + (error.message || "Unknown error"),
      true
    );

  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch (cleanupError) {
        console.warn(
          "Could not close OCR worker:",
          cleanupError
        );
      }
    }

    setBusy(button, false);
  }
}
