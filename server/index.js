const fs = require('node:fs'),
	http = require('node:http'),
	path = require('node:path');

for (const file of ['.env', '.env.local']) {
	const envPath = path.resolve(file);
	if (!fs.existsSync(envPath)) continue;
	for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
		const match = line.match(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*)?\s*$/);
		if (!match || process.env[match[1]]) continue;
		let value = (match[2] || '').trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) value = value.slice(1, -1);
		process.env[match[1]] = value;
	}
}

const build = path.resolve('build');
const mime = {
	'.css': 'text/css; charset=utf-8',
	'.html': 'text/html; charset=utf-8',
	'.ico': 'image/x-icon',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.txt': 'text/plain; charset=utf-8',
	'.webp': 'image/webp',
};
const responseCache = new Map();
const rateBuckets = new Map();
const windowMs = 60_000;

function securityHeaders(response) {
	response.setHeader('X-Content-Type-Options', 'nosniff');
	response.setHeader('X-Frame-Options', 'DENY');
	response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
	response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
}
function send(response, status, data, headOnly = false) {
	response.writeHead(status, {
		'Cache-Control': 'no-store',
		'Content-Type': 'application/json; charset=utf-8',
	});
	response.end(headOnly ? undefined : JSON.stringify(data));
}
function rateLimit(request, response, limit) {
	const now = Date.now();
	const key = request.socket.remoteAddress || 'unknown';
	let bucket = rateBuckets.get(key);
	if (!bucket || now >= bucket.resetAt) {
		bucket = { count: 0, resetAt: now + windowMs };
		rateBuckets.set(key, bucket);
	}
	bucket.count += 1;
	if (rateBuckets.size > 2000) {
		for (const [ip, item] of rateBuckets) {
			if (now >= item.resetAt) rateBuckets.delete(ip);
		}
	}
	if (bucket.count <= limit) return true;
	response.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
	send(response, 429, { error: 'Too many requests. Please retry shortly.' }, request.method === 'HEAD');
	return false;
}
function cached(key) {
	const entry = responseCache.get(key);
	if (!entry || entry.expiresAt <= Date.now()) {
		responseCache.delete(key);
		return undefined;
	}
	return entry.value;
}
function cache(key, value, ttl) {
	if (responseCache.size >= 200) responseCache.delete(responseCache.keys().next().value);
	responseCache.set(key, { value, expiresAt: Date.now() + ttl });
}
async function get(url, options = {}) {
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 12_000);
	try {
		const response = await fetch(url, { ...options, redirect: "error", signal: controller.signal });
		if (!response.ok) {
			const error = new Error('The data provider could not complete the request.');
			error.status = response.status === 429 ? 503 : 502;
			throw error;
		}
		return await response.json();
	} finally {
		clearTimeout(timeout);
	}
}
function cfg(name) {
	if (name === 'rawg') {
		const url = new URL(process.env.RAWG_BASE_URL || 'https://api.rawg.io/api');
		if (url.protocol !== 'https:' || url.hostname !== 'api.rawg.io' || url.username || url.password)
			throw new Error('Invalid API provider configuration.');
		url.search = '';
		url.hash = '';
		url.pathname = url.pathname.replace(/\/+$/, '');
		return { base: url, key: process.env.RAWG_API_KEY };
	}

	const provider = process.env.NEWS_PROVIDER || 'newsapi';
	if (provider === 'gnews') {
		const url = new URL('https://gnews.io/api/v4/search');
		url.searchParams.set('q', 'video games');
		url.searchParams.set('max', '10');
		url.searchParams.set('sortby', 'publishedAt');
		return { base: url, key: process.env.GNEWS_API_KEY, provider };
	}
	if (provider !== 'newsapi') throw new Error('Invalid news provider configuration.');

	const url = new URL(process.env.NEWS_API_URL || 'https://newsapi.org/v2/everything');
	if (url.protocol !== 'https:' || url.hostname !== 'newsapi.org' || url.username || url.password)
		throw new Error('Invalid API provider configuration.');
	url.search = '';
	url.hash = '';
	url.pathname = url.pathname.replace(/\/+$/, '');
	if (!url.pathname.endsWith('/everything')) url.pathname += '/everything';
	url.searchParams.set('q', 'video games');
	url.searchParams.set('sortBy', 'publishedAt');
	url.searchParams.set('pageSize', '20');
	return { base: url, key: process.env.NEWS_API_KEY, provider };
}

function validRawgParams(params) {
	const allowed = new Set(['dates', 'ordering', 'genres', 'search', 'page', 'page_size']);
	for (const [key, value] of params) {
		if (!allowed.has(key) || value.length > 120 || /[\u0000-\u001f]/.test(value)) return false;
		if (key === 'dates' && !/^\d{4}-\d{2}-\d{2},\d{4}-\d{2}-\d{2}$/.test(value)) return false;
		if (key === 'ordering' && !['released', '-rating', '-rating_top', '-added'].includes(value)) return false;
		if (key === 'genres' && !/^[\w,-]{1,100}$/.test(value)) return false;
		if (key === 'search' && value.length > 100) return false;
		if (key === 'page' && (!/^\d{1,3}$/.test(value) || Number(value) < 1 || Number(value) > 100)) return false;
		if (key === 'page_size' && (!/^\d{1,2}$/.test(value) || Number(value) < 1 || Number(value) > 40)) return false;
	}
	return true;
}
async function rawg(requestUrl, apiPath, request, response, headOnly) {
	if (!rateLimit(request, response, 60)) return;
	const pathPart = apiPath.slice(4);
	if (!/^\/(?:games(?:\/[\w-]+)?|genres|stores|platforms\/lists\/parents)$/.test(pathPart))
		return send(response, 404, { error: 'API route not found.' }, headOnly);
	if (!validRawgParams(requestUrl.searchParams))
		return send(response, 400, { error: 'Invalid API query parameters.' }, headOnly);
	const { base, key } = cfg('rawg');
	if (!key) return send(response, 503, { error: 'RAWG API is not configured.' }, headOnly);
	const target = new URL(pathPart.replace(/^\/+/, ''), base.href.replace(/\/?$/, '/'));
	for (const [name, value] of requestUrl.searchParams) target.searchParams.set(name, value);
	target.searchParams.set('key', key);
	const cacheUrl = new URL(target);
	cacheUrl.searchParams.delete('key');
	const cacheKey = cacheUrl.href;
	let data = cached(cacheKey);
	if (data === undefined) {
		try {
			data = await get(target, { headers: { Accept: 'application/json' } });
			cache(cacheKey, data, 5 * 60_000);
		} catch (error) {
			return send(response, error.name === 'AbortError' ? 504 : error.status || 502,
				{ error: error.name === 'AbortError' ? 'RAWG request timed out.' : 'RAWG request failed.' }, headOnly);
		}
	}
	response.writeHead(200, {
		'Cache-Control': 'public, max-age=300',
		'Content-Type': 'application/json; charset=utf-8',
	});
	response.end(headOnly ? undefined : JSON.stringify(data));
}
async function news(requestUrl, request, response, headOnly) {
	if (!rateLimit(request, response, 12)) return;
	if (process.env.NODE_ENV === 'production' && process.env.NEWS_API_ENABLED !== 'true')
		return send(response, 200, [], headOnly);
	const { base, key, provider } = cfg('news');
	if (!key) return send(response, 503, { error: 'News API is not configured.' }, headOnly);
	const cacheKey = base.href;
	let data = cached(cacheKey);
	if (data === undefined) {
		try {
			const result = await get(base, {
				headers: { Accept: 'application/json', 'X-Api-Key': key },
			});
			const articles = Array.isArray(result.articles) ? result.articles : [];
			data = articles
				.filter((article) => article.title && article.title !== '[Removed]' && article.url)
				.slice(0, provider === 'gnews' ? 10 : 20)
				.map((article) => ({
					title: article.title,
					image: (provider === 'gnews' ? article.image : article.urlToImage) || null,
					link: article.url,
					date: article.publishedAt || '',
					description: (article.description || '').slice(0, 1000),
				}));
			cache(cacheKey, data, provider === 'gnews' ? 6 * 60 * 60_000 : 10 * 60_000);
		} catch (error) {
			return send(response, error.name === 'AbortError' ? 504 : error.status || 502,
				{ error: error.name === 'AbortError' ? 'News request timed out.' : 'News request failed.' }, headOnly);
		}
	}
	response.writeHead(200, {
		'Cache-Control': 'public, max-age=600',
		'Content-Type': 'application/json; charset=utf-8',
	});
	response.end(headOnly ? undefined : JSON.stringify(data));
}
function staticFile(response, pathname, headOnly) {
	let filePath;
	try {
		filePath = path.resolve(build, decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html');
	} catch {
		return send(response, 400, { error: 'Invalid path.' }, headOnly);
	}
	if (!filePath.startsWith(build + path.sep) && filePath !== path.join(build, 'index.html'))
		return send(response, 400, { error: 'Invalid path.' }, headOnly);
	if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile())
		filePath = path.join(build, 'index.html');
	if (!fs.existsSync(filePath))
		return send(response, 503, { error: 'Application build is missing.' }, headOnly);
	response.writeHead(200, {
		'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream',
		'Cache-Control': filePath.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
	});
	if (headOnly) return response.end();
	fs.createReadStream(filePath).pipe(response);
}
const server = http.createServer(async (request, response) => {
	securityHeaders(response);
	const headOnly = request.method === 'HEAD';
	if (!['GET', 'HEAD'].includes(request.method))
		return send(response, 405, { error: 'Method not allowed.' }, headOnly);
	try {
		const url = new URL(request.url, 'http://localhost');
		if (url.pathname === '/api/health') return send(response, 200, { status: 'ok' }, headOnly);
		if (url.pathname === '/api/news') return news(url, request, response, headOnly);
		if (url.pathname.startsWith('/api/')) return rawg(url, url.pathname, request, response, headOnly);
		return staticFile(response, url.pathname, headOnly);
	} catch {
		return send(response, 500, { error: 'Internal server error.' }, headOnly);
	}
});
const port = Number(process.env.API_PORT || process.env.PORT || 3000);
server.listen(port, '0.0.0.0', () => console.log('Game World server on ' + port));
for (const signal of ['SIGINT', 'SIGTERM'])
	process.on(signal, () => server.close(() => process.exit(0)));
