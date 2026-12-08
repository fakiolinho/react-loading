import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function npm(args, options = {}) {
  return execFileSync('npm', args, { encoding: 'utf8', ...options });
}

function view(spec) {
  const parsed = JSON.parse(npm(['view', spec, 'version', '--json']));
  const versions = Array.isArray(parsed) ? parsed : [parsed];
  return versions
    .slice()
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .at(-1);
}

const raw = npm(['pack', '--json'], { cwd: root });
const packed = JSON.parse(raw.slice(raw.indexOf('[')));
const tarball = join(root, packed[0].filename);

const react18 = view('react@18.3');
const react19 = view('react@19');
const types18 = view('@types/react@18');
const types19 = view('@types/react@19');
const typesDom18 = view('@types/react-dom@18');
const typesDom19 = view('@types/react-dom@19');
const typescript = view('typescript@5');

const matrix = [
  { label: '18', react: react18, types: types18, typesDom: typesDom18 },
  { label: '19', react: react19, types: types19, typesDom: typesDom19 },
];

const check = `import { createRef } from 'react';
import ReactLoading, {
  ReactLoading as Named,
  type LoadingType,
  type ReactLoadingProps,
} from 'react-loading';

const ref = createRef<HTMLDivElement>();
const props: ReactLoadingProps = {
  type: 'spin',
  color: '#fff',
  height: 20,
  width: '20%',
  delay: 0,
  className: 'loader',
  style: { marginTop: 4 },
};

const element = <ReactLoading ref={ref} {...props} />;
void element;

const named: typeof ReactLoading = Named;
void named;

const loadingType: LoadingType = 'balls';
void loadingType;

// @ts-expect-error nope is not a loading type
const bad = <ReactLoading type="nope" />;
void bad;
`;

function tsconfig(moduleResolution) {
  const node16 = moduleResolution === 'node16';
  return {
    compilerOptions: {
      strict: true,
      jsx: 'react-jsx',
      module: node16 ? 'Node16' : 'ESNext',
      moduleResolution: node16 ? 'Node16' : 'Bundler',
      noEmit: true,
      skipLibCheck: true,
      esModuleInterop: true,
      verbatimModuleSyntax: true,
    },
    files: ['check.tsx'],
  };
}

const scratch = mkdtempSync(join(tmpdir(), 'react-loading-types-'));

try {
  for (const entry of matrix) {
    for (const moduleResolution of ['bundler', 'node16']) {
      const dir = join(scratch, `${entry.label}-${moduleResolution}`);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'check.tsx'), check);
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ name: 'type-fixture', private: true, type: 'module' }),
      );
      writeFileSync(
        join(dir, 'tsconfig.json'),
        `${JSON.stringify(tsconfig(moduleResolution), null, 2)}\n`,
      );
      execFileSync(
        'npm',
        [
          'install',
          '--no-fund',
          '--no-audit',
          tarball,
          `react@${entry.react}`,
          `react-dom@${entry.react}`,
          `@types/react@${entry.types}`,
          `@types/react-dom@${entry.typesDom}`,
          `typescript@${typescript}`,
        ],
        { cwd: dir, stdio: 'inherit' },
      );
      execFileSync(
        'npx',
        ['--no-install', 'tsc', '--noEmit', '-p', 'tsconfig.json'],
        {
          cwd: dir,
          stdio: 'inherit',
        },
      );
      process.stdout.write(
        `types ok: react ${entry.react}, @types/react ${entry.types}, ${moduleResolution}\n`,
      );
    }
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
  rmSync(tarball, { force: true });
}
