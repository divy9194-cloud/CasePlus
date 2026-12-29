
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
// 4. LOGIN AND ACCOUNT CREATION
// =====================================

authForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("loginBtn");

  if (!email || !password) {
    message($("authMessage"), "Enter your email and password.", true);
    return;
  }

  setBusy(button, true, "Signing in...");

  try {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    await showDashboard(data.session.user);
    message($("authMessage"), "");
  } catch (error) {
    message($("authMessage"), error.message, true);
  } finally {
    setBusy(button, false);
  }
});

$("signupBtn").addEventListener("click", async () => {
  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("signupBtn");

  if (!email || password.length < 8) {
    message(
      $("authMessage"),
      "Enter a valid email and a password of at least 8 characters.",
      true
    );
    return;
  }

  setBusy(button, true, "Creating account...");

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) throw error;

    if (data.session?.user) {
      await showDashboard(data.session.user);
      message($("authMessage"), "Account created successfully.");
    } else {
      message(
        $("authMessage"),
        "Account created. Check your email to confirm it, then log in."
      );
    }
  } catch (error) {
    message($("authMessage"), error.message, true);
  } finally {
    setBusy(button, false);
  }
});

// =====================================
// 5. SESSION AND DASHBOARD
// =====================================

async function showDashboard(user) {
  currentUser = user;
  authSection.classList.add("hidden");
  dashboard.classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");
  $("userEmail").textContent = user.email || "Signed-in user";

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

// Listen for auth changes without doing async work
// directly inside the Supabase callback.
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
// 6. LOAD CASES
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
}

// =====================================
// 7. DASHBOARD STATISTICS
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

    return new Date(`${item.next_hearing}T00:00:00`) >= today;
  }).length;

  $("totalCases").textContent = cases.length;
  $("pendingCases").textContent = pending;
  $("upcomingCases").textContent = upcoming;
}

// =====================================
// 8. DISPLAY CASES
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
        <span class="status">${escapeHTML(item.status)}</span>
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
// 9. ADD AND UPDATE CASE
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

  if (!record.title || !record.case_number || !record.court) {
    message($("formMessage"), "Complete the required fields.", true);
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

    message($("formMessage"), "Case saved successfully.");
    await loadCases();
  } catch (error) {
    message($("formMessage"), error.message, true);
  } finally {
    setBusy(button, false);
  }
});

// =====================================
// 10. EDIT CASE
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
// 11. DELETE CASE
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
// 12. CANCEL EDIT
// =====================================

$("cancelEditBtn").addEventListener("click", () => {
  caseForm.reset();
  $("caseId").value = "";
  $("formHeading").textContent = "Add a case";
  $("cancelEditBtn").classList.add("hidden");
  message($("formMessage"), "");
});

// =====================================
// 13. AI ASSISTANT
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
    message($("chatMessage"), "Please keep your question shorter.", true);
    return;
  }

  busy = true;
  $("chatSendBtn").disabled = true;
  message($("chatMessage"), "");

  addChatBubble(question, "user");
  input.value = "";

  const thinking = addChatBubble("Thinking...", "assistant");

  chatHistory.push({
    role: "user",
    text: question
  });

  // Keep only the most recent 10 messages.
  chatHistory = chatHistory.slice(-10);

  try {
    const { data, error } = await supabase.functions.invoke(
      "legal-assistant",
      {
        body: {
          messages: chatHistory
        }
      }
    );

    if (error) throw error;
    if (!data?.reply) {
      throw new Error("The assistant returned an empty response.");
    }

    thinking.textContent = data.reply;

    chatHistory.push({
      role: "model",
      text: data.reply
    });

    chatHistory = chatHistory.slice(-10);
  } catch (error) {
    thinking.textContent =
      "I couldn't connect to the AI assistant. Check that the Edge Function and its API key are configured. Error: " +
      error.message;

    chatHistory.pop();
    message($("chatMessage"), "Assistant connection failed.", true);
  } finally {
    busy = false;
    $("chatSendBtn").disabled = false;
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
});

// =====================================
// 14. START APPLICATION
// =====================================

async function initialise() {
  if (
    SUPABASE_URL.includes("YOUR_SUPABASE") ||
    SUPABASE_KEY.includes("PASTE_YOUR")
  ) {
    message(
      $("authMessage"),
      "Add your Supabase project URL and publishable key in app.js.",
      true
    );
    return;
  }

  try {
    const { data, error } = await supabase.auth.getSession();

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
