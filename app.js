import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

// ==================================
// 1. SUPABASE CONFIGURATION
// ==================================

const SUPABASE_URL = "https://haulepeegafwjhvrdfuk.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_EN1x9VcREqtiiDwN0gFUqA_CN5IgLIA";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ==================================
// 2. HTML ELEMENTS
// ==================================

const $ = id => document.getElementById(id);

const authSection = $("authSection");
const dashboard = $("dashboard");
const logoutBtn = $("logoutBtn");

const emailInput = $("email");
const passwordInput = $("password");

const authMessage = $("authMessage");
const formMessage = $("formMessage");

const caseForm = $("caseForm");
const caseList = $("caseList");
const searchInput = $("searchInput");

let currentUser = null;
let cases = [];

// ==================================
// 3. HELPER FUNCTIONS
// ==================================

function showMessage(element, message, error = false) {
  element.textContent = message;
  element.style.color = error ? "#ff929d" : "#a9c8ff";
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

function setLoggedInUI(user) {
  currentUser = user;
  authSection.classList.add("hidden");
  dashboard.classList.remove("hidden");
  logoutBtn.classList.remove("hidden");
  $("userEmail").textContent = user.email || "Signed-in user";
}

function setLoggedOutUI() {
  currentUser = null;
  cases = [];

  authSection.classList.remove("hidden");
  dashboard.classList.add("hidden");
  logoutBtn.classList.add("hidden");

  caseList.innerHTML = "";
  caseForm.reset();
  $("caseId").value = "";
}

// ==================================
// 4. SIGN UP
// ==================================

async function signUp() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || password.length < 8) {
    showMessage(
      authMessage,
      "Enter a valid email and a password of at least 8 characters.",
      true
    );
    return;
  }

  $("signupBtn").disabled = true;
  showMessage(authMessage, "Creating your account...");

  const { data, error } = await supabase.auth.signUp({
    email,
    password
  });

  $("signupBtn").disabled = false;

  if (error) {
    showMessage(authMessage, error.message, true);
    return;
  }

  if (data.session) {
    await handleSession(data.session);
  } else {
    showMessage(
      authMessage,
      "Account created. Check your email to confirm your account, then log in."
    );
  }
}

// ==================================
// 5. LOGIN
// ==================================

async function login() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage(authMessage, "Enter your email and password.", true);
    return;
  }

  $("loginBtn").disabled = true;
  showMessage(authMessage, "Signing in...");

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password
    });

  $("loginBtn").disabled = false;

  if (error) {
    showMessage(authMessage, error.message, true);
    return;
  }

  await handleSession(data.session);
}

// ==================================
// 6. LOGOUT
// ==================================

async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  setLoggedOutUI();
}

// ==================================
// 7. SESSION MANAGEMENT
// ==================================

async function handleSession(session) {
  if (!session?.user) {
    setLoggedOutUI();
    return;
  }

  setLoggedInUI(session.user);
  await loadCases();
}

let loadingUserId = null;

supabase.auth.onAuthStateChange((_event, session) => {
  if (!session?.user) {
    loadingUserId = null;
    setLoggedOutUI();
    return;
  }

  setLoggedInUI(session.user);

  if (loadingUserId !== session.user.id) {
    loadingUserId = session.user.id;

    setTimeout(async () => {
      if (currentUser?.id === session.user.id) {
        await loadCases();
      }
    }, 0);
  }
});

// ==================================
// 8. LOAD CASES FROM DATABASE
// ==================================

async function loadCases() {
  if (!currentUser) return;

  caseList.innerHTML =
    '<p class="muted">Loading cases...</p>';

  const { data, error } = await supabase
    .from("cases")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    caseList.innerHTML = "";
    showMessage(formMessage, error.message, true);
    return;
  }

  cases = data || [];

  renderCases();
  updateStats();
}

// ==================================
// 9. DASHBOARD STATISTICS
// ==================================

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

    const hearing = new Date(`${item.next_hearing}T00:00:00`);
    return hearing >= today;
  }).length;

  $("totalCases").textContent = cases.length;
  $("pendingCases").textContent = pending;
  $("upcomingCases").textContent = upcoming;
}

// ==================================
// 10. DISPLAY CASES
// ==================================

function renderCases() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = cases.filter(item => {
    const text = [
      item.title,
      item.case_number,
      item.court,
      item.client_name,
      item.status
    ].join(" ").toLowerCase();

    return text.includes(query);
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
            Case no: ${escapeHTML(item.case_number)}<br>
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
          data-id="${escapeHTML(item.id)}">
          Edit
        </button>

        <button class="delete-btn"
          data-action="delete"
          data-id="${escapeHTML(item.id)}">
          Delete
        </button>
      </div>
    </article>
  `).join("");
}

// ==================================
// 11. SAVE OR UPDATE CASE
// ==================================

caseForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) return;

  const id = $("caseId").value;

  const record = {
    title: $("title").value.trim(),
    case_number: $("caseNumber").value.trim(),
    court: $("court").value.trim(),
    client_name: $("clientName").value.trim(),
    next_hearing: $("hearingDate").value || null,
    status: $("status").value,
    notes: $("notes").value.trim(),
    updated_at: new Date().toISOString()
  };

  if (!record.title || !record.case_number || !record.court) {
    showMessage(formMessage, "Complete all required fields.", true);
    return;
  }

  $("saveBtn").disabled = true;
  showMessage(formMessage, "Saving case...");

  let result;

  if (id) {
    result = await supabase
      .from("cases")
      .update(record)
      .eq("id", id)
      .eq("user_id", currentUser.id)
      .select();
  } else {
    result = await supabase
      .from("cases")
      .insert({
        ...record,
        user_id: currentUser.id
      })
      .select();
  }

  $("saveBtn").disabled = false;

  if (result.error) {
    showMessage(formMessage, result.error.message, true);
    return;
  }

  caseForm.reset();
  $("caseId").value = "";

  $("formHeading").textContent = "Add a case";
  $("saveBtn").textContent = "Save case";
  $("cancelEditBtn").classList.add("hidden");

  showMessage(formMessage, "Case saved successfully.");

  await loadCases();
});

// ==================================
// 12. EDIT CASE
// ==================================

function editCase(id) {
  const item = cases.find(record => record.id === id);
  if (!item) return;

  $("caseId").value = item.id;
  $("title").value = item.title;
  $("caseNumber").value = item.case_number;
  $("court").value = item.court;
  $("clientName").value = item.client_name || "";
  $("hearingDate").value = item.next_hearing || "";
  $("status").value = item.status;
  $("notes").value = item.notes || "";

  $("formHeading").textContent = "Edit case";
  $("saveBtn").textContent = "Update case";
  $("cancelEditBtn").classList.remove("hidden");

  caseForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// ==================================
// 13. DELETE CASE
// ==================================

async function deleteCase(id) {
  const item = cases.find(record => record.id === id);
  if (!item) return;

  const confirmed = confirm(
    `Delete "${item.title}"? This cannot be undone.`
  );

  if (!confirmed) return;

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

// ==================================
// 14. CASE BUTTON EVENTS
// ==================================

caseList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "edit") editCase(id);
  if (action === "delete") deleteCase(id);
});

// ==================================
// 15. CANCEL EDIT
// ==================================

$("cancelEditBtn").addEventListener("click", () => {
  caseForm.reset();

  $("caseId").value = "";
  $("formHeading").textContent = "Add a case";
  $("saveBtn").textContent = "Save case";

  $("cancelEditBtn").classList.add("hidden");
  showMessage(formMessage, "");
});

// ==================================
// 16. SEARCH
// ==================================

searchInput.addEventListener("input", renderCases);

// ==================================
// 17. BUTTON EVENTS
// ==================================

$("loginBtn").addEventListener("click", login);
$("signupBtn").addEventListener("click", signUp);
logoutBtn.addEventListener("click", logout);

// ==================================
// 18. START APPLICATION
// ==================================

async function initialise() {
  if (
    SUPABASE_URL.includes("YOUR_SUPABASE") ||
    SUPABASE_KEY.includes("YOUR_SUPABASE")
  ) {
    showMessage(
      authMessage,
      "Configure your Supabase URL and key in app.js first.",
      true
    );
    return;
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    showMessage(authMessage, error.message, true);
    return;
  }

  if (data.session) {
    await handleSession(data.session);
  }
}

initialise();
