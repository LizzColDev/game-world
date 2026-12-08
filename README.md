# Game World

React game discovery app with a Node.js backend. The backend keeps API keys on the server, proxies RAWG and NewsAPI, and serves the built frontend.

## Local setup

Copy `.env.example` to `.env.local` and add `RAWG_API_KEY` and `NEWS_API_KEY`. Run `npm ci`, `npm run lint`, and `npm run dev`. Open http://localhost:3000. The backend health check is http://localhost:5000/api/health.

The build rejects legacy client-visible API key variables so they cannot be embedded in the frontend bundle. Keep secrets in server-only variables.

## Production

Run `npm ci && npm run lint && npm run build && npm start`. Configure `RAWG_API_KEY` in your host environment. The server listens on `PORT` (3000 by default), serves the React build, and handles same-origin `/api/*` routes.

The Render blueprint uses GNews for News. Its free plan allows non-commercial projects, with up to 10 articles per request, a 12-hour delay, and 100 requests per day. Add `GNEWS_API_KEY` as a secret in Render; commercial projects need a paid plan. See https://gnews.io/pricing. The backend caches free-plan results for six hours. NewsAPI's free Developer plan is only for development and testing, so it remains a local option and is not enabled by the Render blueprint: https://newsapi.org/pricing.

The Docker image uses Node 24, runs as a non-root user, contains no frontend build dependencies, and enables a health check. Compose also sets read-only root storage and drops Linux capabilities.

## Docker

Create `.env.local` with `RAWG_API_KEY`. To use NewsAPI during local development, provide a development key and run `NEWS_API_ENABLED=true docker compose up --build`. Open http://localhost:3001.

API routes: `/api/health`, `/api/games`, `/api/games/:id`, `/api/genres`, `/api/stores`, `/api/platforms/lists/parents`, `/api/news`.
