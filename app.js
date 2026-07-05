// app.js
// Демо-логика интерфейса оператора.
// Все функции ниже имитируют то, что в боевой версии будет приходить
// с локального Python-сервера (см. backend/main.py) через fetch() на localhost.
// Заменить DEMO_* на реальные запросы — единственное, что изменится при переходе
// от демо к рабочей системе.

let state = JSON.parse(JSON.stringify(DEMO_STATE));
let logCounter = state.log.length;

function fmtNum(n) {
  return n.toLocaleString('ru-RU');
}

function renderDesignSelect() {
  const sel = document.getElementById('design-select');
  sel.innerHTML = '';
  DEMO_DESIGNS.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = `${d.id} — ${d.name}`;
    sel.appendChild(opt);
  });
  sel.value = state.currentDesignId;
}

function renderCurrentDesign() {
  const d = DEMO_DESIGNS.find(x => x.id === state.currentDesignId);
  document.getElementById('current-design-id').textContent = d ? d.id : '—';
  document.getElementById('current-design-name').textContent = d ? d.name : 'Дизайн не выбран';
}

function renderMetrics() {
  document.getElementById('metric-checked').textContent = fmtNum(state.metrics.checked);
  document.getElementById('metric-warn').textContent = state.metrics.warn;
  document.getElementById('metric-danger').textContent = state.metrics.danger;
}

function renderLog() {
  const list = document.getElementById('log-list');
  list.innerHTML = '';
  state.log.slice(0, 8).forEach(entry => {
    const row = document.createElement('div');
    row.className = 'log-row';
    row.innerHTML = `<span>${entry.time} — ${entry.text}</span>
      <span class="tag tag-${entry.tag}">${entry.tagLabel}</span>`;
    list.appendChild(row);
  });
}

function renderAlert() {
  const box = document.getElementById('alert-box');
  if (state.activeAlert) {
    box.classList.remove('hidden');
    document.getElementById('alert-title').textContent = state.activeAlert.title;
    document.getElementById('alert-sub').textContent = state.activeAlert.sub;
  } else {
    box.classList.add('hidden');
  }
}

function renderAll() {
  renderDesignSelect();
  renderCurrentDesign();
  renderMetrics();
  renderLog();
  renderAlert();
}

function addLogEntry(text, tag, tagLabel) {
  const now = new Date();
  const time = now.toTimeString().slice(0, 8);
  state.log.unshift({ time, text, tag, tagLabel });
  renderLog();
}

// ---- Выбор существующего дизайна (мгновенно, эталон уже в базе) ----
document.getElementById('btn-select').addEventListener('click', () => {
  const sel = document.getElementById('design-select');
  state.currentDesignId = sel.value;
  renderCurrentDesign();
  const d = DEMO_DESIGNS.find(x => x.id === sel.value);
  addLogEntry(`выбран дизайн ${d.id} (эталон из базы)`, 'neutral', 'системное');
});

// ---- Пересоздать эталон текущего дизайна ----
document.getElementById('btn-rebuild').addEventListener('click', () => {
  runAccumulation(state.currentDesignId, DEMO_DESIGNS.find(x => x.id === state.currentDesignId)?.name || '');
});

// ---- Новый дизайн: ввод номера/названия + накопление эталона ----
document.getElementById('btn-new').addEventListener('click', () => {
  const num = document.getElementById('new-design-number').value.trim();
  const name = document.getElementById('new-design-name').value.trim();
  if (!num) { alert('Укажите номер дизайна'); return; }
  if (!DEMO_DESIGNS.find(d => d.id === num)) {
    DEMO_DESIGNS.push({ id: num, name: name || '(без названия)', createdAt: new Date().toISOString().slice(0,10) });
  }
  state.currentDesignId = num;
  runAccumulation(num, name);
  document.getElementById('new-design-number').value = '';
  document.getElementById('new-design-name').value = '';
});

// ---- Симуляция накопления эталона (в реальной системе — реальный подсчёт кадров) ----
function runAccumulation(designId, designName) {
  const panel = document.getElementById('accumulation-panel');
  const fill = document.getElementById('acc-bar-fill');
  const secLabel = document.getElementById('acc-seconds');
  const countLabel = document.getElementById('acc-count');
  document.getElementById('acc-design-label').textContent = `${designId} ${designName ? '— ' + designName : ''}`;

  panel.classList.remove('hidden');
  fill.style.width = '0%';
  let seconds = 0;
  const totalSeconds = 20;
  const cansPerSecond = 47;

  const interval = setInterval(() => {
    seconds += 1;
    const pct = Math.min(100, (seconds / totalSeconds) * 100);
    fill.style.width = pct + '%';
    secLabel.textContent = seconds;
    countLabel.textContent = fmtNum(seconds * cansPerSecond);

    if (seconds >= totalSeconds) {
      clearInterval(interval);
      panel.classList.add('hidden');
      renderCurrentDesign();
      renderDesignSelect();
      addLogEntry(`эталон построен для ${designId} (${fmtNum(totalSeconds * cansPerSecond)} банок)`, 'neutral', 'системное');
    }
  }, 200); // ускоренная демо-симуляция: 200мс = 1 "секунда" накопления
}

// ---- Подтверждение тревоги ----
document.getElementById('btn-confirm-alert').addEventListener('click', () => {
  state.activeAlert = null;
  renderAlert();
  addLogEntry('тревога подтверждена оператором', 'neutral', 'закрыто');
});

// ---- Демо: имитация случайного события раз в 15-25 секунд, чтобы показать "живую" систему ----
function scheduleDemoEvent() {
  const delay = 15000 + Math.random() * 10000;
  setTimeout(() => {
    state.metrics.checked += Math.floor(2000 + Math.random() * 3000);
    const roll = Math.random();
    if (roll < 0.15) {
      state.metrics.danger += 1;
      state.activeAlert = {
        title: "Обнаружен чужой дизайн",
        sub: `${new Date().toTimeString().slice(0,8)} · банка №${100000 + Math.floor(Math.random()*90000)} · подтверждено на 24 кадрах`
      };
      addLogEntry(`чужой дизайн, банка №${100000 + Math.floor(Math.random()*90000)}`, 'danger', 'алерт отправлен');
      renderAlert();
    } else if (roll < 0.4) {
      state.metrics.warn += 1;
      addLogEntry(`низкая уверенность, банка №${100000 + Math.floor(Math.random()*90000)}`, 'warn', 'на проверку');
    }
    renderMetrics();
    scheduleDemoEvent();
  }, delay);
}

// ---- Инициализация ----
renderAll();
scheduleDemoEvent();

// ---- Регистрация Service Worker (по правилам PWA nizamov-tech: network-first + баннер обновления) ----
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            document.getElementById('update-banner').classList.remove('hidden');
          }
        });
      });
    });
  });

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  document.getElementById('update-reload').addEventListener('click', () => {
    navigator.serviceWorker.getRegistration().then(reg => {
      if (reg && reg.waiting) {
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    });
  });
}
