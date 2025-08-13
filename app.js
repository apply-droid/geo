
const API_BASE = '/api';
const tokenKey = 'univer_geo_token';

function show(viewId) {
  document.getElementById('authView').style.display = (viewId === 'auth') ? '' : 'none';
  document.getElementById('appView').style.display = (viewId === 'app') ? '' : 'none';
}

function getToken() { return localStorage.getItem(tokenKey); }

async function api(path, opts={}) {
  const headers = Object.assign({'Content-Type':'application/json'}, opts.headers || {});
  const tok = getToken();
  if (tok) headers['Authorization'] = 'Bearer ' + tok;
  const res = await fetch(API_BASE + path, Object.assign({}, opts, { headers }));
  if (res.status === 401) {
    localStorage.removeItem(tokenKey);
    show('auth');
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t);
  }
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json') ? res.json() : res.text();
}

// Auth flow
async function requestMagic() {
  const email = document.getElementById('email').value.trim();
  if (!email) { alert('Enter email'); return; }
  const out = await api('/auth/request-magic', { method:'POST', body: JSON.stringify({ email }) });
  const el = document.getElementById('magicResult');
  el.textContent = out.message + (out.demo_link ? ' Demo link: ' + out.demo_link : '');
}

async function loginMagic() {
  const email = document.getElementById('email').value.trim();
  const token = document.getElementById('magicToken').value.trim();
  const out = await api('/auth/login-magic', { method:'POST', body: JSON.stringify({ email, token }) });
  localStorage.setItem(tokenKey, out.token);
  show('app');
}

async function loginPassword() {
  const email = document.getElementById('emailPwd').value.trim();
  const password = document.getElementById('password').value;
  const out = await api('/auth/login-password', { method:'POST', body: JSON.stringify({ email, password }) });
  localStorage.setItem(tokenKey, out.token);
  document.getElementById('pwdResult').textContent = 'Logged in';
  show('app');
}

function logout() {
  localStorage.removeItem(tokenKey);
  show('auth');
}

document.addEventListener('DOMContentLoaded', () => {
  if (getToken()) show('app'); else show('auth');
  document.getElementById('magicBtn').addEventListener('click', requestMagic);
  document.getElementById('magicLoginBtn').addEventListener('click', loginMagic);
  document.getElementById('pwdLoginBtn').addEventListener('click', loginPassword);
  document.getElementById('logoutBtn').addEventListener('click', logout);
});

// App features
function toArray(input) {
  return input.split(/\n|;|,/).map(s => s.trim()).filter(Boolean);
}

function renderScan(result) {
  const wrap = document.getElementById('scanResult');
  const pages = result.pages || [];
  const summary = result.summary || {};
  let html = `<p><span class="badge">Avg GEO:</span> <span class="score">${summary.avg_geo ?? '-'}</span></p>`;
  if (summary.top) {
    html += `<p><span class="badge">Top Page:</span> ${summary.top.url} — <strong>${summary.top.score}</strong></p>`;
  }
  html += `<table class="result-table"><thead><tr><th>URL</th><th>GEO</th><th>Readability</th><th>Facts</th><th>Meta</th><th>Structure</th></tr></thead><tbody>`;
  for (const p of pages) {
    const s = p.scores;
    html += `<tr>
      <td>${p.url}</td>
      <td>${s.geo_readiness}</td>
      <td>${s.readability}</td>
      <td>${s.fact_density}</td>
      <td>${s.meta_quality}</td>
      <td>${s.structure}</td>
    </tr>`;
  }
  html += `</tbody></table>`;

  if (summary.improvements) {
    html += `<h3>Recommendations</h3>`;
    for (const im of summary.improvements) {
      html += `<p><strong>${im.url}</strong><br>${im.recommendations.join(' ') || 'Looks good.'}</p>`;
    }
  }
  wrap.innerHTML = html;
}

document.getElementById('scanBtn').addEventListener('click', async () => {
  const urls = toArray(document.getElementById('urls').value);
  if (!urls.length) { alert('Please enter at least one URL'); return; }
  document.getElementById('scanResult').innerHTML = 'Scanning...';
  const data = await api('/scan', { method:'POST', body: JSON.stringify({ urls }) });
  renderScan(data);
});

document.getElementById('citBtn').addEventListener('click', async () => {
  const queries = toArray(document.getElementById('queries').value);
  const competitors = toArray(document.getElementById('competitors').value);
  document.getElementById('citResult').innerHTML = 'Checking...';
  const data = await api('/citations', { method:'POST', body: JSON.stringify({ queries, competitors }) });
  let html = '';
  for (const r of data.results || []) {
    html += `<div class="card"><h3>${r.query}</h3>`;
    for (const m of r.mentions) {
      html += `<p><span class="badge">${m.source}</span> ${m.appears ? '✅' : '❌'} ${m.snippet || ''}</p>`;
    }
    if (r.competitor_comparison?.length) {
      html += `<p><strong>Competitors:</strong> ${r.competitor_comparison.map(c => c.domain + ' ' + c.relative_mentions).join(', ')}</p>`;
    }
    html += `</div>`;
  }
  document.getElementById('citResult').innerHTML = html || 'No results.';
});

document.getElementById('rewriteBtn').addEventListener('click', async () => {
  const text = document.getElementById('rewriteText').value;
  const guidelines = document.getElementById('guidelines').value;
  if (!text.trim()) { alert('Paste some text.'); return; }
  const data = await api('/rewrite', { method:'POST', body: JSON.stringify({ text, guidelines }) });
  document.getElementById('rewriteOut').textContent = data.rewritten || '(no output)';
});
