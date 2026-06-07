function triggerUpdateAnimation(el) {
  el.classList.remove('updated');
  void el.offsetWidth; // reflow — чтобы анимация сработала повторно
  el.classList.add('updated');
  setTimeout(() => el.classList.remove('updated'), 500);
}

function setStatus(state) {
  const dot  = document.getElementById('status-dot');
  const text = document.getElementById('status-text');
  dot.className = 'status-dot ' + state;
  const labels = { ok: 'данные актуальны', loading: 'обновление...', error: 'ошибка загрузки' };
  text.textContent = labels[state] || state;
}

function updateLastUpdateTime() {
  const el  = document.getElementById('last-update');
  const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  el.textContent = `обновлено в ${now}`;
}

async function refreshAll() {
  setStatus('loading');

  const results = await Promise.allSettled([
    loadWeather(),
    loadCurrency(),
    loadNews(),
    loadGitHub(),
  ]);

  const hasError = results.some(r => r.status === 'rejected');
  setStatus(hasError ? 'error' : 'ok');
  updateLastUpdateTime();
}

function initTheme() {
  const saved = localStorage.getItem('theme') || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : '');
  document.getElementById('theme-toggle').textContent = theme === 'light' ? '🌙' : '☀️';
  localStorage.setItem('theme', theme);
}

document.getElementById('theme-toggle').addEventListener('click', () => {
  const current = localStorage.getItem('theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

initTheme();

initCurrencyChart();

window.addEventListener('load', () => {
  refreshAll();
});

setInterval(refreshAll, CONFIG.REFRESH_INTERVAL);
