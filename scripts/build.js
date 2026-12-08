const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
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
