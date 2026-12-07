// Typechecks index.d.ts as a consumer would, against @types/react 16, 17, 18
// and 19. No `paths` entry for "react" — that is the #66 workaround and must
// not be required. Also tries the duplicate-@types/react setup from #66.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'react-loading-types-'));
const DTS = fs.readFileSync(path.join(ROOT, 'index.d.ts'), 'utf8');

const VERSIONS = [
  { label: '16', types: '16.14.71', jsx: ['react'] },
  { label: '17', types: '17.0.94', jsx: ['react', 'react-jsx'] },
  { label: '18', types: '18.3.32', jsx: ['react', 'react-jsx'] },
  { label: '19', types: '19.2.9', jsx: ['react', 'react-jsx'] },
];

const VALID = `
import React from 'react';
import ReactLoading from 'react-loading';

const ref = React.createRef<ReactLoading>();

export const bubbles = (
  <ReactLoading type="bubbles" color="white" />
);

export const sized = (
  <ReactLoading
    ref={ref}
    type="spinningBubbles"
    color="#fff"
    delay={0}
    height={64}
    width="20%"
    className="spinner"
    id="loading"
    aria-label="Loading"
    style={{ display: 'block' }}
    onClick={() => undefined}
  />
);

export const defaults = <ReactLoading />;
`;

const INVALID = `
import React from 'react';
import ReactLoading from 'react-loading';

export const badType = <ReactLoading type="nope" />;
export const badHeight = <ReactLoading height={false} />;
`;

function spawnAsync(command, args, options) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ code, stdout, stderr });
    });
  });
}

async function install(dir, packages) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'package.json'),
    `${JSON.stringify({
      name: 'types-fixture',
      private: true,
      version: '1.0.0',
    })}\n`,
  );
  const result = await spawnAsync(
    'npm',
    ['install', '--no-audit', '--no-fund', '--loglevel', 'error', ...packages],
    { cwd: dir },
  );
  if (result.code !== 0) {
    throw new Error(
      `npm install failed in ${dir}\n${result.stderr}\n${result.stdout}`,
    );
  }
}

function writeProject(dir, jsx) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.d.ts'), DTS);
  fs.writeFileSync(path.join(dir, 'valid.tsx'), VALID);
  fs.writeFileSync(path.join(dir, 'invalid.tsx'), INVALID);
  fs.writeFileSync(
    path.join(dir, 'tsconfig.valid.json'),
    `${JSON.stringify(
      {
        compilerOptions: {
          jsx,
          strict: true,
          esModuleInterop: true,
          moduleResolution: 'node',
          module: 'commonjs',
          target: 'ES2018',
          noEmit: true,
          skipLibCheck: true,
          baseUrl: '.',
          paths: {
            'react-loading': ['index.d.ts'],
          },
        },
        files: ['valid.tsx'],
      },
      null,
      2,
    )}\n`,
  );
  fs.writeFileSync(
    path.join(dir, 'tsconfig.invalid.json'),
    `${JSON.stringify(
      {
        compilerOptions: {
          jsx,
          strict: true,
          esModuleInterop: true,
          moduleResolution: 'node',
          module: 'commonjs',
          target: 'ES2018',
          noEmit: true,
          skipLibCheck: true,
          baseUrl: '.',
          paths: {
            'react-loading': ['index.d.ts'],
          },
        },
        files: ['invalid.tsx'],
      },
      null,
      2,
    )}\n`,
  );
}

async function tsc(dir, project) {
  return spawnAsync(
    path.join(WORK, 'typescript', 'node_modules', '.bin', 'tsc'),
    ['-p', project, '--pretty', 'false'],
    { cwd: dir },
  );
}

async function checkVersion(version) {
  const base = path.join(WORK, `react-${version.label}`);
  await install(base, [`@types/react@${version.types}`]);
  const errors = [];

  for (const jsx of version.jsx) {
    const dir = path.join(base, jsx);
    writeProject(dir, jsx);
    fs.symlinkSync(
      path.join(base, 'node_modules'),
      path.join(dir, 'node_modules'),
      'dir',
    );

    const valid = await tsc(dir, 'tsconfig.valid.json');
    if (valid.code !== 0) {
      errors.push(
        `@types/react ${version.types} jsx=${jsx} valid usage failed\n${valid.stdout}\n${valid.stderr}`,
      );
    }

    const invalid = await tsc(dir, 'tsconfig.invalid.json');
    const invalidText = `${invalid.stdout}\n${invalid.stderr}`;
    if (invalid.code === 0) {
      errors.push(
        `@types/react ${version.types} jsx=${jsx} accepted invalid props`,
      );
    } else if (
      !invalidText.includes('nope') ||
      !/false|boolean/.test(invalidText)
    ) {
      errors.push(
        `@types/react ${version.types} jsx=${jsx} rejected invalid props for an unexpected reason\n${invalidText}`,
      );
    }
  }

  return errors;
}

async function duplicateTypes() {
  const dir = path.join(WORK, 'duplicate');
  await install(path.join(dir, 'host'), ['@types/react@19.2.9']);
  await install(path.join(dir, 'nested'), ['@types/react@18.3.32']);

  const project = path.join(dir, 'app');
  const pkg = path.join(project, 'node_modules', 'react-loading');
  fs.mkdirSync(path.join(pkg, 'node_modules', '@types'), { recursive: true });
  fs.mkdirSync(path.join(project, 'node_modules', '@types'), {
    recursive: true,
  });
  fs.writeFileSync(
    path.join(pkg, 'package.json'),
    `${JSON.stringify({
      name: 'react-loading',
      version: '2.0.4',
      types: 'index.d.ts',
    })}\n`,
  );
  fs.writeFileSync(path.join(pkg, 'index.d.ts'), DTS);
  fs.symlinkSync(
    path.join(dir, 'nested', 'node_modules', '@types', 'react'),
    path.join(pkg, 'node_modules', '@types', 'react'),
    'dir',
  );
  fs.symlinkSync(
    path.join(dir, 'host', 'node_modules', '@types', 'react'),
    path.join(project, 'node_modules', '@types', 'react'),
    'dir',
  );

  const legacy = path.join(project, 'node_modules', 'legacy-types');
  fs.mkdirSync(path.join(legacy, 'node_modules', '@types'), {
    recursive: true,
  });
  fs.writeFileSync(
    path.join(legacy, 'package.json'),
    `${JSON.stringify({
      name: 'legacy-types',
      version: '1.0.0',
      types: 'index.d.ts',
    })}\n`,
  );
  fs.writeFileSync(
    path.join(legacy, 'index.d.ts'),
    `
import * as React from 'react';
export const Legacy: React.FC;
`,
  );
  fs.symlinkSync(
    path.join(dir, 'nested', 'node_modules', '@types', 'react'),
    path.join(legacy, 'node_modules', '@types', 'react'),
    'dir',
  );

  fs.writeFileSync(
    path.join(project, 'usage.tsx'),
    `
import React from 'react';
import ReactLoading from 'react-loading';
import { Legacy } from 'legacy-types';

export const view = (
  <div>
    <ReactLoading type="bubbles" color="white" />
    <Legacy />
  </div>
);
`,
  );
  fs.writeFileSync(
    path.join(project, 'tsconfig.json'),
    `${JSON.stringify(
      {
        compilerOptions: {
          jsx: 'react',
          strict: true,
          esModuleInterop: true,
          moduleResolution: 'node',
          module: 'commonjs',
          target: 'ES2018',
          noEmit: true,
          skipLibCheck: false,
        },
        files: ['usage.tsx'],
      },
      null,
      2,
    )}\n`,
  );

  return tsc(project, 'tsconfig.json');
}

async function main() {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'),
  );
  if (pkg.types !== 'index.d.ts') {
    throw new Error(
      `package.json types field is ${pkg.types}, expected index.d.ts`,
    );
  }
  if (pkg.peerDependencies.react !== '>=0.14.0') {
    throw new Error(`peer react range changed: ${pkg.peerDependencies.react}`);
  }

  console.log(`Work directory: ${WORK}`);
  await install(path.join(WORK, 'typescript'), ['typescript@5.6.3']);

  const results = await Promise.all(VERSIONS.map(checkVersion));
  const errors = results.reduce((all, item) => all.concat(item), []);

  console.log('');
  VERSIONS.forEach((version, index) => {
    const ok = results[index].length === 0;
    console.log(`@types/react ${version.types}: ${ok ? 'pass' : 'FAIL'}`);
    results[index].forEach((message) => {
      console.error(message);
    });
  });

  const duplicate = await duplicateTypes();
  const duplicateText = `${duplicate.stdout}\n${duplicate.stderr}`;
  const duplicateFixed = duplicate.code === 0;
  console.log('');
  console.log(
    `#66 duplicate @types/react fixture: ${duplicateFixed ? 'typechecked' : 'failed'}. ` +
      'This layout also typechecks with the 2.0.3 declaration, so it is not a reproduction of #66. Left for v3.',
  );
  if (!duplicateFixed) {
    console.log(duplicateText.trim());
  }

  fs.writeFileSync(
    path.join(WORK, 'types-result.json'),
    `${JSON.stringify(
      {
        errors,
        duplicateFixed,
        duplicateText,
      },
      null,
      2,
    )}\n`,
  );

  if (errors.length) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
