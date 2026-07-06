/* ===========================================================
   Ledger — A Study Companion
   Vanilla JS, no dependencies, persists via localStorage
   =========================================================== */

(function () {
  'use strict';

  const STORE_KEY = 'ledger_v1';
  const CIRCUMFERENCE = 2 * Math.PI * 112; // matches r=112 in SVG

  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const load = () => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore corrupt storage */ }
    return {
      tasksByDate: {},      // { "2026-07-06": [{id,text,done}] }
      journalByDate: {},    // { "2026-07-06": "text" }
      sessionsByDate: {},   // { "2026-07-06": count }
      totalSessions: 0,
      totalTasksDone: 0
    };
  };

  const save = () => {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  };

  let state = load();

  // -----------------------------------------------------------
  // Tabs
  // -----------------------------------------------------------
  const tabs = document.querySelectorAll('.tab');
  const leaves = document.querySelectorAll('.leaf');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      leaves.forEach(l => l.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab).classList.add('active');
    });
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // -----------------------------------------------------------
  // Timer (Pomodoro)
  // -----------------------------------------------------------
  const MODES = {
    focus: { label: 'Focus session', minutes: 25 },
    short: { label: 'Short rest', minutes: 5 },
    long:  { label: 'Long rest', minutes: 15 }
  };

  let currentMode = 'focus';
  let totalSeconds = MODES.focus.minutes * 60;
  let remaining = totalSeconds;
  let timerInterval = null;
  let running = false;

  const timeDisplay = document.getElementById('timeDisplay');
  const modeDisplay = document.getElementById('modeDisplay');
  const startPauseBtn = document.getElementById('startPauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const progressRing = document.getElementById('progressRing');
  const sessionCountEl = document.getElementById('sessionCount');
  const chime = document.getElementById('chimeSound');

  const modeButtons = {
    focus: document.getElementById('modeBtnFocus'),
    short: document.getElementById('modeBtnShort'),
    long: document.getElementById('modeBtnLong')
  };

  function drawTicks() {
    const g = document.getElementById('ticks');
    const cx = 150, cy = 150, rOuter = 130, rInnerMajor = 116, rInnerMinor = 122;
    let html = '';
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * 2 * Math.PI - Math.PI / 2;
      const isMajor = i % 5 === 0;
      const rInner = isMajor ? rInnerMajor : rInnerMinor;
      const x1 = cx + rOuter * Math.cos(angle);
      const y1 = cy + rOuter * Math.sin(angle);
      const x2 = cx + rInner * Math.cos(angle);
      const y2 = cy + rInner * Math.sin(angle);
      html += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"
        stroke="${isMajor ? '#E8B86D' : '#37415A'}" stroke-width="${isMajor ? 2 : 1}" opacity="${isMajor ? 0.8 : 0.5}"/>`;
    }
    g.innerHTML = html;
  }
  drawTicks();

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateDisplay() {
    timeDisplay.textContent = formatTime(remaining);
    modeDisplay.textContent = running ? MODES[currentMode].label : `${MODES[currentMode].label} · paused`;
    const fraction = remaining / totalSeconds;
    progressRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - fraction));
  }

  function setMode(mode) {
    if (running) return; // don't allow mode switch mid-run to avoid confusion
    currentMode = mode;
    totalSeconds = MODES[mode].minutes * 60;
    remaining = totalSeconds;
    Object.entries(modeButtons).forEach(([key, btn]) => {
      btn.classList.toggle('active-mode', key === mode);
    });
    updateDisplay();
  }

  Object.entries(modeButtons).forEach(([key, btn]) => {
    btn.addEventListener('click', () => setMode(key));
  });

  function tick() {
    remaining -= 1;
    if (remaining <= 0) {
      completeSession();
      return;
    }
    updateDisplay();
  }

  function completeSession() {
    clearInterval(timerInterval);
    running = false;
    remaining = 0;
    updateDisplay();
    try { chime.currentTime = 0; chime.play().catch(() => {}); } catch (e) {}
    startPauseBtn.textContent = 'Begin';

    if (currentMode === 'focus') {
      const day = todayStr();
      state.sessionsByDate[day] = (state.sessionsByDate[day] || 0) + 1;
      state.totalSessions += 1;
      save();
      renderSessionCount();
      renderStats();
    }

    // reset back to full time for the same mode, ready to go again
    setTimeout(() => {
      remaining = totalSeconds;
      updateDisplay();
    }, 400);
  }

  startPauseBtn.addEventListener('click', () => {
    if (running) {
      clearInterval(timerInterval);
      running = false;
      startPauseBtn.textContent = 'Resume';
      updateDisplay();
    } else {
      running = true;
      startPauseBtn.textContent = 'Pause';
      updateDisplay();
      timerInterval = setInterval(tick, 1000);
    }
  });

  resetBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    running = false;
    remaining = totalSeconds;
    startPauseBtn.textContent = 'Begin';
    updateDisplay();
  });

  function renderSessionCount() {
    const day = todayStr();
    sessionCountEl.textContent = String(state.sessionsByDate[day] || 0);
  }

  setMode('focus');
  renderSessionCount();

  // -----------------------------------------------------------
  // Tasks
  // -----------------------------------------------------------
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  const taskList = document.getElementById('taskList');
  const taskEmptyNote = document.getElementById('taskEmptyNote');

  function getTodayTasks() {
    const day = todayStr();
    if (!state.tasksByDate[day]) state.tasksByDate[day] = [];
    return state.tasksByDate[day];
  }

  function renderTasks() {
    const tasks = getTodayTasks();
    taskList.innerHTML = '';
    taskEmptyNote.classList.toggle('show', tasks.length === 0);

    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.done ? ' done' : '');
      li.innerHTML = `
        <button class="task-check" aria-label="Toggle done">${task.done ? '✓' : ''}</button>
        <span class="task-text"></span>
        <button class="task-delete" aria-label="Delete task">✕</button>
      `;
      li.querySelector('.task-text').textContent = task.text;

      li.querySelector('.task-check').addEventListener('click', () => {
        const wasDone = task.done;
        task.done = !task.done;
        state.totalTasksDone += task.done && !wasDone ? 1 : (!task.done && wasDone ? -1 : 0);
        if (state.totalTasksDone < 0) state.totalTasksDone = 0;
        save();
        renderTasks();
        renderStats();
      });

      li.querySelector('.task-delete').addEventListener('click', () => {
        const tasks = getTodayTasks();
        const idx = tasks.findIndex(t => t.id === task.id);
        if (idx !== -1) {
          if (tasks[idx].done) state.totalTasksDone = Math.max(0, state.totalTasksDone - 1);
          tasks.splice(idx, 1);
        }
        save();
        renderTasks();
        renderStats();
      });

      taskList.appendChild(li);
    });
  }

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    getTodayTasks().push({ id: Date.now() + Math.random(), text, done: false });
    taskInput.value = '';
    save();
    renderTasks();
  });

  renderTasks();

  // -----------------------------------------------------------
  // Journal
  // -----------------------------------------------------------
  const journalDate = document.getElementById('journalDate');
  const journalText = document.getElementById('journalText');
  const journalStatus = document.getElementById('journalStatus');

  const dayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  journalDate.textContent = dayLabel;
  journalText.value = state.journalByDate[todayStr()] || '';

  let journalTimeout = null;
  journalText.addEventListener('input', () => {
    clearTimeout(journalTimeout);
    journalStatus.textContent = 'Saving…';
    journalStatus.classList.add('show');
    journalTimeout = setTimeout(() => {
      state.journalByDate[todayStr()] = journalText.value;
      save();
      journalStatus.textContent = 'Saved';
      setTimeout(() => journalStatus.classList.remove('show'), 1200);
    }, 500);
  });

  // -----------------------------------------------------------
  // Stats / streak stamps
  // -----------------------------------------------------------
  const statStreak = document.getElementById('statStreak');
  const statTotalSessions = document.getElementById('statTotalSessions');
  const statTasksDone = document.getElementById('statTasksDone');
  const stampGrid = document.getElementById('stampGrid');

  function dateKeyOffset(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() - offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function computeStreak() {
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const key = dateKeyOffset(i);
      const hasActivity = (state.sessionsByDate[key] || 0) > 0;
      if (hasActivity) {
        streak++;
      } else if (i === 0) {
        continue; // today may not have activity yet; don't break streak on day 0
      } else {
        break;
      }
    }
    return streak;
  }

  function renderStats() {
    statStreak.textContent = String(computeStreak());
    statTotalSessions.textContent = String(state.totalSessions);
    statTasksDone.textContent = String(state.totalTasksDone);

    stampGrid.innerHTML = '';
    for (let i = 34; i >= 0; i--) {
      const key = dateKeyOffset(i);
      const active = (state.sessionsByDate[key] || 0) > 0;
      const stamp = document.createElement('div');
      stamp.className = 'stamp' + (active ? ' active' : '');
      stamp.title = key + (active ? ` — ${state.sessionsByDate[key]} session(s)` : '');
      stampGrid.appendChild(stamp);
    }
  }

  renderStats();

  document.getElementById('resetAllBtn').addEventListener('click', () => {
    if (!confirm('This will erase all tasks, journal entries, and study history. Continue?')) return;
    localStorage.removeItem(STORE_KEY);
    state = load();
    renderTasks();
    renderStats();
    renderSessionCount();
    journalText.value = '';
  });

})();
