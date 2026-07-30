const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const statusEl = document.getElementById('status');
const resultsSection = document.getElementById('results-section');
const resultsTitle = document.getElementById('results-title');
const resultsGrid = document.getElementById('results-grid');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const pageLabel = document.getElementById('page-label');
const recentList = document.getElementById('recent-list');

let currentQuery = '';
let currentPage = 1;

form.addEventListener('submit', e => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) return;
  currentQuery = q;
  currentPage = 1;
  runSearch();
});

prevBtn.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage -= 1;
    runSearch();
  }
});

nextBtn.addEventListener('click', () => {
  currentPage += 1;
  runSearch();
});

async function runSearch() {
  statusEl.textContent = `Searching for "${currentQuery}" (page ${currentPage})...`;
  resultsSection.hidden = true;
  prevBtn.disabled = true;
  nextBtn.disabled = true;

  try {
    const res = await fetch(`/api/search/${encodeURIComponent(currentQuery)}?page=${currentPage}`);
    const data = await res.json();

    if (!res.ok) {
      statusEl.textContent = `Error: ${data.error || 'something went wrong'}`;
      return;
    }

    renderResults(data);
    statusEl.textContent = '';
    loadRecent();
  } catch (err) {
    statusEl.textContent = `Error: ${err.message}`;
  }
}

function renderResults(data) {
  resultsTitle.textContent = `Results for "${data.query}" (${data.total} total)`;
  pageLabel.textContent = `Page ${data.page}`;
  resultsGrid.innerHTML = '';

  if (!data.results.length) {
    resultsGrid.innerHTML = '<p>No results on this page.</p>';
  } else {
    data.results.forEach(item => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <img src="${item.url}" alt="${escapeHtml(item.description)}" loading="lazy" />
        <div class="card-body">
          <p class="card-desc">${escapeHtml(item.description)}</p>
          <a href="${item.page_url}" target="_blank" rel="noopener">View source &rarr;</a>
        </div>
      `;
      resultsGrid.appendChild(card);
    });
  }

  resultsSection.hidden = false;
  prevBtn.disabled = data.page <= 1;
  nextBtn.disabled = data.results.length === 0;
}

async function loadRecent() {
  try {
    const res = await fetch('/api/recent');
    const recent = await res.json();
    recentList.innerHTML = '';
    recent.forEach(entry => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = entry.term;
      btn.addEventListener('click', () => {
        input.value = entry.term;
        currentQuery = entry.term;
        currentPage = 1;
        runSearch();
      });
      li.appendChild(btn);
      recentList.appendChild(li);
    });
  } catch (err) {
    // non-critical, fail silently
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// load recent searches on page load
loadRecent();
