const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const secretLikeClientVariable = /^REACT_APP_[A-Z0-9_]*(?:API_KEY|KEY|SECRET|TOKEN|PASSWORD|NEWS_VIDEOGAMES)\s*=/i;
const envFiles = ['.env', '.env.local', '.env.production', '.env.production.local'];
for (const file of envFiles) {
	const filePath = path.join(root, file);
	if (!fs.existsSync(filePath)) continue;
	const line = fs.readFileSync(filePath, 'utf8').split(/\r?\n/).find((entry) => secretLikeClientVariable.test(entry));
	if (line) {
		const name = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)/i)?.[1] || 'unknown';
		console.error('Refusing to build with client-visible secret variable ' + name + ' in ' + file + '. Move it to a server-only variable.');
		process.exit(1);
	}
}
for (const name of Object.keys(process.env)) {
	if (/^REACT_APP_[A-Z0-9_]*(?:API_KEY|KEY|SECRET|TOKEN|PASSWORD|NEWS_VIDEOGAMES)$/i.test(name)) {
		console.error('Refusing to build with client-visible secret variable ' + name + '. Move it to a server-only variable.');
		process.exit(1);
	}
}
const result = spawnSync(
	process.execPath,
	[path.join(root, 'node_modules/react-scripts/scripts/build.js')],
	{
		cwd: root,
		env: { ...process.env, DISABLE_ESLINT_PLUGIN: 'true' },
		stdio: 'inherit',
	},
);

if (result.error) {
	console.error(result.error.message);
	process.exitCode = 1;
} else {
	process.exitCode = result.status ?? 1;
}
