// Starts the whole shop with "npm start": the PHP API and the website. Ctrl+C stops both.
// PHP is found through PHP_PATH, then a "php" folder in your user folder, then the PATH.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { connect } from 'node:net';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const frontend = dirname(fileURLToPath(import.meta.url));
const backend = join(frontend, '..', 'backend');
const ownPhp = join(homedir(), 'php', 'php.exe');
const php = process.env.PHP_PATH || (existsSync(ownPhp) ? ownPhp : 'php');

// Windows lets two programs use the same port, so look before starting
const inUse = (port) => new Promise((resolve) => {
  const socket = connect(port, '127.0.0.1');
  socket.on('connect', () => { socket.destroy(); resolve(true); });
  socket.on('error', () => resolve(false));
});
for (const port of [8080, 5173]) {
  if (await inUse(port)) {
    console.error(`Port ${port} is already in use. The shop may already be running: open http://localhost:5173, or stop it first with Ctrl+C in its window.`);
    process.exit(1);
  }
}

const api = spawn(php, ['-S', '127.0.0.1:8080', '-t', backend, join(backend, 'local-server.php')], { stdio: ['ignore', 'ignore', 'pipe'] });
const website = spawn(process.execPath, [join(frontend, 'node_modules', 'vite', 'bin', 'vite.js'), '--strictPort'], { cwd: frontend, stdio: 'inherit' });

let stopping = false;
const stop = (code) => {
  if (stopping) return;
  stopping = true;
  api.kill();
  website.kill();
  process.exitCode = code;
};

// PHP reports every request here, only problems are worth showing
api.stderr.on('data', (text) => {
  const problems = String(text).split(/\r?\n/).filter((line) => /error|warning|failed/i.test(line));
  if (problems.length) console.error(problems.join('\n'));
});
api.on('error', () => {
  console.error('PHP was not found. Install PHP or set PHP_PATH, see README.md.');
  stop(1);
});
api.on('exit', (code) => {
  if (!stopping) console.error('The API stopped, so the shop stops too.');
  stop(code ?? 1);
});
website.on('exit', (code) => stop(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => stop(0));
