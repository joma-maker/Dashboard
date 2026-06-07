const GITHUB_ORG = 'anthropics'; 

async function loadGitHub() {
  const spinner = document.getElementById('github-spinner');
  const body    = document.getElementById('github-body');
  spinner.classList.add('active');

  try {
    const [orgRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/orgs/${GITHUB_ORG}`),
      fetch(`https://api.github.com/orgs/${GITHUB_ORG}/repos?sort=stars&per_page=3`),
    ]);

    if (orgRes.status === 403) throw new Error('Превышен лимит GitHub API (60 запросов/час)');
    if (!orgRes.ok) throw new Error(`HTTP ${orgRes.status}`);

    const org   = await orgRes.json();
    const repos = reposRes.ok ? await reposRes.json() : [];

    const statsHTML = `
      <div class="github__stats">
        <div class="github__stat">
          <div class="github__stat-num">${org.public_repos || 0}</div>
          <div class="github__stat-label">Repos</div>
        </div>
        <div class="github__stat">
          <div class="github__stat-num">${formatNum(org.followers)}</div>
          <div class="github__stat-label">Followers</div>
        </div>
        <div class="github__stat">
          <div class="github__stat-num">${formatNum(org.public_members)}</div>
          <div class="github__stat-label">Members</div>
        </div>
      </div>
    `;

    const reposHTML = repos.length ? `
      <div class="github__repos">
        ${repos.map(repo => `
          <div class="github__repo" onclick="window.open('${repo.html_url}', '_blank')">
            <div>
              <div class="github__repo-name">📁 ${repo.name}</div>
              <div style="font-size:9px;color:var(--text-muted)">${repo.language || 'N/A'}</div>
            </div>
            <div class="github__repo-stars">⭐ ${formatNum(repo.stargazers_count)}</div>
          </div>
        `).join('')}
      </div>
    ` : '';

    body.innerHTML = `
      <div class="github__profile">
        <img class="github__avatar" src="${org.avatar_url}" alt="${org.login}" />
        <div>
          <div class="github__name">${org.name || org.login}</div>
          <div class="github__bio">${(org.description || '').slice(0, 60)}${org.description?.length > 60 ? '…' : ''}</div>
        </div>
      </div>
      ${statsHTML}
      ${reposHTML}
    `;

    localStorage.setItem('cache_github', body.innerHTML);
    triggerUpdateAnimation(body);

  } catch (err) {
    console.error('Ошибка GitHub:', err);

    const cached = localStorage.getItem('cache_github');
    if (cached) {
      body.innerHTML = `<div style="margin-bottom:8px"><span class="cache-badge">⚠ Кэш</span></div>${cached}`;
    } else {
      body.innerHTML = `<div class="error-msg">Не удалось загрузить GitHub<small>${err.message}</small></div>`;
    }
  } finally {
    spinner.classList.remove('active');
  }
}

function formatNum(n) {
  if (!n) return '0';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}
