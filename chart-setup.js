let currencyChart = null; // Глобальная ссылка на экземпляр графика

function initCurrencyChart() {
  const ctx = document.getElementById('currency-chart').getContext('2d');

  const initialLabels = ['—', '—', '—', '—', '—', '—', '—'];
  const initialData   = [88, 88.2, 88.5, 88.3, 88.8, 89, 89.2];

  currencyChart = new Chart(ctx, {
    type: 'line',

    data: {
      labels: initialLabels,
      datasets: [{
        label: 'USD/KGS',
        data: initialData,
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0, 212, 255, 0.08)',
        tension: 0.4,          // Сглаживание линии
        pointBackgroundColor: '#00d4ff',
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
      }],
    },

    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: {
        duration: 600,         
        easing: 'easeInOutQuart',
      },

      interaction: {
        mode: 'index',
        intersect: false,
      },

      plugins: {
        legend: {
          labels: {
            color: '#64748b',
            font: { family: "'JetBrains Mono', monospace", size: 11 },
            boxWidth: 12,
          },
        },
        tooltip: {
          backgroundColor: '#111827',
          borderColor: 'rgba(30, 58, 95, 0.8)',
          borderWidth: 1,
          titleColor: '#e2e8f0',
          bodyColor: '#64748b',
          titleFont: { family: "'JetBrains Mono', monospace" },
          bodyFont: { family: "'JetBrains Mono', monospace" },
          callbacks: {
            label: ctx => ` ${ctx.parsed.y.toFixed(2)} KGS`,
          },
        },
      },

      scales: {
        x: {
          ticks: {
            color: '#64748b',
            font: { size: 10, family: "'JetBrains Mono', monospace" },
          },
          grid: { color: 'rgba(30, 58, 95, 0.4)' },
        },
        y: {
          ticks: {
            color: '#64748b',
            font: { size: 10, family: "'JetBrains Mono', monospace" },
            callback: v => v.toFixed(1),
          },
          grid: { color: 'rgba(30, 58, 95, 0.4)' },
        },
      },
    },
  });
}

/**

  @param {Object} history - { labels: string[], USD_KGS: number[] }
 */
function updateCurrencyChart(history) {
  if (!currencyChart) return;

  currencyChart.data.labels = [...history.labels];
  currencyChart.data.datasets[0].data = [...history.USD_KGS];

  currencyChart.update();
}
