/* ==========================================================================
   MyChronicle — More Views: To-Do List, Habit Tracker, Daily Journal, Settings
   ========================================================================== */

(function () {
  "use strict";

  const U = window.MCUtils;
  const S = window.MCStorage;

  /* ------------------------------------------------------------------------
     4. To-Do List View (Morning / Afternoon / Evening)
     ------------------------------------------------------------------------ */
  function renderTodos(root, app) {
    const store = app.store;
    const dateKey = app.state.todoDate;
    const bucket = S.ensureTodos(store, dateKey);

    const periods = [
      { key: "morning", title: "Morning Tasks", sub: "Start calm & focused", icon: U.ICONS.sunrise },
      { key: "afternoon", title: "Afternoon Tasks", sub: "Steady momentum", icon: U.ICONS.sun },
      { key: "evening", title: "Evening Tasks", sub: "Unwind & reset", icon: U.ICONS.moon },
    ];

    const total =
      bucket.morning.length + bucket.afternoon.length + bucket.evening.length;
    const done =
      bucket.morning.filter((t) => t.done).length +
      bucket.afternoon.filter((t) => t.done).length +
      bucket.evening.filter((t) => t.done).length;
    const remaining = total - done;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">To-Do List</h1>
          <p class="page-subtitle">Organize your day gently across morning, afternoon, and evening.</p>
        </div>
        <div class="date-controls">
          <div class="date-step-group">
            <button type="button" class="date-step-btn" id="todo-prev-btn" aria-label="Previous day">${U.ICONS.chevronLeft}</button>
            <button type="button" class="date-step-btn" id="todo-today-btn">Today</button>
            <button type="button" class="date-step-btn" id="todo-next-btn" aria-label="Next day">${U.ICONS.chevronRight}</button>
          </div>
          <input type="date" id="todo-date-picker" class="input input-sm mono" style="width:auto;" value="${U.escapeHtml(dateKey)}" aria-label="Select date for to-do list" />
        </div>
      </div>

      <section class="stats-strip" aria-label="To-Do summary">
        <div class="stat-card">
          <div class="stat-label">Total Tasks</div>
          <div class="stat-value">${total}</div>
          <div class="stat-sub">${U.escapeHtml(U.formatShortDate(dateKey))}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Completed</div>
          <div class="stat-value">${done}</div>
          <div class="stat-sub">Checked off today</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Remaining</div>
          <div class="stat-value">${remaining}</div>
          <div class="stat-sub">Still ahead</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Completion</div>
          <div class="stat-value">${pct}%</div>
          <div class="progress-track" style="margin-top:8px;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      </section>

      <div class="todo-periods-grid">
        ${periods
          .map((p) => {
            const list = bucket[p.key];
            const pDone = list.filter((t) => t.done).length;
            const pPct = list.length > 0 ? Math.round((pDone / list.length) * 100) : 0;
            return `
              <section class="period-card ${p.key}" aria-label="${p.title}">
                <div class="period-header">
                  <div class="period-title-wrap">
                    <span class="period-shape" aria-hidden="true">${p.icon}</span>
                    <div>
                      <h2 class="period-title">${p.title}</h2>
                      <div class="period-sub">${p.sub}</div>
                    </div>
                  </div>
                  <span class="mono" style="font-size:0.82rem; font-weight:600;">${pDone}/${list.length}</span>
                </div>

                <div class="period-body">
                  <div class="period-progress">
                    <div class="period-progress-meta">
                      <span>Progress</span>
                      <span class="mono">${pPct}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${pPct}%"></div>
                    </div>
                  </div>

                  <form class="form-row" data-todo-form="${p.key}" style="margin-bottom:14px;">
                    <input type="text" class="input input-sm grow" placeholder="Add ${p.key} task..." required />
                    <button type="submit" class="btn btn-primary btn-sm" aria-label="Add ${p.key} task">${U.ICONS.plus}</button>
                  </form>

                  ${
                    list.length === 0
                      ? `<div class="empty-state" style="padding:18px 12px;">
                           <p class="empty-state-sub">No ${p.key} tasks yet.</p>
                         </div>`
                      : `<div class="item-list">
                          ${list
                            .map(
                              (t) => `
                              <div class="item-row">
                                <button type="button" class="check-btn ${t.done ? "checked" : ""}" data-todo-toggle="${p.key}::${U.escapeHtml(t.id)}" aria-label="Toggle task">
                                  ${t.done ? U.ICONS.check : ""}
                                </button>
                                <div class="item-body">
                                  <div class="item-title ${t.done ? "done" : ""}">${U.escapeHtml(t.text)}</div>
                                </div>
                                <div class="item-actions">
                                  <button type="button" class="icon-btn icon-btn-sm" data-todo-edit="${p.key}::${U.escapeHtml(t.id)}" aria-label="Edit task">${U.ICONS.edit}</button>
                                  <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-todo-del="${p.key}::${U.escapeHtml(t.id)}" aria-label="Delete task">${U.ICONS.trash}</button>
                                </div>
                              </div>`
                            )
                            .join("")}
                         </div>`
                  }
                </div>
              </section>
            `;
          })
          .join("")}
      </div>
    `;

    // Date navigation
    root.querySelector("#todo-prev-btn").addEventListener("click", () => {
      app.state.todoDate = U.addDays(dateKey, -1);
      app.render();
    });
    root.querySelector("#todo-next-btn").addEventListener("click", () => {
      app.state.todoDate = U.addDays(dateKey, 1);
      app.render();
    });
    root.querySelector("#todo-today-btn").addEventListener("click", () => {
      app.state.todoDate = U.todayKey();
      app.render();
    });
    root.querySelector("#todo-date-picker").addEventListener("change", (e) => {
      if (e.target.value) {
        app.state.todoDate = e.target.value;
        app.render();
      }
    });

    // Add task forms
    root.querySelectorAll("[data-todo-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const period = form.getAttribute("data-todo-form");
        const input = form.querySelector("input");
        const text = input.value.trim();
        if (!text) return;
        bucket[period].push({ id: U.uid(), text, done: false });
        app.persist(`Added to ${period}`);
        app.render();
      });
    });

    // Toggle, edit, delete
    root.querySelectorAll("[data-todo-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [period, id] = btn.getAttribute("data-todo-toggle").split("::");
        const t = bucket[period].find((i) => i.id === id);
        if (t) {
          t.done = !t.done;
          app.persist(t.done ? "Task completed" : "Task reopened");
          app.render();
        }
      });
    });

    root.querySelectorAll("[data-todo-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [period, id] = btn.getAttribute("data-todo-edit").split("::");
        const t = bucket[period].find((i) => i.id === id);
        if (!t) return;
        app.openEditModal({
          title: "Edit Task",
          fieldsHtml: `
            <div class="field-group">
              <label class="field-label" for="modal-todo-text">Task name</label>
              <input id="modal-todo-text" name="text" class="input" value="${U.escapeHtml(t.text)}" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="modal-todo-period">Time period</label>
              <select id="modal-todo-period" name="period" class="select">
                <option value="morning" ${period === "morning" ? "selected" : ""}>Morning</option>
                <option value="afternoon" ${period === "afternoon" ? "selected" : ""}>Afternoon</option>
                <option value="evening" ${period === "evening" ? "selected" : ""}>Evening</option>
              </select>
            </div>
          `,
          onSave: (form) => {
            const nextText = form.text.value.trim();
            const nextPeriod = form.period.value;
            if (!nextText) return;
            t.text = nextText;
            if (nextPeriod !== period) {
              bucket[period] = bucket[period].filter((i) => i.id !== id);
              bucket[nextPeriod].push(t);
            }
            app.persist("Task updated");
            app.render();
          },
        });
      });
    });

    root.querySelectorAll("[data-todo-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [period, id] = btn.getAttribute("data-todo-del").split("::");
        const t = bucket[period].find((i) => i.id === id);
        if (!t) return;
        app.confirm({
          title: "Delete task?",
          message: `Remove "${t.text}" from ${period} tasks?`,
          onConfirm: () => {
            bucket[period] = bucket[period].filter((i) => i.id !== id);
            app.persist("Task deleted");
            app.render();
          },
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Habit Tracker View
     ------------------------------------------------------------------------ */
  function renderHabits(root, app) {
    const store = app.store;
    const weekStart = app.state.habitWeekStart;
    const weekDates = U.getWeekDates(weekStart);
    const today = U.todayKey();

    const avgPct =
      store.habits.length > 0
        ? Math.round(
            store.habits.reduce((sum, h) => sum + S.calcHabitPercent(h), 0) /
              store.habits.length
          )
        : 0;
    const bestStreak = store.habits.reduce(
      (max, h) => Math.max(max, S.calcHabitStreak(h)),
      0
    );
    const doneToday = store.habits.filter((h) => h.logs && h.logs[today]).length;

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Habit Tracker</h1>
          <p class="page-subtitle mono">${U.escapeHtml(U.formatWeekRange(weekStart))} · Build small routines gently</p>
        </div>
        <div class="date-controls">
          <div class="date-step-group">
            <button type="button" class="date-step-btn" id="hab-prev-btn" aria-label="Previous week">${U.ICONS.chevronLeft}</button>
            <button type="button" class="date-step-btn" id="hab-this-btn">This Week</button>
            <button type="button" class="date-step-btn" id="hab-next-btn" aria-label="Next week">${U.ICONS.chevronRight}</button>
          </div>
        </div>
      </div>

      <section class="stats-strip" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
        <div class="stat-card">
          <div class="stat-label">Completed Today</div>
          <div class="stat-value">${doneToday}/${store.habits.length}</div>
          <div class="stat-sub">Daily check-ins</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Average Completion</div>
          <div class="stat-value">${avgPct}%</div>
          <div class="stat-sub">Since start dates</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Longest Active Streak</div>
          <div class="stat-value">${bestStreak} ${bestStreak === 1 ? "day" : "days"}</div>
          <div class="stat-sub">Keep going gently</div>
        </div>
      </section>

      <!-- Add Habit Form -->
      <section class="card" style="margin-bottom:20px;">
        <h2 class="card-title" style="margin-bottom:12px;">Add a New Habit</h2>
        <form id="habit-add-form" class="form-row">
          <input type="text" id="habit-name-input" class="input input-sm grow" placeholder="Habit name (e.g. Morning stretch, Read 15 pages)" required />
          <input type="text" id="habit-note-input" class="input input-sm grow" placeholder="Short note (optional)" />
          <input type="date" id="habit-start-input" class="input input-sm mono" style="width:155px;" value="${U.escapeHtml(today)}" aria-label="Habit start date" required />
          <button type="submit" class="btn btn-primary btn-sm">${U.ICONS.plus}<span>Add Habit</span></button>
        </form>
      </section>

      <!-- Weekly 7-Day Tracking Grid -->
      ${
        store.habits.length === 0
          ? `<div class="empty-state">
               <p class="empty-state-title">No habits tracked yet</p>
               <p class="empty-state-sub">Start with one small, repeatable habit using the form above.</p>
             </div>`
          : `<div class="habit-table-wrap">
               <table class="habit-table">
                 <thead>
                   <tr>
                     <th class="habit-name-cell">Habit</th>
                     ${weekDates
                       .map(
                         (dk, idx) => `
                         <th class="${dk === today ? "today-col" : ""}">
                           <div>${U.WEEKDAYS_SHORT[idx]}</div>
                           <div class="mono" style="font-weight:400; font-size:0.7rem; opacity:0.8;">${U.fromKey(dk).getDate()}</div>
                         </th>`
                       )
                       .join("")}
                     <th>Streak</th>
                     <th>Done %</th>
                     <th>Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   ${store.habits
                     .map((h) => {
                       const streak = S.calcHabitStreak(h);
                       const pct = S.calcHabitPercent(h);
                       return `
                         <tr>
                           <td class="habit-name-cell">
                             <div class="habit-name">${U.escapeHtml(h.name)}</div>
                             <div class="habit-start">
                               Started ${U.escapeHtml(U.formatShortDate(h.startDate))}${h.note ? ` · ${U.escapeHtml(h.note)}` : ""}
                             </div>
                           </td>
                           ${weekDates
                             .map((dk) => {
                               const checked = Boolean(h.logs && h.logs[dk]);
                               const beforeStart = dk < h.startDate;
                               return `
                                 <td>
                                   <button
                                     type="button"
                                     class="habit-day-btn ${checked ? "checked" : ""}"
                                     data-habit-toggle="${U.escapeHtml(h.id)}::${U.escapeHtml(dk)}"
                                     ${beforeStart ? "disabled title=\"Before start date\"" : `title="${U.escapeHtml(h.name)} — ${U.escapeHtml(U.formatShortDate(dk))}"`}
                                     aria-label="${checked ? "Unmark" : "Mark"} ${U.escapeHtml(h.name)} on ${U.escapeHtml(dk)}"
                                   >
                                     ${checked ? U.ICONS.check : ""}
                                   </button>
                                 </td>`;
                             })
                             .join("")}
                           <td class="habit-metric" style="white-space:nowrap;">
                             <span style="color:var(--brown); vertical-align:middle; margin-right:3px;">${streak > 0 ? U.ICONS.flame : ""}</span>${streak}d
                           </td>
                           <td class="habit-metric">${pct}%</td>
                           <td>
                             <div style="display:inline-flex; gap:2px;">
                               <button type="button" class="icon-btn icon-btn-sm" data-habit-edit="${U.escapeHtml(h.id)}" aria-label="Edit habit">${U.ICONS.edit}</button>
                               <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-habit-del="${U.escapeHtml(h.id)}" aria-label="Delete habit">${U.ICONS.trash}</button>
                             </div>
                           </td>
                         </tr>`;
                     })
                     .join("")}
                 </tbody>
               </table>
             </div>`
      }
    `;

    // Week navigation
    root.querySelector("#hab-prev-btn").addEventListener("click", () => {
      app.state.habitWeekStart = U.addDays(weekStart, -7);
      app.render();
    });
    root.querySelector("#hab-next-btn").addEventListener("click", () => {
      app.state.habitWeekStart = U.addDays(weekStart, 7);
      app.render();
    });
    root.querySelector("#hab-this-btn").addEventListener("click", () => {
      app.state.habitWeekStart = U.getWeekStartKey(U.todayKey());
      app.render();
    });

    // Add habit
    root.querySelector("#habit-add-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = root.querySelector("#habit-name-input").value.trim();
      const note = root.querySelector("#habit-note-input").value.trim();
      const startDate = root.querySelector("#habit-start-input").value || today;
      if (!name) return;
      store.habits.push({
        id: U.uid(),
        name,
        note,
        startDate,
        logs: {},
      });
      app.persist("Habit added");
      app.render();
    });

    // Toggle daily completion
    root.querySelectorAll("[data-habit-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [id, dk] = btn.getAttribute("data-habit-toggle").split("::");
        const h = store.habits.find((item) => item.id === id);
        if (!h) return;
        if (!h.logs) h.logs = {};
        if (h.logs[dk]) {
          delete h.logs[dk];
          app.persistSilent();
        } else {
          h.logs[dk] = true;
          app.persist("Habit checked off");
        }
        app.render();
      });
    });

    // Edit habit
    root.querySelectorAll("[data-habit-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-habit-edit");
        const h = store.habits.find((item) => item.id === id);
        if (!h) return;
        app.openEditModal({
          title: "Edit Habit",
          fieldsHtml: `
            <div class="field-group">
              <label class="field-label" for="modal-hab-name">Habit name</label>
              <input id="modal-hab-name" name="name" class="input" value="${U.escapeHtml(h.name)}" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="modal-hab-note">Note (optional)</label>
              <input id="modal-hab-note" name="note" class="input" value="${U.escapeHtml(h.note || "")}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="modal-hab-start">Start date</label>
              <input id="modal-hab-start" name="startDate" type="date" class="input mono" value="${U.escapeHtml(h.startDate)}" required />
            </div>
          `,
          onSave: (form) => {
            const nextName = form.name.value.trim();
            if (!nextName) return;
            h.name = nextName;
            h.note = form.note.value.trim();
            h.startDate = form.startDate.value || h.startDate;
            app.persist("Habit updated");
            app.render();
          },
        });
      });
    });

    // Delete habit
    root.querySelectorAll("[data-habit-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-habit-del");
        const h = store.habits.find((item) => item.id === id);
        if (!h) return;
        app.confirm({
          title: "Delete habit?",
          message: `Remove "${h.name}" and its tracking history?`,
          onConfirm: () => {
            store.habits = store.habits.filter((item) => item.id !== id);
            app.persist("Habit deleted");
            app.render();
          },
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Daily Journal View
     ------------------------------------------------------------------------ */
  const MOODS = ["Calm", "Grateful", "Focused", "Energized", "Reflective", "Tired"];

  function renderJournal(root, app) {
    const store = app.store;
    const dateKey = app.state.journalDate;
    const entry = store.journal[dateKey] || {
      title: "",
      mood: "Calm",
      content: "",
      updatedAt: null,
    };
    const hasSavedEntry = Boolean(
      store.journal[dateKey] &&
        (store.journal[dateKey].title.trim() || store.journal[dateKey].content.trim())
    );

    const search = (app.state.journalSearch || "").trim().toLowerCase();
    const pastEntries = Object.keys(store.journal)
      .filter((k) => {
        const e = store.journal[k];
        if (!e || (!e.title.trim() && !e.content.trim())) return false;
        if (!search) return true;
        return (
          e.title.toLowerCase().includes(search) ||
          e.content.toLowerCase().includes(search) ||
          (e.mood || "").toLowerCase().includes(search) ||
          k.includes(search)
        );
      })
      .sort((a, b) => b.localeCompare(a));

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Daily Journal</h1>
          <p class="page-subtitle">A quiet, distraction-free notebook page saved by date.</p>
        </div>
        <div class="date-controls">
          <div class="date-step-group">
            <button type="button" class="date-step-btn" id="jr-prev-btn" aria-label="Previous day">${U.ICONS.chevronLeft}</button>
            <button type="button" class="date-step-btn" id="jr-today-btn">Today</button>
            <button type="button" class="date-step-btn" id="jr-next-btn" aria-label="Next day">${U.ICONS.chevronRight}</button>
          </div>
          <input type="date" id="jr-date-picker" class="input input-sm mono" style="width:auto;" value="${U.escapeHtml(dateKey)}" aria-label="Select journal date" />
        </div>
      </div>

      <div class="journal-layout">
        <!-- Notebook Paper -->
        <article class="notebook-card">
          <div class="notebook-banner">
            <img
              src="/src/assets/images/mychronicle_journal_header_1798522478469.jpg"
              alt="Pressed sage leaves resting on cream cotton paper"
              referrerpolicy="no-referrer"
              onerror="this.style.display='none'"
            />
          </div>

          <div class="notebook-inner">
            <div class="notebook-meta-row">
              <span class="mono" style="font-size:0.8rem; color:var(--text-muted);">${U.escapeHtml(U.formatLongDate(dateKey))}</span>
              <div style="display:flex; align-items:center; gap:8px;">
                <label for="jr-mood-select" style="font-size:0.78rem; color:var(--text-muted);">Mood:</label>
                <select id="jr-mood-select" class="select input-sm" style="width:130px;">
                  ${MOODS.map(
                    (m) => `<option value="${m}" ${entry.mood === m ? "selected" : ""}>${m}</option>`
                  ).join("")}
                </select>
              </div>
            </div>

            <input
              type="text"
              id="jr-title-input"
              class="notebook-title-input"
              placeholder="Give today's page a title..."
              value="${U.escapeHtml(entry.title)}"
            />

            <textarea
              id="jr-content-input"
              class="notebook-textarea"
              placeholder="Begin writing freely. Your words autosave as you pause..."
            >${U.escapeHtml(entry.content)}</textarea>

            <div class="notebook-footer">
              <div style="display:flex; align-items:center; gap:12px;">
                <span class="mono" id="jr-word-count">${U.countWords(entry.content)} words</span>
                <span aria-hidden="true">·</span>
                <span id="jr-save-status">${entry.updatedAt ? `Saved ${U.formatSavedClock(new Date(entry.updatedAt))}` : "Not saved yet"}</span>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                ${
                  hasSavedEntry
                    ? `<button type="button" id="jr-delete-btn" class="btn btn-sm btn-ghost" style="color:var(--danger);">${U.ICONS.trash}<span>Delete</span></button>`
                    : ""
                }
                <button type="button" id="jr-save-btn" class="btn btn-primary btn-sm">Save Entry</button>
              </div>
            </div>
          </div>
        </article>

        <!-- Archive Sidebar -->
        <aside class="card">
          <div class="card-header">
            <h2 class="card-title">Past Entries</h2>
            <span class="card-meta mono">${pastEntries.length}</span>
          </div>
          <div style="position:relative; margin-bottom:12px;">
            <span style="position:absolute; left:10px; top:50%; transform:translateY(-50%); color:var(--text-muted); pointer-events:none;">${U.ICONS.search}</span>
            <input
              type="search"
              id="jr-search-input"
              class="input input-sm"
              style="padding-left:32px;"
              placeholder="Search entries..."
              value="${U.escapeHtml(app.state.journalSearch || "")}"
            />
          </div>
          ${
            pastEntries.length === 0
              ? `<div class="empty-state">
                   <p class="empty-state-title">No journal entries found</p>
                   <p class="empty-state-sub">${search ? "Try a different search term." : "Write your first page to build your archive."}</p>
                 </div>`
              : `<div class="journal-archive-list">
                  ${pastEntries
                    .map((k) => {
                      const e = store.journal[k];
                      return `
                        <button type="button" class="archive-item ${k === dateKey ? "active" : ""}" data-jr-open="${U.escapeHtml(k)}">
                          <div class="archive-item-date">${U.escapeHtml(U.formatMediumDate(k))} · ${U.escapeHtml(e.mood || "Note")}</div>
                          <div class="archive-item-title">${U.escapeHtml(e.title || "Untitled entry")}</div>
                          <div class="archive-item-preview">${U.escapeHtml(e.content)}</div>
                        </button>`;
                    })
                    .join("")}
                 </div>`
          }
        </aside>
      </div>
    `;

    // Helper to save current fields
    const titleEl = root.querySelector("#jr-title-input");
    const contentEl = root.querySelector("#jr-content-input");
    const moodEl = root.querySelector("#jr-mood-select");
    const statusEl = root.querySelector("#jr-save-status");
    const countEl = root.querySelector("#jr-word-count");

    function commitJournal(showToast) {
      const title = titleEl.value;
      const content = contentEl.value;
      const mood = moodEl.value;
      if (!title.trim() && !content.trim()) {
        delete store.journal[dateKey];
        app.persistSilent();
        if (statusEl) statusEl.textContent = "Blank page";
        if (showToast) app.render();
        return;
      }
      store.journal[dateKey] = {
        title,
        mood,
        content,
        updatedAt: new Date().toISOString(),
      };
      if (showToast) {
        app.persist("Journal entry saved");
        app.render();
      } else {
        app.persistSilent();
        if (statusEl) statusEl.textContent = `Saved ${U.formatSavedClock()}`;
      }
    }

    let autoTimer = null;
    const scheduleAutosave = () => {
      if (countEl) countEl.textContent = `${U.countWords(contentEl.value)} words`;
      if (statusEl) statusEl.textContent = "Saving...";
      clearTimeout(autoTimer);
      autoTimer = setTimeout(() => commitJournal(false), 500);
    };

    titleEl.addEventListener("input", scheduleAutosave);
    contentEl.addEventListener("input", scheduleAutosave);
    moodEl.addEventListener("change", () => commitJournal(false));

    root.querySelector("#jr-save-btn").addEventListener("click", () => {
      clearTimeout(autoTimer);
      commitJournal(true);
    });

    const delBtn = root.querySelector("#jr-delete-btn");
    if (delBtn) {
      delBtn.addEventListener("click", () => {
        app.confirm({
          title: "Delete journal entry?",
          message: `Permanently delete the journal entry for ${U.formatMediumDate(dateKey)}?`,
          onConfirm: () => {
            delete store.journal[dateKey];
            app.persist("Journal entry deleted");
            app.render();
          },
        });
      });
    }

    // Date navigation
    root.querySelector("#jr-prev-btn").addEventListener("click", () => {
      app.state.journalDate = U.addDays(dateKey, -1);
      app.render();
    });
    root.querySelector("#jr-next-btn").addEventListener("click", () => {
      app.state.journalDate = U.addDays(dateKey, 1);
      app.render();
    });
    root.querySelector("#jr-today-btn").addEventListener("click", () => {
      app.state.journalDate = U.todayKey();
      app.render();
    });
    root.querySelector("#jr-date-picker").addEventListener("change", (e) => {
      if (e.target.value) {
        app.state.journalDate = e.target.value;
        app.render();
      }
    });

    // Archive open & search
    root.querySelectorAll("[data-jr-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        app.state.journalDate = btn.getAttribute("data-jr-open");
        app.render();
      });
    });

    root.querySelector("#jr-search-input").addEventListener("input", (e) => {
      app.state.journalSearch = e.target.value;
      const cursorPos = e.target.selectionStart;
      app.render();
      const refreshed = root.querySelector("#jr-search-input");
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(cursorPos, cursorPos);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Settings View
     ------------------------------------------------------------------------ */
  function renderSettings(root, app) {
    const store = app.store;
    const totalDailyDays = Object.keys(store.daily).length;
    const totalJournal = Object.keys(store.journal).length;
    const totalHabits = store.habits.length;

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Settings</h1>
          <p class="page-subtitle">Personalize MyChronicle and manage your locally stored journal data.</p>
        </div>
      </div>

      <div class="settings-grid">
        <section class="card">
          <h2 class="card-title" style="margin-bottom:16px;">Personalization</h2>
          <form id="settings-profile-form" class="field-group">
            <label class="field-label" for="settings-name-input">Your name (shown in greeting)</label>
            <div class="form-row">
              <input
                type="text"
                id="settings-name-input"
                class="input input-sm grow"
                placeholder="e.g. Clara, Aarav, Sam"
                value="${U.escapeHtml(store.settings.name)}"
              />
              <button type="submit" class="btn btn-primary btn-sm">Save</button>
            </div>
          </form>

          <div class="setting-row" style="margin-top:8px;">
            <div>
              <div class="setting-name">Appearance</div>
              <div class="setting-desc">Switch between warm ivory light mode and calm dark mode.</div>
            </div>
            <button type="button" id="settings-theme-btn" class="btn btn-secondary btn-sm">
              ${store.settings.theme === "dark" ? "Use Light Mode" : "Use Dark Mode"}
            </button>
          </div>
        </section>

        <section class="card">
          <h2 class="card-title" style="margin-bottom:16px;">Local Data & Backup</h2>
          <div class="setting-row">
            <div>
              <div class="setting-name">Your saved archive</div>
              <div class="setting-desc mono">${totalDailyDays} daily pages · ${totalHabits} habits · ${totalJournal} journal entries</div>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-name">Export backup</div>
              <div class="setting-desc">Download a JSON file containing all your plans and entries.</div>
            </div>
            <button type="button" id="settings-export-btn" class="btn btn-secondary btn-sm">
              ${U.ICONS.download}<span>Export</span>
            </button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-name">Import backup</div>
              <div class="setting-desc">Restore a previously exported MyChronicle JSON file.</div>
            </div>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${U.ICONS.upload}<span>Import</span>
              <input type="file" id="settings-import-input" accept=".json,application/json" style="display:none;" />
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-name">Sample content</div>
              <div class="setting-desc">${store.settings.sampleLoaded ? "Starter sample items are currently loaded. Remove them anytime." : "Load realistic starter content to explore every section."}</div>
            </div>
            ${
              store.settings.sampleLoaded
                ? `<button type="button" id="settings-remove-sample-btn" class="btn btn-secondary btn-sm">Remove samples</button>`
                : `<button type="button" id="settings-load-sample-btn" class="btn btn-secondary btn-sm">Load samples</button>`
            }
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-name" style="color:var(--danger);">Reset all data</div>
              <div class="setting-desc">Permanently erase every task, habit, and journal page from this browser.</div>
            </div>
            <button type="button" id="settings-reset-btn" class="btn btn-danger btn-sm">Reset</button>
          </div>
        </section>
      </div>
    `;

    root.querySelector("#settings-profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      store.settings.name = root.querySelector("#settings-name-input").value.trim();
      app.persist("Profile name saved");
    });

    root.querySelector("#settings-theme-btn").addEventListener("click", () => {
      app.toggleTheme();
      app.render();
    });

    root.querySelector("#settings-export-btn").addEventListener("click", () => {
      S.exportJson(store);
      app.toast("Backup file downloaded");
    });

    root.querySelector("#settings-import-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          app.replaceStore(S.normalizeStore(parsed));
          app.toast("Backup restored successfully");
        } catch {
          app.toast("Could not read that JSON backup file");
        }
      };
      reader.readAsText(file);
    });

    const removeBtn = root.querySelector("#settings-remove-sample-btn");
    if (removeBtn) {
      removeBtn.addEventListener("click", () => {
        app.confirm({
          title: "Remove sample items?",
          message: "This will clear only the starter sample content while keeping anything you added yourself.",
          onConfirm: () => {
            S.removeSampleContent(store);
            app.persist("Sample content removed");
            app.render();
          },
        });
      });
    }

    const loadBtn = root.querySelector("#settings-load-sample-btn");
    if (loadBtn) {
      loadBtn.addEventListener("click", () => {
        app.confirm({
          title: "Load sample content?",
          message: "Replace current planner data with realistic starter entries across all pages?",
          confirmLabel: "Load samples",
          onConfirm: () => {
            const sample = S.createSampleData();
            sample.settings.name = store.settings.name;
            sample.settings.theme = store.settings.theme;
            app.replaceStore(sample);
            app.toast("Sample content loaded");
          },
        });
      });
    }

    root.querySelector("#settings-reset-btn").addEventListener("click", () => {
      app.confirm({
        title: "Reset all MyChronicle data?",
        message: "This permanently clears all daily plans, weekly plans, to-dos, habits, and journal entries stored in this browser.",
        confirmLabel: "Reset everything",
        onConfirm: () => {
          const fresh = S.createEmptyStore();
          fresh.settings.theme = store.settings.theme;
          app.replaceStore(fresh);
          app.toast("All planner data cleared");
        },
      });
    });
  }

  window.MCViewsMore = {
    renderTodos,
    renderHabits,
    renderJournal,
    renderSettings,
  };
})();
