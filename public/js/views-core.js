/* ==========================================================================
   MyChronicle — Core Views: Dashboard, Daily Planner, Weekly Planner
   ========================================================================== */

(function () {
  "use strict";

  const U = window.MCUtils;
  const S = window.MCStorage;

  /* ------------------------------------------------------------------------
     1. Dashboard View
     ------------------------------------------------------------------------ */
  function renderDashboard(root, app) {
    const store = app.store;
    const today = U.todayKey();
    const daily = S.ensureDaily(store, today);
    const quote = U.getDailyQuote(today);
    const weekStart = U.getWeekStartKey(today);
    const weekDates = U.getWeekDates(weekStart);
    const weekly = S.ensureWeekly(store, weekStart);
    const reminders = S.getUpcomingReminders(store, 5);

    // Daily stats
    const totalDaily = daily.tasks.length;
    const doneDaily = daily.tasks.filter((t) => t.done).length;
    const dailyPct = totalDaily > 0 ? Math.round((doneDaily / totalDaily) * 100) : 0;

    // Weekly stats (daily tasks + weekly day cards)
    let weekTotal = 0;
    let weekDone = 0;
    const dayBars = weekDates.map((dk, idx) => {
      const wTasks = weekly.days[idx] || [];
      const dTasks = store.daily[dk]?.tasks || [];
      const tot = wTasks.length + dTasks.length;
      const dn =
        wTasks.filter((t) => t.done).length + dTasks.filter((t) => t.done).length;
      weekTotal += tot;
      weekDone += dn;
      const pct = tot > 0 ? Math.round((dn / tot) * 100) : 0;
      return { idx, dk, label: U.WEEKDAYS_SHORT[idx], pct, tot, dn, isToday: dk === today };
    });
    const weekPct = weekTotal > 0 ? Math.round((weekDone / weekTotal) * 100) : 0;

    // Habits completed today
    const totalHabits = store.habits.length;
    const doneHabitsToday = store.habits.filter((h) => h.logs && h.logs[today]).length;

    // Sort today's tasks by priority & completion
    const rank = { high: 0, medium: 1, low: 2 };
    const sortedTasks = [...daily.tasks].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1);
    });

    const goalsDone = weekly.goals.filter((g) => g.text.trim() && g.done).length;
    const goalsTotal = weekly.goals.filter((g) => g.text.trim()).length;

    root.innerHTML = `
      <section class="hero-banner">
        <div class="hero-copy">
          <div class="hero-date">${U.escapeHtml(U.formatLongDate(today))}</div>
          <h1 class="hero-greeting">${U.escapeHtml(U.getGreeting(store.settings.name))}</h1>
          <blockquote class="hero-quote">
            “${U.escapeHtml(quote.text)}”
            <span class="hero-quote-author">— ${U.escapeHtml(quote.author)}</span>
          </blockquote>
        </div>
        <div class="hero-media">
          <img
            src="/src/assets/images/mychronicle_dashboard_banner_1798522478622.jpg"
            alt="Open warm ivory linen journal with a sage ribbon bookmark and brass pen"
            referrerpolicy="no-referrer"
            onerror="this.style.display='none'"
          />
        </div>
      </section>

      <section class="stats-strip" aria-label="Today's summary">
        <div class="stat-card">
          <div class="stat-label">Today's Tasks</div>
          <div class="stat-value">${doneDaily}/${totalDaily}</div>
          <div class="stat-sub">${dailyPct}% complete</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Weekly Progress</div>
          <div class="stat-value">${weekPct}%</div>
          <div class="stat-sub">${weekDone} of ${weekTotal} planned tasks</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Habits Today</div>
          <div class="stat-value">${doneHabitsToday}/${totalHabits}</div>
          <div class="stat-sub">${goalsDone}/${goalsTotal || 3} weekly goals</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Upcoming Reminders</div>
          <div class="stat-value">${reminders.length}</div>
          <div class="stat-sub">${store.journal[today]?.content?.trim() ? "Journal written today" : "Journal open for today"}</div>
        </div>
      </section>

      <div class="dashboard-grid">
        <div class="stack-20">
          <!-- Today's Focus -->
          <section class="focus-card">
            <div class="card-header">
              <h2 class="card-title">Today's Focus</h2>
              <button type="button" class="btn btn-sm btn-ghost" data-nav="daily">Open Daily</button>
            </div>
            <textarea
              id="dash-focus-input"
              class="focus-textarea"
              rows="2"
              placeholder="What matters most today? Write one calm sentence..."
            >${U.escapeHtml(daily.focus)}</textarea>
            <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center;">
              <span class="card-meta" id="dash-focus-status">Autosaves as you pause typing</span>
              <span class="card-meta mono">${dailyPct}% done today</span>
            </div>
            <div class="progress-track" style="margin-top: 8px;">
              <div class="progress-fill" style="width: ${dailyPct}%"></div>
            </div>
          </section>

          <!-- Today's Priorities -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Today's Priorities</h2>
              <button type="button" class="btn btn-sm btn-secondary" data-nav="daily">
                ${U.ICONS.plus}<span>Manage</span>
              </button>
            </div>
            ${
              sortedTasks.length === 0
                ? `<div class="empty-state">
                     <p class="empty-state-title">A fresh page for today</p>
                     <p class="empty-state-sub">Add tasks in the Daily Planner to track your priorities here.</p>
                     <button type="button" class="btn btn-primary btn-sm" style="margin-top:12px;" data-nav="daily">Plan Today</button>
                   </div>`
                : `<div class="item-list">
                    ${sortedTasks
                      .slice(0, 6)
                      .map(
                        (t) => `
                        <div class="item-row">
                          <button
                            type="button"
                            class="check-btn ${t.done ? "checked" : ""}"
                            data-dash-toggle-task="${U.escapeHtml(t.id)}"
                            aria-label="Toggle ${U.escapeHtml(t.title)}"
                          >
                            ${t.done ? U.ICONS.check : ""}
                          </button>
                          <div class="item-body">
                            <div class="item-title ${t.done ? "done" : ""}">${U.escapeHtml(t.title)}</div>
                            <div class="item-meta">
                              <span class="priority-label priority-${U.escapeHtml(t.priority)}">${U.escapeHtml(t.priority.charAt(0).toUpperCase() + t.priority.slice(1))} priority</span>
                            </div>
                          </div>
                        </div>`
                      )
                      .join("")}
                   </div>`
            }
          </section>
        </div>

        <div class="stack-20">
          <!-- Weekly Progress Overview -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Weekly Overview</h2>
              <span class="card-meta mono">${U.escapeHtml(U.formatWeekRange(weekStart))}</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:var(--text-secondary); margin-bottom:6px;">
              <span>Week completion</span>
              <span class="mono">${weekPct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${weekPct}%"></div>
            </div>
            <div class="week-mini-grid">
              ${dayBars
                .map(
                  (b) => `
                  <div class="week-mini-col ${b.isToday ? "today" : ""}" title="${U.escapeHtml(b.label)}: ${b.dn}/${b.tot} done">
                    <div class="week-mini-bar-track">
                      <div class="week-mini-bar-fill" style="height:${b.tot > 0 ? Math.max(8, b.pct) : 0}%"></div>
                    </div>
                    <span class="week-mini-day">${U.escapeHtml(b.label)}</span>
                  </div>`
                )
                .join("")}
            </div>
          </section>

          <!-- Upcoming Reminders -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Upcoming Reminders</h2>
              <button type="button" class="btn btn-sm btn-ghost" data-nav="daily">Add</button>
            </div>
            ${
              reminders.length === 0
                ? `<div class="empty-state">
                     <p class="empty-state-title">No upcoming reminders</p>
                     <p class="empty-state-sub">Add timed reminders in your Daily Planner.</p>
                   </div>`
                : `<div class="item-list">
                    ${reminders
                      .map(
                        (r) => `
                        <div class="item-row">
                          <button
                            type="button"
                            class="check-btn"
                            data-dash-complete-rem="${U.escapeHtml(r.dateKey)}::${U.escapeHtml(r.id)}"
                            aria-label="Complete reminder ${U.escapeHtml(r.text)}"
                          ></button>
                          <div class="item-body">
                            <div class="item-title">${U.escapeHtml(r.text)}</div>
                            <div class="item-meta">
                              <span class="mono">${r.time ? U.escapeHtml(U.formatTime(r.time)) : "Anytime"}</span>
                              <span aria-hidden="true">·</span>
                              <span>${r.dateKey === today ? "Today" : U.escapeHtml(U.formatShortDate(r.dateKey))}</span>
                            </div>
                          </div>
                        </div>`
                      )
                      .join("")}
                   </div>`
            }
          </section>

          <!-- Quick Navigation -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Quick Navigation</h2>
            </div>
            <div class="quick-nav-grid">
              <button type="button" class="quick-nav-tile" data-nav="daily">
                <div>
                  <div class="quick-nav-tile-title">Daily Planner</div>
                  <div class="quick-nav-tile-sub">Focus, tasks & reminders</div>
                </div>
                ${U.ICONS.arrowRight}
              </button>
              <button type="button" class="quick-nav-tile" data-nav="weekly">
                <div>
                  <div class="quick-nav-tile-title">Weekly Planner</div>
                  <div class="quick-nav-tile-sub">Goals & 7-day layout</div>
                </div>
                ${U.ICONS.arrowRight}
              </button>
              <button type="button" class="quick-nav-tile" data-nav="todos">
                <div>
                  <div class="quick-nav-tile-title">To-Do List</div>
                  <div class="quick-nav-tile-sub">Morning, afternoon, night</div>
                </div>
                ${U.ICONS.arrowRight}
              </button>
              <button type="button" class="quick-nav-tile" data-nav="habits">
                <div>
                  <div class="quick-nav-tile-title">Habit Tracker</div>
                  <div class="quick-nav-tile-sub">Weekly streaks & grid</div>
                </div>
                ${U.ICONS.arrowRight}
              </button>
              <button type="button" class="quick-nav-tile" data-nav="journal" style="grid-column: 1 / -1;">
                <div>
                  <div class="quick-nav-tile-title">Daily Journal</div>
                  <div class="quick-nav-tile-sub">Open your distraction-free notebook page</div>
                </div>
                ${U.ICONS.arrowRight}
              </button>
            </div>
          </section>
        </div>
      </div>
    `;

    // Bind Today's Focus autosave
    const focusEl = root.querySelector("#dash-focus-input");
    const focusStatus = root.querySelector("#dash-focus-status");
    let focusTimer = null;
    if (focusEl) {
      focusEl.addEventListener("input", () => {
        daily.focus = focusEl.value;
        if (focusStatus) focusStatus.textContent = "Saving...";
        clearTimeout(focusTimer);
        focusTimer = setTimeout(() => {
          app.persistSilent();
          if (focusStatus) focusStatus.textContent = `Saved ${U.formatSavedClock()}`;
        }, 400);
      });
    }

    // Bind task toggles
    root.querySelectorAll("[data-dash-toggle-task]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-dash-toggle-task");
        const task = daily.tasks.find((t) => t.id === id);
        if (task) {
          task.done = !task.done;
          app.persist(task.done ? "Task completed" : "Task reopened");
          app.render();
        }
      });
    });

    // Bind reminder completion
    root.querySelectorAll("[data-dash-complete-rem]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [dk, id] = btn.getAttribute("data-dash-complete-rem").split("::");
        const d = S.ensureDaily(store, dk);
        const rem = d.reminders.find((r) => r.id === id);
        if (rem) {
          rem.done = true;
          app.persist("Reminder marked done");
          app.render();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Daily Planner View
     ------------------------------------------------------------------------ */
  function renderDaily(root, app) {
    const store = app.store;
    const dateKey = app.state.dailyDate;
    const daily = S.ensureDaily(store, dateKey);
    const filter = app.state.dailyFilter || "all";

    const total = daily.tasks.length;
    const done = daily.tasks.filter((t) => t.done).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    const groups = ["high", "medium", "low"].filter(
      (p) => filter === "all" || filter === p
    );

    const sortedReminders = [...daily.reminders].sort((a, b) =>
      (a.time || "99:99").localeCompare(b.time || "99:99")
    );

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Daily Planner</h1>
          <p class="page-subtitle">${U.escapeHtml(U.formatLongDate(dateKey))}</p>
        </div>
        <div class="date-controls">
          <div class="date-step-group">
            <button type="button" class="date-step-btn" id="daily-prev-btn" aria-label="Previous day">${U.ICONS.chevronLeft}</button>
            <button type="button" class="date-step-btn" id="daily-today-btn">Today</button>
            <button type="button" class="date-step-btn" id="daily-next-btn" aria-label="Next day">${U.ICONS.chevronRight}</button>
          </div>
          <input type="date" id="daily-date-picker" class="input input-sm mono" style="width:auto;" value="${U.escapeHtml(dateKey)}" aria-label="Select date" />
        </div>
      </div>

      <!-- Today's Focus -->
      <section class="focus-card" style="margin-bottom:20px;">
        <div class="card-header" style="margin-bottom:10px;">
          <h2 class="card-title">Today's Focus</h2>
          <span class="card-meta" id="daily-focus-status">${done}/${total} tasks · ${pct}% done</span>
        </div>
        <textarea
          id="daily-focus-input"
          class="focus-textarea"
          rows="2"
          placeholder="Write the most important focus for this day..."
        >${U.escapeHtml(daily.focus)}</textarea>
        <div class="progress-track" style="margin-top:12px;">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </section>

      <div class="daily-grid">
        <!-- Left: Things to Do grouped by Priority -->
        <section class="card">
          <div class="card-header" style="flex-wrap:wrap;">
            <h2 class="card-title">Things to Do & Priorities</h2>
            <div class="segmented" role="tablist" aria-label="Filter by priority">
              ${["all", "high", "medium", "low"]
                .map(
                  (f) => `<button type="button" class="segmented-btn ${filter === f ? "active" : ""}" data-daily-filter="${f}">${f.charAt(0).toUpperCase() + f.slice(1)}</button>`
                )
                .join("")}
            </div>
          </div>

          <form id="daily-task-form" class="form-row" style="margin-bottom:18px;">
            <input type="text" id="daily-task-input" class="input input-sm grow" placeholder="Add a new task..." required />
            <select id="daily-task-priority" class="select input-sm" style="width:120px;" aria-label="Task priority">
              <option value="high">High</option>
              <option value="medium" selected>Medium</option>
              <option value="low">Low</option>
            </select>
            <button type="submit" class="btn btn-primary btn-sm">${U.ICONS.plus}<span>Add</span></button>
          </form>

          ${
            total === 0
              ? `<div class="empty-state">
                   <p class="empty-state-title">No tasks for this day yet</p>
                   <p class="empty-state-sub">Add a task above and assign it High, Medium, or Low priority.</p>
                 </div>`
              : groups
                  .map((priority) => {
                    const list = daily.tasks.filter((t) => t.priority === priority);
                    if (list.length === 0 && filter === "all") return "";
                    const label = priority.charAt(0).toUpperCase() + priority.slice(1) + " Priority";
                    return `
                      <div class="priority-group">
                        <div class="priority-group-header ${priority}">
                          <span>${label}</span>
                          <span class="mono">${list.filter((t) => t.done).length}/${list.length}</span>
                        </div>
                        ${
                          list.length === 0
                            ? `<p class="card-meta" style="padding:8px 8px 12px;">No ${priority} priority tasks.</p>`
                            : `<div class="item-list">
                                ${list
                                  .map(
                                    (t) => `
                                    <div class="item-row">
                                      <button type="button" class="check-btn ${t.done ? "checked" : ""}" data-task-toggle="${U.escapeHtml(t.id)}" aria-label="Toggle task">
                                        ${t.done ? U.ICONS.check : ""}
                                      </button>
                                      <div class="item-body">
                                        <div class="item-title ${t.done ? "done" : ""}">${U.escapeHtml(t.title)}</div>
                                      </div>
                                      <div class="item-actions">
                                        <button type="button" class="icon-btn icon-btn-sm" data-task-edit="${U.escapeHtml(t.id)}" aria-label="Edit task" title="Edit">${U.ICONS.edit}</button>
                                        <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-task-del="${U.escapeHtml(t.id)}" aria-label="Delete task" title="Delete">${U.ICONS.trash}</button>
                                      </div>
                                    </div>`
                                  )
                                  .join("")}
                               </div>`
                        }
                      </div>
                    `;
                  })
                  .join("")
          }
        </section>

        <!-- Right: Reminders + Notes -->
        <div class="stack-20">
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Reminders</h2>
              <span class="card-meta mono">${daily.reminders.filter((r) => !r.done).length} active</span>
            </div>

            <form id="daily-rem-form" class="stack-20" style="gap:10px; margin-bottom:16px;">
              <div class="form-row">
                <input type="time" id="daily-rem-time" class="input input-sm mono" style="width:128px;" value="09:00" aria-label="Reminder time" />
                <input type="text" id="daily-rem-text" class="input input-sm grow" placeholder="Reminder description..." required />
                <button type="submit" class="btn btn-primary btn-sm">${U.ICONS.plus}<span>Add</span></button>
              </div>
            </form>

            ${
              sortedReminders.length === 0
                ? `<div class="empty-state">
                     <p class="empty-state-title">No reminders set</p>
                     <p class="empty-state-sub">Keep gentle nudges with times right here.</p>
                   </div>`
                : `<div class="item-list">
                    ${sortedReminders
                      .map(
                        (r) => `
                        <div class="item-row">
                          <button type="button" class="check-btn ${r.done ? "checked" : ""}" data-rem-toggle="${U.escapeHtml(r.id)}" aria-label="Toggle reminder">
                            ${r.done ? U.ICONS.check : ""}
                          </button>
                          <div class="item-body">
                            <div class="item-title ${r.done ? "done" : ""}">${U.escapeHtml(r.text)}</div>
                            <div class="item-meta">
                              <span class="mono">${r.time ? U.escapeHtml(U.formatTime(r.time)) : "Anytime"}</span>
                            </div>
                          </div>
                          <div class="item-actions">
                            <button type="button" class="icon-btn icon-btn-sm" data-rem-edit="${U.escapeHtml(r.id)}" aria-label="Edit reminder">${U.ICONS.edit}</button>
                            <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-rem-del="${U.escapeHtml(r.id)}" aria-label="Delete reminder">${U.ICONS.trash}</button>
                          </div>
                        </div>`
                      )
                      .join("")}
                   </div>`
            }
          </section>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Notes</h2>
              <span class="card-meta" id="daily-notes-status">Autosaves automatically</span>
            </div>
            <textarea
              id="daily-notes-input"
              class="textarea"
              rows="6"
              placeholder="Write thoughts, small details, errands, or meeting notes..."
            >${U.escapeHtml(daily.notes)}</textarea>
          </section>
        </div>
      </div>
    `;

    // Date navigation
    root.querySelector("#daily-prev-btn").addEventListener("click", () => {
      app.state.dailyDate = U.addDays(dateKey, -1);
      app.render();
    });
    root.querySelector("#daily-next-btn").addEventListener("click", () => {
      app.state.dailyDate = U.addDays(dateKey, 1);
      app.render();
    });
    root.querySelector("#daily-today-btn").addEventListener("click", () => {
      app.state.dailyDate = U.todayKey();
      app.render();
    });
    root.querySelector("#daily-date-picker").addEventListener("change", (e) => {
      if (e.target.value) {
        app.state.dailyDate = e.target.value;
        app.render();
      }
    });

    // Priority filter buttons
    root.querySelectorAll("[data-daily-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        app.state.dailyFilter = btn.getAttribute("data-daily-filter");
        app.render();
      });
    });

    // Autosave Focus & Notes
    let focusT = null;
    root.querySelector("#daily-focus-input").addEventListener("input", (e) => {
      daily.focus = e.target.value;
      clearTimeout(focusT);
      focusT = setTimeout(() => {
        app.persistSilent();
        const el = root.querySelector("#daily-focus-status");
        if (el) el.textContent = `Saved ${U.formatSavedClock()}`;
      }, 350);
    });

    let notesT = null;
    root.querySelector("#daily-notes-input").addEventListener("input", (e) => {
      daily.notes = e.target.value;
      clearTimeout(notesT);
      notesT = setTimeout(() => {
        app.persistSilent();
        const el = root.querySelector("#daily-notes-status");
        if (el) el.textContent = `Saved ${U.formatSavedClock()}`;
      }, 350);
    });

    // Add task
    root.querySelector("#daily-task-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = root.querySelector("#daily-task-input");
      const pr = root.querySelector("#daily-task-priority").value;
      const title = input.value.trim();
      if (!title) return;
      daily.tasks.push({ id: U.uid(), title, priority: pr, done: false });
      app.persist("Task added");
      app.render();
    });

    // Toggle, edit, delete tasks
    root.querySelectorAll("[data-task-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = daily.tasks.find((item) => item.id === btn.getAttribute("data-task-toggle"));
        if (t) {
          t.done = !t.done;
          app.persist(t.done ? "Task completed" : "Task reopened");
          app.render();
        }
      });
    });

    root.querySelectorAll("[data-task-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = daily.tasks.find((item) => item.id === btn.getAttribute("data-task-edit"));
        if (!t) return;
        app.openEditModal({
          title: "Edit Task",
          fieldsHtml: `
            <div class="field-group">
              <label class="field-label" for="modal-task-title">Task</label>
              <input id="modal-task-title" name="title" class="input" value="${U.escapeHtml(t.title)}" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="modal-task-priority">Priority</label>
              <select id="modal-task-priority" name="priority" class="select">
                <option value="high" ${t.priority === "high" ? "selected" : ""}>High</option>
                <option value="medium" ${t.priority === "medium" ? "selected" : ""}>Medium</option>
                <option value="low" ${t.priority === "low" ? "selected" : ""}>Low</option>
              </select>
            </div>
          `,
          onSave: (form) => {
            const nextTitle = form.title.value.trim();
            if (!nextTitle) return;
            t.title = nextTitle;
            t.priority = form.priority.value;
            app.persist("Task updated");
            app.render();
          },
        });
      });
    });

    root.querySelectorAll("[data-task-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-task-del");
        const t = daily.tasks.find((item) => item.id === id);
        if (!t) return;
        app.confirm({
          title: "Delete task?",
          message: `Remove "${t.title}" from ${U.formatMediumDate(dateKey)}?`,
          onConfirm: () => {
            daily.tasks = daily.tasks.filter((item) => item.id !== id);
            app.persist("Task deleted");
            app.render();
          },
        });
      });
    });

    // Add reminder
    root.querySelector("#daily-rem-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const time = root.querySelector("#daily-rem-time").value;
      const text = root.querySelector("#daily-rem-text").value.trim();
      if (!text) return;
      daily.reminders.push({ id: U.uid(), time, text, done: false });
      app.persist("Reminder added");
      app.render();
    });

    // Toggle, edit, delete reminders
    root.querySelectorAll("[data-rem-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = daily.reminders.find((item) => item.id === btn.getAttribute("data-rem-toggle"));
        if (r) {
          r.done = !r.done;
          app.persist(r.done ? "Reminder completed" : "Reminder reopened");
          app.render();
        }
      });
    });

    root.querySelectorAll("[data-rem-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = daily.reminders.find((item) => item.id === btn.getAttribute("data-rem-edit"));
        if (!r) return;
        app.openEditModal({
          title: "Edit Reminder",
          fieldsHtml: `
            <div class="field-group">
              <label class="field-label" for="modal-rem-time">Time</label>
              <input id="modal-rem-time" name="time" type="time" class="input mono" value="${U.escapeHtml(r.time || "")}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="modal-rem-text">Description</label>
              <input id="modal-rem-text" name="text" class="input" value="${U.escapeHtml(r.text)}" required />
            </div>
          `,
          onSave: (form) => {
            const nextText = form.text.value.trim();
            if (!nextText) return;
            r.time = form.time.value;
            r.text = nextText;
            app.persist("Reminder updated");
            app.render();
          },
        });
      });
    });

    root.querySelectorAll("[data-rem-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-rem-del");
        const r = daily.reminders.find((item) => item.id === id);
        if (!r) return;
        app.confirm({
          title: "Delete reminder?",
          message: `Remove reminder "${r.text}"?`,
          onConfirm: () => {
            daily.reminders = daily.reminders.filter((item) => item.id !== id);
            app.persist("Reminder deleted");
            app.render();
          },
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Weekly Planner View
     ------------------------------------------------------------------------ */
  function renderWeekly(root, app) {
    const store = app.store;
    const weekStart = app.state.weekStart;
    const weekly = S.ensureWeekly(store, weekStart);
    const weekDates = U.getWeekDates(weekStart);
    const today = U.todayKey();

    let totalTasks = 0;
    let doneTasks = 0;
    for (let i = 0; i < 7; i++) {
      const list = weekly.days[i] || [];
      totalTasks += list.length;
      doneTasks += list.filter((t) => t.done).length;
    }
    const goalsFilled = weekly.goals.filter((g) => g.text.trim());
    const goalsDone = goalsFilled.filter((g) => g.done).length;
    const totalAll = totalTasks + goalsFilled.length;
    const doneAll = doneTasks + goalsDone;
    const pct = totalAll > 0 ? Math.round((doneAll / totalAll) * 100) : 0;

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Weekly Planner</h1>
          <p class="page-subtitle mono">${U.escapeHtml(U.formatWeekRange(weekStart))} · ${doneAll}/${totalAll} completed (${pct}%)</p>
        </div>
        <div class="date-controls">
          <div class="date-step-group">
            <button type="button" class="date-step-btn" id="week-prev-btn" aria-label="Previous week">${U.ICONS.chevronLeft}</button>
            <button type="button" class="date-step-btn" id="week-this-btn">This Week</button>
            <button type="button" class="date-step-btn" id="week-next-btn" aria-label="Next week">${U.ICONS.chevronRight}</button>
          </div>
          <input type="date" id="week-date-picker" class="input input-sm mono" style="width:auto;" value="${U.escapeHtml(weekStart)}" aria-label="Jump to week containing date" />
        </div>
      </div>

      <div class="card-soft" style="margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; font-size:0.83rem; color:var(--text-secondary); margin-bottom:7px;">
          <span>Weekly progress (${doneTasks}/${totalTasks} day tasks · ${goalsDone}/${goalsFilled.length} goals)</span>
          <span class="mono" style="font-weight:600;">${pct}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <!-- Top Goals, New Habit, Weekly Achievements -->
      <div class="weekly-top-grid">
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Three Top Goals</h2>
            <span class="card-meta mono">${goalsDone}/3</span>
          </div>
          <div class="item-list">
            ${[0, 1, 2]
              .map((idx) => {
                const g = weekly.goals[idx] || { id: U.uid(), text: "", done: false };
                return `
                  <div class="item-row" style="align-items:center;">
                    <button type="button" class="check-btn ${g.done ? "checked" : ""}" data-wgoal-toggle="${idx}" aria-label="Toggle goal ${idx + 1}">
                      ${g.done ? U.ICONS.check : ""}
                    </button>
                    <input
                      type="text"
                      class="input input-sm"
                      style="border-color:transparent; background:transparent; padding-left:4px; ${g.done ? "text-decoration:line-through; color:var(--text-muted);" : ""}"
                      data-wgoal-input="${idx}"
                      value="${U.escapeHtml(g.text)}"
                      placeholder="Goal ${idx + 1} for this week..."
                    />
                  </div>`;
              })
              .join("")}
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <h2 class="card-title">One New Habit</h2>
            <span class="card-meta">${weekly.newHabit.done ? "Practiced" : "In focus"}</span>
          </div>
          <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:12px;">
            Choose one small habit to gently build this week.
          </p>
          <div style="display:flex; align-items:flex-start; gap:10px;">
            <button
              type="button"
              class="check-btn ${weekly.newHabit.done ? "checked" : ""}"
              id="whabit-toggle-btn"
              style="margin-top:8px;"
              aria-label="Toggle new habit"
            >
              ${weekly.newHabit.done ? U.ICONS.check : ""}
            </button>
            <textarea
              id="whabit-input"
              class="textarea"
              rows="3"
              placeholder="e.g. Stretch for 5 minutes after waking up..."
            >${U.escapeHtml(weekly.newHabit.text)}</textarea>
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Weekly Achievements</h2>
            <span class="card-meta mono">${weekly.achievements.length}</span>
          </div>
          <form id="wach-form" class="form-row" style="margin-bottom:12px;">
            <input type="text" id="wach-input" class="input input-sm grow" placeholder="Record a win..." required />
            <button type="submit" class="btn btn-primary btn-sm" aria-label="Add achievement">${U.ICONS.plus}</button>
          </form>
          ${
            weekly.achievements.length === 0
              ? `<p class="card-meta">Celebrate big and small accomplishments as the week unfolds.</p>`
              : `<div class="item-list">
                  ${weekly.achievements
                    .map(
                      (a) => `
                      <div class="item-row" style="padding:8px 4px;">
                        <span style="color:var(--accent); margin-top:3px;" aria-hidden="true">${U.ICONS.leaf}</span>
                        <div class="item-body">
                          <div class="item-title" style="font-size:0.87rem;">${U.escapeHtml(a.text)}</div>
                        </div>
                        <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-wach-del="${U.escapeHtml(a.id)}" aria-label="Delete achievement">${U.ICONS.trash}</button>
                      </div>`
                    )
                    .join("")}
                 </div>`
          }
        </section>
      </div>

      ${U.ornamentDivider()}

      <!-- 7 Day Cards (Sunday to Saturday) -->
      <section style="margin-top:20px;" aria-label="Days of the week">
        <div class="weekly-days-grid">
          ${weekDates
            .map((dk, idx) => {
              const dayTasks = weekly.days[idx] || [];
              const dayDone = dayTasks.filter((t) => t.done).length;
              return `
                <article class="day-card ${dk === today ? "today" : ""}">
                  <div class="day-card-header">
                    <div>
                      <span class="day-card-name">${U.WEEKDAYS[idx]}</span>
                      ${dk === today ? `<span style="margin-left:8px; font-size:0.74rem; color:var(--accent); font-weight:600;">Today</span>` : ""}
                    </div>
                    <span class="day-card-date">${U.escapeHtml(U.formatShortDate(dk))} · ${dayDone}/${dayTasks.length}</span>
                  </div>

                  <div class="day-card-tasks">
                    ${
                      dayTasks.length === 0
                        ? `<p class="card-meta" style="padding:6px 2px;">No tasks planned yet.</p>`
                        : dayTasks
                            .map(
                              (t) => `
                              <div class="day-mini-task">
                                <button type="button" class="check-btn ${t.done ? "checked" : ""}" data-wday-toggle="${idx}::${U.escapeHtml(t.id)}" aria-label="Toggle task">
                                  ${t.done ? U.ICONS.check : ""}
                                </button>
                                <span class="day-mini-task-text ${t.done ? "done" : ""}">${U.escapeHtml(t.text)}</span>
                                <button type="button" class="icon-btn icon-btn-sm" data-wday-edit="${idx}::${U.escapeHtml(t.id)}" aria-label="Edit task">${U.ICONS.edit}</button>
                                <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-wday-del="${idx}::${U.escapeHtml(t.id)}" aria-label="Delete task">${U.ICONS.trash}</button>
                              </div>`
                            )
                            .join("")
                    }
                  </div>

                  <form class="form-row" data-wday-form="${idx}">
                    <input type="text" class="input input-sm grow" placeholder="Add task for ${U.WEEKDAYS[idx]}..." required />
                    <button type="submit" class="btn btn-secondary btn-sm">${U.ICONS.plus}<span>Add</span></button>
                  </form>
                </article>
              `;
            })
            .join("")}
        </div>
      </section>
    `;

    // Week navigation
    root.querySelector("#week-prev-btn").addEventListener("click", () => {
      app.state.weekStart = U.addDays(weekStart, -7);
      app.render();
    });
    root.querySelector("#week-next-btn").addEventListener("click", () => {
      app.state.weekStart = U.addDays(weekStart, 7);
      app.render();
    });
    root.querySelector("#week-this-btn").addEventListener("click", () => {
      app.state.weekStart = U.getWeekStartKey(U.todayKey());
      app.render();
    });
    root.querySelector("#week-date-picker").addEventListener("change", (e) => {
      if (e.target.value) {
        app.state.weekStart = U.getWeekStartKey(e.target.value);
        app.render();
      }
    });

    // Top 3 goals
    root.querySelectorAll("[data-wgoal-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-wgoal-toggle"));
        weekly.goals[idx].done = !weekly.goals[idx].done;
        app.persist("Weekly goal updated");
        app.render();
      });
    });

    root.querySelectorAll("[data-wgoal-input]").forEach((input) => {
      let timer = null;
      input.addEventListener("input", () => {
        const idx = Number(input.getAttribute("data-wgoal-input"));
        weekly.goals[idx].text = input.value;
        clearTimeout(timer);
        timer = setTimeout(() => app.persistSilent(), 350);
      });
      input.addEventListener("blur", () => app.persistSilent());
    });

    // New habit
    root.querySelector("#whabit-toggle-btn").addEventListener("click", () => {
      weekly.newHabit.done = !weekly.newHabit.done;
      app.persist("Weekly habit updated");
      app.render();
    });
    let hTimer = null;
    root.querySelector("#whabit-input").addEventListener("input", (e) => {
      weekly.newHabit.text = e.target.value;
      clearTimeout(hTimer);
      hTimer = setTimeout(() => app.persistSilent(), 350);
    });

    // Achievements
    root.querySelector("#wach-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = root.querySelector("#wach-input");
      const text = input.value.trim();
      if (!text) return;
      weekly.achievements.push({ id: U.uid(), text });
      app.persist("Achievement recorded");
      app.render();
    });

    root.querySelectorAll("[data-wach-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-wach-del");
        const a = weekly.achievements.find((item) => item.id === id);
        if (!a) return;
        app.confirm({
          title: "Remove achievement?",
          message: `Delete "${a.text}" from this week's achievements?`,
          onConfirm: () => {
            weekly.achievements = weekly.achievements.filter((item) => item.id !== id);
            app.persist("Achievement removed");
            app.render();
          },
        });
      });
    });

    // Day forms & tasks
    root.querySelectorAll("[data-wday-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = Number(form.getAttribute("data-wday-form"));
        const input = form.querySelector("input");
        const text = input.value.trim();
        if (!text) return;
        weekly.days[idx].push({ id: U.uid(), text, done: false });
        app.persist(`Added to ${U.WEEKDAYS[idx]}`);
        app.render();
      });
    });

    root.querySelectorAll("[data-wday-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [idxStr, id] = btn.getAttribute("data-wday-toggle").split("::");
        const list = weekly.days[Number(idxStr)] || [];
        const t = list.find((item) => item.id === id);
        if (t) {
          t.done = !t.done;
          app.persist(t.done ? "Task completed" : "Task reopened");
          app.render();
        }
      });
    });

    root.querySelectorAll("[data-wday-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [idxStr, id] = btn.getAttribute("data-wday-edit").split("::");
        const list = weekly.days[Number(idxStr)] || [];
        const t = list.find((item) => item.id === id);
        if (!t) return;
        app.openEditModal({
          title: `Edit ${U.WEEKDAYS[Number(idxStr)]} Task`,
          fieldsHtml: `
            <div class="field-group">
              <label class="field-label" for="modal-wtask">Task</label>
              <input id="modal-wtask" name="text" class="input" value="${U.escapeHtml(t.text)}" required />
            </div>
          `,
          onSave: (form) => {
            const next = form.text.value.trim();
            if (!next) return;
            t.text = next;
            app.persist("Task updated");
            app.render();
          },
        });
      });
    });

    root.querySelectorAll("[data-wday-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [idxStr, id] = btn.getAttribute("data-wday-del").split("::");
        const idx = Number(idxStr);
        const list = weekly.days[idx] || [];
        const t = list.find((item) => item.id === id);
        if (!t) return;
        app.confirm({
          title: "Delete weekly task?",
          message: `Remove "${t.text}" from ${U.WEEKDAYS[idx]}?`,
          onConfirm: () => {
            weekly.days[idx] = list.filter((item) => item.id !== id);
            app.persist("Task deleted");
            app.render();
          },
        });
      });
    });
  }

  window.MCViewsCore = {
    renderDashboard,
    renderDaily,
    renderWeekly,
  };
})();
