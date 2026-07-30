require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY;

const RECENT_FILE = path.join(__dirname, 'recent.json');
const MAX_RECENT = 20;

// --- tiny JSON-file "database" for recent searches, so it survives restarts ---
function loadRecent() {
  try {
    return JSON.parse(fs.readFileSync(RECENT_FILE, 'utf8'));
  } catch (err) {
    return [];
  }
}

function saveRecent(list) {
  fs.writeFileSync(RECENT_FILE, JSON.stringify(list, null, 2));
}

function logSearch(term) {
  let recent = loadRecent();
  // remove any existing entry for this term (case-insensitive), then add fresh to the front
  recent = recent.filter(r => r.term.toLowerCase() !== term.toLowerCase());
  recent.unshift({ term, when: new Date().toISOString() });
  recent = recent.slice(0, MAX_RECENT);
  saveRecent(recent);
  return recent;
}

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// User Story: get image URLs, description, and page URLs for a search string
// User Story: paginate via ?page=2
app.get('/api/search/:query', async (req, res) => {
  const { query } = req.params;
  const page = parseInt(req.query.page, 10) > 0 ? parseInt(req.query.page, 10) : 1;

  if (!PIXABAY_API_KEY) {
    return res.status(500).json({ error: 'Missing PIXABAY_API_KEY. Add it to your .env file.' });
  }

  try {
    const url = `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${encodeURIComponent(
      query
    )}&image_type=photo&per_page=20&page=${page}`;

    const apiRes = await fetch(url);
    if (!apiRes.ok) {
      const text = await apiRes.text();
      return res.status(apiRes.status).json({ error: 'Upstream API error', details: text });
    }
    const data = await apiRes.json();

    const results = (data.hits || []).map(hit => ({
      url: hit.webformatURL,
      description: hit.tags || query,
      page_url: hit.pageURL
    }));

    logSearch(query);

    res.json({
      query,
      page,
      total: data.totalHits,
      results
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// User Story: list of most recently submitted search strings
app.get('/api/recent', (req, res) => {
  res.json(loadRecent());
});

app.listen(PORT, () => {
  console.log(`Image search abstraction layer running on port ${PORT}`);
});
