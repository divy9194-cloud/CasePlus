(() => {
  "use strict";

  const STORAGE_KEY = "casepulse_nyaytrack_v1";
  const $ = (id) => document.getElementById(id);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const iso = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  const sampleCases = [
    {
      id: "cp-001",
      cnr: "BRPT010012342026",
      caseNo: "Civil Suit No. 142/2026",
      court: "Patna District Court",
      category: "District",
      courtroom: "Courtroom 4",
      petitioner: "Riya Sharma",
      respondent: "State of Bihar",
      nextDate: iso(0),
      status: "Listed today",
      item: 18,
      orders: 1,
      lastSynced: new Date().toISOString(),
      notes: "Carry the original notice and supporting documents.",
      orderText: "Illustrative sample order: Matter listed for consideration of the application. Parties are directed to ensure service and file any response before the next date.",
      brief: {
        en: [
          "The court recorded that the application will be considered after the parties complete service and file any response.",
          "The next listed date in this sample record is 28 December 2026.",
          "Check service status, organize the response and confirm today's listing with the court registry."
        ],
        hi: [
          "अदालत ने आवेदन पर विचार करने से पहले पक्षों को नोटिस की तामील और जवाब दाखिल करने का निर्देश दिया।",
          "इस नमूना रिकॉर्ड में अगली तारीख 28 दिसंबर 2026 है।",
          "नोटिस की तामील की स्थिति जाँचें, जवाब के दस्तावेज़ तैयार रखें और वास्तविक सूचीकरण की पुष्टि अदालत से करें।"
        ]
      },
      timeline: [
        {
          court: "Patna District Court",
          date: "18 Dec 2026",
          title: "Directions on service",
          text: "Parties to complete service and file response. Illustrative sample entry."
        },
        {
          court: "Patna District Court",
          date: "02 Dec 2026",
          title: "Application taken on record",
          text: "Application noted for consideration. Illustrative sample entry."
        }
      ]
    },
    {
      id: "cp-002",
      cnr: "BRHC010045672026",
      caseNo: "CWJC No. 4567/2026",
      court: "Patna High Court",
      category: "High Court",
      courtroom: "Court 12",
      petitioner: "Amit Kumar",
      respondent: "The State of Bihar",
      nextDate: iso(4),
      status: "Hearing scheduled",
      item: 31,
      orders: 1,
      lastSynced: new Date().toISOString(),
      notes: "Review counter-affidavit when received.",
      orderText: "Illustrative sample order: Counsel seeks time to obtain instructions. List after four weeks.",
      brief: {
        en: [
          "The court allowed time for the State to obtain instructions; the matter was not finally decided in this sample order.",
          "The next sample hearing date is 1 January 2027.",
          "Track the response and have counsel verify whether any interim direction remains in force."
        ],
        hi: [
          "अदालत ने राज्य पक्ष को निर्देश प्राप्त करने के लिए समय दिया; इस नमूना आदेश में मामले का अंतिम निर्णय नहीं हुआ।",
          "इस नमूना रिकॉर्ड में अगली सुनवाई 1 जनवरी 2027 है।",
          "जवाब की स्थिति देखें और वकील से पुष्टि करें कि कोई अंतरिम निर्देश लागू है या नहीं।"
        ]
      },
      timeline: [
        {
          court: "Patna High Court",
          date: "10 Dec 2026",
          title: "Time granted for instructions",
          text: "Matter directed to be listed after four weeks. Illustrative sample entry."
        },
        {
          court: "Patna District Court",
          date: "14 Aug 2026",
          title: "Underlying proceeding noted",
          text: "Earlier proceeding referenced for context. Illustrative sample entry."
        }
      ]
    },
    {
      id: "cp-003",
      cnr: "SCIN010078902026",
      caseNo: "SLP (C) No. 7890/2026",
      court: "Supreme Court of India",
      category: "Supreme Court",
      courtroom: "Court 3",
      petitioner: "Neha Verma",
      respondent: "Union of India",
      nextDate: iso(12),
      status: "Pending",
      item: 9,
      orders: 0,
      lastSynced: new Date().toISOString(),
      notes: "Keep the paper book index updated.",
      orderText: "Illustrative sample order: Issue notice. Counsel for the respondent may file counter-affidavit within the time indicated by the Court.",
      brief: {
        en: [
          "The Court directed that notice be issued and permitted a response to be filed; this is not a final decision.",
          "The next date in this sample record is 9 January 2027.",
          "Confirm service and filing timelines with your advocate and keep the paper book ready."
        ],
        hi: [
          "अदालत ने नोटिस जारी करने और जवाब दाखिल करने की अनुमति देने का निर्देश दिया; यह अंतिम निर्णय नहीं है।",
          "इस नमूना रिकॉर्ड में अगली तारीख 9 जनवरी 2027 है।",
          "अपने वकील से नोटिस और जवाब दाखिल करने की समय-सीमा की पुष्टि करें तथा पेपरबुक तैयार रखें।"
        ]
      },
      timeline: [
        {
          court: "Supreme Court of India",
          date: "05 Dec 2026",
          title: "Notice directed",
          text: "Respondent may file counter-affidavit. Illustrative sample entry."
        },
        {
          court: "Patna High Court",
          date: "22 Sep 2026",
          title: "Impugned order referenced",
          text: "High Court proceeding referenced in this sample chronology."
        }
      ]
    },
    {
      id: "cp-004",
      cnr: "IBNB010003212026",
      caseNo: "CP (IB) No. 321/2026",
      court: "NCLT, Kolkata Bench",
      category: "Tribunal",
      courtroom: "Court 2",
      petitioner: "Eastern Finance Pvt. Ltd.",
      respondent: "Bengal Components Ltd.",
      nextDate: iso(7),
      status: "Awaiting response",
      item: 22,
      orders: 1,
      lastSynced: new Date().toISOString(),
      notes: "Check the document compilation and authorisation.",
      orderText: "Illustrative sample order: Counsel for the respondent seeks time to place a reply on record.",
      brief: {
        en: [
          "The respondent requested time to file a reply; the tribunal has not determined the petition in this sample entry.",
          "The next sample listing is 4 January 2027.",
          "Check filing requirements and deadlines with a qualified insolvency professional or advocate."
        ],
        hi: [
          "प्रतिवादी ने जवाब दाखिल करने के लिए समय माँगा; इस नमूना प्रविष्टि में याचिका पर निर्णय नहीं हुआ है।",
          "इस नमूना रिकॉर्ड में अगली तारीख 4 जनवरी 2027 है।",
          "दाखिल करने की आवश्यकताओं और समय-सीमा की पुष्टि योग्य वकील या दिवाला पेशेवर से करें।"
        ]
      },
      timeline: [
        {
          court: "NCLT, Kolkata Bench",
          date: "16 Dec 2026",
          title: "Time sought for reply",
          text: "Respondent requested time to place reply on record. Illustrative sample entry."
        },
        {
          court: "NCLT, Kolkata Bench",
          date: "27 Nov 2026",
          title: "Petition taken up",
          text: "Petition listed for preliminary consideration. Illustrative sample entry."
        }
      ]
    }
  ];

  const sampleAlerts = [
    {
      id: "a1",
      type: "Hearing Date Changed",
      title: "Hearing date reminder",
      body: "Civil Suit No. 142/2026 is listed in the sample cause list for today. Verify with the court registry.",
      time: "Today · 08:30 AM",
      unread: true
    },
    {
      id: "a2",
      type: "New Order Uploaded",
      title: "New order added to your tracker",
      body: "An illustrative order entry was added to CWJC No. 4567/2026.",
      time: "Yesterday · 04:15 PM",
      unread: true
    },
    {
      id: "a3",
      type: "Cause List Published",
      title: "Cause list is available",
      body: "A sample daily cause-list entry is ready for Patna District Court, Courtroom 4.",
      time: "Yesterday · 11:10 AM",
      unread: true
    }
  ];

  function structuredCloneSafe(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function freshState() {
    return {
      cases: structuredCloneSafe(sampleCases),
      alerts: structuredCloneSafe(sampleAlerts),
      mode: "Citizen",
      filter: "All",
      runningItem: 13,
      alertPrefs: {
        push: false,
        email: false,
        whatsapp: false
      },
      lastSync: new Date().toISOString()
    };
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (saved && Array.isArray(saved.cases)) {
        return {
          ...freshState(),
          ...saved,
          alertPrefs: {
            ...freshState().alertPrefs,
            ...saved.alertPrefs
          }
        };
      }
    } catch (error) {
      console.warn("CasePulse storage reset:", error);
    }

    return freshState();
  }

  let state = loadState();
  let activeCaseId = null;
  let briefLanguage = "en";
  let activeFilter = "All";

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      toast("Could not save: browser storage may be full.", true);
    }
  }

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function dateLabel(value) {
    if (!value) return "Not set";

    return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function daysUntil(value) {
    return Math.round(
      (new Date(value + "T00:00:00") - today) / 86400000
    );
  }

  function countdown(value) {
    const days = daysUntil(value);

    if (days < 0) return `${Math.abs(days)} days overdue`;
    if (days === 0) return "Today";
    if (days === 1) return "Tomorrow";

    return `In ${days} days`;
  }

  function toast(message, warning = false) {
    const el = document.createElement("div");
    el.className = "toast" + (warning ? " warning" : "");
    el.textContent = message;

    $("toast-stack").appendChild(el);

    setTimeout(() => el.remove(), 4200);
  }

  function icons() {
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  function go(view) {
    document.querySelectorAll(".view").forEach(element => {
      element.classList.toggle("active", element.id === `view-${view}`);
    });

    document.querySelectorAll("[data-view]").forEach(button => {
      button.classList.toggle("active", button.dataset.view === view);
    });

    const names = {
      dashboard: "Dashboard",
      cases: "My Cases",
      add: "Snap to Add",
      radar: "Hearing Radar",
      alerts: "Alerts",
      settings: "Settings"
    };

    $("breadcrumb-current").textContent = names[view] || "Dashboard";

    if (view === "cases") renderCases();
    if (view === "alerts") renderAlerts();
    if (view === "settings") renderSettings();

    icons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function caseCard(c) {
    const days = daysUntil(c.nextDate);

    const statusClass =
      days === 0 ? "status-active" :
      days <= 7 ? "status-upcoming" :
      "status-pending";

    return `
      <article class="case-card"
        data-open-case="${escapeHTML(c.id)}"
        tabindex="0"
        role="button"
        aria-label="Open ${escapeHTML(c.caseNo)}">

        <div class="case-card-top">
          <span class="court-tag">${escapeHTML(c.category)} COURT</span>
          <span class="status-badge ${statusClass}">
            ${escapeHTML(c.status)}
          </span>
        </div>

        <h3>${escapeHTML(c.caseNo)}</h3>

        <p class="party-line">
          ${escapeHTML(c.petitioner)}
          <span>vs.</span>
          ${escapeHTML(c.respondent)}
        </p>

        <div class="case-meta">
          <div>
            <span class="meta-label">COURT</span>
            <span class="meta-value">${escapeHTML(c.court)}</span>
          </div>

          <div>
            <span class="meta-label">NEXT HEARING</span>
            <span class="meta-value">${dateLabel(c.nextDate)}</span>
          </div>
        </div>

        <div class="case-footer">
          <span class="countdown">
            <i data-lucide="clock-3" style="width:11px;vertical-align:middle"></i>
            ${countdown(c.nextDate)}
          </span>

          <span class="sync-time">
            Synced ${new Date(c.lastSynced || state.lastSync)
              .toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit"
              })}
          </span>
        </div>
      </article>
    `;
  }

  function fuzzyScore(text, query) {
    if (text.includes(query)) return 1;

    const words = query.split(/\s+/).filter(Boolean);

    if (words.every(word => text.includes(word))) return 0.8;

    const distance = editDistance(
      text.slice(0, Math.max(text.length, query.length)),
      query
    );

    return distance <= Math.max(1, Math.floor(query.length * 0.25))
      ? 0.5
      : 0;
  }

  function editDistance(a, b) {
    const dp = Array.from(
      { length: a.length + 1 },
      (_, i) => [i]
    );

    for (let j = 1; j <= b.length; j++) {
      dp[0][j] = j;
    }

    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }

    return dp[a.length][b.length];
  }

  function filteredCases(search = "") {
    let list = state.cases.filter(c =>
      activeFilter === "All" || c.category === activeFilter
    );

    if (search) {
      const query = search.toLowerCase().trim();

      list = list.filter(c =>
        [c.cnr, c.caseNo, c.petitioner, c.respondent, c.court]
          .some(value => fuzzyScore(value.toLowerCase(), query) > 0)
      );
    }

    return list;
  }

  function renderDashboard() {
    const upcoming = state.cases.filter(c => {
      const days = daysUntil(c.nextDate);
      return days >= 0 && days <= 7;
    }).length;

    $("kpi-total").textContent =
      String(state.cases.length).padStart(2, "0");

    $("kpi-upcoming").textContent =
      String(upcoming).padStart(2, "0");

    $("kpi-orders").textContent =
      String(state.cases.reduce((n, c) => n + (c.orders || 0), 0))
        .padStart(2, "0");

    $("kpi-alerts").textContent =
      String(state.alerts.filter(a => a.unread).length).padStart(2, "0");

    $("dashboard-cases").innerHTML =
      filteredCases().map(caseCard).join("") ||
      '<div class="empty-state">No cases in this filter.</div>';

    icons();
  }

  function renderCases() {
    const query = $("case-search")?.value || "";

    $("all-cases").innerHTML =
      filteredCases(query).map(caseCard).join("") ||
      '<div class="empty-state">No matching cases found.</div>';

    $("advocate-table-wrap").classList.toggle(
      "hidden",
      state.mode !== "Advocate"
    );

    $("advocate-table").innerHTML = state.cases.map(c => `
      <tr>
        <td>
          <b>${escapeHTML(c.caseNo)}</b>
          <small>${escapeHTML(c.cnr)}</small>
        </td>
        <td>
          ${escapeHTML(c.petitioner)}
          <small>${escapeHTML(c.respondent)}</small>
        </td>
        <td>${escapeHTML(c.court)}</td>
        <td>${dateLabel(c.nextDate)}</td>
        <td>${escapeHTML(c.status)}</td>
      </tr>
    `).join("");

    icons();
  }

  function renderAlerts() {
    $("alert-feed").innerHTML = state.alerts.map(a => `
      <article class="alert-item ${a.unread ? "unread" : "read"}">
        <div class="alert-symbol">
          <i data-lucide="${
            a.type.includes("Order") ? "file-check" :
            a.type.includes("Cause") ? "list-checks" :
            a.type.includes("Courtroom") ? "landmark" :
            "calendar-clock"
          }"></i>
        </div>

        <div>
          <h3>${escapeHTML(a.title)}</h3>
          <p>${escapeHTML(a.body)}</p>
          <small>${escapeHTML(a.type)} · ${escapeHTML(a.time)}</small>
        </div>
      </article>
    `).join("") ||
      '<div class="empty-state">No alerts yet.</div>';

    $("alert-total").textContent = `${state.alerts.length} updates`;

    $("sidebar-alert-count").textContent =
      state.alerts.filter(a => a.unread).length;

    icons();
  }

  function renderSettings() {
    $("settings-case-count").textContent = state.cases.length;

    $("settings-sync-time").textContent =
      new Date(state.lastSync).toLocaleString("en-IN");

    ["push", "email", "whatsapp"].forEach(key => {
      $(`toggle-${key}`).checked = !!state.alertPrefs[key];
    });
  }

  function openCase(id) {
    const c = state.cases.find(x => x.id === id);

    if (!c) return;

    activeCaseId = id;
    briefLanguage = "en";

    $("modal-title").textContent = c.caseNo;

    renderModal(c);

    $("case-modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";

    icons();
  }

  function renderModal(c) {
    const bullets = c.brief[briefLanguage];

    $("modal-content").innerHTML = `
      <div class="modal-section detail-grid">
        <div class="detail-box">
          <small>CNR NUMBER</small>
          <b>${escapeHTML(c.cnr)}</b>
        </div>

        <div class="detail-box">
          <small>COURT</small>
          <b>${escapeHTML(c.court)}</b>
        </div>

        <div class="detail-box">
          <small>NEXT HEARING</small>
          <b>${dateLabel(c.nextDate)}</b>
        </div>

        <div class="detail-box">
          <small>PETITIONER</small>
          <b>${escapeHTML(c.petitioner)}</b>
        </div>

        <div class="detail-box">
          <small>RESPONDENT</small>
          <b>${escapeHTML(c.respondent)}</b>
        </div>

        <div class="detail-box">
          <small>STATUS</small>
          <b>${escapeHTML(c.status)}</b>
        </div>
      </div>

      <div class="modal-section brief-card">
        <div class="brief-top">
          <h3>
            <i data-lucide="sparkles" style="width:14px;vertical-align:middle"></i>
            AI plain-language brief
          </h3>

          <div class="language-toggle">
            <button data-lang="en" class="${briefLanguage === "en" ? "selected" : ""}">
              English
            </button>
            <button data-lang="hi" class="${briefLanguage === "hi" ? "selected" : ""}">
              हिन्दी
            </button>
          </div>
        </div>

        <ul>
          ${bullets.map((b, i) => `
            <li>
              <b>${["What happened", "Next date", "What you need to do"][i]}:</b>
              ${escapeHTML(b)}
            </li>
          `).join("")}
        </ul>

        <button class="listen-btn" id="listen-brief">
          <i data-lucide="volume-2"></i> Listen
        </button>
      </div>

      <div class="modal-section">
        <h3>Proceedings timeline · linked court history</h3>

        <div class="timeline">
          ${c.timeline.map(t => `
            <div class="timeline-item">
              <small>${escapeHTML(t.date)} · ${escapeHTML(t.court)}</small>
              <b>${escapeHTML(t.title)}</b>
              <p>${escapeHTML(t.text)}</p>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="modal-section">
        <h3>
          Order excerpt
          <span class="soft-chip">ILLUSTRATIVE TEXT</span>
        </h3>
        <p class="muted">${escapeHTML(c.orderText)}</p>
      </div>

      <div class="modal-section">
        <h3>Personal case notes</h3>

        <textarea class="notes-area" id="case-notes"
          placeholder="Add your private notes…">${escapeHTML(c.notes || "")}</textarea>

        <button class="outline-btn" id="save-notes" style="margin-top:8px">
          <i data-lucide="save"></i> Save notes
        </button>
      </div>
    `;

    document.querySelectorAll("[data-lang]").forEach(button => {
      button.addEventListener("click", () => {
        briefLanguage = button.dataset.lang;
        renderModal(c);
      });
    });

    $("listen-brief").addEventListener("click", () => {
      speak(bullets.join(". "), briefLanguage);
    });

    $("save-notes").addEventListener("click", () => {
      c.notes = $("case-notes").value;
      save();
      toast("Case notes saved on this device.");
    });

    icons();
  }

  function speak(text, lang) {
    if (!("speechSynthesis" in window)) {
      toast("Speech synthesis is not supported in this browser.", true);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.92;

    window.speechSynthesis.speak(utterance);
  }

  function closeModal() {
    $("case-modal").classList.add("hidden");
    document.body.style.overflow = "";

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  function setMode() {
    state.mode = state.mode === "Citizen" ? "Advocate" : "Citizen";

    $("mode-label").textContent = state.mode + " Mode";

    $("mode-toggle").querySelector(".mode-icon").innerHTML =
      state.mode === "Citizen"
        ? '<i data-lucide="user-round"></i>'
        : '<i data-lucide="briefcase-business"></i>';

    $("advocate-table-wrap").classList.toggle(
      "hidden",
      state.mode !== "Advocate"
    );

    document.body.classList.toggle(
      "advocate-mode",
      state.mode === "Advocate"
    );

    save();
    renderCases();
    icons();

    toast(`${state.mode} Mode enabled`);
  }

  function setFilter(filter) {
    activeFilter = filter;

    document.querySelectorAll("[data-filter]").forEach(button => {
      button.classList.toggle(
        "selected",
        button.dataset.filter === filter
      );
    });

    renderDashboard();
    renderCases();
  }

  function switchAddTab(tab) {
    document.querySelectorAll(".add-tab").forEach(button => {
      button.classList.toggle("selected", button.dataset.addtab === tab);
    });

    $("add-upload").classList.toggle("hidden", tab !== "upload");
    $("add-search").classList.toggle("hidden", tab !== "search");
  }

  function fillSample() {
    const sample = {
      cnr: "BRPT010099992026",
      caseNo: "Misc. Application No. 88/2026",
      court: "Patna District Court, Civil Judge Division",
      petitioner: "Ananya Singh",
      respondent: "Municipal Corporation, Patna",
      date: iso(10),
      category: "District"
    };

    $("new-cnr").value = sample.cnr;
    $("new-case").value = sample.caseNo;
    $("new-court").value = sample.court;
    $("new-petitioner").value = sample.petitioner;
    $("new-respondent").value = sample.respondent;
    $("new-date").value = sample.date;
    $("new-category").value = sample.category;

    toast("Sample notice fields extracted. Please verify before saving.");
  }

  function saveNewCase() {
    const c = {
      id: "cp-" + Date.now(),
      cnr: $("new-cnr").value.trim().toUpperCase(),
      caseNo: $("new-case").value.trim(),
      court: $("new-court").value.trim(),
      petitioner: $("new-petitioner").value.trim(),
      respondent: $("new-respondent").value.trim(),
      nextDate: $("new-date").value,
      category: $("new-category").value,
      status: "Newly tracked",
      courtroom: "To be confirmed",
      item: null,
      orders: 0,
      lastSynced: new Date().toISOString(),
      notes: "",
      orderText: "No order text has been added. Verify case documents from the official source.",
      brief: {
        en: [
          "This case was added to your personal tracker. No verified order details are available yet.",
          "Next hearing date: " + dateLabel($("new-date").value) + ".",
          "Verify the case details and next date with the official court record or your advocate."
        ],
        hi: [
          "यह मामला आपके निजी ट्रैकर में जोड़ा गया है। अभी कोई सत्यापित आदेश विवरण उपलब्ध नहीं है।",
          "अगली सुनवाई की तारीख: " + dateLabel($("new-date").value) + "।",
          "आधिकारिक अदालत रिकॉर्ड या अपने वकील से मामले और अगली तारीख की पुष्टि करें।"
        ]
      },
      timeline: [
        {
          court: $("new-court").value.trim(),
          date: "Added just now",
          title: "Added to CasePulse",
          text: "Personal tracker entry; not an official court record."
        }
      ]
    };

    if (
      !c.cnr ||
      c.cnr.length !== 16 ||
      !c.caseNo ||
      !c.court ||
      !c.petitioner ||
      !c.respondent ||
      !c.nextDate
    ) {
      $("save-message").textContent =
        "Complete all fields and enter a 16-character CNR.";
      return;
    }

    if (state.cases.some(x => x.cnr === c.cnr)) {
      $("save-message").textContent = "This CNR is already saved.";
      return;
    }

    state.cases.unshift(c);

    save();

    $("save-message").textContent =
      "Saved locally. Case added to your tracker.";

    renderDashboard();
    renderCases();

    toast("New case saved to this browser.");
  }

  function fuzzySearch() {
    const query = $("fuzzy-search").value.trim().toLowerCase();

    if (!query) {
      $("fuzzy-results").innerHTML =
        '<div class="empty-state">Start typing to search your saved cases.</div>';
      return;
    }

    const matches = state.cases
      .map(c => ({
        c,
        score: Math.max(
          ...[c.cnr, c.caseNo, c.petitioner, c.respondent, c.court]
            .map(value => fuzzyScore(value.toLowerCase(), query))
        )
      }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    $("fuzzy-results").innerHTML = matches.length
      ? matches.map(({ c }) => `
          <div class="result-item" data-open-case="${escapeHTML(c.id)}">
            <div>
              <b>${escapeHTML(c.caseNo)}</b>
              <small>
                ${escapeHTML(c.cnr)} ·
                ${escapeHTML(c.petitioner)} vs.
                ${escapeHTML(c.respondent)}
              </small>
            </div>
            <i data-lucide="arrow-up-right"></i>
          </div>
        `).join("")
      : '<div class="empty-state">No close matches. Try fewer characters or another party name.</div>';

    icons();
  }

  function updateRadar() {
    const n = state.runningItem;

    $("running-item").textContent = n;

    $("progress-fill").style.width =
      Math.min(100, n / 42 * 100) + "%";

    $("completed-items").textContent = Math.max(0, n - 1);

    const diff = 18 - n;

    $("item-distance").textContent =
      diff > 0 ? `${diff} items away` :
      diff === 0 ? "Now being called" :
      "Your item passed";

    $("position-status").textContent =
      diff > 5 ? "Waiting" :
      diff > 0 ? "Approaching" :
      diff === 0 ? "Now calling" :
      "Passed";
  }

  function advanceRadar() {
    if (state.runningItem >= 42) {
      toast("The sample cause list has reached its final item.", true);
      return;
    }

    state.runningItem++;

    updateRadar();

    if (18 - state.runningItem === 5) {
      state.alerts.unshift({
        id: "a" + Date.now(),
        type: "Cause List Published",
        title: "Your hearing is 5 items away",
        body: "Civil Suit No. 142/2026 is approaching in this simulated cause list. Be ready and verify the actual court position.",
        time: "Just now",
        unread: true
      });

      save();
      renderAlerts();

      toast("Heads up: your case is 5 items away!", true);
    } else {
      toast(`Running item advanced to #${state.runningItem}.`);
    }
  }

  function autoSync() {
    const button = $("auto-sync");

    button.disabled = true;
    button.innerHTML =
      '<i data-lucide="refresh-cw" class="spin"></i> Syncing…';

    icons();

    setTimeout(() => {
      state.lastSync = new Date().toISOString();

      state.cases.forEach(c => {
        c.lastSynced = state.lastSync;
      });

      save();

      $("sync-label").textContent = "Synced just now";

      $("sync-message").textContent =
        "Local workspace refreshed at " +
        new Date(state.lastSync).toLocaleTimeString("en-IN") +
        ". No court network was contacted.";

      button.disabled = false;
      button.innerHTML =
        '<i data-lucide="refresh-cw"></i> Run Auto-Sync Now';

      renderDashboard();
      renderSettings();
      icons();

      toast("Local data sync complete.");
    }, 900);
  }

  function exportData() {
    const blob = new Blob(
      [JSON.stringify(state, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "casepulse-backup.json";
    a.click();

    URL.revokeObjectURL(url);
  }

  function resetData() {
    if (!confirm(
      "Restore the original illustrative demo data? Your saved cases and notes will be replaced."
    )) {
      return;
    }

    state = freshState();

    save();
    renderDashboard();
    renderCases();
    renderAlerts();
    renderSettings();

    toast("Demo data restored.");
  }

  document.addEventListener("click", event => {
    const nav = event.target.closest("[data-view]");

    if (nav) {
      event.preventDefault();
      go(nav.dataset.view);
      return;
    }

    const card = event.target.closest("[data-open-case]");

    if (card) {
      openCase(card.dataset.openCase);
    }

    const filter = event.target.closest("[data-filter]");

    if (filter) {
      setFilter(filter.dataset.filter);
    }
  });

  document.addEventListener("keydown", event => {
    if (
      (event.key === "Enter" || event.key === " ") &&
      event.target.matches(".case-card")
    ) {
      event.preventDefault();
      openCase(event.target.dataset.openCase);
    }

    if (event.key === "Escape") {
      closeModal();
    }
  });

  $("mode-toggle").addEventListener("click", setMode);
  $("close-modal").addEventListener("click", closeModal);

  $("case-modal").addEventListener("click", event => {
    if (event.target === $("case-modal")) {
      closeModal();
    }
  });

  document.querySelectorAll(".add-tab").forEach(button => {
    button.addEventListener("click", () => {
      switchAddTab(button.dataset.addtab);
    });
  });

  $("sample-notice").addEventListener("click", fillSample);
  $("save-case").addEventListener("click", saveNewCase);
  $("fuzzy-search").addEventListener("input", fuzzySearch);
  $("case-search").addEventListener("input", renderCases);

  $("notice-file").addEventListener("change", event => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast("Please select an image file.", true);
      return;
    }

    const url = URL.createObjectURL(file);

    $("notice-preview").src = url;
    $("notice-preview").classList.remove("hidden");

    toast(
      "Image loaded for preview. OCR is a simulated demo; use sample extraction to populate fields."
    );
  });

  $("drop-zone").addEventListener("dragover", event => {
    event.preventDefault();
    $("drop-zone").style.borderColor = "#818cf8";
  });

  $("drop-zone").addEventListener("dragleave", () => {
    $("drop-zone").style.borderColor = "";
  });

  $("drop-zone").addEventListener("drop", event => {
    event.preventDefault();
    $("drop-zone").style.borderColor = "";

    const file = event.dataTransfer.files[0];

    if (file && file.type.startsWith("image/")) {
      $("notice-file").files = event.dataTransfer.files;
      $("notice-file").dispatchEvent(new Event("change"));
    }
  });

  $("advance-item").addEventListener("click", advanceRadar);

  $("mark-read").addEventListener("click", () => {
    state.alerts.forEach(alert => {
      alert.unread = false;
    });

    save();
    renderAlerts();
    renderDashboard();

    toast("All alerts marked as read.");
  });

  $("save-alert-settings").addEventListener("click", () => {
    ["push", "email", "whatsapp"].forEach(key => {
      state.alertPrefs[key] = $(`toggle-${key}`).checked;
    });

    save();

    $("settings-message").textContent =
      "Preferences saved on this device. No external messages are sent.";

    toast("Alert preferences saved.");
  });

  $("auto-sync").addEventListener("click", autoSync);
  $("export-data").addEventListener("click", exportData);
  $("reset-data").addEventListener("click", resetData);

  document.querySelectorAll("#case-filters button, #court-filters button")
    .forEach(button => {
      button.addEventListener("click", () => {
        setFilter(button.dataset.filter);
      });
    });

  $("sync-label").textContent = "Local data synced";

  updateRadar();
  renderDashboard();
  renderCases();
  renderAlerts();
  renderSettings();

  $("mode-label").textContent = state.mode + " Mode";

  $("advocate-table-wrap").classList.toggle(
    "hidden",
    state.mode !== "Advocate"
  );

  icons();
})();
