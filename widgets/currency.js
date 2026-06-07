const rateHistory = {
  labels: [],  
  USD_KGS: [], 
};

const CURRENCY_PAIRS = [
  { from: 'USD', to: 'KGS', flag: '🇰🇬', label: 'USD → KGS' },
  { from: 'EUR', to: 'KGS', flag: '🇪🇺', label: 'EUR → KGS' },
  { from: 'RUB', to: 'KGS', flag: '🇷🇺', label: 'RUB → KGS' },
];

let prevRates = {};

async function loadCurrency() {
  const spinner = document.getElementById('currency-spinner');
  const body    = document.getElementById('currency-body');
  spinner.classList.add('active');

  try {
    const useApiKey = CONFIG.EXCHANGE_API_KEY && CONFIG.EXCHANGE_API_KEY !== 'YOUR_EXCHANGERATE_API_KEY';
    const url = useApiKey
      ? `https://v6.exchangerate-api.com/v6/${CONFIG.EXCHANGE_API_KEY}/latest/USD`
      : `https://open.er-api.com/v6/latest/USD`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data  = await res.json();
    const rates = data.rates;

    body.innerHTML = CURRENCY_PAIRS.map(pair => {

      const rate = pair.from === 'USD'
        ? rates[pair.to]
        : rates[pair.to] / rates[pair.from];

      const prev   = prevRates[pair.label] || rate;
      const change = rate - prev;
      const pct    = prev !== 0 ? ((change / prev) * 100).toFixed(2) : '0.00';

      const cls  = change > 0.001 ? 'change--up' : change < -0.001 ? 'change--down' : 'change--flat';
      const sign = change > 0.001 ? '▲' : change < -0.001 ? '▼' : '—';

      prevRates[pair.label] = rate;

      const formatted = rate >= 1 ? rate.toFixed(2) : rate.toFixed(4);

      return `
        <div class="currency__row">
          <span class="currency__pair">
            <span class="currency__flag">${pair.flag}</span>
            ${pair.label}
          </span>
          <div class="currency__right">
            <span class="currency__value">${formatted}</span>
            <span class="currency__change ${cls}">${sign} ${Math.abs(pct)}%</span>
          </div>
        </div>
      `;
    }).join('');

    const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    rateHistory.labels.push(now);
    rateHistory.USD_KGS.push(rates['KGS']);

    if (rateHistory.labels.length > 7) {
      rateHistory.labels.shift();
      rateHistory.USD_KGS.shift();
    }

    updateCurrencyChart(rateHistory);

    localStorage.setItem('cache_currency', body.innerHTML);
    localStorage.setItem('cache_rates', JSON.stringify(rates));

    triggerUpdateAnimation(body);

  } catch (err) {
    console.error('Ошибка валют:', err);

    const cached = localStorage.getItem('cache_currency');
    if (cached) {
      body.innerHTML = `<div style="margin-bottom:8px"><span class="cache-badge">⚠ Кэш</span></div>${cached}`;
    } else {
      body.innerHTML = `<div class="error-msg">Не удалось загрузить курсы<small>${err.message}</small></div>`;
    }
  } finally {
    spinner.classList.remove('active');
  }
}
