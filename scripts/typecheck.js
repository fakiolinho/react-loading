const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const repo = path.join(__dirname, '..');
const tmp = path.join(repo, '.tmp', 'types');
const indexDts = path.join(repo, 'index.d.ts');

const typeVersions = [
  { name: '16', version: '16.14.71' },
  { name: '17', version: '17.0.94' },
  { name: '18', version: '18.3.32' },
  { name: '19', version: '19.2.15' },
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(' ')} failed\n${result.stdout || ''}${result.stderr || ''}`,
    );
  }
  return result;
}

function npmInstall(dir, packages) {
  ensureDir(dir);
  if (!fs.existsSync(path.join(dir, 'package.json'))) {
    writeJson(path.join(dir, 'package.json'), {
      name: path.basename(dir),
      private: true,
    });
  }
  const marker = path.join(dir, 'node_modules', '.installed');
  const stamp = packages.join(',');
  if (fs.existsSync(marker) && fs.readFileSync(marker, 'utf8') === stamp) {
    return;
  }
  run(
    'npm',
    ['install', '--no-save', '--no-package-lock', '--silent'].concat(packages),
    dir,
  );
  fs.writeFileSync(marker, stamp);
}

function copyDir(from, to) {
  fs.cpSync(from, to, { recursive: true });
}

function installTools() {
  const tscRoot = path.join(tmp, 'tsc');
  npmInstall(tscRoot, ['typescript@5.6.3']);
  typeVersions.forEach((entry) => {
    npmInstall(path.join(tmp, `cache-${entry.name}`), [
      `@types/react@${entry.version}`,
    ]);
  });
  return path.join(tscRoot, 'node_modules', 'typescript', 'bin', 'tsc');
}

function placePackage(dir, dts) {
  const pkgDir = path.join(dir, 'node_modules', 'react-loading');
  ensureDir(pkgDir);
  writeJson(path.join(pkgDir, 'package.json'), {
    name: 'react-loading',
    version: '2.0.4',
    main: 'dist/react-loading.js',
    types: 'index.d.ts',
  });
  fs.copyFileSync(dts, path.join(pkgDir, 'index.d.ts'));
}

function placeTypes(dir, cacheName) {
  const from = path.join(
    tmp,
    `cache-${cacheName}`,
    'node_modules',
    '@types',
    'react',
  );
  const to = path.join(dir, 'node_modules', '@types', 'react');
  fs.rmSync(path.join(dir, 'node_modules', '@types'), {
    recursive: true,
    force: true,
  });
  ensureDir(path.dirname(to));
  copyDir(from, to);
}

const okSource = [
  "import * as React from 'react';",
  "import ReactLoading from 'react-loading';",
  '',
  'const ref = React.createRef<any>();',
  'const defaults = <ReactLoading />;',
  'const bubbles = <ReactLoading type="bubbles" color="white" />;',
  'const sized = <ReactLoading type="balls" color="#fff" height={667} width={375} />;',
  'const percent = <ReactLoading type="spin" color="#000" height="20%" width="20%" className="x" />;',
  'const extras = (',
  '  <ReactLoading',
  '    ref={ref}',
  '    type="bars"',
  '    delay={0}',
  '    id="loader"',
  '    style={{ margin: 0 }}',
  '    aria-label="loading"',
  '    onClick={() => undefined}',
  '  />',
  ');',
  '',
  'export const nodes = [defaults, bubbles, sized, percent, extras];',
  '',
].join('\n');

const badFiles = {
  'bad-type.tsx': [
    "import * as React from 'react';",
    "import ReactLoading from 'react-loading';",
    'export const node = <ReactLoading type="nope" />;',
    '',
  ].join('\n'),
  'bad-height.tsx': [
    "import * as React from 'react';",
    "import ReactLoading from 'react-loading';",
    'export const node = <ReactLoading height={false} />;',
    '',
  ].join('\n'),
  'bad-color.tsx': [
    "import * as React from 'react';",
    "import ReactLoading from 'react-loading';",
    'export const node = <ReactLoading color={1} />;',
    '',
  ].join('\n'),
};

function tsconfig(files) {
  return {
    compilerOptions: {
      jsx: 'react',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      noEmit: true,
      moduleResolution: 'node',
      target: 'ES2018',
      module: 'commonjs',
      lib: ['dom', 'es2018'],
    },
    files,
  };
}

function tsc(tscBin, dir) {
  return spawnSync(process.execPath, [tscBin, '--pretty', 'false'], {
    cwd: dir,
    encoding: 'utf8',
  });
}

function checkSingleVersions(tscBin) {
  typeVersions.forEach((entry) => {
    const dir = path.join(tmp, `single-${entry.name}`);
    fs.rmSync(dir, { recursive: true, force: true });
    ensureDir(dir);
    writeJson(path.join(dir, 'package.json'), {
      name: `single-${entry.name}`,
      private: true,
    });
    placePackage(dir, indexDts);
    placeTypes(dir, entry.name);
    fs.writeFileSync(path.join(dir, 'ok.tsx'), okSource);
    writeJson(path.join(dir, 'tsconfig.json'), tsconfig(['ok.tsx']));
    const ok = tsc(tscBin, dir);
    if (ok.status !== 0) {
      throw new Error(
        `@types/react ${entry.version} rejected valid usage\n${ok.stdout}${ok.stderr}`,
      );
    }

    Object.keys(badFiles).forEach((fileName) => {
      const badDir = path.join(tmp, `bad-${entry.name}-${fileName}`);
      fs.rmSync(badDir, { recursive: true, force: true });
      ensureDir(badDir);
      writeJson(path.join(badDir, 'package.json'), {
        name: 'bad',
        private: true,
      });
      placePackage(badDir, indexDts);
      placeTypes(badDir, entry.name);
      fs.writeFileSync(path.join(badDir, fileName), badFiles[fileName]);
      writeJson(path.join(badDir, 'tsconfig.json'), tsconfig([fileName]));
      const bad = tsc(tscBin, badDir);
      if (bad.status === 0) {
        throw new Error(
          `@types/react ${entry.version} accepted invalid ${fileName}`,
        );
      }
    });

    process.stdout.write(
      `@types/react ${entry.version}: valid code passed, invalid code failed\n`,
    );
  });
}

function checkDuplicatePair(tscBin, appTypes, packageTypes) {
  // The app resolves one @types/react. index.d.ts resolves a nested copy.
  // That is the #66 failure mode, without a paths workaround.
  const dir = path.join(tmp, `duplicate-${packageTypes}-in-${appTypes}`);
  fs.rmSync(dir, { recursive: true, force: true });
  ensureDir(dir);
  writeJson(path.join(dir, 'package.json'), {
    name: 'duplicate',
    private: true,
  });
  placePackage(dir, indexDts);
  placeTypes(dir, appTypes);
  const nested = path.join(
    dir,
    'node_modules',
    'react-loading',
    'node_modules',
    '@types',
    'react',
  );
  ensureDir(path.dirname(nested));
  copyDir(
    path.join(tmp, `cache-${packageTypes}`, 'node_modules', '@types', 'react'),
    nested,
  );

  const source = [
    "import * as React from 'react';",
    "import ReactLoading from 'react-loading';",
    'const ref = React.createRef<any>();',
    'export const node = <ReactLoading ref={ref} type="bubbles" color="white" />;',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(dir, 'dup.tsx'), source);
  writeJson(path.join(dir, 'tsconfig.json'), tsconfig(['dup.tsx']));
  const result = tsc(tscBin, dir);
  const output = (result.stdout || '') + (result.stderr || '');
  if (result.status !== 0) {
    throw new Error(
      `#66 repro failed for package @types/react ${
        packageTypes
      } inside app @types/react ${appTypes}\n${output}`,
    );
  }
  process.stdout.write(
    `duplicate @types/react package ${packageTypes} / app ${appTypes}: passed\n`,
  );
}

function main() {
  const tscBin = installTools();
  checkSingleVersions(tscBin);
  [
    ['18', '16'],
    ['18', '17'],
    ['19', '17'],
    ['19', '18'],
    ['17', '18'],
    ['18', '19'],
  ].forEach((pair) => {
    checkDuplicatePair(tscBin, pair[0], pair[1]);
  });
  process.stdout.write('typecheck finished\n');
}

try {
  main();
} catch (error) {
  process.stderr.write((error && error.stack) || String(error));
  process.stderr.write('\n');
  process.exit(1);
}
