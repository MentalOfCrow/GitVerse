import fs from 'fs';

const repo = process.env.GITHUB_REPOSITORY || 'TheVicky1/GitVerse';
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const headers = {
  'Accept': 'application/vnd.github+json',
  'User-Agent': 'GitVerse-Contributors-Sync'
};
if (token) {
  headers['Authorization'] = `Bearer ${token}`;
}

async function fetchPaged(urlBase) {
  const all = [];
  let page = 1;
  while (true) {
    const sep = urlBase.includes('?') ? '&' : '?';
    const res = await fetch(`${urlBase}${sep}per_page=100&page=${page}`, { headers });
    if (!res.ok) {
      throw new Error(`GitHub API error (${urlBase}): ${res.status} ${await res.text()}`);
    }
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
    page++;
  }
  return all;
}

function isValidContributor(user) {
  return Boolean(user && user.login);
}

async function fetchAllContributors() {
  const map = new Map();

  // 1. Direct repository commit contributors (includes bots to match GitHub sidebar count)
  const committers = await fetchPaged(`https://api.github.com/repos/${repo}/contributors`);
  for (const c of committers) {
    if (!isValidContributor(c)) continue;
    map.set(c.login.toLowerCase(), {
      login: c.login,
      avatar_url: c.avatar_url,
      html_url: c.html_url,
      contributions: c.contributions || 1
    });
  }

  // 2. Merged pull request authors (ensures squash-merges & unlinked emails are always included immediately)
  const closedPRs = await fetchPaged(`https://api.github.com/repos/${repo}/pulls?state=closed`);
  for (const pr of closedPRs) {
    if (!pr.merged_at || !isValidContributor(pr.user)) continue;
    const key = pr.user.login.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        login: pr.user.login,
        avatar_url: pr.user.avatar_url,
        html_url: pr.user.html_url,
        contributions: 1
      });
    }
  }

  // 3. Recent commit authors on default branch (catches direct commits like github-actions[bot] immediately)
  const commitsRes = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=100`, { headers });
  if (commitsRes.ok) {
    const commits = await commitsRes.json();
    for (const item of commits) {
      if (!isValidContributor(item.author)) continue;
      const key = item.author.login.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          login: item.author.login,
          avatar_url: item.author.avatar_url,
          html_url: item.author.html_url,
          contributions: 1
        });
      }
    }
  }

  // Sort: highest contributions first, then alphabetical
  return Array.from(map.values()).sort((a, b) =>
    b.contributions - a.contributions || a.login.localeCompare(b.login)
  );
}

function replaceBetween(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx < 0 || endIdx < startIdx) {
    throw new Error(`Markers ${startMarker} ... ${endMarker} not found`);
  }
  return content.slice(0, startIdx + startMarker.length) + '\n' + replacement + '\n' + content.slice(endIdx);
}

function renderReadmeSection(contributors) {
  const badge = `[![Contributors Count](https://img.shields.io/badge/CONTRIBUTORS-${contributors.length}-d4af37?style=for-the-badge)](https://github.com/TheVicky1/GitVerse/graphs/contributors)`;
  const perRow = 7;
  const rows = [];
  for (let i = 0; i < contributors.length; i += perRow) {
    const slice = contributors.slice(i, i + perRow);
    const cells = slice.map(c =>
      `    <td align="center"><a href="${c.html_url}"><img src="${c.avatar_url}&s=100" width="72" height="72" alt="@${c.login}" style="border-radius:50%;"/><br /><sub><b>@${c.login}</b></sub></a></td>`
    );
    rows.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
  }
  return `${badge}\n\n<table>\n${rows.join('\n')}\n</table>`;
}

function renderHallOfFame(contributors) {
  return contributors
    .map(c => `* [@${c.login}](${c.html_url}) (${c.contributions} ${c.contributions === 1 ? 'contribution' : 'contributions'})`)
    .join('\n');
}

const contributors = await fetchAllContributors();
console.log(`Synced ${contributors.length} human contributors:`, contributors.map(c => c.login).join(', '));

const readmePath = 'README.md';
const readme = fs.readFileSync(readmePath, 'utf-8');
const updatedReadme = replaceBetween(readme, '<!-- contributors:start -->', '<!-- contributors:end -->', renderReadmeSection(contributors));
fs.writeFileSync(readmePath, updatedReadme);

const hallPath = 'CONTRIBUTORS.md';
const hall = fs.readFileSync(hallPath, 'utf-8');
const updatedHall = replaceBetween(hall, '<!-- contributors:start -->', '<!-- contributors:end -->', renderHallOfFame(contributors));
fs.writeFileSync(hallPath, updatedHall);
