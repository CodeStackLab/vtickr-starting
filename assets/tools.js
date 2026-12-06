(function () {
  const ALARMS_KEY = 'vtickr_alarms_v1';
  let audioCtx = null;
  let alarmBeepInterval = null;

  function playTone(kind) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      if (kind === 'chime') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.15);
        osc.frequency.setValueAtTime(783.99, now + 0.3);
      } else if (kind === 'bell') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(740, now);
      }
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.56);
    } catch (_) {}
  }

  function startAlertBanner(message, kind) {
    const banner = document.getElementById('alert-banner');
    const text = document.getElementById('alert-banner-text');
    if (banner && text) {
      text.textContent = message;
      banner.classList.add('active');
    }
    playTone(kind || 'chime');
    clearInterval(alarmBeepInterval);
    alarmBeepInterval = setInterval(() => playTone(kind || 'chime'), 1400);
  }

  function stopAlertBanner() {
    clearInterval(alarmBeepInterval);
    alarmBeepInterval = null;
    document.getElementById('alert-banner')?.classList.remove('active');
  }

  // Tabs
  function initTabs() {
    const tabs = document.querySelectorAll('.tool-tab[data-tab]');
    const panels = document.querySelectorAll('.tool-panel[data-panel]');
    if (!tabs.length) return;

    function activate(name) {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
      panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
      if (name === 'world') renderWorldClock();
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activate(tab.dataset.tab));
    });

    const hash = window.location.hash.replace('#', '');
    if (['clock', 'alarm', 'timer', 'stopwatch', 'world'].includes(hash)) {
      activate(hash);
      document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // 1. Digital Clock
  let use24Hour = localStorage.getItem('vtickr_24h') === 'true';
  function updateClock() {
    const timeEl = document.getElementById('clock-readout');
    const dateEl = document.getElementById('clock-date');
    if (!timeEl || !dateEl) return;
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString([], {
      hour12: !use24Hour,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
    dateEl.textContent = now.toLocaleDateString([], {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    }) + ' • ' + tz;
  }

  // 2. Alarms
  function loadAlarms() {
    try { return JSON.parse(localStorage.getItem(ALARMS_KEY) || '[]'); } catch (_) { return []; }
  }
  function saveAlarms(list) {
    localStorage.setItem(ALARMS_KEY, JSON.stringify(list));
  }
  function renderAlarms() {
    const ul = document.getElementById('alarm-list');
    if (!ul) return;
    const alarms = loadAlarms();
    if (!alarms.length) {
      ul.innerHTML = '<li class="alarm-item"><span>No alarms set yet. Add a time above to get started.</span></li>';
      return;
    }
    ul.innerHTML = '';
    alarms.forEach((a, idx) => {
      const li = document.createElement('li');
      li.className = 'alarm-item';
      const info = document.createElement('div');
      info.innerHTML = `<strong>${a.time}</strong> — ${a.label || 'Alarm'} <span style="color:var(--text-muted);font-size:0.85rem">(${a.sound})</span>`;
      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '8px';
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn';
      toggleBtn.textContent = a.enabled ? 'On' : 'Off';
      toggleBtn.addEventListener('click', () => {
        alarms[idx].enabled = !alarms[idx].enabled;
        saveAlarms(alarms);
        renderAlarms();
      });
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        alarms.splice(idx, 1);
        saveAlarms(alarms);
        renderAlarms();
      });
      actions.append(toggleBtn, delBtn);
      li.append(info, actions);
      ul.appendChild(li);
    });
  }

  let lastAlarmMinute = '';
  function checkAlarms() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const key = `${hh}:${mm}`;
    if (key === lastAlarmMinute) return;
    const alarms = loadAlarms();
    const hit = alarms.find((a) => a.enabled && a.time === key);
    if (hit) {
      lastAlarmMinute = key;
      startAlertBanner(`Alarm: ${hit.label || hit.time} (${hit.time})`, hit.sound);
    }
  }

  // 3. Countdown Timer
  let timerRemaining = 25 * 60;
  let timerInterval = null;
  function formatHMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const r = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${r}`;
  }
  function updateTimerDisplay() {
    const el = document.getElementById('timer-readout');
    if (el) el.textContent = formatHMS(timerRemaining);
  }

  // 4. Stopwatch
  let swRunning = false;
  let swStart = 0;
  let swElapsed = 0;
  let swRaf = null;
  let laps = [];
  function formatSw(ms) {
    const totalCs = Math.floor(ms / 10);
    const cs = String(totalCs % 100).padStart(2, '0');
    const totalSec = Math.floor(ms / 1000);
    const s = String(totalSec % 60).padStart(2, '0');
    const m = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    return `${h}:${m}:${s}.${cs}`;
  }
  function tickSw() {
    const el = document.getElementById('sw-readout');
    const current = swRunning ? swElapsed + (performance.now() - swStart) : swElapsed;
    if (el) el.textContent = formatSw(current);
    if (swRunning) swRaf = requestAnimationFrame(tickSw);
  }

  // 5. World Clock
  const DEFAULT_CITIES = [
    { city: 'New York', tz: 'America/New_York' },
    { city: 'London', tz: 'Europe/London' },
    { city: 'Berlin', tz: 'Europe/Berlin' },
    { city: 'Dubai', tz: 'Asia/Dubai' },
    { city: 'Mumbai', tz: 'Asia/Kolkata' },
    { city: 'Singapore', tz: 'Asia/Singapore' },
    { city: 'Tokyo', tz: 'Asia/Tokyo' },
    { city: 'Sydney', tz: 'Australia/Sydney' }
  ];
  function renderWorldClock() {
    const grid = document.getElementById('world-grid');
    if (!grid) return;
    const now = new Date();
    const filter = (document.getElementById('world-filter')?.value || '').toLowerCase().trim();
    grid.innerHTML = '';
    DEFAULT_CITIES.filter((c) => !filter || c.city.toLowerCase().includes(filter) || c.tz.toLowerCase().includes(filter)).forEach((c) => {
      const card = document.createElement('div');
      card.className = 'world-card';
      const timeStr = now.toLocaleTimeString([], { timeZone: c.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: !use24Hour });
      const dateStr = now.toLocaleDateString([], { timeZone: c.tz, weekday: 'short', month: 'short', day: 'numeric' });
      card.innerHTML = `<div class="world-city">${c.city}</div><div class="world-time">${timeStr}</div><div class="world-meta">${dateStr} • ${c.tz}</div>`;
      grid.appendChild(card);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    updateClock();
    renderAlarms();
    updateTimerDisplay();
    setInterval(() => {
      updateClock();
      checkAlarms();
      if (document.querySelector('.tool-panel[data-panel="world"]')?.classList.contains('active')) {
        renderWorldClock();
      }
    }, 1000);

    document.getElementById('toggle-24h')?.addEventListener('click', (e) => {
      use24Hour = !use24Hour;
      localStorage.setItem('vtickr_24h', String(use24Hour));
      e.currentTarget.textContent = use24Hour ? 'Switch to 12-Hour' : 'Switch to 24-Hour';
      updateClock();
      renderWorldClock();
    });

    document.getElementById('alert-dismiss')?.addEventListener('click', stopAlertBanner);

    document.getElementById('alarm-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const time = document.getElementById('alarm-time')?.value;
      if (!time) return;
      const label = document.getElementById('alarm-label')?.value.trim() || 'Alarm';
      const sound = document.getElementById('alarm-sound')?.value || 'chime';
      const list = loadAlarms();
      list.push({ time, label, sound, enabled: true });
      saveAlarms(list);
      renderAlarms();
    });

    document.getElementById('alarm-test')?.addEventListener('click', () => {
      playTone(document.getElementById('alarm-sound')?.value || 'chime');
    });

    // Timer controls
    document.querySelectorAll('[data-preset-min]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = null;
        timerRemaining = Number(btn.dataset.presetMin) * 60;
        updateTimerDisplay();
      });
    });

    document.getElementById('timer-set')?.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      const h = Number(document.getElementById('timer-h')?.value || 0);
      const m = Number(document.getElementById('timer-m')?.value || 0);
      const s = Number(document.getElementById('timer-s')?.value || 0);
      timerRemaining = Math.max(1, h * 3600 + m * 60 + s);
      updateTimerDisplay();
    });

    document.getElementById('timer-start')?.addEventListener('click', () => {
      if (timerInterval) return;
      timerInterval = setInterval(() => {
        if (timerRemaining <= 1) {
          timerRemaining = 0;
          updateTimerDisplay();
          clearInterval(timerInterval);
          timerInterval = null;
          startAlertBanner('Countdown Timer Finished!', 'chime');
        } else {
          timerRemaining -= 1;
          updateTimerDisplay();
        }
      }, 1000);
    });

    document.getElementById('timer-pause')?.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
    });

    document.getElementById('timer-reset')?.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timerRemaining = 25 * 60;
      updateTimerDisplay();
    });

    // Stopwatch controls
    document.getElementById('sw-start')?.addEventListener('click', (e) => {
      if (!swRunning) {
        swRunning = true;
        swStart = performance.now();
        e.currentTarget.textContent = 'Pause';
        tickSw();
      } else {
        swRunning = false;
        swElapsed += performance.now() - swStart;
        cancelAnimationFrame(swRaf);
        e.currentTarget.textContent = 'Resume';
      }
    });

    document.getElementById('sw-lap')?.addEventListener('click', () => {
      const current = swRunning ? swElapsed + (performance.now() - swStart) : swElapsed;
      if (current <= 0) return;
      const prevTotal = laps.length ? laps[0].total : 0;
      laps.unshift({ num: laps.length + 1, split: current - prevTotal, total: current });
      const ul = document.getElementById('lap-list');
      if (ul) {
        ul.innerHTML = laps.map((l) => `<li class="lap-item"><span>Lap ${l.num}</span><span>Split: ${formatSw(l.split)}</span><strong>${formatSw(l.total)}</strong></li>`).join('');
      }
    });

    document.getElementById('sw-reset')?.addEventListener('click', () => {
      swRunning = false;
      swElapsed = 0;
      laps = [];
      cancelAnimationFrame(swRaf);
      const startBtn = document.getElementById('sw-start');
      if (startBtn) startBtn.textContent = 'Start';
      const read = document.getElementById('sw-readout');
      if (read) read.textContent = '00:00:00.00';
      const ul = document.getElementById('lap-list');
      if (ul) ul.innerHTML = '';
    });

    document.getElementById('world-filter')?.addEventListener('input', renderWorldClock);
  });
})();
