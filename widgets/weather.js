const WEATHER_ICONS = {
  'Sunny':         'Ясно',
  'Clear':         'Ясно',
  'Partly cloudy': 'Перем. облачно',
  'Cloudy':        'Облачно',
  'Overcast':      'Пасмурно',
  'Mist':          'Туман',
  'Fog':           'Туман',
  'Light rain':    'Лёгкий дождь',
  'Rain':          'Дождь',
  'Heavy rain':    'Сильный дождь',
  'Snow':          'Снег',
  'Blizzard':      'Метель',
  'Thunder':       'Гроза',
  'Thundery':      'Гроза',
};

const FORECAST_DAYS = ['Сегодня', 'Завтра', 'Послезавтра'];


function getWeatherIcon(description) {
  for (const [keyword, icon] of Object.entries(WEATHER_ICONS)) {
    if (description.includes(keyword)) return icon;
  }
return 'Нет данных';
}

async function loadWeather() {
  const spinner = document.getElementById('weather-spinner');
  const body    = document.getElementById('weather-body');
  spinner.classList.add('active');

  try {
    const city = CONFIG.CITY;
    const res  = await fetch(`https://wttr.in/${city}?format=j1`);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const cur  = data.current_condition[0];

    const temp    = cur.temp_C;
    const feels   = cur.FeelsLikeC;
    const humidity= cur.humidity;
    const wind    = cur.windspeedKmph;
    const desc    = cur.weatherDesc[0].value;
    const icon    = getWeatherIcon(desc);

    const forecastHTML = data.weather.slice(0, 3).map((day, i) => `
      <div class="forecast__day">
        <div class="forecast__day-name">${FORECAST_DAYS[i]}</div>
        <div class="forecast__max">${day.maxtempC}°</div>
        <div class="forecast__min">${day.mintempC}°</div>
      </div>
    `).join('');

    body.innerHTML = `
      <div class="weather__current">
        <div class="weather__icon">${icon}</div>
        <div>
          <div class="weather__temp">${temp}°C</div>
          <div class="weather__desc">${desc}</div>
        </div>
        <div class="weather__meta">
          Ощущается<strong>${feels}°</strong>
          Влажность<strong>${humidity}%</strong>
          Ветер<strong>${wind} км/ч</strong>
        </div>
      </div>
      <div class="forecast">${forecastHTML}</div>
    `;

    localStorage.setItem('cache_weather', body.innerHTML);
    localStorage.setItem('cache_weather_time', Date.now());

    triggerUpdateAnimation(body);

  } catch (err) {
    console.error('Ошибка погоды:', err);

    const cached = localStorage.getItem('cache_weather');
    if (cached) {
      body.innerHTML = `
        <div style="margin-bottom:8px">
          <span class="cache-badge">⚠ Кэш</span>
        </div>
        ${cached}
      `;
    } else {
      body.innerHTML = `
        <div class="error-msg">
          Не удалось загрузить погоду
          <small>${err.message}</small>
        </div>
      `;
    }
  } finally {
    spinner.classList.remove('active');
  }
}
