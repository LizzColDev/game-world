# Game World

React game discovery app with a Node.js backend. The backend keeps API keys on the server, proxies RAWG and NewsAPI, and serves the built frontend.

## Local setup

Copy `.env.example` to `.env.local` and add `RAWG_API_KEY` and `NEWS_API_KEY`. Run `npm ci`, `npm run lint`, and `npm run dev`. Open http://localhost:3000. The backend health check is http://localhost:5000/api/health.

Legacy `REACT_APP_*` environment names are accepted during migration. Move keys to the server-only names and remove the old variables so they cannot enter frontend builds.

## Production

Run `npm ci && npm run lint && npm run build && npm start`. Configure both keys in your Node host environment. The server listens on `PORT` (3000 by default), serves the React build, and handles same-origin `/api/*` routes.

## Docker

Create `.env.local` with the keys, then run `docker compose up --build`. Open http://localhost:3001.

API routes: `/api/health`, `/api/games`, `/api/games/:id`, `/api/genres`, `/api/stores`, `/api/platforms/lists/parents`, `/api/news`.
