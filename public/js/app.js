/* ==========================================================================
   MyChronicle — Main Application Controller (Router, Theme, Modals, Toasts)
   ========================================================================== */

(function () {
  "use strict";

  const U = window.MCUtils;
  const S = window.MCStorage;
  const Core = window.MCViewsCore;
  const More = window.MCViewsMore;

  const PAGE_TITLES = {
    dashboard: "Dashboard",
    daily: "Daily Planner",
    weekly: "Weekly Planner",
    todos: "To-Do List",
    habits: "Habit Tracker",
    journal: "Daily Journal",
    settings: "Settings",
  };

  let confirmCallback = null;
  let editSaveCallback = null;

  const app = {
    store: S.load(),
    state: {
      page: "dashboard",
      dailyDate: U.todayKey(),
      dailyFilter: "all",
      weekStart: U.getWeekStartKey(U.todayKey()),
      todoDate: U.todayKey(),
      habitWeekStart: U.getWeekStartKey(U.todayKey()),
      journalDate: U.todayKey(),
      journalSearch: "",
    },

    persistSilent() {
      S.save(this.store);
      this.updateNavCounts();
    },

    persist(message) {
      S.save(this.store);
      this.updateNavCounts();
      if (message) this.toast(message);
    },

    replaceStore(nextStore) {
      this.store = nextStore;
      S.save(this.store);
      this.applyTheme();
      this.render();
    },

    applyTheme() {
      const isDark = this.store.settings.theme === "dark";
      document.documentElement.classList.toggle("dark", isDark);
      const sidebarIcon = document.getElementById("sidebar-theme-icon");
      const sidebarLabel = document.getElementById("sidebar-theme-label");
      const topbarIcon = document.getElementById("topbar-theme-icon");
      if (sidebarIcon) sidebarIcon.innerHTML = isDark ? U.ICONS.sun : U.ICONS.moon;
      if (sidebarLabel) sidebarLabel.textContent = isDark ? "Light mode" : "Dark mode";
      if (topbarIcon) topbarIcon.innerHTML = isDark ? U.ICONS.sun : U.ICONS.moon;
    },

    toggleTheme() {
      this.store.settings.theme =
        this.store.settings.theme === "dark" ? "light" : "dark";
      this.applyTheme();
      this.persist(
        this.store.settings.theme === "dark" ? "Dark mode enabled" : "Light mode enabled"
      );
    },

    toast(message) {
      const container = document.getElementById("toast-container");
      if (!container) return;
      const el = document.createElement("div");
      el.className = "toast";
      el.innerHTML = `<span style="color:var(--accent); display:inline-flex;">${U.ICONS.check}</span><span>${U.escapeHtml(message)}</span>`;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transform = "translateY(6px)";
        el.style.transition = "opacity 180ms ease, transform 180ms ease";
        setTimeout(() => el.remove(), 200);
      }, 2200);
    },

    confirm({ title, message, confirmLabel = "Delete", onConfirm }) {
      const modal = document.getElementById("confirm-modal");
      document.getElementById("confirm-modal-title").textContent = title || "Please confirm";
      document.getElementById("confirm-modal-message").textContent = message || "";
      document.getElementById("confirm-ok-btn").textContent = confirmLabel;
      confirmCallback = onConfirm;
      modal.classList.remove("hidden");
      document.getElementById("confirm-cancel-btn").focus();
    },

    closeConfirm() {
      document.getElementById("confirm-modal").classList.add("hidden");
      confirmCallback = null;
    },

    openEditModal({ title, fieldsHtml, saveLabel = "Save changes", onSave }) {
      const modal = document.getElementById("edit-modal");
      document.getElementById("edit-modal-title").textContent = title || "Edit";
      document.getElementById("edit-modal-fields").innerHTML = fieldsHtml;
      document.getElementById("edit-save-btn").textContent = saveLabel;
      editSaveCallback = onSave;
      modal.classList.remove("hidden");
      const firstInput = modal.querySelector("input, select, textarea");
      if (firstInput) firstInput.focus();
    },

    closeEditModal() {
      document.getElementById("edit-modal").classList.add("hidden");
      document.getElementById("edit-modal-fields").innerHTML = "";
      editSaveCallback = null;
    },

    navigate(page) {
      if (!PAGE_TITLES[page]) page = "dashboard";
      this.state.page = page;
      if (window.location.hash !== `#${page}`) {
        window.history.replaceState(null, "", `#${page}`);
      }
      this.closeMobileSidebar();
      this.render();
      window.scrollTo({ top: 0, behavior: "instant" });
    },

    openMobileSidebar() {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebar-backdrop").classList.add("open");
    },

    closeMobileSidebar() {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebar-backdrop").classList.remove("open");
    },

    updateNavCounts() {
      const today = U.todayKey();
      const dailyPending = (this.store.daily[today]?.tasks || []).filter((t) => !t.done).length;
      const dailyBadge = document.getElementById("nav-count-daily");
      if (dailyBadge) dailyBadge.textContent = dailyPending > 0 ? String(dailyPending) : "";

      const todoDay = this.store.todos[today];
      const todoPending = todoDay
        ? (todoDay.morning || []).filter((t) => !t.done).length +
          (todoDay.afternoon || []).filter((t) => !t.done).length +
          (todoDay.evening || []).filter((t) => !t.done).length
        : 0;
      const todoBadge = document.getElementById("nav-count-todos");
      if (todoBadge) todoBadge.textContent = todoPending > 0 ? String(todoPending) : "";
    },

    render() {
      const root = document.getElementById("view-root");
      const page = this.state.page;

      // Update active nav link
      document.querySelectorAll(".sidebar-nav .nav-item").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-nav") === page);
      });

      // Update topbar
      document.getElementById("topbar-page").textContent = PAGE_TITLES[page] || "Dashboard";
      document.getElementById("topbar-date").textContent = U.formatMediumDate(U.todayKey());
      this.updateNavCounts();

      // Render active view
      switch (page) {
        case "dashboard":
          Core.renderDashboard(root, this);
          break;
        case "daily":
          Core.renderDaily(root, this);
          break;
        case "weekly":
          Core.renderWeekly(root, this);
          break;
        case "todos":
          More.renderTodos(root, this);
          break;
        case "habits":
          More.renderHabits(root, this);
          break;
        case "journal":
          More.renderJournal(root, this);
          break;
        case "settings":
          More.renderSettings(root, this);
          break;
        default:
          Core.renderDashboard(root, this);
      }

      // Wire any in-view [data-nav] buttons (e.g. Dashboard quick nav)
      root.querySelectorAll("[data-nav]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          this.navigate(el.getAttribute("data-nav"));
        });
      });
    },

    init() {
      this.applyTheme();

      // Respect initial URL hash if present
      const hashPage = (window.location.hash || "").replace(/^#/, "");
      if (PAGE_TITLES[hashPage]) {
        this.state.page = hashPage;
      }

      // Sidebar navigation
      document.querySelectorAll(".sidebar [data-nav]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          this.navigate(el.getAttribute("data-nav"));
        });
      });

      // Mobile drawer toggles
      document
        .getElementById("sidebar-open-btn")
        .addEventListener("click", () => this.openMobileSidebar());
      document
        .getElementById("sidebar-close-btn")
        .addEventListener("click", () => this.closeMobileSidebar());
      document
        .getElementById("sidebar-backdrop")
        .addEventListener("click", () => this.closeMobileSidebar());

      // Theme buttons
      document
        .getElementById("sidebar-theme-btn")
        .addEventListener("click", () => this.toggleTheme());
      document
        .getElementById("topbar-theme-btn")
        .addEventListener("click", () => this.toggleTheme());

      // Confirm modal buttons
      document
        .getElementById("confirm-cancel-btn")
        .addEventListener("click", () => this.closeConfirm());
      document.getElementById("confirm-ok-btn").addEventListener("click", () => {
        const fn = confirmCallback;
        this.closeConfirm();
        if (typeof fn === "function") fn();
      });
      document.getElementById("confirm-modal").addEventListener("click", (e) => {
        if (e.target.id === "confirm-modal") this.closeConfirm();
      });

      // Edit modal buttons
      document
        .getElementById("edit-close-btn")
        .addEventListener("click", () => this.closeEditModal());
      document
        .getElementById("edit-cancel-btn")
        .addEventListener("click", () => this.closeEditModal());
      document.getElementById("edit-modal").addEventListener("click", (e) => {
        if (e.target.id === "edit-modal") this.closeEditModal();
      });
      document.getElementById("edit-modal-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const fn = editSaveCallback;
        const form = e.target;
        this.closeEditModal();
        if (typeof fn === "function") fn(form);
      });

      // Escape key closes modals & mobile sidebar
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.closeConfirm();
          this.closeEditModal();
          this.closeMobileSidebar();
        }
      });

      // Browser back/forward hash routing
      window.addEventListener("hashchange", () => {
        const p = (window.location.hash || "").replace(/^#/, "");
        if (PAGE_TITLES[p] && p !== this.state.page) {
          this.state.page = p;
          this.render();
        }
      });

      this.render();
    },
  };

  window.MyChronicleApp = app;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => app.init());
  } else {
    app.init();
  }
})();
