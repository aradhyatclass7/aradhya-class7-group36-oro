/* ==========================================================================
   MyChronicle — Utility Helpers (Dates, Quotes, Escaping, SVG Icons)
   ========================================================================== */

(function () {
  "use strict";

  const QUOTES = [
    { text: "How we spend our days is, of course, how we spend our lives.", author: "Annie Dillard" },
    { text: "Small deeds done are better than great deeds planned.", author: "Peter Marshall" },
    { text: "Simplicity is about subtracting the obvious and adding the meaningful.", author: "John Maeda" },
    { text: "Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment.", author: "Buddha" },
    { text: "Well begun is half done.", author: "Aristotle" },
    { text: "Slow down and everything you are chasing will come around and catch you.", author: "John De Paola" },
    { text: "Progress is quiet, steady, and built one honest page at a time.", author: "MyChronicle" },
    { text: "You do not have to do everything today. Do what matters most.", author: "MyChronicle" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Peace comes from keeping your attention gently on the task in front of you.", author: "MyChronicle" },
    { text: "Write it down, clear your mind, and give your best hour to what counts.", author: "MyChronicle" },
    { text: "What you do every day matters more than what you do once in a while.", author: "Gretchen Rubin" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "Augusta F. Kantra" },
    { text: "Take care of the minutes and the hours will take care of themselves.", author: "Lord Chesterfield" },
    { text: "A calm mind brings inner strength and quiet confidence.", author: "Dalai Lama" },
    { text: "Little by little, a little becomes a lot.", author: "Tanzanian Proverb" },
    { text: "Focus on direction, not speed.", author: "MyChronicle" },
    { text: "Consistency turns ordinary mornings into remarkable years.", author: "MyChronicle" },
    { text: "Rest is part of the rhythm of doing good work.", author: "MyChronicle" },
    { text: "Make each day your quiet masterpiece.", author: "John Wooden" },
    { text: "Energy flows where your attention goes.", author: "Michael Beckwith" },
    { text: "Gratitude turns what we have into enough.", author: "Aesop" },
    { text: "Clarity follows action more often than action follows clarity.", author: "MyChronicle" },
    { text: "Protect your mornings and the rest of the day opens up.", author: "MyChronicle" },
  ];

  const ICONS = {
    check:
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    plus:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    edit:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    chevronLeft:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    chevronRight:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    sun:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    sunrise:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M8 6l4-4 4 4M16 18a4 4 0 0 0-8 0"/></svg>',
    arrowRight:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    bell:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    leaf:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    flame:
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    download:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
    upload:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  };

  const WEEKDAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function uid() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  }

  function toKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function fromKey(key) {
    if (!key || typeof key !== "string") return new Date();
    const parts = key.split("-").map(Number);
    return new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1, 12, 0, 0);
  }

  function todayKey() {
    return toKey(new Date());
  }

  function addDays(key, delta) {
    const d = fromKey(key);
    d.setDate(d.getDate() + delta);
    return toKey(d);
  }

  function getWeekStartKey(key) {
    const d = fromKey(key);
    const dayOfWeek = d.getDay(); // 0 = Sunday
    d.setDate(d.getDate() - dayOfWeek);
    return toKey(d);
  }

  function getWeekDates(weekStartKey) {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStartKey, i));
  }

  function formatLongDate(key) {
    return fromKey(key).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatMediumDate(key) {
    return fromKey(key).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatShortDate(key) {
    return fromKey(key).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  function formatWeekRange(weekStartKey) {
    const start = fromKey(weekStartKey);
    const end = fromKey(addDays(weekStartKey, 6));
    const startStr = start.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const endStr =
      start.getMonth() === end.getMonth()
        ? end.toLocaleDateString("en-US", { day: "numeric", year: "numeric" })
        : end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `${startStr} – ${endStr}`;
  }

  function formatTime(hhmm) {
    if (!hhmm || !hhmm.includes(":")) return "";
    const [hStr, mStr] = hhmm.split(":");
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${period}`;
  }

  function getGreeting(name) {
    const hour = new Date().getHours();
    let prefix = "Good Evening";
    if (hour >= 5 && hour < 12) prefix = "Good Morning";
    else if (hour >= 12 && hour < 17) prefix = "Good Afternoon";
    const cleanName = (name || "").trim();
    return cleanName ? `${prefix}, ${cleanName}` : prefix;
  }

  function getDailyQuote(dateKey) {
    const d = fromKey(dateKey || todayKey());
    const start = new Date(d.getFullYear(), 0, 0);
    const diff = d - start;
    const dayOfYear = Math.floor(diff / 86400000);
    return QUOTES[Math.abs(dayOfYear) % QUOTES.length];
  }

  function countWords(text) {
    const trimmed = (text || "").trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function formatSavedClock(date) {
    return (date || new Date()).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function ornamentDivider() {
    return `<div class="ornament-divider" aria-hidden="true">${ICONS.leaf}</div>`;
  }

  window.MCUtils = {
    WEEKDAYS,
    WEEKDAYS_SHORT,
    ICONS,
    escapeHtml,
    uid,
    toKey,
    fromKey,
    todayKey,
    addDays,
    getWeekStartKey,
    getWeekDates,
    formatLongDate,
    formatMediumDate,
    formatShortDate,
    formatWeekRange,
    formatTime,
    getGreeting,
    getDailyQuote,
    countWords,
    formatSavedClock,
    ornamentDivider,
  };
})();
