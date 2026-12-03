const fs = require('node:fs'),
	http = require('node:http'),
	path = require('node:path');
for (const f of ['.env', '.env.local']) {
	const p = path.resolve(f);
	if (!fs.existsSync(p)) continue;
	for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
		const m = line.match(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*)?\s*$/);
		if (!m || process.env[m[1]]) continue;
		let v = (m[2] || '').trim();
		if (
			(v.startsWith('"') && v.endsWith('"')) ||
			(v.startsWith("'") && v.endsWith("'"))
		)
			v = v.slice(1, -1);
		process.env[m[1]] = v;
	}
}
const build = path.resolve('build'),
	mime = {
		'.css': 'text/css',
		'.html': 'text/html',
		'.ico': 'image/x-icon',
		'.js': 'text/javascript',
		'.json': 'application/json',
		'.png': 'image/png',
		'.svg': 'image/svg+xml',
		'.txt': 'text/plain',
		'.webp': 'image/webp',
	};
function send(r, s, d) {
	r.writeHead(s, {
		'Cache-Control': 'no-store',
		'Content-Type': 'application/json; charset=utf-8',
		'X-Content-Type-Options': 'nosniff',
	});
	r.end(JSON.stringify(d));
}
async function get(url, opts = {}) {
	const c = new AbortController(),
		t = setTimeout(() => c.abort(), 12000);
	try {
		const r = await fetch(url, { ...opts, signal: c.signal }),
			d = await r.json().catch(() => null);
		if (!r.ok) {
			const e = new Error('The data provider could not complete the request.');
			e.status = r.status === 429 ? 503 : 502;
			throw e;
		}
		return d;
	} finally {
		clearTimeout(t);
	}
}
function cfg(n) {
	if (n === 'rawg') {
		const b = new URL(
			process.env.RAWG_BASE_URL ||
				process.env.REACT_APP_URL_RAWG ||
				'https://api.rawg.io/api',
		);
		b.search = '';
		b.hash = '';
		b.pathname = b.pathname.replace(/\/(platforms)?\/?$/, '');
		return {
			b,
			k: process.env.RAWG_API_KEY || process.env.REACT_APP_RAWG_API_KEY,
		};
	}
	const b = new URL(
		process.env.NEWS_API_URL ||
			process.env.REACT_APP_URL_NEWS_VIDEOGAMES ||
			'https://newsapi.org/v2',
	);
	b.search = '';
	b.hash = '';
	b.pathname = b.pathname.replace(/\/+$/, '');
	if (!b.pathname.endsWith('/everything')) b.pathname += '/everything';
	return {
		b,
		k:
			process.env.NEWS_API_KEY ||
			process.env.NEWSAPI_API_KEY ||
			process.env.REACT_APP_NEWS_VIDEOGAMES,
	};
}
async function rawg(u, p, r) {
	const { b, k } = cfg('rawg');
	if (!k)
		return send(r, 503, { error: 'Configure RAWG_API_KEY in .env.local.' });
	p = p.slice(4);
	if (
		!/^\/(?:games(?:\/[\w-]+)?|genres|stores|platforms\/lists\/parents)$/.test(
			p,
		)
	)
		return send(r, 404, { error: 'API route not found.' });
	const t = new URL(p.replace(/^\/+/, ''), b.href.replace(/\/?$/, '/'));
	for (const [x, y] of u.searchParams) t.searchParams.set(x, y);
	t.searchParams.set('key', k);
	try {
		const d = await get(t, { headers: { Accept: 'application/json' } });
		r.writeHead(200, {
			'Cache-Control': 'public, max-age=300',
			'Content-Type': 'application/json; charset=utf-8',
			'X-Content-Type-Options': 'nosniff',
		});
		r.end(JSON.stringify(d));
	} catch (e) {
		send(r, e.status || 502, {
			error: e.name === 'AbortError' ? 'RAWG request timed out.' : e.message,
		});
	}
}
async function news(u, r) {
	const { b, k } = cfg('news');
	if (!k)
		return send(r, 503, { error: 'Configure NEWS_API_KEY in .env.local.' });
	const t = new URL(b);
	t.searchParams.set('q', u.searchParams.get('q') || 'video games');
	t.searchParams.set('sortBy', 'publishedAt');
	t.searchParams.set('pageSize', '20');
	try {
		const d = await get(t, {
			headers: { Accept: 'application/json', 'X-Api-Key': k },
		});
		const a = Array.isArray(d.articles) ? d.articles : [],
			out = a
				.filter((x) => x.title && x.title !== '[Removed]' && x.url)
				.map((x) => ({
					title: x.title,
					image: x.urlToImage || null,
					link: x.url,
					date: x.publishedAt || '',
					description: x.description || '',
				}));
		r.writeHead(200, {
			'Cache-Control': 'public, max-age=600',
			'Content-Type': 'application/json; charset=utf-8',
			'X-Content-Type-Options': 'nosniff',
		});
		r.end(JSON.stringify(out));
	} catch (e) {
		send(r, e.status || 502, {
			error: e.name === 'AbortError' ? 'News request timed out.' : e.message,
		});
	}
}
function staticFile(r, url) {
	let p;
	try {
		p = path.resolve(
			build,
			decodeURIComponent(url).replace(/^\/+/, '') || 'index.html',
		);
	} catch {
		return send(r, 400, { error: 'Invalid path.' });
	}
	if (!p.startsWith(build + path.sep) && p !== path.join(build, 'index.html'))
		return send(r, 400, { error: 'Invalid path.' });
	if (!fs.existsSync(p) || !fs.statSync(p).isFile())
		p = path.join(build, 'index.html');
	if (!fs.existsSync(p))
		return send(r, 503, {
			error: 'Run npm run build before starting the server.',
		});
	r.writeHead(200, {
		'Content-Type':
			(mime[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8',
		'X-Content-Type-Options': 'nosniff',
	});
	fs.createReadStream(p).pipe(r);
}
const server = http.createServer(async (req, r) => {
	const u = new URL(req.url, 'http://localhost');
	if (!['GET', 'HEAD'].includes(req.method))
		return send(r, 405, { error: 'Method not allowed.' });
	if (u.pathname === '/api/health') return send(r, 200, { status: 'ok' });
	if (u.pathname === '/api/news') return news(u, r);
	if (u.pathname.startsWith('/api/')) return rawg(u, u.pathname, r);
	return staticFile(r, u.pathname);
});
const port = Number(process.env.API_PORT || process.env.PORT || 3000);
server.listen(port, '0.0.0.0', () =>
	console.log('Game World server on ' + port),
);
for (const s of ['SIGINT', 'SIGTERM'])
	process.on(s, () => server.close(() => process.exit(0)));
