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

async function fetchContributors() {
  const all = [];
  let page = 1;
  while (true) {
    const res = await fetch(`https://api.github.com/repos/${repo}/contributors?per_page=100&page=${page}`, { headers });
    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status} ${await res.text()}`);
    }
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
    page++;
  }
  return all.filter(c => c.type !== 'Bot' && !c.login.endsWith('[bot]'));
}

function replaceBetween(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx < 0 || endIdx < startIdx) {
    throw new Error(`Markers ${startMarker} ... ${endMarker} not found`);
  }
  return content.slice(0, startIdx + startMarker.length) + '\n' + replacement + '\n' + content.slice(endIdx);
}

function renderReadmeTable(contributors) {
  const perRow = 7;
  const rows = [];
  for (let i = 0; i < contributors.length; i += perRow) {
    const slice = contributors.slice(i, i + perRow);
    const cells = slice.map(c =>
      `    <td align="center"><a href="${c.html_url}"><img src="${c.avatar_url}&s=100" width="72" height="72" alt="@${c.login}" style="border-radius:50%;"/><br /><sub><b>@${c.login}</b></sub></a></td>`
    );
    rows.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
  }
  return `<table>\n${rows.join('\n')}\n</table>`;
}

function renderHallOfFame(contributors) {
  return contributors
    .map(c => `* [@${c.login}](${c.html_url}) (${c.contributions} ${c.contributions === 1 ? 'contribution' : 'contributions'})`)
    .join('\n');
}

const contributors = await fetchContributors();
console.log(`Synced ${contributors.length} human contributors:`, contributors.map(c => c.login).join(', '));

const readmePath = 'README.md';
const readme = fs.readFileSync(readmePath, 'utf-8');
const updatedReadme = replaceBetween(readme, '<!-- contributors:start -->', '<!-- contributors:end -->', renderReadmeTable(contributors));
fs.writeFileSync(readmePath, updatedReadme);

const hallPath = 'CONTRIBUTORS.md';
const hall = fs.readFileSync(hallPath, 'utf-8');
const updatedHall = replaceBetween(hall, '<!-- contributors:start -->', '<!-- contributors:end -->', renderHallOfFame(contributors));
fs.writeFileSync(hallPath, updatedHall);

