import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fixtures = join(root, 'fixtures');

function pack() {
  const raw = execFileSync('npm', ['pack', '--json'], {
    cwd: root,
    encoding: 'utf8',
  });
  const packed = JSON.parse(raw.slice(raw.indexOf('[')));
  return join(root, packed[0].filename);
}

function install(dir, tarball, packages) {
  execFileSync(
    'npm',
    ['install', '--no-fund', '--no-audit', tarball, ...packages],
    { cwd: dir, stdio: 'inherit' },
  );
}

const tarball = pack();
const scratch = mkdtempSync(join(tmpdir(), 'react-loading-consumers-'));

try {
  const cjs = join(scratch, 'cjs');
  mkdirSync(cjs);
  cpSync(join(fixtures, 'node-cjs'), cjs, { recursive: true });
  writeFileSync(
    join(cjs, 'package.json'),
    JSON.stringify({ name: 'cjs-fixture', private: true }),
  );
  install(cjs, tarball, ['react@18.3.1', 'react-dom@18.3.1']);
  execFileSync('node', ['check.cjs'], { cwd: cjs, stdio: 'inherit' });

  const cjs19 = join(scratch, 'cjs19');
  mkdirSync(cjs19);
  cpSync(join(fixtures, 'node-cjs'), cjs19, { recursive: true });
  writeFileSync(
    join(cjs19, 'package.json'),
    JSON.stringify({ name: 'cjs-fixture-19', private: true }),
  );
  install(cjs19, tarball, ['react@19', 'react-dom@19']);
  execFileSync('node', ['check.cjs'], { cwd: cjs19, stdio: 'inherit' });

  const vite = join(scratch, 'vite');
  mkdirSync(vite);
  cpSync(join(fixtures, 'vite-esm'), vite, { recursive: true });
  install(vite, tarball, [
    'react@19',
    'react-dom@19',
    'vite@6',
    '@vitejs/plugin-react@4',
  ]);
  execFileSync('npx', ['vite', 'build'], { cwd: vite, stdio: 'inherit' });
  const assets = readdirSync(join(vite, 'dist', 'assets'));
  const bundled = assets
    .filter((name) => name.endsWith('.js'))
    .map((name) => readFileSync(join(vite, 'dist', 'assets', name), 'utf8'))
    .join('\n');
  if (!bundled.includes('0 0 32 32')) {
    throw new Error('Vite bundle did not include the loader svg');
  }

  const next = join(scratch, 'next');
  mkdirSync(next);
  cpSync(join(fixtures, 'next-app'), next, { recursive: true });
  install(next, tarball, [
    'react@19',
    'react-dom@19',
    'next@15',
    'typescript@5',
    '@types/react@19',
    '@types/react-dom@19',
    '@types/node@22',
  ]);
  execFileSync('npx', ['next', 'build'], {
    cwd: next,
    stdio: 'inherit',
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  });

  process.stdout.write('consumer fixtures passed\n');
} finally {
  rmSync(scratch, { recursive: true, force: true });
  rmSync(tarball, { force: true });
}
