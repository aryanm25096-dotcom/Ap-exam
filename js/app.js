// ByteCat AP — Interactive Exam Prep Application
(function () {
  const STORAGE_KEY = "bytecat_ap_state_v1";

  const DEFAULT_STATE = {
    profile: { name: "Aryan", examDate: "2026-12-11", targetScore: 95 },
    groqApiKey: "",
    darkMode: false,
    completedUnits: [],
    bookmarks: { units: [], problems: [] },
    notes: [
      {
        id: "note-1",
        unitId: "unit-9",
        title: "Prisma every() vacuous truth",
        content: "every: { published: true } returns users with 0 posts too! Combine with some: {} if at least 1 post is required.",
        updatedAt: new Date().toISOString()
      },
      {
        id: "note-2",
        unitId: "unit-11",
        title: "JWT vs Session",
        content: "JWT Header & Payload are Base64URL encoded, NOT encrypted. Never put passwords inside a JWT payload.",
        updatedAt: new Date().toISOString()
      }
    ],
    solvedProblems: [],
    codeDrafts: {},
    submissions: {},
    quizHistory: [],
    examHistory: [],
    flashcardStatus: {}, // { [id]: 'mastered' | 'learning' }
    lastStudiedUnit: "unit-1"
  };

  let state = loadState();
  let activeQuiz = null; // { mode: 'quiz'|'mock', title, questions, answers, flagged, currentIdx, startTime, durationSec, remainingSec, timerId }
  let lastResult = null;
  let flashcardState = { filterUnit: "all", idx: 0, flipped: false };
  let codingState = { problemId: "code-1", filterDiff: "All", tab: "description", testResults: null, consoleOut: [] };
  let syllabusFilter = { query: "", status: "all" };
  let aiChatHistory = {}; // { [unitId]: [{ role, content }] }
  let aiLoading = { chat: false, quiz: false };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function applyTheme() {
    document.documentElement.classList.toggle("dark", !!state.darkMode);
  }

  function showToast(msg, type = "mint") {
    const c = document.getElementById("toast-container");
    if (!c) return;
    const bg = type === "error" ? "bg-light-error text-light-on-error" : type === "yellow" ? "bg-pastel-yellow text-on-pastel-yellow" : "bg-pastel-mint text-on-pastel-mint";
    const el = document.createElement("div");
    el.className = `px-4 py-2.5 rounded-full border border-light-outline shadow-[0_3px_0_#1C1B1C] font-label text-label-lg ${bg} transition-opacity duration-200`;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 220); }, 2400);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function daysUntilExam() {
    const target = new Date(state.profile.examDate + "T09:00:00");
    const now = new Date();
    const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
    if (diff <= 0) return "Exam Day!";
    if (diff === 1) return "Tomorrow (1 day)";
    return `${diff} days`;
  }

  function navigate(hash) {
    if (window.location.hash === hash) render();
    else window.location.hash = hash;
  }

  function parseRoute() {
    const h = (window.location.hash || "#/landing").slice(1);
    const parts = h.split("/").filter(Boolean);
    return { page: parts[0] || "landing", param: parts[1] || null };
  }

  // ---------- SHARED SIDEBAR SHELL ----------
  function renderShell(activePage, mainHtml) {
    const navItems = [
      { id: "dashboard", label: "Overview", icon: "layout-dashboard", hash: "#/dashboard" },
      { id: "syllabus", label: "My Syllabus", icon: "book-open", hash: "#/syllabus" },
      { id: "learn", label: "Learning Mode", icon: "graduation-cap", hash: `#/learn/${state.lastStudiedUnit || "unit-1"}` },
      { id: "quiz-config", label: "Quiz Mode", icon: "check-square", hash: "#/quiz-config" },
      { id: "coding", label: "Coding Practice", icon: "code-2", hash: "#/coding" },
      { id: "mock-exam", label: "Mock Exam", icon: "file-clock", hash: "#/mock-exam" },
      { id: "flashcards", label: "Flashcards", icon: "layers", hash: "#/flashcards" },
      { id: "notes", label: "Notes & Bookmarks", icon: "notebook-pen", hash: "#/notes" },
      { id: "analytics", label: "Progress & Analytics", icon: "bar-chart-3", hash: "#/analytics" },
      { id: "settings", label: "Settings", icon: "settings", hash: "#/settings" }
    ];

    return `
      <div class="flex min-h-screen">
        <aside class="hidden lg:flex w-64 min-h-screen bg-light-surface-bright dark:bg-dark-surface-container-low border-r border-light-outline dark:border-dark-outline-variant flex-col justify-between p-gutter-md flex-shrink-0 sticky top-0 h-screen">
          <div class="flex flex-col gap-gutter-lg overflow-y-auto">
            <div class="flex items-center justify-between px-2 pt-1">
              <a href="#/landing" class="flex items-center gap-gutter-sm">
                <span class="w-8 h-8 rounded-full bg-pastel-yellow border border-light-outline flex items-center justify-center">
                  <i data-lucide="cat" class="w-4 h-4 text-on-pastel-yellow"></i>
                </span>
                <span class="font-headline text-title-lg font-bold">ByteCat</span>
              </a>
              <span class="px-2 py-0.5 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline font-label text-label-sm">AP Exam</span>
            </div>
            <nav class="flex flex-col gap-1">
              ${navItems.map(it => {
                const active = activePage === it.id;
                return `<a href="${it.hash}" class="flex items-center gap-gutter-sm px-3 py-2 rounded-full font-label text-label-lg transition-colors ${active ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border border-light-outline" : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"}">
                  <i data-lucide="${it.icon}" class="w-4 h-4"></i>
                  <span>${it.label}</span>
                </a>`;
              }).join("")}
            </nav>
          </div>
          <div class="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div class="bg-pastel-mint text-on-pastel-mint border border-light-outline rounded-md p-3 flex items-center gap-gutter-sm">
              <i data-lucide="sparkles" class="w-4 h-4 flex-shrink-0"></i>
              <p class="font-label text-label-sm">Exam in <strong>${daysUntilExam()}</strong>. Focus on Prisma, Auth &amp; Socket.IO!</p>
            </div>
            <button data-action="toggle-theme" type="button" class="flex items-center justify-between px-3 py-2 rounded-full border border-light-outline dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-sm">
              <span class="flex items-center gap-gutter-xs"><i data-lucide="${state.darkMode ? "sun" : "moon"}" class="w-3.5 h-3.5"></i><span>${state.darkMode ? "Light mode" : "Dark mode"}</span></span>
              <span class="font-code text-label-sm">⌘D</span>
            </button>
          </div>
        </aside>
        <div class="flex-1 flex flex-col min-w-0">
          <!-- Mobile Top Nav -->
          <div class="lg:hidden flex items-center justify-between px-4 py-3 bg-light-surface-bright dark:bg-dark-surface-container-low border-b border-light-outline dark:border-dark-outline-variant">
            <a href="#/dashboard" class="flex items-center gap-2">
              <span class="w-7 h-7 rounded-full bg-pastel-yellow border border-light-outline flex items-center justify-center"><i data-lucide="cat" class="w-4 h-4 text-on-pastel-yellow"></i></span>
              <span class="font-headline font-bold">ByteCat AP</span>
            </a>
            <div class="flex items-center gap-2">
              <button data-action="open-search" class="px-2.5 py-1 rounded-full border border-light-outline text-label-sm">Search</button>
              <a href="#/syllabus" class="px-2.5 py-1 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline text-label-sm">Syllabus</a>
              <a href="#/quiz-config" class="px-2.5 py-1 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline text-label-sm">Quiz</a>
              <a href="#/coding" class="px-2.5 py-1 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline text-label-sm">Code</a>
            </div>
          </div>
          <main class="flex-1 p-gutter-md md:p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
            ${mainHtml}
          </main>
        </div>
      </div>
    `;
  }

  // ---------- 1. LANDING PAGE (Exact Stitch Design) ----------
  function renderLanding() {
    return `
      <div class="min-h-screen flex flex-col doodle-bg selection:bg-pastel-yellow selection:text-on-pastel-yellow">
        <!-- Floating Pill Navigation Bar -->
        <header class="sticky top-4 z-40 px-gutter-md md:px-page-margin">
          <nav aria-label="Primary" class="max-w-4xl mx-auto bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-full px-gutter-md md:px-gutter-lg py-2.5 shadow-[0_6px_20px_rgba(28,27,28,0.06)] flex items-center justify-between gap-gutter-md">
            <a href="#/landing" class="flex items-center gap-gutter-sm group">
              <span class="w-8 h-8 rounded-full bg-pastel-yellow border border-light-outline flex items-center justify-center transition-transform group-hover:-rotate-6">
                <i data-lucide="cat" class="w-4 h-4 text-on-pastel-yellow"></i>
              </span>
              <span class="font-headline text-title-lg font-bold tracking-tight">ByteCat</span>
            </a>

            <div class="hidden md:flex items-center gap-gutter-lg">
              <a href="#/landing" class="font-label text-label-lg hover:underline underline-offset-4">Home</a>
              <a href="#/dashboard" class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface">Explore</a>
              <a href="#/syllabus" class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface">Syllabus</a>
              <a href="#/coding" class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface">Practice</a>
            </div>

            <div class="flex items-center gap-gutter-sm">
              <a href="#/auth" class="hidden sm:inline-flex font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface px-3 py-1.5">Sign in</a>
              <a href="#/dashboard" class="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg transition-transform hover:-translate-y-0.5 hover:shadow-[0_3px_0_#1C1B1C]">
                <span>Get Started</span>
              </a>
            </div>
          </nav>
        </header>

        <main class="relative px-gutter-md md:px-page-margin pt-gutter-xl pb-section flex-1">
          <!-- Decorative Floating Hand-Drawn Doodles (Outer Margins) -->
          <div aria-hidden="true" class="hidden lg:block pointer-events-none select-none">
            <div class="absolute top-16 left-12 w-12 h-12 rounded-full bg-pastel-lavender border border-light-outline flex items-center justify-center -rotate-12 opacity-90">
              <span class="font-code text-code-md text-on-pastel-lavender">{ }</span>
            </div>
            <div class="absolute top-48 right-14 w-11 h-11 rounded-full bg-pastel-mint border border-light-outline flex items-center justify-center rotate-12 opacity-90">
              <i data-lucide="sparkles" class="w-4 h-4 text-on-pastel-mint"></i>
            </div>
            <div class="absolute top-80 left-20 w-10 h-10 rounded-full bg-pastel-yellow border border-light-outline flex items-center justify-center rotate-6 opacity-90">
              <i data-lucide="terminal" class="w-4 h-4 text-on-pastel-yellow"></i>
            </div>
          </div>

          <!-- Hero Card -->
          <section class="max-w-3xl mx-auto">
            <div class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-xl p-gutter-xl md:p-section shadow-[0_6px_0_#1C1B1C] text-center flex flex-col items-center gap-gutter-lg">
              <!-- Cute Cat with Laptop Illustration -->
              <div class="w-36 h-36 rounded-lg bg-light-surface-bright border border-light-outline p-2 overflow-hidden flex items-center justify-center">
                <img src="assets/cat-hero.jpg" alt="Cute hand-drawn cat sitting beside a laptop" class="w-full h-full object-contain" />
              </div>

              <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline font-label text-label-sm">
                <i data-lucide="book-open" class="w-3.5 h-3.5"></i> Made by learner, made for learners · Advanced Programming Exam Prep
              </span>

              <h1 class="font-headline text-display-lg-mobile md:text-display-lg max-w-xl">
                Your AP journey, all in one place.
              </h1>

              <p class="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg">
                Learn concepts, write code, solve challenges and prepare for your Advanced Programming exam — one little step at a time.
              </p>

              <div class="flex flex-wrap items-center justify-center gap-gutter-md pt-1">
                <a href="#/dashboard" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg transition-transform hover:-translate-y-0.5 hover:shadow-[0_3px_0_#1C1B1C]">
                  <span>Start Learning</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </a>
                <a href="#/syllabus" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-surface-bright text-light-on-surface border border-light-outline font-label text-label-lg transition-transform hover:-translate-y-0.5 hover:shadow-[0_3px_0_#1C1B1C]">
                  <span>Explore Syllabus</span>
                </a>
              </div>
            </div>
          </section>

          <!-- What you can do here -->
          <section id="explore" class="max-w-5xl mx-auto pt-16 flex flex-col gap-gutter-xl">
            <div class="text-center flex flex-col items-center gap-gutter-sm">
              <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg">What you can do here.</h2>
              <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                Everything you need for Advanced Programming, organized into calm daily study blocks.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <!-- Card 1: Explore your syllabus -->
              <a href="#/syllabus" class="h-full bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg flex items-start gap-gutter-lg transition-transform hover:-translate-y-1 hover:shadow-[0_4px_0_#1C1B1C]">
                <div class="w-20 h-20 rounded-md bg-pastel-lavender border border-light-outline p-1.5 flex-shrink-0 overflow-hidden">
                  <img src="assets/card-syllabus.jpg" alt="Hand-drawn syllabus stack" class="w-full h-full object-contain rounded-sm" />
                </div>
                <div class="flex flex-col gap-gutter-xs flex-1">
                  <div class="flex items-center justify-between gap-gutter-sm">
                    <h3 class="font-title text-title-lg">Explore your syllabus.</h3>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-light-on-surface-variant"></i>
                  </div>
                  <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Map all 14 AP units, mark completed topics, and jump straight into guided notes or bookmarks.
                  </p>
                </div>
              </a>

              <!-- Card 2: Practice coding -->
              <a href="#/coding" class="h-full bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg flex items-start gap-gutter-lg transition-transform hover:-translate-y-1 hover:shadow-[0_4px_0_#1C1B1C]">
                <div class="w-20 h-20 rounded-md bg-pastel-mint border border-light-outline p-1.5 flex-shrink-0 overflow-hidden">
                  <img src="assets/card-coding.jpg" alt="Hand-drawn coding monitor" class="w-full h-full object-contain rounded-sm" />
                </div>
                <div class="flex flex-col gap-gutter-xs flex-1">
                  <div class="flex items-center justify-between gap-gutter-sm">
                    <h3 class="font-title text-title-lg">Practice coding.</h3>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-light-on-surface-variant"></i>
                  </div>
                  <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Write Node.js, Express, Prisma &amp; JWT solutions in a clean editor and run live test cases.
                  </p>
                </div>
              </a>

              <!-- Card 3: Test your knowledge -->
              <a href="#/quiz-config" class="h-full bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg flex items-start gap-gutter-lg transition-transform hover:-translate-y-1 hover:shadow-[0_4px_0_#1C1B1C]">
                <div class="w-20 h-20 rounded-md bg-pastel-yellow border border-light-outline p-1.5 flex-shrink-0 overflow-hidden">
                  <img src="assets/card-quiz.jpg" alt="Hand-drawn quiz clipboard" class="w-full h-full object-contain rounded-sm" />
                </div>
                <div class="flex flex-col gap-gutter-xs flex-1">
                  <div class="flex items-center justify-between gap-gutter-sm">
                    <h3 class="font-title text-title-lg">Test your knowledge.</h3>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-light-on-surface-variant"></i>
                  </div>
                  <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Attempt 56+ chapter quizzes, output predictions, 42 flashcards, and timed full-syllabus mock exams.
                  </p>
                </div>
              </a>

              <!-- Card 4: Track your progress -->
              <a href="#/analytics" class="h-full bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg flex items-start gap-gutter-lg transition-transform hover:-translate-y-1 hover:shadow-[0_4px_0_#1C1B1C]">
                <div class="w-20 h-20 rounded-md bg-pastel-blue border border-light-outline p-1.5 flex-shrink-0 overflow-hidden">
                  <img src="assets/card-progress.jpg" alt="Hand-drawn coffee mug and plant" class="w-full h-full object-contain rounded-sm" />
                </div>
                <div class="flex flex-col gap-gutter-xs flex-1">
                  <div class="flex items-center justify-between gap-gutter-sm">
                    <h3 class="font-title text-title-lg">Track your progress.</h3>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-light-on-surface-variant"></i>
                  </div>
                  <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Check your exam readiness score, spot weak topics early, and celebrate every milestone.
                  </p>
                </div>
              </a>
            </div>
          </section>
        </main>

        <footer class="max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl border-t border-light-outline-variant flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <i data-lucide="cat" class="w-4 h-4"></i>
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">ByteCat AP — Made by learner, made for learners.</span>
          </div>
          <div class="flex items-center gap-gutter-lg">
            <a href="#/syllabus" class="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface">Syllabus</a>
            <a href="#/dashboard" class="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface">Dashboard</a>
          </div>
        </footer>
      </div>
    `;
  }

  // ---------- 2. STUDENT DASHBOARD ----------
  function renderDashboard() {
    const totalUnits = window.AP_SYLLABUS.length;
    const doneUnits = state.completedUnits.length;
    const pct = Math.round((doneUnits / totalUnits) * 100);
    const solvedCount = state.solvedProblems.length;
    const totalProblems = window.AP_CODING_PROBLEMS.length;
    const quizzesAttempted = state.quizHistory.length + state.examHistory.length;
    const masteredCards = Object.values(state.flashcardStatus).filter(v => v === "mastered").length;

    const currentUnit = window.AP_SYLLABUS.find(u => u.id === state.lastStudiedUnit) || window.AP_SYLLABUS[0];
    const nextIncomplete = window.AP_SYLLABUS.find(u => !state.completedUnits.includes(u.id)) || window.AP_SYLLABUS[0];

    return renderShell("dashboard", `
      <header class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">Hey ${esc(state.profile.name)}, ready to ace AP?</h1>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Exam countdown: <strong>${daysUntilExam()}</strong> (${esc(state.profile.examDate)}). Keep it calm and systematic.</p>
        </div>
        <div class="flex items-center gap-gutter-sm">
          <button data-action="open-search" type="button" class="inline-flex items-center gap-gutter-sm px-4 py-2 rounded-full bg-light-surface-bright dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline-variant font-label text-label-lg">
            <i data-lucide="search" class="w-4 h-4"></i>
            <span>Quick search</span>
            <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container-high font-code text-label-sm">⌘K</span>
          </button>
          <a href="#/mock-exam" class="inline-flex items-center gap-gutter-xs px-4 py-2 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline font-label text-label-lg">
            <i data-lucide="file-clock" class="w-4 h-4"></i> Mock Exam
          </a>
        </div>
      </header>

      <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg shadow-[0_4px_0_#1C1B1C] flex flex-col gap-gutter-md">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span class="w-10 h-10 rounded-md bg-pastel-mint border border-light-outline flex items-center justify-center flex-shrink-0"><i data-lucide="sprout" class="w-5 h-5 text-on-pastel-mint"></i></span>
            <div>
              <h2 class="font-title text-title-lg">Overall syllabus completion</h2>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${doneUnits} of ${totalUnits} syllabus units completed.</p>
            </div>
          </div>
          <span class="font-headline text-headline-lg tabular-nums">${pct}%</span>
        </div>
        <div class="w-full h-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline overflow-hidden p-0.5">
          <div class="h-full rounded-full bg-pastel-mint border-r border-light-outline transition-all" style="width: ${pct}%;"></div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-1">
          <div class="p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant">
            <span class="font-label text-label-sm text-light-on-surface-variant block">Units completed</span>
            <span class="font-title text-title-lg tabular-nums">${doneUnits} / ${totalUnits}</span>
          </div>
          <div class="p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant">
            <span class="font-label text-label-sm text-light-on-surface-variant block">Coding solved</span>
            <span class="font-title text-title-lg tabular-nums">${solvedCount} / ${totalProblems}</span>
          </div>
          <div class="p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant">
            <span class="font-label text-label-sm text-light-on-surface-variant block">Quizzes &amp; Mocks</span>
            <span class="font-title text-title-lg tabular-nums">${quizzesAttempted}</span>
          </div>
          <div class="p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant">
            <span class="font-label text-label-sm text-light-on-surface-variant block">Cards mastered</span>
            <span class="font-title text-title-lg tabular-nums">${masteredCards} / ${window.AP_FLASHCARDS.length}</span>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div class="lg:col-span-7 flex flex-col gap-gutter-lg">
          <article class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline font-label text-label-sm">
                <i data-lucide="clock" class="w-3.5 h-3.5"></i> Continue Learning
              </span>
              <span class="font-label text-label-sm text-light-on-surface-variant">Unit ${currentUnit.number} of ${totalUnits}</span>
            </div>
            <div>
              <h3 class="font-headline text-headline-md">${esc(currentUnit.title)}</h3>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">${esc(currentUnit.summary)}</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <a href="#/learn/${currentUnit.id}" class="px-5 py-2 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">Resume Unit</a>
              <a href="#/chapter/${currentUnit.id}" class="px-4 py-2 rounded-full bg-light-surface-container border border-light-outline font-label text-label-lg text-light-on-surface">Unit Details</a>
            </div>
          </article>

          <article class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h3 class="font-title text-title-lg">Recommended Next for Tomorrow's Exam</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <a href="#/learn/${nextIncomplete.id}" class="p-4 rounded-md bg-pastel-blue/50 border border-light-outline hover:bg-pastel-blue transition-colors">
                <span class="font-label text-label-sm block mb-1">Next Unfinished Unit</span>
                <span class="font-title text-title-md block">${nextIncomplete.number}. ${esc(nextIncomplete.shortTitle)}</span>
              </a>
              <a href="#/coding" class="p-4 rounded-md bg-pastel-mint/50 border border-light-outline hover:bg-pastel-mint transition-colors">
                <span class="font-label text-label-sm block mb-1">Hands-on Lab</span>
                <span class="font-title text-title-md block">Practice Express &amp; JWT Code</span>
              </a>
            </div>
          </article>
        </div>

        <div class="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h3 class="font-title text-title-lg">Quick Study Modes</h3>
            <div class="flex flex-col gap-2">
              <a href="#/quiz-config" class="flex items-center justify-between p-3 rounded-md bg-pastel-yellow/60 border border-light-outline hover:bg-pastel-yellow">
                <span class="flex items-center gap-2 font-label text-label-lg text-on-pastel-yellow"><i data-lucide="check-square" class="w-4 h-4"></i> Custom Topic Quiz</span>
                <i data-lucide="arrow-right" class="w-4 h-4 text-on-pastel-yellow"></i>
              </a>
              <a href="#/mock-exam" class="flex items-center justify-between p-3 rounded-md bg-pastel-lavender/70 border border-light-outline hover:bg-pastel-lavender">
                <span class="flex items-center gap-2 font-label text-label-lg text-on-pastel-lavender"><i data-lucide="file-clock" class="w-4 h-4"></i> 25-Q Timed Mock Exam</span>
                <i data-lucide="arrow-right" class="w-4 h-4 text-on-pastel-lavender"></i>
              </a>
              <a href="#/flashcards" class="flex items-center justify-between p-3 rounded-md bg-pastel-mint/60 border border-light-outline hover:bg-pastel-mint">
                <span class="flex items-center gap-2 font-label text-label-lg text-on-pastel-mint"><i data-lucide="layers" class="w-4 h-4"></i> Rapid Flashcards (42)</span>
                <i data-lucide="arrow-right" class="w-4 h-4 text-on-pastel-mint"></i>
              </a>
              <a href="#/notes" class="flex items-center justify-between p-3 rounded-md bg-pastel-blue/60 border border-light-outline hover:bg-pastel-blue">
                <span class="flex items-center gap-2 font-label text-label-lg text-on-pastel-blue"><i data-lucide="notebook-pen" class="w-4 h-4"></i> Notes &amp; Bookmarks (${state.notes.length})</span>
                <i data-lucide="arrow-right" class="w-4 h-4 text-on-pastel-blue"></i>
              </a>
            </div>
          </section>
        </div>
      </div>
    `);
  }

  // ---------- 3. SYLLABUS EXPLORER ----------
  function renderSyllabus() {
    const units = window.AP_SYLLABUS.filter(u => {
      const q = syllabusFilter.query.toLowerCase();
      const matchQ = !q || u.title.toLowerCase().includes(q) || u.summary.toLowerCase().includes(q) || u.subtopics.some(s => s.title.toLowerCase().includes(q));
      const isDone = state.completedUnits.includes(u.id);
      const matchS = syllabusFilter.status === "all" || (syllabusFilter.status === "done" && isDone) || (syllabusFilter.status === "todo" && !isDone);
      return matchQ && matchS;
    });

    return renderShell("syllabus", `
      <header class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">Syllabus Explorer</h1>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">All 14 Advance Programming units mapped to your exam &amp; teacher revision guide.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input id="syllabus-search" type="text" value="${esc(syllabusFilter.query)}" placeholder="Filter units or topics..." class="px-4 py-2 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container text-body-md" />
          <select id="syllabus-status-filter" class="px-4 py-2 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container text-label-lg">
            <option value="all" ${syllabusFilter.status === "all" ? "selected" : ""}>All (${window.AP_SYLLABUS.length})</option>
            <option value="todo" ${syllabusFilter.status === "todo" ? "selected" : ""}>Remaining</option>
            <option value="done" ${syllabusFilter.status === "done" ? "selected" : ""}>Completed</option>
          </select>
        </div>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        ${units.map(u => {
          const done = state.completedUnits.includes(u.id);
          const bookmarked = state.bookmarks.units.includes(u.id);
          const qCount = window.AP_QUIZZES.filter(q => q.unitId === u.id).length;
          return `
            <article class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md ${done ? "ring-2 ring-success" : ""}">
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-3 py-0.5 rounded-full bg-${u.badgeColor} text-on-${u.badgeColor} border border-light-outline font-label text-label-sm">Unit ${u.number} · ${u.examWeight} Weight</span>
                  <div class="flex items-center gap-2">
                    ${done ? `<span class="px-2.5 py-0.5 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline font-label text-label-sm">Completed</span>` : ""}
                    <button data-action="bookmark-unit" data-id="${u.id}" type="button" class="p-1.5 rounded-full border border-light-outline ${bookmarked ? "bg-pastel-yellow text-on-pastel-yellow" : "bg-light-surface-container"}">
                      <i data-lucide="bookmark" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
                <h2 class="font-headline text-headline-md">${esc(u.title)}</h2>
                <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${esc(u.summary)}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${u.subtopics.map(s => `<span class="px-2 py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm">${esc(s.title)}</span>`).join("")}
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span class="font-label text-label-sm text-light-on-surface-variant">~${u.estimatedMinutes} min · ${qCount} MCQs</span>
                <div class="flex items-center gap-2">
                  <a href="#/chapter/${u.id}" class="px-3 py-1.5 rounded-full border border-light-outline font-label text-label-sm hover:bg-light-surface-container">Details</a>
                  <a href="#/learn/${u.id}" class="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-sm">Learn</a>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `);
  }

  // ---------- 4. CHAPTER DETAILS ----------
  function renderChapterDetails(unitId) {
    const u = window.AP_SYLLABUS.find(x => x.id === unitId) || window.AP_SYLLABUS[0];
    const done = state.completedUnits.includes(u.id);
    const codingProb = window.AP_CODING_PROBLEMS.find(p => p.unitId === u.id);
    const unitQuizzes = window.AP_QUIZZES.filter(q => q.unitId === u.id);
    const unitCards = window.AP_FLASHCARDS.filter(f => f.unitId === u.id);

    return renderShell("syllabus", `
      <div class="flex items-center gap-2">
        <a href="#/syllabus" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container font-label text-label-sm">
          <i data-lucide="arrow-left" class="w-4 h-4"></i> All Units
        </a>
        <span class="px-3 py-1 rounded-full bg-${u.badgeColor} text-on-${u.badgeColor} border border-light-outline font-label text-label-sm">Unit ${u.number}</span>
      </div>

      <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg shadow-[0_4px_0_#1C1B1C] flex flex-col gap-gutter-md">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 class="font-headline text-headline-lg">${esc(u.title)}</h1>
            <p class="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">${esc(u.summary)}</p>
          </div>
          <button data-action="toggle-complete-unit" data-id="${u.id}" type="button" class="px-4 py-2 rounded-full border border-light-outline font-label text-label-lg ${done ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-surface-container"}">
            ${done ? "✓ Completed" : "Mark Completed"}
          </button>
        </div>

        <div class="flex flex-wrap gap-3 pt-2">
          <a href="#/learn/${u.id}" class="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">Open Learning Mode</a>
          <button data-action="start-unit-quiz" data-id="${u.id}" type="button" class="px-5 py-2.5 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline font-label text-label-lg">Unit Quiz (${unitQuizzes.length} Qs)</button>
          ${codingProb ? `<a href="#/coding/${codingProb.id}" class="px-5 py-2.5 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline font-label text-label-lg">Coding Lab: ${esc(codingProb.title)}</a>` : ""}
          <button data-action="open-unit-flashcards" data-id="${u.id}" type="button" class="px-5 py-2.5 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline font-label text-label-lg">Flashcards (${unitCards.length})</button>
        </div>
      </section>

      <section class="flex flex-col gap-gutter-md">
        <h2 class="font-title text-title-lg">Subtopics Covered</h2>
        ${u.subtopics.map((s, i) => `
          <div class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-4">
            <div>
              <span class="font-label text-label-sm text-light-on-surface-variant">Subtopic ${u.number}.${i + 1}</span>
              <h3 class="font-title text-title-md">${esc(s.title)}</h3>
            </div>
            <a href="#/learn/${u.id}" class="px-3 py-1.5 rounded-full border border-light-outline font-label text-label-sm">Read</a>
          </div>
        `).join("")}
      </section>
    `);
  }

  // ---------- 5. LEARNING MODE ----------
  function formatNoteText(str) {
    return esc(str)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container-high font-code text-code-md">$1</code>');
  }

  function renderLearningMode(unitId) {
    const idx = Math.max(0, window.AP_SYLLABUS.findIndex(x => x.id === (unitId || state.lastStudiedUnit)));
    const u = window.AP_SYLLABUS[idx];
    if (state.lastStudiedUnit !== u.id) {
      state.lastStudiedUnit = u.id;
      saveState();
    }
    const prev = window.AP_SYLLABUS[idx - 1];
    const next = window.AP_SYLLABUS[idx + 1];
    const done = state.completedUnits.includes(u.id);
    const bookmarked = state.bookmarks.units.includes(u.id);
    const codingProb = window.AP_CODING_PROBLEMS.find(p => p.unitId === u.id);

    return renderShell("learn", `
      <header class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div class="flex items-center gap-2">
          <a href="#/syllabus" class="px-3 py-1.5 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container font-label text-label-sm">All Units</a>
          <span class="px-3 py-1 rounded-full bg-${u.badgeColor} text-on-${u.badgeColor} border border-light-outline font-label text-label-sm">Unit ${u.number} / ${window.AP_SYLLABUS.length}</span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button data-action="bookmark-unit" data-id="${u.id}" type="button" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline font-label text-label-sm ${bookmarked ? "bg-pastel-yellow text-on-pastel-yellow" : "bg-light-surface-bright dark:bg-dark-surface-container"}">
            <i data-lucide="bookmark" class="w-3.5 h-3.5"></i> ${bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <button data-action="quick-note-unit" data-id="${u.id}" type="button" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container font-label text-label-sm">
            <i data-lucide="notebook-pen" class="w-3.5 h-3.5"></i> Add Note
          </button>
          <button data-action="toggle-complete-unit" data-id="${u.id}" type="button" class="px-4 py-1.5 rounded-full border border-light-outline font-label text-label-sm ${done ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-primary text-light-on-primary"}">
            ${done ? "✓ Completed" : "Mark Complete"}
          </button>
        </div>
      </header>

      <div class="flex flex-col gap-gutter-lg max-w-4xl">
        <div>
          <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">${esc(u.title)}</h1>
          <p class="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">${esc(u.summary)}</p>
          <div class="flex flex-wrap gap-1.5 mt-3">
            ${u.subtopics.map((s, i) => `<a href="javascript:void(0)" onclick="document.getElementById('sub-${u.id}-${i}')?.scrollIntoView({behavior:'smooth'})" class="px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm hover:bg-pastel-yellow hover:text-on-pastel-yellow">${esc(s.title)}</a>`).join("")}
          </div>
        </div>

        ${u.subtopics.map((s, i) => `
          <section id="sub-${u.id}-${i}" class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h2 class="font-headline text-headline-md">${esc(s.title)}</h2>
            <div class="text-body-lg leading-relaxed whitespace-pre-line">${formatNoteText(s.explanation)}</div>
            ${s.table ? `
              <div class="overflow-x-auto rounded-md border border-light-outline">
                <table class="w-full text-left border-collapse text-body-md">
                  <thead>
                    <tr class="bg-pastel-lavender/60 text-on-pastel-lavender border-b border-light-outline">
                      ${s.table.headers.map(h => `<th class="px-3 py-2 font-title text-label-lg">${esc(h)}</th>`).join("")}
                    </tr>
                  </thead>
                  <tbody>
                    ${s.table.rows.map((row, ri) => `
                      <tr class="${ri % 2 === 1 ? "bg-light-surface-container-low dark:bg-dark-surface-container" : ""} border-b border-light-outline-variant last:border-none">
                        ${row.map(cell => `<td class="px-3 py-2 align-top">${formatNoteText(cell)}</td>`).join("")}
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            ` : ""}
            ${s.code ? `<pre class="p-gutter-md rounded-md bg-dark-surface text-dark-on-surface font-code text-code-md overflow-x-auto border border-light-outline"><code>${esc(s.code)}</code></pre>` : ""}
            ${s.pitfall ? `
              <div class="p-3.5 rounded-md bg-pastel-yellow/60 text-on-pastel-yellow border border-light-outline flex items-start gap-2.5">
                <i data-lucide="alert-triangle" class="w-4 h-4 mt-0.5 flex-shrink-0"></i>
                <p class="text-body-md"><strong>Exam Pitfall:</strong> ${formatNoteText(s.pitfall)}</p>
              </div>
            ` : ""}
          </section>
        `).join("")}

        <!-- Quick Self-Check -->
        <section class="bg-pastel-lavender/40 dark:bg-dark-surface-container border border-light-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
          <h3 class="font-title text-title-lg flex items-center gap-2"><i data-lucide="help-circle" class="w-5 h-5"></i> Quick Self-Check</h3>
          ${u.selfCheck.map(item => `
            <details class="p-3 rounded-md bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline">
              <summary class="font-label text-label-lg cursor-pointer">${esc(item.q)}</summary>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 pt-2 border-t border-light-outline-variant">${esc(item.a)}</p>
            </details>
          `).join("")}
        </section>

        <!-- Ask ByteCat AI Tutor (Groq) -->
        <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg shadow-[0_4px_0_#1C1B1C] flex flex-col gap-gutter-md">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-title text-title-lg flex items-center gap-2">
              <span class="w-7 h-7 rounded-full bg-pastel-yellow border border-light-outline flex items-center justify-center"><i data-lucide="sparkles" class="w-4 h-4 text-on-pastel-yellow"></i></span>
              Ask ByteCat AI Tutor (Groq)
            </h3>
            <span class="px-2.5 py-0.5 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline font-label text-label-sm">Unit ${u.number} Context</span>
          </div>

          <div class="flex flex-wrap gap-1.5">
            ${["Explain this simpler", "Give me an exam trick question", "Summarize key pitfalls"].map(p => `
              <button data-action="quick-ask-ai" data-unit="${u.id}" data-prompt="${esc(p)}" type="button" class="px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant font-label text-label-sm hover:bg-pastel-yellow hover:text-on-pastel-yellow">${esc(p)}</button>
            `).join("")}
          </div>

          ${(aiChatHistory[u.id] && aiChatHistory[u.id].length) ? `
            <div class="flex flex-col gap-2.5 max-h-80 overflow-y-auto p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant">
              ${aiChatHistory[u.id].map(m => `
                <div class="p-3 rounded-md border border-light-outline ${m.role === "user" ? "bg-pastel-blue/50 text-on-pastel-blue self-end max-w-[85%]" : "bg-light-surface-bright dark:bg-dark-surface-container-low self-start max-w-[95%]"}">
                  <span class="font-label text-label-sm block mb-1 opacity-75">${m.role === "user" ? "You" : "ByteCat AI"}</span>
                  <div class="text-body-md whitespace-pre-wrap">${esc(m.content)}</div>
                </div>
              `).join("")}
            </div>
          ` : `<p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Stuck on a concept in <strong>${esc(u.shortTitle)}</strong>? Ask any doubt right here without leaving your notes.</p>`}

          <form id="ai-tutor-form" data-unit="${u.id}" class="flex gap-2">
            <input name="question" required ${aiLoading.chat ? "disabled" : ""} placeholder="Ask a question about ${esc(u.shortTitle)}..." class="flex-1 rounded-full border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-4 py-2 text-body-md" />
            <button type="submit" ${aiLoading.chat ? "disabled" : ""} class="px-5 py-2 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg disabled:opacity-50">
              ${aiLoading.chat ? "Thinking..." : "Ask AI"}
            </button>
          </form>
        </section>

        <!-- Practice CTA & Prev/Next -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div class="flex items-center gap-2">
            ${prev ? `<a href="#/learn/${prev.id}" class="px-4 py-2 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container font-label text-label-lg">← Unit ${prev.number}</a>` : ""}
            ${next ? `<a href="#/learn/${next.id}" class="px-4 py-2 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container font-label text-label-lg">Unit ${next.number} →</a>` : ""}
          </div>
          <div class="flex items-center gap-2">
            <button data-action="start-unit-quiz" data-id="${u.id}" type="button" class="px-5 py-2 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline font-label text-label-lg">Quiz This Unit</button>
            ${codingProb ? `<a href="#/coding/${codingProb.id}" class="px-5 py-2 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline font-label text-label-lg">Solve Coding Lab</a>` : ""}
          </div>
        </div>
      </div>
    `);
  }

  // ---------- 6. CODING PRACTICE (with live JS test runner!) ----------
  function renderCoding(paramId) {
    if (paramId && window.AP_CODING_PROBLEMS.some(p => p.id === paramId)) {
      codingState.problemId = paramId;
    }
    const prob = window.AP_CODING_PROBLEMS.find(p => p.id === codingState.problemId) || window.AP_CODING_PROBLEMS[0];
    const filteredList = window.AP_CODING_PROBLEMS.filter(p => codingState.filterDiff === "All" || p.difficulty === codingState.filterDiff);
    const code = state.codeDrafts[prob.id] ?? prob.starterCode;
    const isSolved = state.solvedProblems.includes(prob.id);
    const bookmarked = state.bookmarks.problems.includes(prob.id);
    const subs = state.submissions[prob.id] || [];

    const diffBadge = prob.difficulty === "Easy" ? "bg-pastel-mint text-on-pastel-mint" : prob.difficulty === "Medium" ? "bg-pastel-yellow text-on-pastel-yellow" : "bg-pastel-lavender text-on-pastel-lavender";

    return `
      <div class="min-h-screen flex flex-col">
        <header class="bg-light-surface-bright dark:bg-dark-surface-container-low border-b border-light-outline px-gutter-md md:px-gutter-lg py-2.5 flex flex-wrap items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <a href="#/dashboard" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline font-label text-label-sm hover:bg-pastel-yellow">
              <i data-lucide="arrow-left" class="w-4 h-4"></i> Dashboard
            </a>
            <select id="coding-problem-select" class="rounded-full bg-light-surface-bright dark:bg-dark-surface-container border border-light-outline font-label text-label-sm px-3 py-1.5">
              ${filteredList.map(p => `<option value="${p.id}" ${p.id === prob.id ? "selected" : ""}>#${p.number}. ${esc(p.title)} (${p.difficulty}) ${state.solvedProblems.includes(p.id) ? "✓" : ""}</option>`).join("")}
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${["All", "Easy", "Medium", "Hard"].map(d => `
              <button data-action="filter-coding-diff" data-diff="${d}" type="button" class="px-2.5 py-1 rounded-full border border-light-outline font-label text-label-sm ${codingState.filterDiff === d ? "bg-light-primary text-light-on-primary" : "bg-light-surface-container dark:bg-dark-surface-container"}">${d}</button>
            `).join("")}
            <span class="px-3 py-1 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline font-label text-label-sm">Solved: ${state.solvedProblems.length}/${window.AP_CODING_PROBLEMS.length}</span>
          </div>
        </header>

        <main class="flex-1 grid grid-cols-1 lg:grid-cols-12">
          <!-- Left Panel -->
          <section class="lg:col-span-5 bg-light-surface-bright dark:bg-dark-surface-container-low border-r border-light-outline p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-col gap-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2.5 py-0.5 rounded-full ${diffBadge} border border-light-outline font-label text-label-sm">${prob.difficulty}</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-pastel-blue text-on-pastel-blue border border-light-outline font-label text-label-sm">${esc(prob.topicLabel)}</span>
                  <span class="px-2.5 py-0.5 rounded-full ${isSolved ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-surface-container"} border border-light-outline-variant font-label text-label-sm">${isSolved ? "Solved ✓" : "Unsolved"}</span>
                </div>
                <h1 class="font-headline text-headline-md">#${prob.number}. ${esc(prob.title)}</h1>
              </div>
              <button data-action="bookmark-problem" data-id="${prob.id}" type="button" class="w-9 h-9 rounded-full border border-light-outline ${bookmarked ? "bg-pastel-yellow text-on-pastel-yellow" : "bg-light-surface-container"} flex items-center justify-center flex-shrink-0">
                <i data-lucide="bookmark" class="w-4 h-4"></i>
              </button>
            </div>

            <div class="flex items-center gap-2 border-b border-light-outline-variant pb-2">
              <button data-action="coding-tab" data-tab="description" type="button" class="px-3 py-1 rounded-full font-label text-label-sm ${codingState.tab === "description" ? "bg-light-primary text-light-on-primary" : "text-light-on-surface-variant"}">Description</button>
              <button data-action="coding-tab" data-tab="submissions" type="button" class="px-3 py-1 rounded-full font-label text-label-sm ${codingState.tab === "submissions" ? "bg-light-primary text-light-on-primary" : "text-light-on-surface-variant"}">Submissions (${subs.length})</button>
            </div>

            ${codingState.tab === "description" ? `
              <p class="text-body-md leading-relaxed whitespace-pre-line">${esc(prob.description)}</p>
              <div class="flex flex-col gap-2">
                ${prob.examples.map((ex, i) => `
                  <div class="p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant font-code text-code-md">
                    <span class="text-light-on-surface-variant block text-label-sm mb-1">Example ${i + 1}</span>
                    Input: ${esc(ex.input)}<br/>Output: ${esc(ex.output)}
                  </div>
                `).join("")}
              </div>
              <div>
                <h2 class="font-title text-title-md mb-1">Constraints</h2>
                <ul class="list-disc list-inside font-code text-code-md text-light-on-surface-variant">
                  ${prob.constraints.map(c => `<li>${esc(c)}</li>`).join("")}
                </ul>
              </div>
              <details class="p-3 rounded-md bg-pastel-mint/40 border border-light-outline">
                <summary class="font-label text-label-lg cursor-pointer">Show ByteCat hint</summary>
                <p class="text-body-md mt-2">${esc(prob.hint)}</p>
              </details>
            ` : `
              <div class="flex flex-col gap-2">
                ${subs.length === 0 ? `<p class="text-body-md text-light-on-surface-variant">No submissions yet. Click Submit to test &amp; record your solution!</p>` :
                  subs.slice().reverse().map(s => `
                    <div class="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between">
                      <span class="font-label text-label-lg ${s.passed ? "text-success" : "text-light-error"}">${s.passed ? "✓ Accepted" : "✗ Failed"} (${s.count})</span>
                      <span class="font-code text-label-sm text-light-on-surface-variant">${new Date(s.at).toLocaleTimeString()}</span>
                    </div>
                  `).join("")}
              </div>
            `}
          </section>

          <!-- Right Panel: Dark Code Editor -->
          <section class="lg:col-span-7 bg-dark-surface text-dark-on-surface flex flex-col justify-between min-h-[600px]">
            <div class="px-gutter-md py-2.5 bg-dark-surface-container-low border-b border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
              <span class="px-3 py-1 rounded-full bg-dark-surface-container-high border border-dark-outline font-code text-label-sm">Node.js (JS)</span>
              <div class="flex items-center gap-2">
                <button data-action="show-solution" type="button" class="px-3 py-1.5 rounded-full border border-dark-outline text-dark-on-surface font-label text-label-sm hover:bg-dark-surface-container-high">Solution</button>
                <button data-action="reset-code" type="button" class="px-3 py-1.5 rounded-full border border-dark-outline text-dark-on-surface font-label text-label-sm hover:bg-dark-surface-container-high">Reset</button>
                <button data-action="run-code" type="button" class="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline font-label text-label-sm">
                  <i data-lucide="play" class="w-3.5 h-3.5"></i> Run Code
                </button>
                <button data-action="submit-code" type="button" class="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline font-label text-label-sm">
                  <i data-lucide="send" class="w-3.5 h-3.5"></i> Submit
                </button>
              </div>
            </div>

            <textarea id="code-editor" spellcheck="false" class="code-editor flex-1 w-full bg-dark-surface text-dark-on-surface font-code text-code-md p-gutter-md border-none focus:ring-0 resize-none leading-relaxed">${esc(code)}</textarea>

            <div class="bg-dark-surface-container-lowest border-t border-dark-outline-variant p-gutter-md flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <span class="font-label text-label-sm">Test Results (${prob.tests.length} cases)</span>
                ${codingState.testResults ? `
                  <span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${codingState.testResults.allPassed ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-error text-light-on-error"}">
                    ${codingState.testResults.passedCount} / ${codingState.testResults.results.length} Passed
                  </span>
                ` : `<span class="font-label text-label-sm text-dark-on-surface-variant">Click Run Code to execute tests</span>`}
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 font-code text-code-md">
                ${(codingState.testResults ? codingState.testResults.results : prob.tests.map(t => ({ label: t.label, status: "pending" }))).map((r, i) => `
                  <div class="p-2.5 rounded-sm bg-dark-surface-container-low border ${r.status === "pass" ? "border-dark-tertiary" : r.status === "fail" ? "border-dark-error" : "border-dark-outline-variant"}">
                    <span class="block text-label-sm ${r.status === "pass" ? "text-dark-tertiary" : r.status === "fail" ? "text-dark-error" : "text-dark-on-surface-variant"}">
                      Case ${i + 1}: ${r.status === "pass" ? "Passed" : r.status === "fail" ? "Failed" : "Pending"}
                    </span>
                    <span class="text-dark-on-surface-variant text-label-sm">${esc(r.error || r.label)}</span>
                  </div>
                `).join("")}
              </div>
            </div>
          </section>
        </main>
      </div>
    `;
  }

  // ---------- 7. QUIZ CONFIGURATION ----------
  function renderQuizConfig() {
    return renderShell("quiz-config", `
      <header>
        <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">Quiz Configuration</h1>
        <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Customize a focused quiz by syllabus unit, difficulty, and question count.</p>
      </header>

      <form id="quiz-config-form" class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg shadow-[0_4px_0_#1C1B1C] flex flex-col gap-gutter-lg">
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="font-title text-title-md">Select Syllabus Units</label>
            <div class="flex gap-2">
              <button data-action="select-all-units" type="button" class="text-label-sm underline">Select All</button>
              <button data-action="clear-all-units" type="button" class="text-label-sm underline">Clear</button>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            ${window.AP_SYLLABUS.map(u => `
              <label class="flex items-center gap-2 p-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container cursor-pointer">
                <input type="checkbox" name="unit" value="${u.id}" checked class="rounded text-light-primary" />
                <span class="font-label text-label-sm">${u.number}. ${esc(u.shortTitle)}</span>
              </label>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div>
            <label class="font-title text-title-md block mb-1.5">Difficulty</label>
            <select name="difficulty" class="w-full rounded-md border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container">
              <option value="All">Mixed (All)</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <div>
            <label class="font-title text-title-md block mb-1.5">Questions</label>
            <select name="count" class="w-full rounded-md border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container">
              <option value="5">5 Questions</option>
              <option value="10" selected>10 Questions</option>
              <option value="15">15 Questions</option>
              <option value="20">20 Questions</option>
            </select>
          </div>
          <div>
            <label class="font-title text-title-md block mb-1.5">Timer</label>
            <select name="timed" class="w-full rounded-md border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container">
              <option value="true" selected>Timed (1.5 min / Q)</option>
              <option value="false">Untimed Practice</option>
            </select>
          </div>
        </div>

        <div class="flex flex-wrap justify-end gap-3">
          <a href="#/mock-exam" class="px-5 py-2.5 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline font-label text-label-lg">Full 25-Q Mock Exam</a>
          <button data-action="generate-ai-quiz" type="button" ${aiLoading.quiz ? "disabled" : ""} class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline shadow-[0_3px_0_#1C1B1C] font-label text-label-lg disabled:opacity-50">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>${aiLoading.quiz ? "Generating AI Quiz..." : "Generate Fresh AI Quiz (Groq)"}</span>
          </button>
          <button type="submit" class="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary border border-light-outline shadow-[0_3px_0_#1C1B1C] font-label text-label-lg">Start Bank Quiz →</button>
        </div>
      </form>
    `);
  }

  // ---------- 8 & 9. ACTIVE QUIZ & MOCK EXAM ----------
  function startQuizSession({ mode, title, questions, durationSec }) {
    stopQuizTimer();
    activeQuiz = {
      mode,
      title,
      questions,
      answers: {},
      flagged: {},
      currentIdx: 0,
      startTime: Date.now(),
      durationSec,
      remainingSec: durationSec,
      timerId: null
    };
    if (durationSec > 0) {
      activeQuiz.timerId = setInterval(() => {
        if (!activeQuiz) return;
        activeQuiz.remainingSec--;
        const el = document.getElementById("quiz-timer-display");
        if (el) el.textContent = formatTime(activeQuiz.remainingSec);
        if (activeQuiz.remainingSec <= 0) {
          submitActiveQuiz();
        }
      }, 1000);
    }
    navigate(mode === "mock" ? "#/mock-exam" : "#/quiz");
  }

  function stopQuizTimer() {
    if (activeQuiz && activeQuiz.timerId) {
      clearInterval(activeQuiz.timerId);
      activeQuiz.timerId = null;
    }
  }

  function formatTime(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function submitActiveQuiz() {
    if (!activeQuiz) return;
    stopQuizTimer();
    const qs = activeQuiz.questions;
    let correct = 0;
    qs.forEach((q, i) => {
      if (activeQuiz.answers[i] === q.correctIndex) correct++;
    });
    const elapsed = Math.round((Date.now() - activeQuiz.startTime) / 1000);
    const result = {
      mode: activeQuiz.mode,
      title: activeQuiz.title,
      questions: qs,
      answers: { ...activeQuiz.answers },
      correct,
      total: qs.length,
      pct: Math.round((correct / qs.length) * 100),
      elapsedSec: elapsed,
      at: new Date().toISOString()
    };
    lastResult = result;
    if (activeQuiz.mode === "mock") {
      state.examHistory.push({ title: result.title, correct, total: result.total, pct: result.pct, at: result.at });
      activeQuiz = null;
      saveState();
      navigate("#/exam-results");
    } else {
      state.quizHistory.push({ title: result.title, correct, total: result.total, pct: result.pct, at: result.at });
      activeQuiz = null;
      saveState();
      navigate("#/quiz-results");
    }
  }

  function renderActiveQuizView(isMock) {
    if (!activeQuiz) {
      if (isMock) {
        // Auto-start 25-Q Mock Exam across all 14 units
        const shuffled = [...window.AP_QUIZZES].sort(() => Math.random() - 0.5).slice(0, 25);
        startQuizSession({ mode: "mock", title: "AP Full Mock Examination (25 Questions)", questions: shuffled, durationSec: 30 * 60 });
        return "";
      }
      navigate("#/quiz-config");
      return "";
    }

    const q = activeQuiz.questions[activeQuiz.currentIdx];
    const unit = window.AP_SYLLABUS.find(u => u.id === q.unitId);
    const pct = Math.round(((activeQuiz.currentIdx + 1) / activeQuiz.questions.length) * 100);
    const answeredCount = Object.keys(activeQuiz.answers).length;
    const flaggedCount = Object.values(activeQuiz.flagged).filter(Boolean).length;
    const letters = ["A", "B", "C", "D"];

    return `
      <div class="min-h-screen flex flex-col">
        <header class="bg-light-surface-bright dark:bg-dark-surface-container-low border-b border-light-outline px-gutter-md md:px-gutter-xl py-3 flex flex-wrap items-center justify-between gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <button data-action="exit-quiz" type="button" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline font-label text-label-sm">
              <i data-lucide="x" class="w-4 h-4"></i> Exit
            </button>
            <span class="font-title text-title-md">${esc(activeQuiz.title)}</span>
          </div>
          <div class="flex items-center gap-gutter-md">
            ${activeQuiz.durationSec > 0 ? `
              <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline font-code text-code-md tabular-nums">
                <i data-lucide="timer" class="w-4 h-4"></i>
                <span id="quiz-timer-display">${formatTime(activeQuiz.remainingSec)}</span>
              </span>
            ` : ""}
            <button data-action="submit-quiz" type="button" class="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">
              Submit ${isMock ? "Exam" : "Quiz"}
            </button>
          </div>
        </header>

        <main class="max-w-6xl w-full mx-auto p-gutter-md md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section class="lg:col-span-8 bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg shadow-[0_4px_0_#1C1B1C] flex flex-col gap-gutter-lg">
            <div class="flex items-center justify-between gap-2">
              <span class="font-label text-label-lg tabular-nums">Question ${activeQuiz.currentIdx + 1} of ${activeQuiz.questions.length}</span>
              <span class="px-3 py-1 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline font-label text-label-sm">Unit ${unit?.number || ""}: ${esc(q.topic)}</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-light-surface-container border border-light-outline overflow-hidden">
              <div class="h-full bg-pastel-mint border-r border-light-outline" style="width: ${pct}%;"></div>
            </div>
            <div class="flex flex-col gap-gutter-md">
              <h1 class="font-title text-title-lg">${esc(q.question)}</h1>
              ${q.code ? `<pre class="p-gutter-md rounded-md bg-dark-surface text-dark-on-surface font-code text-code-md overflow-x-auto"><code>${esc(q.code)}</code></pre>` : ""}
            </div>
            <div class="flex flex-col gap-2.5">
              ${q.options.map((opt, oi) => {
                const selected = activeQuiz.answers[activeQuiz.currentIdx] === oi;
                return `
                  <button data-action="select-quiz-opt" data-opt="${oi}" type="button" class="text-left p-gutter-md rounded-md border border-light-outline font-body text-body-lg flex items-center gap-gutter-sm transition-colors ${selected ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-pastel-lavender hover:text-on-pastel-lavender"}">
                    <span class="w-7 h-7 rounded-full border border-light-outline bg-light-surface-bright text-light-on-surface flex items-center justify-center font-label text-label-sm flex-shrink-0">${letters[oi]}</span>
                    <span>${esc(opt)}</span>
                  </button>
                `;
              }).join("")}
            </div>
            <footer class="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <button data-action="flag-quiz-q" type="button" class="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-light-outline font-label text-label-lg ${activeQuiz.flagged[activeQuiz.currentIdx] ? "bg-pastel-yellow text-on-pastel-yellow" : "bg-light-surface-container"}">
                <i data-lucide="flag" class="w-4 h-4"></i> ${activeQuiz.flagged[activeQuiz.currentIdx] ? "Flagged" : "Mark for Review"}
              </button>
              <div class="flex items-center gap-2">
                <button data-action="prev-quiz-q" type="button" ${activeQuiz.currentIdx === 0 ? "disabled" : ""} class="px-4 py-2 rounded-full bg-light-surface-bright dark:bg-dark-surface-container border border-light-outline font-label text-label-lg disabled:opacity-40">Previous</button>
                ${activeQuiz.currentIdx < activeQuiz.questions.length - 1
                  ? `<button data-action="next-quiz-q" type="button" class="px-5 py-2 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">Next</button>`
                  : `<button data-action="submit-quiz" type="button" class="px-5 py-2 rounded-full bg-pastel-mint text-on-pastel-mint border border-light-outline font-label text-label-lg">Finish &amp; Submit</button>`}
              </div>
            </footer>
          </section>

          <aside class="lg:col-span-4 bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h2 class="font-title text-title-lg">Question Palette</h2>
            <div class="grid grid-cols-5 gap-1.5">
              ${activeQuiz.questions.map((_, i) => {
                const isCur = i === activeQuiz.currentIdx;
                const isFlag = activeQuiz.flagged[i];
                const isAns = activeQuiz.answers[i] !== undefined;
                const cls = isCur ? "bg-light-primary text-light-on-primary" : isFlag ? "bg-pastel-yellow text-on-pastel-yellow" : isAns ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-surface-container-low dark:bg-dark-surface-container";
                return `<button data-action="jump-quiz-q" data-idx="${i}" type="button" class="h-10 rounded-md border border-light-outline font-label text-label-lg tabular-nums ${cls}">${i + 1}</button>`;
              }).join("")}
            </div>
            <div class="flex flex-col gap-1 pt-2 border-t border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
              <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-sm bg-pastel-mint border border-light-outline"></span> Answered (${answeredCount})</div>
              <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-sm bg-pastel-yellow border border-light-outline"></span> Marked for Review (${flaggedCount})</div>
              <div class="flex items-center gap-2"><span class="w-3 h-3 rounded-sm bg-light-primary border border-light-outline"></span> Current</div>
            </div>
          </aside>
        </main>
      </div>
    `;
  }

  // ---------- 10. QUIZ & EXAM RESULTS ----------
  function renderResults(isExam) {
    if (!lastResult) {
      navigate("#/dashboard");
      return "";
    }
    const r = lastResult;
    const wrongCount = r.total - r.correct;
    // Unit-wise breakdown
    const byUnit = {};
    r.questions.forEach((q, i) => {
      if (!byUnit[q.unitId]) byUnit[q.unitId] = { total: 0, correct: 0 };
      byUnit[q.unitId].total++;
      if (r.answers[i] === q.correctIndex) byUnit[q.unitId].correct++;
    });

    return renderShell(isExam ? "mock-exam" : "quiz-config", `
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="px-3 py-1 rounded-full ${r.pct >= 70 ? "bg-pastel-mint text-on-pastel-mint" : "bg-pastel-yellow text-on-pastel-yellow"} border border-light-outline font-label text-label-sm">${isExam ? "Mock Exam Complete" : "Quiz Complete"}</span>
          <h1 class="font-headline text-headline-lg mt-2">${esc(r.title)}</h1>
        </div>
        <div class="flex gap-2">
          ${wrongCount > 0 ? `<button data-action="retry-wrong" type="button" class="px-4 py-2 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline font-label text-label-lg">Retry ${wrongCount} Incorrect</button>` : ""}
          <a href="${isExam ? "#/mock-exam" : "#/quiz-config"}" class="px-5 py-2 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">New ${isExam ? "Mock Exam" : "Quiz"}</a>
        </div>
      </header>

      <section class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <div class="p-gutter-lg rounded-lg bg-pastel-mint text-on-pastel-mint border border-light-outline shadow-[0_4px_0_#1C1B1C]">
          <span class="font-label text-label-sm block">Final Score</span>
          <span class="font-headline text-display-lg-mobile">${r.pct}%</span>
          <span class="font-body text-body-md block">${r.correct} of ${r.total} correct</span>
        </div>
        <div class="p-gutter-lg rounded-lg bg-pastel-lavender text-on-pastel-lavender border border-light-outline shadow-[0_4px_0_#1C1B1C]">
          <span class="font-label text-label-sm block">Time Taken</span>
          <span class="font-headline text-display-lg-mobile">${formatTime(r.elapsedSec)}</span>
          <span class="font-body text-body-md block">${Math.round(r.elapsedSec / r.total)}s avg / question</span>
        </div>
        <div class="p-gutter-lg rounded-lg bg-pastel-blue text-on-pastel-blue border border-light-outline shadow-[0_4px_0_#1C1B1C]">
          <span class="font-label text-label-sm block">Exam Readiness</span>
          <span class="font-headline text-display-lg-mobile">${r.pct >= 85 ? "Ready!" : r.pct >= 65 ? "Good" : "Revise"}</span>
          <span class="font-body text-body-md block">${r.pct >= 85 ? "Strong grasp across units" : "Review missed explanations below"}</span>
        </div>
      </section>

      <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg">
        <h2 class="font-title text-title-lg mb-3">Unit Breakdown</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          ${Object.entries(byUnit).map(([uid, stats]) => {
            const u = window.AP_SYLLABUS.find(x => x.id === uid);
            return `<div class="p-3 rounded-md border border-light-outline-variant flex items-center justify-between">
              <span class="font-label text-label-sm">${u ? `U${u.number}. ${esc(u.shortTitle)}` : uid}</span>
              <span class="font-code text-label-sm font-bold">${stats.correct}/${stats.total}</span>
            </div>`;
          }).join("")}
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-title text-title-lg">Answer Review &amp; Explanations</h2>
        ${r.questions.map((q, i) => {
          const userAns = r.answers[i];
          const isOk = userAns === q.correctIndex;
          return `
            <article class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-md flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <span class="font-label text-label-sm">Q${i + 1} · ${esc(q.topic)}</span>
                <span class="px-2.5 py-0.5 rounded-full font-label text-label-sm border border-light-outline ${isOk ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-error-container text-light-on-error-container"}">${isOk ? "✓ Correct" : "✗ Incorrect"}</span>
              </div>
              <p class="font-title text-title-md">${esc(q.question)}</p>
              ${q.code ? `<pre class="p-3 rounded-md bg-dark-surface text-dark-on-surface font-code text-code-md overflow-x-auto"><code>${esc(q.code)}</code></pre>` : ""}
              <p class="text-body-md"><strong>Your answer:</strong> ${userAns !== undefined ? esc(q.options[userAns]) : "<em>Unanswered</em>"} | <strong>Correct:</strong> ${esc(q.options[q.correctIndex])}</p>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container p-2.5 rounded-md">${esc(q.explanation)}</p>
            </article>
          `;
        }).join("")}
      </section>
    `);
  }

  // ---------- 11. FLASHCARDS ----------
  function renderFlashcards() {
    const cards = window.AP_FLASHCARDS.filter(c => flashcardState.filterUnit === "all" || c.unitId === flashcardState.filterUnit);
    if (flashcardState.idx >= cards.length) flashcardState.idx = 0;
    const card = cards[flashcardState.idx];
    const unit = window.AP_SYLLABUS.find(u => u.id === card?.unitId);
    const status = state.flashcardStatus[card?.id];

    return renderShell("flashcards", `
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">Rapid Revision Flashcards</h1>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Click card (or press Space) to flip. Use ← / → arrows to navigate.</p>
        </div>
        <select id="flashcard-unit-filter" class="rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container px-4 py-2 font-label text-label-lg">
          <option value="all" ${flashcardState.filterUnit === "all" ? "selected" : ""}>All 14 Units (${window.AP_FLASHCARDS.length})</option>
          ${window.AP_SYLLABUS.map(u => `<option value="${u.id}" ${flashcardState.filterUnit === u.id ? "selected" : ""}>Unit ${u.number}: ${esc(u.shortTitle)}</option>`).join("")}
        </select>
      </header>

      ${card ? `
        <div class="max-w-2xl mx-auto w-full flex flex-col gap-gutter-lg py-4">
          <div class="flex items-center justify-between font-label text-label-lg">
            <span>Card ${flashcardState.idx + 1} of ${cards.length}</span>
            <span class="px-3 py-1 rounded-full bg-pastel-lavender text-on-pastel-lavender border border-light-outline text-label-sm">Unit ${unit?.number}: ${esc(card.tag)}</span>
          </div>

          <div data-action="flip-card" class="cursor-pointer perspective-[1000px] h-72 w-full">
            <div class="flashcard-inner relative w-full h-full ${flashcardState.flipped ? "flashcard-flipped" : ""}">
              <div class="flashcard-face absolute inset-0 bg-light-surface-bright dark:bg-dark-surface-container-low border-2 border-light-outline rounded-xl shadow-[0_6px_0_#1C1B1C] p-8 flex flex-col items-center justify-center text-center gap-3">
                <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">Question / Concept</span>
                <h2 class="font-headline text-headline-md">${esc(card.front)}</h2>
                <span class="font-label text-label-sm text-light-on-surface-variant mt-2">Click to reveal answer</span>
              </div>
              <div class="flashcard-face flashcard-back absolute inset-0 bg-pastel-mint text-on-pastel-mint border-2 border-light-outline rounded-xl shadow-[0_6px_0_#1C1B1C] p-8 flex flex-col items-center justify-center text-center gap-3">
                <span class="font-label text-label-sm uppercase tracking-wider">Answer</span>
                <p class="font-body text-title-lg leading-relaxed">${esc(card.back)}</p>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex gap-2">
              <button data-action="prev-card" type="button" class="px-4 py-2 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container font-label text-label-lg">← Prev</button>
              <button data-action="next-card" type="button" class="px-4 py-2 rounded-full border border-light-outline bg-light-surface-bright dark:bg-dark-surface-container font-label text-label-lg">Next →</button>
            </div>
            <div class="flex gap-2">
              <button data-action="mark-card" data-id="${card.id}" data-status="learning" type="button" class="px-4 py-2 rounded-full border border-light-outline font-label text-label-lg ${status === "learning" ? "bg-pastel-yellow text-on-pastel-yellow" : "bg-light-surface-container"}">Still Learning</button>
              <button data-action="mark-card" data-id="${card.id}" data-status="mastered" type="button" class="px-5 py-2 rounded-full border border-light-outline font-label text-label-lg ${status === "mastered" ? "bg-pastel-mint text-on-pastel-mint" : "bg-light-primary text-light-on-primary"}">✓ Mastered</button>
            </div>
          </div>
        </div>
      ` : ""}
    `);
  }

  // ---------- 12. NOTES & BOOKMARKS ----------
  function renderNotes() {
    const bookmarkedUnits = window.AP_SYLLABUS.filter(u => state.bookmarks.units.includes(u.id));
    const bookmarkedProbs = window.AP_CODING_PROBLEMS.filter(p => state.bookmarks.problems.includes(p.id));

    return renderShell("notes", `
      <header>
        <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">Notes &amp; Bookmarks</h1>
        <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Your personal cheat-sheet notes and bookmarked units/problems for quick review.</p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section class="lg:col-span-7 flex flex-col gap-gutter-md">
          <form id="add-note-form" class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg shadow-[0_4px_0_#1C1B1C] flex flex-col gap-3">
            <h2 class="font-title text-title-lg">Add Revision Note</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input name="title" required placeholder="Note title (e.g. Cookie SameSite)" class="rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2" />
              <select name="unitId" class="rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2">
                ${window.AP_SYLLABUS.map(u => `<option value="${u.id}">Unit ${u.number}: ${esc(u.shortTitle)}</option>`).join("")}
              </select>
            </div>
            <textarea name="content" required rows="3" placeholder="Write key takeaway or formula..." class="rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2"></textarea>
            <button type="submit" class="self-end px-5 py-2 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">Save Note</button>
          </form>

          <div class="flex flex-col gap-3">
            ${state.notes.map(n => {
              const u = window.AP_SYLLABUS.find(x => x.id === n.unitId);
              return `
                <article class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-md flex flex-col gap-2">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded-full bg-pastel-yellow text-on-pastel-yellow border border-light-outline font-label text-label-sm">${u ? `Unit ${u.number}: ${esc(u.shortTitle)}` : "General"}</span>
                    <button data-action="delete-note" data-id="${n.id}" type="button" class="text-label-sm text-light-error hover:underline">Delete</button>
                  </div>
                  <h3 class="font-title text-title-md">${esc(n.title)}</h3>
                  <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-pre-line">${esc(n.content)}</p>
                </article>
              `;
            }).join("")}
          </div>
        </section>

        <aside class="lg:col-span-5 flex flex-col gap-gutter-md">
          <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg flex flex-col gap-3">
            <h2 class="font-title text-title-lg">Bookmarked Units (${bookmarkedUnits.length})</h2>
            ${bookmarkedUnits.length === 0 ? `<p class="text-body-md text-light-on-surface-variant">No bookmarked units yet.</p>` :
              bookmarkedUnits.map(u => `<a href="#/learn/${u.id}" class="p-3 rounded-md border border-light-outline bg-pastel-lavender/40 hover:bg-pastel-lavender flex items-center justify-between">
                <span class="font-label text-label-lg">Unit ${u.number}. ${esc(u.shortTitle)}</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>`).join("")}
          </section>

          <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg flex flex-col gap-3">
            <h2 class="font-title text-title-lg">Bookmarked Coding Labs (${bookmarkedProbs.length})</h2>
            ${bookmarkedProbs.length === 0 ? `<p class="text-body-md text-light-on-surface-variant">No bookmarked coding problems yet.</p>` :
              bookmarkedProbs.map(p => `<a href="#/coding/${p.id}" class="p-3 rounded-md border border-light-outline bg-pastel-mint/40 hover:bg-pastel-mint flex items-center justify-between">
                <span class="font-label text-label-lg">#${p.number}. ${esc(p.title)}</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>`).join("")}
          </section>
        </aside>
      </div>
    `);
  }

  // ---------- 13. PROGRESS ANALYTICS ----------
  function renderAnalytics() {
    const unitPct = Math.round((state.completedUnits.length / window.AP_SYLLABUS.length) * 100);
    const codePct = Math.round((state.solvedProblems.length / window.AP_CODING_PROBLEMS.length) * 100);
    const allAttempts = [...state.quizHistory, ...state.examHistory];
    const avgQuiz = allAttempts.length ? Math.round(allAttempts.reduce((a, b) => a + b.pct, 0) / allAttempts.length) : 0;
    const readiness = Math.round((unitPct * 0.4) + (codePct * 0.3) + (avgQuiz * 0.3));

    return renderShell("analytics", `
      <header>
        <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">Progress &amp; Analytics</h1>
        <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Track your readiness across all 14 AP syllabus units, quizzes, and coding labs.</p>
      </header>

      <div class="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md">
        <div class="p-gutter-lg rounded-lg bg-pastel-mint text-on-pastel-mint border border-light-outline shadow-[0_4px_0_#1C1B1C]">
          <span class="font-label text-label-sm block">Exam Readiness</span>
          <span class="font-headline text-display-lg-mobile">${readiness}%</span>
        </div>
        <div class="p-gutter-lg rounded-lg bg-pastel-lavender text-on-pastel-lavender border border-light-outline shadow-[0_4px_0_#1C1B1C]">
          <span class="font-label text-label-sm block">Syllabus Mastery</span>
          <span class="font-headline text-display-lg-mobile">${unitPct}%</span>
        </div>
        <div class="p-gutter-lg rounded-lg bg-pastel-yellow text-on-pastel-yellow border border-light-outline shadow-[0_4px_0_#1C1B1C]">
          <span class="font-label text-label-sm block">Avg Quiz Score</span>
          <span class="font-headline text-display-lg-mobile">${avgQuiz}%</span>
        </div>
        <div class="p-gutter-lg rounded-lg bg-pastel-blue text-on-pastel-blue border border-light-outline shadow-[0_4px_0_#1C1B1C]">
          <span class="font-label text-label-sm block">Coding Labs</span>
          <span class="font-headline text-display-lg-mobile">${state.solvedProblems.length}/${window.AP_CODING_PROBLEMS.length}</span>
        </div>
      </div>

      <section class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg flex flex-col gap-3">
        <h2 class="font-title text-title-lg">Recent Quiz &amp; Mock Exam History</h2>
        ${allAttempts.length === 0 ? `<p class="text-body-md text-light-on-surface-variant">Complete a quiz or mock exam to see your score history here.</p>` :
          allAttempts.slice().reverse().map(a => `
            <div class="p-3 rounded-md border border-light-outline-variant flex items-center justify-between">
              <div>
                <span class="font-title text-title-md block">${esc(a.title)}</span>
                <span class="font-label text-label-sm text-light-on-surface-variant">${new Date(a.at).toLocaleString()}</span>
              </div>
              <span class="px-3 py-1 rounded-full border border-light-outline font-label text-label-lg ${a.pct >= 70 ? "bg-pastel-mint text-on-pastel-mint" : "bg-pastel-yellow text-on-pastel-yellow"}">${a.correct}/${a.total} (${a.pct}%)</span>
            </div>
          `).join("")}
      </section>
    `);
  }

  // ---------- 14. SETTINGS & AUTH ----------
  function renderSettings() {
    return renderShell("settings", `
      <header>
        <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">Settings &amp; Profile</h1>
        <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Customize your study profile, exam date, theme, or reset local progress.</p>
      </header>
      <form id="settings-form" class="bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-lg shadow-[0_4px_0_#1C1B1C] max-w-xl flex flex-col gap-4">
        <div>
          <label class="font-label text-label-lg block mb-1">Your Name</label>
          <input name="name" value="${esc(state.profile.name)}" class="w-full rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2" />
        </div>
        <div>
          <label class="font-label text-label-lg block mb-1">Exam Date</label>
          <input name="examDate" type="date" value="${esc(state.profile.examDate)}" class="w-full rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2" />
        </div>
        <div>
          <label class="font-label text-label-lg block mb-1">Groq API Key (for AI Tutor &amp; AI Quiz)</label>
          <input name="groqApiKey" type="password" value="${esc(state.groqApiKey || "")}" placeholder="gsk_..." class="w-full rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 font-code text-code-md" />
        </div>
        <div class="flex items-center justify-between pt-2">
          <span class="font-label text-label-lg">Dark Mode</span>
          <button data-action="toggle-theme" type="button" class="px-4 py-1.5 rounded-full border border-light-outline bg-light-surface-container font-label text-label-sm">${state.darkMode ? "Enabled" : "Disabled"}</button>
        </div>
        <div class="flex items-center justify-between pt-4 border-t border-light-outline-variant">
          <button data-action="reset-progress" type="button" class="px-4 py-2 rounded-full border border-light-error text-light-error font-label text-label-lg">Reset All Progress</button>
          <button type="submit" class="px-6 py-2 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">Save Settings</button>
        </div>
      </form>
    `);
  }

  function renderAuth() {
    return `
      <div class="min-h-screen flex items-center justify-center p-4">
        <form id="auth-form" class="w-full max-w-md bg-light-surface-bright dark:bg-dark-surface-container-low border border-light-outline rounded-lg p-gutter-xl shadow-[0_6px_0_#1C1B1C] flex flex-col gap-4">
          <div class="flex items-center gap-2">
            <span class="w-9 h-9 rounded-full bg-pastel-yellow border border-light-outline flex items-center justify-center"><i data-lucide="cat" class="w-5 h-5 text-on-pastel-yellow"></i></span>
            <h1 class="font-headline text-headline-md">ByteCat AP Profile</h1>
          </div>
          <p class="text-body-md text-light-on-surface-variant">Set your name and exam date — all progress is saved locally in your browser.</p>
          <div>
            <label class="font-label text-label-lg block mb-1">Name</label>
            <input name="name" required value="${esc(state.profile.name)}" class="w-full rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2" />
          </div>
          <div>
            <label class="font-label text-label-lg block mb-1">Exam Date</label>
            <input name="examDate" type="date" required value="${esc(state.profile.examDate)}" class="w-full rounded-md border border-light-outline bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2" />
          </div>
          <button type="submit" class="w-full py-2.5 rounded-full bg-light-primary text-light-on-primary border border-light-outline font-label text-label-lg">Continue to Dashboard</button>
        </form>
      </div>
    `;
  }

  // ---------- GROQ AI INTEGRATION ----------
  async function callGroq(messages, { jsonMode = false, temperature = 0.4 } = {}) {
    const key = (state.groqApiKey || "").trim();
    if (!key) throw new Error("Groq API key is missing. Add it in Settings.");
    const body = {
      model: "openai/gpt-oss-20b",
      messages,
      temperature
    };
    if (jsonMode) body.response_format = { type: "json_object" };

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq API error (${res.status}): ${errText.slice(0, 140)}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  }

  async function handleAskAiTutor(unitId, question) {
    const u = window.AP_SYLLABUS.find(x => x.id === unitId);
    if (!u || !question.trim()) return;
    aiChatHistory[unitId] = aiChatHistory[unitId] || [];
    aiChatHistory[unitId].push({ role: "user", content: question.trim() });
    aiLoading.chat = true;
    render();

    try {
      const unitContext = `Unit ${u.number}: ${u.title}\nSummary: ${u.summary}\nSubtopics: ${u.subtopics.map(s => s.title + " - " + s.explanation.slice(0, 350)).join("\n")}`;
      const sys = {
        role: "system",
        content: `You are ByteCat AI, a concise, accurate Advance Programming exam tutor. Answer the student's question clearly with short code examples and exam pitfalls where helpful.\n\nCurrent Syllabus Context:\n${unitContext}`
      };
      const recent = aiChatHistory[unitId].slice(-6);
      const reply = await callGroq([sys, ...recent], { temperature: 0.4 });
      aiChatHistory[unitId].push({ role: "assistant", content: reply });
    } catch (err) {
      aiChatHistory[unitId].push({ role: "assistant", content: "Error: " + err.message });
      showToast(err.message, "error");
    } finally {
      aiLoading.chat = false;
      render();
    }
  }

  async function handleGenerateAiQuiz() {
    const form = document.getElementById("quiz-config-form");
    if (!form) return;
    const fd = new FormData(form);
    const selectedUnits = fd.getAll("unit");
    const diff = fd.get("difficulty") || "All";
    const count = Math.min(15, Number(fd.get("count") || 5));
    const timed = fd.get("timed") === "true";

    if (selectedUnits.length === 0) {
      showToast("Select at least one syllabus unit!", "error");
      return;
    }

    const unitList = window.AP_SYLLABUS.filter(u => selectedUnits.includes(u.id))
      .map(u => `${u.id} (Unit ${u.number}: ${u.title})`)
      .join(", ");

    aiLoading.quiz = true;
    render();

    try {
      const prompt = `Generate ${count} multiple-choice exam questions for an Advance Programming (Node.js, Express, REST/MVC, PostgreSQL/Prisma, Auth/Sessions/JWT, RBAC, OAuth2, WebSockets/Socket.IO) exam.
Units to cover: ${unitList}.
Difficulty: ${diff}.
Return ONLY valid JSON matching this exact structure:
{
  "questions": [
    {
      "unitId": "unit-1",
      "topic": "Short topic name",
      "difficulty": "Easy" | "Medium" | "Hard",
      "question": "Clear question text",
      "code": "Optional short JS/SQL/HTTP snippet or null",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Concise explanation of why the answer is correct"
    }
  ]
}`;
      const raw = await callGroq([
        { role: "system", content: "You are an Advance Programming exam question author. Output strict JSON only." },
        { role: "user", content: prompt }
      ], { jsonMode: true, temperature: 0.5 });

      const parsed = JSON.parse(raw);
      const qs = (parsed.questions || []).filter(q => Array.isArray(q.options) && q.options.length === 4 && typeof q.correctIndex === "number");
      if (qs.length === 0) throw new Error("AI returned no valid questions.");
      startQuizSession({
        mode: "quiz",
        title: `Groq AI Generated Quiz (${qs.length} Qs)`,
        questions: qs,
        durationSec: timed ? qs.length * 90 : 0
      });
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      aiLoading.quiz = false;
      render();
    }
  }

  // ---------- IN-BROWSER JS CODE RUNNER ----------
  async function executeCodingTests(prob, userCode) {
    const mockRequire = (mod) => {
      if (mod === "events") {
        return class EventEmitter {
          constructor() { this._l = {}; }
          on(e, fn) { (this._l[e] = this._l[e] || []).push(fn); return this; }
          once(e, fn) { const w = (...a) => { this.off(e, w); fn(...a); }; return this.on(e, w); }
          off(e, fn) { this._l[e] = (this._l[e] || []).filter(f => f !== fn); return this; }
          emit(e, ...a) { (this._l[e] || []).slice().forEach(f => f(...a)); return true; }
        };
      }
      if (mod === "jsonwebtoken") {
        return {
          verify(token, secret) {
            if (token === "valid.token.123" && secret === "AP_SECRET") return { id: 10, role: "student" };
            throw new Error("Invalid or expired token");
          },
          sign(p) { return "signed." + btoa(JSON.stringify(p)) + ".sig"; }
        };
      }
      return {};
    };

    const ctx = {
      mockHttpRes() {
        return {
          statusCode: 200,
          headers: {},
          body: "",
          setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
          end(b = "") { this.body = String(b); }
        };
      },
      mockExpressRes() {
        const res = {
          _status: 200,
          _json: null,
          status(code) { this._status = code; return this; },
          json(obj) { this._json = obj; return this; },
          sendStatus(code) { this._status = code; return this; }
        };
        return res;
      },
      mockSocket() {
        const handlers = {};
        const joined = [];
        const roomEmits = [];
        const socket = {
          on(ev, fn) { handlers[ev] = fn; },
          join(r) { joined.push(r); },
          to(r) { return { emit: (ev, data) => roomEmits.push({ room: r, event: ev, data }) }; },
          _trigger(ev, payload) { if (handlers[ev]) handlers[ev](payload); }
        };
        return { io: { emit() {}, to() { return { emit() {} }; } }, socket, joined, roomEmits };
      }
    };

    try {
      const wrapped = new Function("require", `${userCode}\nreturn typeof ${prob.fnName} === 'function' ? ${prob.fnName} : null;`);
      const fn = wrapped(mockRequire);
      if (typeof fn !== "function") {
        return {
          allPassed: false,
          passedCount: 0,
          results: prob.tests.map(t => ({ label: t.label, status: "fail", error: `Function ${prob.fnName} not found` }))
        };
      }
      const results = [];
      let passedCount = 0;
      for (const t of prob.tests) {
        try {
          const ok = await t.run(fn, ctx);
          if (ok) { passedCount++; results.push({ label: t.label, status: "pass" }); }
          else results.push({ label: t.label, status: "fail" });
        } catch (err) {
          results.push({ label: t.label, status: "fail", error: err.message });
        }
      }
      return { allPassed: passedCount === prob.tests.length, passedCount, results };
    } catch (syntaxErr) {
      return {
        allPassed: false,
        passedCount: 0,
        results: prob.tests.map(t => ({ label: t.label, status: "fail", error: syntaxErr.message }))
      };
    }
  }

  // ---------- QUICK SEARCH ----------
  function openSearch() {
    const modal = document.getElementById("search-modal");
    const input = document.getElementById("global-search-input");
    modal.classList.remove("hidden");
    input.value = "";
    renderSearchResults("");
    setTimeout(() => input.focus(), 30);
  }

  function closeSearch() {
    document.getElementById("search-modal").classList.add("hidden");
  }

  function renderSearchResults(q) {
    const box = document.getElementById("global-search-results");
    const query = q.trim().toLowerCase();
    const items = [];
    window.AP_SYLLABUS.forEach(u => {
      if (!query || u.title.toLowerCase().includes(query) || u.subtopics.some(s => s.title.toLowerCase().includes(query))) {
        items.push({ type: "Unit", title: `Unit ${u.number}: ${u.title}`, hash: `#/learn/${u.id}` });
      }
    });
    window.AP_CODING_PROBLEMS.forEach(p => {
      if (!query || p.title.toLowerCase().includes(query) || p.topicLabel.toLowerCase().includes(query)) {
        items.push({ type: "Code", title: `#${p.number}. ${p.title} (${p.difficulty})`, hash: `#/coding/${p.id}` });
      }
    });
    box.innerHTML = items.slice(0, 10).map(it => `
      <a href="${it.hash}" data-action="close-search-nav" class="flex items-center justify-between px-3 py-2 rounded-md hover:bg-pastel-lavender hover:text-on-pastel-lavender">
        <span class="font-body text-body-md">${esc(it.title)}</span>
        <span class="px-2 py-0.5 rounded-full bg-light-surface-container border border-light-outline text-label-sm">${it.type}</span>
      </a>
    `).join("") || `<p class="p-3 text-body-md text-light-on-surface-variant">No matches found.</p>`;
  }

  // ---------- MAIN RENDER & EVENT DELEGATION ----------
  function render() {
    applyTheme();
    const { page, param } = parseRoute();
    let html = "";
    if (page === "landing") html = renderLanding();
    else if (page === "dashboard") html = renderDashboard();
    else if (page === "syllabus") html = renderSyllabus();
    else if (page === "chapter") html = renderChapterDetails(param);
    else if (page === "learn") html = renderLearningMode(param);
    else if (page === "coding") html = renderCoding(param);
    else if (page === "quiz-config") html = renderQuizConfig();
    else if (page === "quiz") html = renderActiveQuizView(false);
    else if (page === "mock-exam") html = renderActiveQuizView(true);
    else if (page === "quiz-results") html = renderResults(false);
    else if (page === "exam-results") html = renderResults(true);
    else if (page === "flashcards") html = renderFlashcards();
    else if (page === "notes") html = renderNotes();
    else if (page === "analytics") html = renderAnalytics();
    else if (page === "settings") html = renderSettings();
    else if (page === "auth") html = renderAuth();
    else html = renderDashboard();

    if (html) {
      document.getElementById("app").innerHTML = html;
      if (window.lucide) window.lucide.createIcons();
    }
  }

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const act = btn.dataset.action;

    if (act === "toggle-theme") {
      state.darkMode = !state.darkMode;
      saveState();
      render();
    } else if (act === "open-search") {
      openSearch();
    } else if (act === "close-search-nav") {
      closeSearch();
    } else if (act === "bookmark-unit") {
      const id = btn.dataset.id;
      const i = state.bookmarks.units.indexOf(id);
      if (i >= 0) state.bookmarks.units.splice(i, 1);
      else state.bookmarks.units.push(id);
      saveState();
      render();
      showToast(i >= 0 ? "Removed unit bookmark" : "Unit bookmarked!");
    } else if (act === "bookmark-problem") {
      const id = btn.dataset.id;
      const i = state.bookmarks.problems.indexOf(id);
      if (i >= 0) state.bookmarks.problems.splice(i, 1);
      else state.bookmarks.problems.push(id);
      saveState();
      render();
      showToast(i >= 0 ? "Removed problem bookmark" : "Problem bookmarked!");
    } else if (act === "toggle-complete-unit") {
      const id = btn.dataset.id;
      const i = state.completedUnits.indexOf(id);
      if (i >= 0) state.completedUnits.splice(i, 1);
      else state.completedUnits.push(id);
      saveState();
      render();
      showToast(i >= 0 ? "Marked incomplete" : "Unit marked completed! 🎉");
    } else if (act === "quick-note-unit") {
      const id = btn.dataset.id;
      const title = prompt("Quick note title:");
      if (!title) return;
      const content = prompt("Note content:");
      if (!content) return;
      state.notes.unshift({ id: "note-" + Date.now(), unitId: id, title, content, updatedAt: new Date().toISOString() });
      saveState();
      showToast("Note saved to Notes & Bookmarks!");
    } else if (act === "start-unit-quiz") {
      const uid = btn.dataset.id;
      const u = window.AP_SYLLABUS.find(x => x.id === uid);
      const qs = window.AP_QUIZZES.filter(q => q.unitId === uid);
      startQuizSession({ mode: "quiz", title: `Unit ${u.number}: ${u.shortTitle} Quiz`, questions: qs, durationSec: qs.length * 90 });
    } else if (act === "open-unit-flashcards") {
      flashcardState = { filterUnit: btn.dataset.id, idx: 0, flipped: false };
      navigate("#/flashcards");
    } else if (act === "filter-coding-diff") {
      codingState.filterDiff = btn.dataset.diff;
      codingState.testResults = null;
      const first = window.AP_CODING_PROBLEMS.find(p => codingState.filterDiff === "All" || p.difficulty === codingState.filterDiff);
      if (first) codingState.problemId = first.id;
      render();
    } else if (act === "coding-tab") {
      codingState.tab = btn.dataset.tab;
      render();
    } else if (act === "reset-code") {
      const prob = window.AP_CODING_PROBLEMS.find(p => p.id === codingState.problemId);
      delete state.codeDrafts[prob.id];
      codingState.testResults = null;
      saveState();
      render();
    } else if (act === "show-solution") {
      const prob = window.AP_CODING_PROBLEMS.find(p => p.id === codingState.problemId);
      state.codeDrafts[prob.id] = prob.solutionCode;
      saveState();
      render();
      showToast("Reference solution loaded", "yellow");
    } else if (act === "run-code" || act === "submit-code") {
      const prob = window.AP_CODING_PROBLEMS.find(p => p.id === codingState.problemId);
      const editor = document.getElementById("code-editor");
      const code = editor ? editor.value : prob.starterCode;
      state.codeDrafts[prob.id] = code;
      codingState.testResults = await executeCodingTests(prob, code);
      if (act === "submit-code") {
        state.submissions[prob.id] = state.submissions[prob.id] || [];
        state.submissions[prob.id].push({
          passed: codingState.testResults.allPassed,
          count: `${codingState.testResults.passedCount}/${codingState.testResults.results.length}`,
          at: new Date().toISOString()
        });
        if (codingState.testResults.allPassed && !state.solvedProblems.includes(prob.id)) {
          state.solvedProblems.push(prob.id);
        }
        showToast(codingState.testResults.allPassed ? "All tests passed! Problem solved!" : "Some tests failed — check results", codingState.testResults.allPassed ? "mint" : "error");
      }
      saveState();
      render();
    } else if (act === "select-all-units" || act === "clear-all-units") {
      document.querySelectorAll("#quiz-config-form input[name='unit']").forEach(cb => { cb.checked = act === "select-all-units"; });
    } else if (act === "select-quiz-opt") {
      activeQuiz.answers[activeQuiz.currentIdx] = Number(btn.dataset.opt);
      render();
    } else if (act === "flag-quiz-q") {
      activeQuiz.flagged[activeQuiz.currentIdx] = !activeQuiz.flagged[activeQuiz.currentIdx];
      render();
    } else if (act === "prev-quiz-q") {
      if (activeQuiz.currentIdx > 0) activeQuiz.currentIdx--;
      render();
    } else if (act === "next-quiz-q") {
      if (activeQuiz.currentIdx < activeQuiz.questions.length - 1) activeQuiz.currentIdx++;
      render();
    } else if (act === "jump-quiz-q") {
      activeQuiz.currentIdx = Number(btn.dataset.idx);
      render();
    } else if (act === "submit-quiz") {
      submitActiveQuiz();
    } else if (act === "exit-quiz") {
      stopQuizTimer();
      activeQuiz = null;
      navigate("#/dashboard");
    } else if (act === "retry-wrong") {
      const wrongQs = lastResult.questions.filter((q, i) => lastResult.answers[i] !== q.correctIndex);
      startQuizSession({ mode: "quiz", title: "Retry Incorrect Questions", questions: wrongQs, durationSec: wrongQs.length * 90 });
    } else if (act === "flip-card") {
      flashcardState.flipped = !flashcardState.flipped;
      render();
    } else if (act === "prev-card") {
      const cards = window.AP_FLASHCARDS.filter(c => flashcardState.filterUnit === "all" || c.unitId === flashcardState.filterUnit);
      flashcardState.idx = (flashcardState.idx - 1 + cards.length) % cards.length;
      flashcardState.flipped = false;
      render();
    } else if (act === "next-card") {
      const cards = window.AP_FLASHCARDS.filter(c => flashcardState.filterUnit === "all" || c.unitId === flashcardState.filterUnit);
      flashcardState.idx = (flashcardState.idx + 1) % cards.length;
      flashcardState.flipped = false;
      render();
    } else if (act === "mark-card") {
      state.flashcardStatus[btn.dataset.id] = btn.dataset.status;
      saveState();
      render();
      showToast(btn.dataset.status === "mastered" ? "Marked Mastered!" : "Kept for review", "yellow");
    } else if (act === "delete-note") {
      state.notes = state.notes.filter(n => n.id !== btn.dataset.id);
      saveState();
      render();
    } else if (act === "quick-ask-ai") {
      handleAskAiTutor(btn.dataset.unit, btn.dataset.prompt);
    } else if (act === "generate-ai-quiz") {
      handleGenerateAiQuiz();
    } else if (act === "reset-progress") {
      if (confirm("Reset all completed units, quiz history, notes, and solved problems?")) {
        state = structuredClone(DEFAULT_STATE);
        saveState();
        render();
        showToast("Progress reset", "yellow");
      }
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "syllabus-status-filter") {
      syllabusFilter.status = e.target.value;
      render();
    } else if (e.target.id === "coding-problem-select") {
      codingState.problemId = e.target.value;
      codingState.testResults = null;
      navigate(`#/coding/${e.target.value}`);
    } else if (e.target.id === "flashcard-unit-filter") {
      flashcardState = { filterUnit: e.target.value, idx: 0, flipped: false };
      render();
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "syllabus-search") {
      syllabusFilter.query = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const el = document.getElementById("syllabus-search");
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    } else if (e.target.id === "code-editor") {
      state.codeDrafts[codingState.problemId] = e.target.value;
      saveState();
    } else if (e.target.id === "global-search-input") {
      renderSearchResults(e.target.value);
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "quiz-config-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      const selectedUnits = fd.getAll("unit");
      const diff = fd.get("difficulty");
      const count = Number(fd.get("count"));
      const timed = fd.get("timed") === "true";
      let pool = window.AP_QUIZZES.filter(q => selectedUnits.includes(q.unitId) && (diff === "All" || q.difficulty === diff));
      if (pool.length === 0) {
        showToast("No questions match that filter!", "error");
        return;
      }
      pool = pool.sort(() => Math.random() - 0.5).slice(0, count);
      startQuizSession({ mode: "quiz", title: `Custom AP Quiz (${pool.length} Qs)`, questions: pool, durationSec: timed ? pool.length * 90 : 0 });
    } else if (e.target.id === "add-note-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.notes.unshift({
        id: "note-" + Date.now(),
        unitId: fd.get("unitId"),
        title: fd.get("title"),
        content: fd.get("content"),
        updatedAt: new Date().toISOString()
      });
      saveState();
      render();
      showToast("Note added!");
    } else if (e.target.id === "ai-tutor-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      const q = fd.get("question");
      handleAskAiTutor(e.target.dataset.unit, q);
    } else if (e.target.id === "settings-form" || e.target.id === "auth-form") {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.profile.name = fd.get("name") || "Student";
      state.profile.examDate = fd.get("examDate") || "2026-12-11";
      if (fd.has("groqApiKey")) state.groqApiKey = fd.get("groqApiKey").trim();
      saveState();
      showToast("Profile saved!");
      if (e.target.id === "auth-form") navigate("#/dashboard");
      else render();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
      e.preventDefault();
      state.darkMode = !state.darkMode;
      saveState();
      render();
    } else if (e.key === "Escape") {
      closeSearch();
    } else if (e.target.id === "code-editor" && e.key === "Tab") {
      e.preventDefault();
      const el = e.target;
      const start = el.selectionStart;
      el.value = el.value.substring(0, start) + "  " + el.value.substring(el.selectionEnd);
      el.selectionStart = el.selectionEnd = start + 2;
    } else if (parseRoute().page === "flashcards" && document.activeElement.tagName !== "INPUT") {
      if (e.code === "Space") { e.preventDefault(); flashcardState.flipped = !flashcardState.flipped; render(); }
      else if (e.key === "ArrowRight") { document.querySelector("[data-action='next-card']")?.click(); }
      else if (e.key === "ArrowLeft") { document.querySelector("[data-action='prev-card']")?.click(); }
    }
  });

  document.getElementById("close-search-btn")?.addEventListener("click", closeSearch);
  window.addEventListener("hashchange", render);
  render();
})();
