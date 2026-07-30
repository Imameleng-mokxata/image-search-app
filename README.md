# Image Search Abstraction Layer

A small full-stack app (Node/Express + vanilla JS frontend) built for the
freeCodeCamp "Build an Image Search Abstraction Layer" take-home project.

## User stories implemented
1. Get image URLs, descriptions, and page URLs for a search string.
2. Paginate through results with `?page=2`.
3. Get a list of the most recently submitted search strings.

## Tech
- **Backend:** Node.js + Express
- **Image data source:** [Pixabay API](https://pixabay.com/api/docs/) (free, instant key)
- **Storage for recent searches:** a small local JSON file (`recent.json`) —
  swap for MongoDB/Postgres if you want something more production-like
- **Frontend:** plain HTML/CSS/JS (no build step)

## API

### `GET /api/search/:query?page=N`
Returns:
```json
{
  "query": "lolcats funny",
  "page": 10,
  "total": 500,
  "results": [
    { "url": "...", "description": "...", "page_url": "..." }
  ]
}
```

### `GET /api/recent`
Returns the most recent unique search terms, most recent first:
```json
[
  { "term": "lolcats funny", "when": "2026-07-29T10:00:00.000Z" }
]
```

## Run locally

```bash
npm install
cp .env.example .env
# edit .env and paste in your free Pixabay API key
npm start
```

Then open `http://localhost:3000` in your browser.

> Note: `localhost` only works on your own machine — you must deploy this
> somewhere public (see below) before submitting the project.

## Getting a Pixabay API key
1. Go to https://pixabay.com/api/docs/ and create a free account.
2. Your API key is shown right on that page once logged in.
3. Put it in `.env` as `PIXABAY_API_KEY=...`.

## Deploying (Render — recommended, free)
1. Push this project to a GitHub repo (`.env` is git-ignored — don't commit it).
2. Go to [render.com](https://render.com) → **New** → **Web Service** → connect your repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add an environment variable in Render's dashboard: `PIXABAY_API_KEY` = your key.
6. Deploy. Render gives you a public URL like `https://your-app.onrender.com`.
7. Verify:
   - `https://your-app.onrender.com/api/search/cats?page=2`
   - `https://your-app.onrender.com/api/recent`
   - The homepage UI itself

Railway and Glitch work the same way — just make sure the `PIXABAY_API_KEY`
environment variable is set on whichever platform you use.

## Project structure
```
.
├── server.js          # Express server + API routes
├── package.json
├── .env.example        # copy to .env and fill in your key
├── recent.json          # created automatically to persist recent searches
└── public/
    ├── index.html      # search UI
    ├── style.css
    └── script.js       # calls the API, renders results + pagination + recent list
```
