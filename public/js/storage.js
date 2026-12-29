/* ==========================================================================
   MyChronicle — localStorage Persistence & Sample Data Manager
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "mychronicle_data_v1";
  const U = window.MCUtils;

  function createEmptyStore() {
    return {
      settings: {
        name: "",
        theme: "light",
        sampleLoaded: false,
      },
      daily: {},   // { [YYYY-MM-DD]: { focus, notes, tasks: [], reminders: [] } }
      weekly: {},  // { [weekStartYYYYMMDD]: { goals: [{id,text,done}], newHabit:{text,done}, achievements:[], days:{0..6:[]} } }
      todos: {},   // { [YYYY-MM-DD]: { morning: [], afternoon: [], evening: [] } }
      habits: [],  // [{ id, name, note, startDate, logs: { [YYYY-MM-DD]: true }, isSample? }]
      journal: {}, // { [YYYY-MM-DD]: { title, content, mood, updatedAt, isSample? } }
    };
  }

  function createSampleData() {
    const today = U.todayKey();
    const yesterday = U.addDays(today, -1);
    const tomorrow = U.addDays(today, 1);
    const weekStart = U.getWeekStartKey(today);
    const todayWeekday = U.fromKey(today).getDay();

    const store = createEmptyStore();
    store.settings.sampleLoaded = true;

    // Daily planner sample (today + tomorrow)
    store.daily[today] = {
      focus: "Finish my top priority calmly this morning and take an unhurried walk outside.",
      notes: "Pick up fresh eucalyptus or sage for the desk.\nKeep afternoon meetings short so I have space to read before dinner.",
      tasks: [
        { id: U.uid(), title: "Review weekly goals with morning tea", priority: "high", done: true, isSample: true },
        { id: U.uid(), title: "Complete main project draft", priority: "high", done: false, isSample: true },
        { id: U.uid(), title: "Reply to pending emails", priority: "medium", done: false, isSample: true },
        { id: U.uid(), title: "Organize desk drawer and receipts", priority: "low", done: false, isSample: true },
      ],
      reminders: [
        { id: U.uid(), time: "10:30", text: "Check in with Alex about schedule", done: false, isSample: true },
        { id: U.uid(), time: "15:00", text: "Refill water bottle & stretch shoulders", done: false, isSample: true },
        { id: U.uid(), time: "18:30", text: "Call family for a quick catch-up", done: false, isSample: true },
      ],
      isSample: true,
    };

    store.daily[tomorrow] = {
      focus: "Clear out errands early and enjoy a quiet study block.",
      notes: "",
      tasks: [
        { id: U.uid(), title: "Pick up groceries and tea", priority: "medium", done: false, isSample: true },
      ],
      reminders: [
        { id: U.uid(), time: "09:00", text: "Dentist confirmation call", done: false, isSample: true },
      ],
      isSample: true,
    };

    // Weekly planner sample
    const daysObj = {};
    for (let i = 0; i < 7; i++) daysObj[i] = [];
    daysObj[0] = [{ id: U.uid(), text: "Plan meals and reset workspace", done: true, isSample: true }];
    daysObj[1] = [
      { id: U.uid(), text: "Deep work block (90 mins)", done: true, isSample: true },
      { id: U.uid(), text: "Evening walk", done: false, isSample: true },
    ];
    daysObj[2] = [{ id: U.uid(), text: "Send mid-week project notes", done: false, isSample: true }];
    daysObj[todayWeekday] = [
      { id: U.uid(), text: "Review MyChronicle priorities", done: true, isSample: true },
      { id: U.uid(), text: "Tidy inbox before 4 PM", done: false, isSample: true },
    ];
    daysObj[5] = [{ id: U.uid(), text: "Weekly reflection & celebrate wins", done: false, isSample: true }];

    store.weekly[weekStart] = {
      goals: [
        { id: U.uid(), text: "Read 3 chapters of my current book", done: false, isSample: true },
        { id: U.uid(), text: "Finish main project outline ahead of Friday", done: false, isSample: true },
        { id: U.uid(), text: "Cook 4 simple homemade dinners", done: true, isSample: true },
      ],
      newHabit: { text: "10-minute morning journal before checking phone", done: false, isSample: true },
      achievements: [
        { id: U.uid(), text: "Kept a calm morning routine three days in a row", isSample: true },
        { id: U.uid(), text: "Cleared old notes and organized bookmarks", isSample: true },
      ],
      days: daysObj,
      isSample: true,
    };

    // To-Do List sample (Morning / Afternoon / Evening)
    store.todos[today] = {
      morning: [
        { id: U.uid(), text: "Drink a full glass of warm water", done: true, isSample: true },
        { id: U.uid(), text: "Set top 3 priorities for the day", done: true, isSample: true },
        { id: U.uid(), text: "Focus block: most important task", done: false, isSample: true },
      ],
      afternoon: [
        { id: U.uid(), text: "Take a 20-minute sunlight walk", done: false, isSample: true },
        { id: U.uid(), text: "Answer messages and follow-ups", done: false, isSample: true },
      ],
      evening: [
        { id: U.uid(), text: "Tidy kitchen and living space", done: false, isSample: true },
        { id: U.uid(), text: "Read 15 pages before sleep", done: false, isSample: true },
      ],
    };

    // Habit Tracker sample
    const habitLogs1 = {};
    const habitLogs2 = {};
    const habitLogs3 = {};
    for (let offset = 0; offset < 6; offset++) {
      const k = U.addDays(today, -offset);
      if (offset !== 3) habitLogs1[k] = true;
      if (offset <= 4) habitLogs2[k] = true;
      if (offset % 2 === 0) habitLogs3[k] = true;
    }

    store.habits = [
      {
        id: U.uid(),
        name: "Drink 8 glasses of water",
        note: "Keep a carafe on the desk",
        startDate: U.addDays(today, -10),
        logs: habitLogs1,
        isSample: true,
      },
      {
        id: U.uid(),
        name: "Read 20 minutes",
        note: "Paper book before bedtime",
        startDate: U.addDays(today, -7),
        logs: habitLogs2,
        isSample: true,
      },
      {
        id: U.uid(),
        name: "30-minute walk",
        note: "Fresh air without headphones",
        startDate: U.addDays(today, -7),
        logs: habitLogs3,
        isSample: true,
      },
    ];

    // Daily Journal sample (yesterday + today)
    store.journal[yesterday] = {
      title: "A quieter pace",
      mood: "Grateful",
      content:
        "Today felt steadier when I paused between tasks instead of rushing straight into the next thing. I spent a calm hour sorting out notes and made tea before dinner.\n\nSmall win: leaving my phone across the room made reading much easier tonight.",
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
      isSample: true,
    };

    store.journal[today] = {
      title: "Starting fresh",
      mood: "Calm",
      content:
        "Setting up my pages in MyChronicle for the week. I want to focus on finishing one meaningful thing each morning rather than juggling too many lists at once.",
      updatedAt: new Date().toISOString(),
      isSample: true,
    };

    return store;
  }

  function normalizeStore(raw) {
    const base = createEmptyStore();
    if (!raw || typeof raw !== "object") return base;
    return {
      settings: {
        name: typeof raw.settings?.name === "string" ? raw.settings.name : "",
        theme: raw.settings?.theme === "dark" ? "dark" : "light",
        sampleLoaded: Boolean(raw.settings?.sampleLoaded),
      },
      daily: raw.daily && typeof raw.daily === "object" ? raw.daily : {},
      weekly: raw.weekly && typeof raw.weekly === "object" ? raw.weekly : {},
      todos: raw.todos && typeof raw.todos === "object" ? raw.todos : {},
      habits: Array.isArray(raw.habits) ? raw.habits : [],
      journal: raw.journal && typeof raw.journal === "object" ? raw.journal : {},
    };
  }

  function load() {
    try {
      const str = window.localStorage.getItem(STORAGE_KEY);
      if (!str) {
        // First visit: initialize with calm starter sample content (removable in Settings)
        const sample = createSampleData();
        save(sample);
        return sample;
      }
      return normalizeStore(JSON.parse(str));
    } catch {
      return createEmptyStore();
    }
  }

  function save(store) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      return true;
    } catch {
      return false;
    }
  }

  function ensureDaily(store, dateKey) {
    if (!store.daily[dateKey]) {
      store.daily[dateKey] = {
        focus: "",
        notes: "",
        tasks: [],
        reminders: [],
      };
    }
    const d = store.daily[dateKey];
    if (!Array.isArray(d.tasks)) d.tasks = [];
    if (!Array.isArray(d.reminders)) d.reminders = [];
    if (typeof d.focus !== "string") d.focus = "";
    if (typeof d.notes !== "string") d.notes = "";
    return d;
  }

  function ensureWeekly(store, weekStartKey) {
    if (!store.weekly[weekStartKey]) {
      const days = {};
      for (let i = 0; i < 7; i++) days[i] = [];
      store.weekly[weekStartKey] = {
        goals: [
          { id: U.uid(), text: "", done: false },
          { id: U.uid(), text: "", done: false },
          { id: U.uid(), text: "", done: false },
        ],
        newHabit: { text: "", done: false },
        achievements: [],
        days,
      };
    }
    const w = store.weekly[weekStartKey];
    if (!Array.isArray(w.goals)) w.goals = [];
    while (w.goals.length < 3) {
      w.goals.push({ id: U.uid(), text: "", done: false });
    }
    if (!w.newHabit || typeof w.newHabit !== "object") {
      w.newHabit = { text: "", done: false };
    }
    if (!Array.isArray(w.achievements)) w.achievements = [];
    if (!w.days || typeof w.days !== "object") w.days = {};
    for (let i = 0; i < 7; i++) {
      if (!Array.isArray(w.days[i])) w.days[i] = [];
    }
    return w;
  }

  function ensureTodos(store, dateKey) {
    if (!store.todos[dateKey]) {
      store.todos[dateKey] = {
        morning: [],
        afternoon: [],
        evening: [],
      };
    }
    const t = store.todos[dateKey];
    if (!Array.isArray(t.morning)) t.morning = [];
    if (!Array.isArray(t.afternoon)) t.afternoon = [];
    if (!Array.isArray(t.evening)) t.evening = [];
    return t;
  }

  function removeSampleContent(store) {
    // Strip sample flags across every collection
    Object.keys(store.daily).forEach((k) => {
      const d = store.daily[k];
      d.tasks = (d.tasks || []).filter((item) => !item.isSample);
      d.reminders = (d.reminders || []).filter((item) => !item.isSample);
      if (d.isSample) {
        d.focus = "";
        d.notes = "";
        delete d.isSample;
      }
      if (!d.focus && !d.notes && d.tasks.length === 0 && d.reminders.length === 0) {
        delete store.daily[k];
      }
    });

    Object.keys(store.weekly).forEach((k) => {
      const w = store.weekly[k];
      w.goals = (w.goals || []).map((g) =>
        g.isSample ? { id: U.uid(), text: "", done: false } : g
      );
      if (w.newHabit && w.newHabit.isSample) {
        w.newHabit = { text: "", done: false };
      }
      w.achievements = (w.achievements || []).filter((a) => !a.isSample);
      if (w.days) {
        for (let i = 0; i < 7; i++) {
          w.days[i] = (w.days[i] || []).filter((t) => !t.isSample);
        }
      }
      delete w.isSample;
    });

    Object.keys(store.todos).forEach((k) => {
      const t = store.todos[k];
      t.morning = (t.morning || []).filter((i) => !i.isSample);
      t.afternoon = (t.afternoon || []).filter((i) => !i.isSample);
      t.evening = (t.evening || []).filter((i) => !i.isSample);
      if (!t.morning.length && !t.afternoon.length && !t.evening.length) {
        delete store.todos[k];
      }
    });

    store.habits = (store.habits || []).filter((h) => !h.isSample);

    Object.keys(store.journal).forEach((k) => {
      if (store.journal[k] && store.journal[k].isSample) {
        delete store.journal[k];
      }
    });

    store.settings.sampleLoaded = false;
  }

  function exportJson(store) {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mychronicle-backup-${U.todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function calcHabitStreak(habit) {
    const logs = habit.logs || {};
    const start = habit.startDate || U.todayKey();
    let cursor = U.todayKey();
    if (!logs[cursor]) {
      cursor = U.addDays(cursor, -1);
    }
    let streak = 0;
    let safety = 0;
    while (safety < 3650 && cursor >= start && logs[cursor]) {
      streak++;
      cursor = U.addDays(cursor, -1);
      safety++;
    }
    return streak;
  }

  function calcHabitPercent(habit) {
    const start = habit.startDate || U.todayKey();
    const today = U.todayKey();
    if (start > today) return 0;
    const startD = U.fromKey(start);
    const todayD = U.fromKey(today);
    const totalDays = Math.max(1, Math.floor((todayD - startD) / 86400000) + 1);
    const logs = habit.logs || {};
    let doneDays = 0;
    for (let i = 0; i < totalDays; i++) {
      const k = U.addDays(start, i);
      if (logs[k]) doneDays++;
    }
    return Math.min(100, Math.round((doneDays / totalDays) * 100));
  }

  function getUpcomingReminders(store, limit = 6) {
    const today = U.todayKey();
    const list = [];
    Object.keys(store.daily)
      .filter((dateKey) => dateKey >= today)
      .sort()
      .forEach((dateKey) => {
        const rems = store.daily[dateKey]?.reminders || [];
        rems
          .filter((r) => !r.done)
          .forEach((r) => {
            list.push({ dateKey, ...r });
          });
      });
    list.sort((a, b) => {
      if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey);
      return (a.time || "99:99").localeCompare(b.time || "99:99");
    });
    return list.slice(0, limit);
  }

  window.MCStorage = {
    createEmptyStore,
    createSampleData,
    normalizeStore,
    load,
    save,
    ensureDaily,
    ensureWeekly,
    ensureTodos,
    removeSampleContent,
    exportJson,
    calcHabitStreak,
    calcHabitPercent,
    getUpcomingReminders,
  };
})();
