const { spawn } = require('node:child_process'),
	path = require('node:path'),
	root = path.resolve(__dirname, '..'),
	env = {
		...process.env,
		API_PORT: process.env.API_PORT || '5000',
		PORT: process.env.PORT || '3000',
		DISABLE_ESLINT_PLUGIN: 'true',
	};
const children = [
	spawn(process.execPath, [path.join(root, 'server/index.js')], {
		cwd: root,
		env,
		stdio: 'inherit',
	}),
	spawn(
		process.execPath,
		[
			path.join(root, 'node_modules/react-scripts/bin/react-scripts.js'),
			'start',
		],
		{ cwd: root, env, stdio: 'inherit' },
	),
];
let stop = false;
function shutdown(signal) {
	if (stop) return;
	stop = true;
	children.forEach((child) => {
		if (!child.killed) child.kill(signal);
	});
}
['SIGINT', 'SIGTERM'].forEach((signal) =>
	process.on(signal, () => shutdown(signal)),
);
children.forEach((child) =>
	child.on('exit', (code) => {
		if (!stop && code !== 0) {
			shutdown('SIGTERM');
			process.exitCode = code || 1;
		}
	}),
);
