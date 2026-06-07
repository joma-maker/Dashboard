const MOCK_NEWS = [
  {
    title: 'Антропик выпустила обновление языковой модели Claude',
    source_id: 'techcrunch',
    category: ['technology'],
    pubDate: '2025-06-06 09:00:00',
    link: 'https://techcrunch.com',
  },
  {
    title: 'Нацбанк Кыргызстана сообщил о росте золотовалютных резервов',
    source_id: 'akipress',
    category: ['business'],
    pubDate: '2025-06-06 08:30:00',
    link: 'https://akipress.com',
  },
  {
    title: 'Новый метод хранения данных с помощью ДНК разработали учёные',
    source_id: 'nature',
    category: ['science'],
    pubDate: '2025-06-06 07:15:00',
    link: 'https://nature.com',
  },
  {
    title: 'Мировые рынки открылись ростом на фоне позитивной статистики',
    source_id: 'reuters',
    category: ['business'],
    pubDate: '2025-06-06 06:00:00',
    link: 'https://reuters.com',
  },
];

const CATEGORY_MAP = {
  technology: { cls: 'cat-tech',  label: 'технологии' },
  business:   { cls: 'cat-biz',   label: 'бизнес' },
  science:    { cls: 'cat-sci',   label: 'наука' },
  world:      { cls: 'cat-world', label: 'мир' },
  top:        { cls: 'cat-biz',   label: 'главное' },
};

function formatNewsTime(dateStr) {
  try {
    const date = new Date(dateStr);
    const now  = new Date();
    const diff = Math.floor((now - date) / 60000); // в минутах

    if (diff < 1)  return 'только что';
    if (diff < 60) return `${diff} мин назад`;
    const hours = Math.floor(diff / 60);
    if (hours < 24) return `${hours} ч назад`;
    return date.toLocaleDateString('ru-RU');
  } catch {
    return '';
  }
}

function renderNews(articles) {
  const body = document.getElementById('news-body');
  body.innerHTML = articles.slice(0, 4).map(article => {
    const cat    = article.category?.[0] || 'default';
    const catObj = CATEGORY_MAP[cat] || { cls: 'cat-default', label: cat };
    const time   = formatNewsTime(article.pubDate);

    return `
      <div class="news__item" onclick="window.open('${article.link}', '_blank')">
        <span class="news__category ${catObj.cls}">${catObj.label}</span>
        <div class="news__title">${article.title}</div>
        <div class="news__source">${article.source_id} · ${time}</div>
      </div>
    `;
  }).join('');

  triggerUpdateAnimation(body);
}

async function loadNews() {
  const spinner = document.getElementById('news-spinner');
  const body    = document.getElementById('news-body');
  spinner.classList.add('active');

  const hasKey = CONFIG.NEWS_API_KEY && CONFIG.NEWS_API_KEY !== 'YOUR_NEWSDATA_API_KEY';

  try {
    if (!hasKey) {
      console.info('NEWS: API ключ не задан, используем mock-данные. Получи ключ на newsdata.io');
      renderNews(MOCK_NEWS);
      return;
    }

    const url = `https://newsdata.io/api/1/news?apikey=${CONFIG.NEWS_API_KEY}&language=${CONFIG.NEWS_LANGUAGE}&size=5`;
    const res = await fetch(url);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();

    if (data.status !== 'success') {
      throw new Error(data.message || 'Ошибка API');
    }

    renderNews(data.results);

    localStorage.setItem('cache_news', JSON.stringify(data.results));

  } catch (err) {
    console.error('Ошибка новостей:', err);

    const cached = localStorage.getItem('cache_news');
    if (cached) {
      renderNews(JSON.parse(cached));
      body.insertAdjacentHTML('afterbegin', '<div style="margin-bottom:8px"><span class="cache-badge">⚠ Кэш</span></div>');
    } else {

      renderNews(MOCK_NEWS);
      body.insertAdjacentHTML('afterbegin', '<div style="margin-bottom:8px"><span class="cache-badge">Demo</span></div>');
    }
  } finally {
    spinner.classList.remove('active');
  }
}
