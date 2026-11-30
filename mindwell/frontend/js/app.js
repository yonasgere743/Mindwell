
(() => {
  "use strict";

  const AUTH_KEY = "mindwell_auth";
  const QUICK_EXIT_URL = "https://www.weather.gov/";

  
  function assetRoot() {
    return (document.body.getAttribute("data-root") || ".").replace(/\/$/, "");
  }

  function hrefTo(page) {
    const root = assetRoot();
    if (!page) return root || ".";
    if (root === "." || root === "") return page;
    return `${root}/${page}`;
  }

  const ROLE_HOME = {
    patient: "dashboard.html",
    guest: "triage.html",
    provider: "provider/dashboard/index.html",
  };

  const Auth = {
    get() {
      try {
        return JSON.parse(sessionStorage.getItem(AUTH_KEY) || "null");
      } catch {
        return null;
      }
    },
    set(payload) {
      sessionStorage.setItem(AUTH_KEY, JSON.stringify(payload));
    },
    clear() {
      sessionStorage.removeItem(AUTH_KEY);
    },
    guest() {
      this.set({
        mode: "guest",
        role: "guest",
        email: null,
        name: "Guest",
        createdAt: new Date().toISOString(),
      });
    },
    homeFor(role) {
      return hrefTo(ROLE_HOME[role] || "login.html");
    },
  };

  function initGuards() {
    const required = (document.body.getAttribute("data-requires-role") || "").trim();
    if (!required) return;
    const allowed = required.split(/\s+/);
    const auth = Auth.get();
    if (auth && allowed.includes(auth.role)) return;
    if (auth && ROLE_HOME[auth.role]) {
      window.location.replace(Auth.homeFor(auth.role));
      return;
    }
    window.location.replace(hrefTo("login.html"));
  }

  function initLogout() {
    document.querySelectorAll("[data-logout]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        Auth.clear();
        window.location.href = hrefTo("login.html");
      });
    });
  }

  
  function initialsFromName(name) {
    return String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "?";
  }

  function paintAvatar(el) {
    const url = (el.getAttribute("data-avatar-url") || "").trim();
    const name = el.getAttribute("data-name") || "";
    const initials = initialsFromName(name);
    el.replaceChildren();
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", name ? `Avatar for ${name}` : "Provider avatar");

    if (!url) {
      el.textContent = initials;
      return;
    }

    const img = document.createElement("img");
    img.src = url;
    img.alt = "";
    img.addEventListener("error", () => {
      el.replaceChildren();
      el.textContent = initials;
    });
    el.appendChild(img);
  }

  function initAvatars(root = document) {
    root.querySelectorAll("[data-avatar]").forEach(paintAvatar);
  }
  function initCrisis() {
    const dialog = document.getElementById("crisis-dialog");
    const openers = document.querySelectorAll("[data-open-crisis]");
    const closers = document.querySelectorAll("[data-close-crisis]");
    const exits = document.querySelectorAll("[data-quick-exit]");

    openers.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        if (dialog && typeof dialog.showModal === "function") {
          dialog.showModal();
          const heading = dialog.querySelector("h2");
          if (heading) heading.focus();
        } else {
          window.location.href = hrefTo("crisis.html");
        }
      });
    });

    closers.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (dialog) dialog.close();
      });
    });

    exits.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        try {
          sessionStorage.clear();
          localStorage.clear();
        } catch {
          
        }
        window.location.replace(QUICK_EXIT_URL);
      });
    });
  }

  
  function initAuthPage() {
    const tablist = document.querySelector("[data-auth-tabs]");
    if (!tablist) return;

    const tabs = tablist.querySelectorAll("[role='tab']");
    const signInForm = document.getElementById("form-signin");
    const signUpForm = document.getElementById("form-signup");
    const guestForm = document.getElementById("form-guest");
    const errorEl = document.getElementById("auth-error");

    function showPanel(id) {
      tabs.forEach((tab) => {
        const selected = tab.getAttribute("aria-controls") === id;
        tab.setAttribute("aria-selected", selected ? "true" : "false");
      });
      if (signInForm) signInForm.hidden = id !== "panel-signin";
      if (signUpForm) signUpForm.hidden = id !== "panel-signup";
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        showPanel(tab.getAttribute("aria-controls"));
        if (errorEl) errorEl.textContent = "";
      });
    });

    function demoSubmit(form, mode) {
      form.addEventListener("submit", (event) => {
        
        event.preventDefault();
        const data = new FormData(form);
        const role = String(data.get("role") || form.getAttribute("data-role") || "patient");
        const email = String(data.get("email") || "").trim();
        const password = String(data.get("password") || "");
        const name = String(data.get("full_name") || "").trim();
        const license = String(data.get("license_number") || "").trim();

        if (!email || !password || (mode === "signup" && role === "patient" && !name)) {
          if (errorEl) errorEl.textContent = "Please complete all required fields.";
          return;
        }
        if (role === "provider" && !license) {
          if (errorEl) errorEl.textContent = "Enter your license or NPI number so we can verify you as a clinician.";
          return;
        }

        Auth.set({
          mode: "account",
          role,
          email,
          name: name || email.split("@")[0],
          license: license || null,
          createdAt: new Date().toISOString(),
        });
        const next = form.getAttribute("data-redirect") || Auth.homeFor(role);
        window.location.href = next;
      });
    }

    if (signInForm) demoSubmit(signInForm, "signin");
    if (signUpForm) demoSubmit(signUpForm, "signup");

    if (guestForm) {
      guestForm.addEventListener("submit", (event) => {
        event.preventDefault();
        Auth.guest();
        const next = guestForm.getAttribute("data-redirect") || hrefTo("triage.html");
        window.location.href = next;
      });
    }
  }

  
  function initDirectory() {
    const form = document.getElementById("directory-filters");
    const list = document.getElementById("provider-list");
    const empty = document.getElementById("directory-empty");
    const booking = document.getElementById("booking-dialog");
    const bookingForm = document.getElementById("booking-form");
    const bookingTitle = document.getElementById("booking-provider-name");
    if (!form || !list) return;

    const cards = Array.from(list.querySelectorAll("[data-provider-id]"));

    function applyFilters() {
      const data = new FormData(form);
      const specialty = String(data.get("specialty") || "");
      const language = String(data.get("language") || "");
      const availability = String(data.get("availability") || "");
      const kind = String(data.get("kind") || "");
      const query = String(data.get("q") || "").trim().toLowerCase();

      let visible = 0;
      cards.forEach((card) => {
        const hay = `${card.dataset.name} ${card.dataset.specialty} ${card.dataset.credentials}`.toLowerCase();
        const match =
          (!specialty || card.dataset.specialty === specialty) &&
          (!language || (card.dataset.language || "").split(",").includes(language)) &&
          (!availability || card.dataset.availability === availability) &&
          (!kind || card.dataset.kind === kind) &&
          (!query || hay.includes(query));
        card.hidden = !match;
        if (match) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
    }

    form.addEventListener("input", applyFilters);
    form.addEventListener("change", applyFilters);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      applyFilters();
    });

    list.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-book-provider]");
      if (!btn) return;
      const card = btn.closest("[data-provider-id]");
      if (!card || !booking) return;
      const name = card.dataset.name || "this provider";
      const idInput = booking.querySelector("[name='provider_id']");
      if (idInput) idInput.value = card.dataset.providerId;
      if (bookingTitle) bookingTitle.textContent = name;
      booking.showModal();
    });

    document.querySelectorAll("[data-close-booking]").forEach((btn) => {
      btn.addEventListener("click", () => booking && booking.close());
    });

    if (bookingForm) {
      bookingForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const note = document.getElementById("booking-status");
        if (note) {
          note.hidden = false;
          note.textContent = "Referral request saved on this device. A Django view can email the clinic from here.";
        }
        window.setTimeout(() => booking.close(), 900);
      });
    }

    applyFilters();
  }

  
  const OPTIONS = [
    { value: 0, label: "Not at all" },
    { value: 1, label: "Several days" },
    { value: 2, label: "More than half the days" },
    { value: 3, label: "Nearly every day" },
  ];

  const PHQ9 = [
    "Little interest or pleasure in doing things",
    "Feeling down, depressed, or hopeless",
    "Trouble falling or staying asleep, or sleeping too much",
    "Feeling tired or having little energy",
    "Poor appetite or overeating",
    "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
    "Trouble concentrating on things, such as reading or watching a show",
    "Moving or speaking so slowly that other people could have noticed — or the opposite, being so fidgety or restless that you have been moving around a lot more than usual",
    "Thoughts that you would be better off dead, or of hurting yourself in some way",
  ];

  const GAD7 = [
    "Feeling nervous, anxious, or on edge",
    "Not being able to stop or control worrying",
    "Worrying too much about different things",
    "Trouble relaxing",
    "Being so restless that it is hard to sit still",
    "Becoming easily annoyed or irritable",
    "Feeling afraid as if something awful might happen",
  ];

  function phqBand(score) {
    if (score <= 4) return { label: "None–minimal", next: "Keep using coping tools and check in again if things change." };
    if (score <= 9) return { label: "Mild", next: "Try self-guided tools. Consider a peer counselor if this lasts more than two weeks." };
    if (score <= 14) return { label: "Moderate", next: "A verified provider visit is recommended. Browse the directory for licensed clinicians." };
    if (score <= 19) return { label: "Moderately severe", next: "Please connect with a licensed psychiatrist or clinic soon. Use crisis help if you feel unsafe." };
    return { label: "Severe", next: "Please seek professional care promptly. If you are in danger, use Immediate Crisis Help now." };
  }

  function gadBand(score) {
    if (score <= 4) return { label: "Minimal" };
    if (score <= 9) return { label: "Mild" };
    if (score <= 14) return { label: "Moderate" };
    return { label: "Severe" };
  }

  function renderQuestion(container, id, text, index, total) {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "card";
    fieldset.innerHTML = `<legend><span class="meta">Question ${index + 1} of ${total}</span><h2>${text}</h2></legend>`;
    OPTIONS.forEach((opt) => {
      const label = document.createElement("label");
      label.className = "screener-option";
      label.innerHTML = `<input type="radio" name="${id}" value="${opt.value}" required> <span>${opt.label}</span>`;
      fieldset.appendChild(label);
    });
    container.replaceChildren(fieldset);
  }

  function initTriage() {
    const root = document.getElementById("triage-app");
    if (!root) return;

    const progressFill = document.getElementById("triage-progress-fill");
    const progressText = document.getElementById("triage-progress-text");
    const stageEl = document.getElementById("triage-stage");
    const resultsEl = document.getElementById("triage-results");
    const form = document.getElementById("triage-form");
    const backBtn = document.getElementById("triage-back");
    const nextBtn = document.getElementById("triage-next");
    const printBtn = document.getElementById("triage-print");

    const items = [
      ...PHQ9.map((text, i) => ({ id: `phq9_${i + 1}`, text, instrument: "PHQ-9" })),
      ...GAD7.map((text, i) => ({ id: `gad7_${i + 1}`, text, instrument: "GAD-7" })),
    ];
    const answers = {};
    let index = 0;
    const total = items.length;

    function setProgress() {
      const pct = Math.round((index / total) * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressText) {
        progressText.textContent = index >= total ? "Complete" : `Step ${index + 1} of ${total} · ${items[index].instrument}`;
      }
    }

    function showQuestion() {
      resultsEl.hidden = true;
      stageEl.hidden = false;
      form.hidden = false;
      const item = items[index];
      renderQuestion(stageEl, item.id, item.text, index, total);
      const saved = answers[item.id];
      if (saved != null) {
        const input = stageEl.querySelector(`input[value="${saved}"]`);
        if (input) input.checked = true;
      }
      backBtn.disabled = index === 0;
      nextBtn.textContent = index === total - 1 ? "See results" : "Continue";
      setProgress();
    }

    function showResults() {
      form.hidden = true;
      stageEl.hidden = true;
      resultsEl.hidden = false;
      if (progressFill) progressFill.style.width = "100%";
      if (progressText) progressText.textContent = "Complete";

      let phq = 0;
      let gad = 0;
      PHQ9.forEach((_, i) => {
        phq += Number(answers[`phq9_${i + 1}`] || 0);
      });
      GAD7.forEach((_, i) => {
        gad += Number(answers[`gad7_${i + 1}`] || 0);
      });
      const phq9q9 = Number(answers.phq9_9 || 0);
      const phqInfo = phqBand(phq);
      const gadInfo = gadBand(gad);

      document.getElementById("score-phq").textContent = `${phq} / 27`;
      document.getElementById("score-phq-band").textContent = phqInfo.label;
      document.getElementById("score-gad").textContent = `${gad} / 21`;
      document.getElementById("score-gad-band").textContent = gadInfo.label;
      document.getElementById("score-next").textContent = phqInfo.next;

      const crisisFlag = document.getElementById("self-harm-flag");
      if (crisisFlag) crisisFlag.hidden = phq9q9 === 0;

      const payload = document.getElementById("triage-payload");
      if (payload) {
        payload.value = JSON.stringify({
          phq9: phq,
          gad7: gad,
          phq9_item9: phq9q9,
          answers,
          completedAt: new Date().toISOString(),
        });
      }
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const selected = stageEl.querySelector("input[type='radio']:checked");
      if (!selected) return;
      answers[items[index].id] = Number(selected.value);
      if (index < total - 1) {
        index += 1;
        showQuestion();
        return;
      }
      showResults();
    });

    backBtn.addEventListener("click", () => {
      if (index === 0) return;
      index -= 1;
      showQuestion();
    });

    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    showQuestion();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initGuards();
    initLogout();
    initAvatars();
    initCrisis();
    initAuthPage();
    initDirectory();
    initTriage();
  });

  window.Mindwell = { Auth, initAvatars };
})();
