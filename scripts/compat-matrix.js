// Installs the published 2.0.3 package and this branch's packed build on
// React 16.14, 17, 18 and 19, renders every animation (client and
// renderToString), and compares the markup.
const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'react-loading-matrix-'));
const VERSIONS = ['16.14.0', '17.0.2', '18.3.1', '19.2.9'];
const TYPES = [
  'blank',
  'balls',
  'bars',
  'bubbles',
  'cubes',
  'cylon',
  'spin',
  'spinningBubbles',
  'spokes',
];
// #77 aimed at 20 KB, which only holds if prop-types leaves the file. It stays
// bundled so npm 6 and Yarn 1 installs keep working. This ceiling is still
// about half of 2.0.3 (108 KB) and fails if React is inlined again.
const SIZE_BUDGET = 60 * 1024;
const NODE_ENV_GUARD =
  'typeof process!=="undefined"&&process.env&&process.env.NODE_ENV||"production"';

const failures = [];

function fail(message) {
  failures.push(message);
}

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

async function npmInstall(cwd, packages) {
  fs.mkdirSync(cwd, { recursive: true });
  if (!fs.existsSync(path.join(cwd, 'package.json'))) {
    fs.writeFileSync(
      path.join(cwd, 'package.json'),
      `${JSON.stringify(
        {
          name: 'fixture',
          private: true,
          version: '1.0.0',
        },
        null,
        2,
      )}\n`,
    );
  }

  const result = await spawnAsync(
    'npm',
    ['install', '--no-audit', '--no-fund', '--loglevel', 'error', ...packages],
    { cwd },
  );

  if (result.code !== 0 || /ERESOLVE/.test(result.stderr)) {
    throw new Error(
      `npm install failed in ${cwd} (exit ${result.code})\n${result.stderr}\n${result.stdout}`,
    );
  }

  return result.stderr;
}

function assertBundle(source, label) {
  if (source.includes('ReactCurrentOwner')) {
    fail(`${label} still contains ReactCurrentOwner`);
  }
  if (source.includes('__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED')) {
    fail(`${label} still contains React internals`);
  }
  if (/version:"16\./.test(source)) {
    fail(`${label} still contains a bundled React version string`);
  }
  if (
    source.includes('require("prop-types")') ||
    source.includes("require('prop-types')")
  ) {
    fail(`${label} requires prop-types from the host. It must stay bundled.`);
  }
  if (!source.includes('require("react")')) {
    fail(`${label} does not require("react") from the host`);
  }
  if (!source.includes('root["React"]') && !source.includes("root['React']")) {
    fail(`${label} UMD build does not read the React global`);
  }
  if (
    !source.includes('exports["Loading"]') &&
    !source.includes('root["Loading"]')
  ) {
    fail(`${label} dropped the Loading global`);
  }

  const stripped = source.split(NODE_ENV_GUARD).join('');
  if (/\bprocess\b/.test(stripped)) {
    const sample = stripped.match(/.{0,40}\bprocess\b.{0,40}/);
    fail(`${label} has a bare process reference: ${sample && sample[0]}`);
  }
}

function loadUmd(reactModule, source) {
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    queueMicrotask,
    TextEncoder,
    TextDecoder,
    URL,
    URLSearchParams,
    ArrayBuffer,
    Uint8Array,
    Map,
    Set,
    WeakMap,
    Promise,
    Symbol,
    Proxy,
    Reflect,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Function,
    Date,
    RegExp,
    Error,
    TypeError,
    RangeError,
    SyntaxError,
    ReferenceError,
    JSON,
    Math,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    decodeURIComponent,
    encodeURIComponent,
    Intl,
    React: reactModule,
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(source, context, { filename: 'react-loading.js' });
  return context.Loading;
}

function renderFixture(dir) {
  let stdout;
  try {
    stdout = execFileSync(
      process.execPath,
      [
        path.join(ROOT, 'scripts', 'render-fixture.js'),
        dir,
        path.join(WORK, 'jsdom', 'node_modules', 'jsdom'),
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch (error) {
    const stderr = error && error.stderr ? error.stderr.toString() : '';
    throw new Error(`render failed for ${dir}\n${stderr}\n${error.message}`);
  }
  return JSON.parse(stdout);
}

async function main() {
  execFileSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });

  const afterFile = path.join(ROOT, 'dist', 'react-loading.js');
  const afterSource = fs.readFileSync(afterFile, 'utf8');
  const afterSize = fs.statSync(afterFile).size;
  assertBundle(afterSource, 'dist/react-loading.js');

  const tarballName = execFileSync(
    'npm',
    ['pack', '--silent', '--pack-destination', WORK],
    {
      cwd: ROOT,
      encoding: 'utf8',
    },
  )
    .trim()
    .split('\n')
    .pop();
  const tarball = path.join(WORK, tarballName);

  console.log(`Work directory: ${WORK}`);
  console.log('Installing jsdom and the React matrix...');

  await npmInstall(path.join(WORK, 'jsdom'), ['jsdom@24.1.3']);

  await Promise.all(
    VERSIONS.map(async (version) => {
      const beforeDir = path.join(WORK, `before-${version}`);
      const afterDir = path.join(WORK, `after-${version}`);
      await npmInstall(beforeDir, [
        `react@${version}`,
        `react-dom@${version}`,
        'react-loading@2.0.3',
      ]);
      await npmInstall(afterDir, [
        `react@${version}`,
        `react-dom@${version}`,
        tarball,
      ]);
    }),
  );

  const beforeBundle = path.join(
    WORK,
    `before-${VERSIONS[0]}`,
    'node_modules',
    'react-loading',
    'dist',
    'react-loading.js',
  );
  const beforeSize = fs.statSync(beforeBundle).size;

  console.log('');
  console.log('Bundle size');
  console.log(`  2.0.3  ${beforeSize} bytes`);
  console.log(`  2.0.4  ${afterSize} bytes`);
  console.log(`  budget ${SIZE_BUDGET} bytes`);

  if (afterSize > SIZE_BUDGET) {
    fail(
      `dist/react-loading.js is ${afterSize} bytes, over the ${SIZE_BUDGET} byte budget`,
    );
  }
  if (afterSize >= beforeSize) {
    fail(
      `2.0.4 bundle (${afterSize}) is not smaller than 2.0.3 (${beforeSize})`,
    );
  }

  const matrix = [];

  VERSIONS.forEach((version) => {
    const before = renderFixture(path.join(WORK, `before-${version}`));
    const after = renderFixture(path.join(WORK, `after-${version}`));
    const row = {
      version,
      beforeCrashed: before.crashed,
      afterCrashed: after.crashed,
    };

    if (version.startsWith('19.')) {
      if (!before.crashed) {
        fail(`React ${version}: 2.0.3 was expected to crash and did not`);
      } else if (
        !/not valid as a React child|older version of React|React Element from an older version/.test(
          before.message || '',
        )
      ) {
        fail(`React ${version}: unexpected 2.0.3 crash: ${before.message}`);
      }
      if (after.crashed) {
        fail(
          `React ${version}: 2.0.4 crashed: ${after.message}\n${after.stack || ''}`,
        );
      }
      row.beforeError = before.message;
    } else if (before.crashed) {
      fail(`React ${version}: 2.0.3 crashed: ${before.message}`);
    }

    if (!after.crashed) {
      if (after.exports.typeofDefault !== 'function') {
        fail(
          `React ${version}: default export is ${after.exports.typeofDefault}`,
        );
      }
      const defaults = after.exports.defaultProps || {};
      ['color', 'delay', 'type', 'height', 'width'].forEach((key) => {
        const expected = {
          color: '#fff',
          delay: 0,
          type: 'balls',
          height: 64,
          width: 64,
        }[key];
        if (defaults[key] !== expected) {
          fail(
            `React ${version}: defaultProps.${key} is ${JSON.stringify(defaults[key])}`,
          );
        }
      });

      if (!before.crashed) {
        if (
          JSON.stringify(before.exports.defaultProps) !==
          JSON.stringify(after.exports.defaultProps)
        ) {
          fail(`React ${version}: defaultProps differ from 2.0.3`);
        }
        if (
          before.exports.typeofModule !== after.exports.typeofModule ||
          before.exports.typeofDefault !== after.exports.typeofDefault
        ) {
          fail(
            `React ${version}: export shape changed from 2.0.3 ${JSON.stringify(before.exports)} to ${JSON.stringify(after.exports)}`,
          );
        }
        Object.keys(before.cases).forEach((name) => {
          ['ssr', 'client'].forEach((mode) => {
            if (before.cases[name][mode] !== after.cases[name][mode]) {
              fail(
                `React ${version} ${name} ${mode} markup differs from 2.0.3\n` +
                  `2.0.3: ${before.cases[name][mode]}\n` +
                  `2.0.4: ${after.cases[name][mode]}`,
              );
            }
          });
        });
      }

      TYPES.forEach((type) => {
        const html = after.cases[type].ssr;
        if (!html.includes('<div') || !html.includes('<svg')) {
          fail(
            `React ${version} ${type} SSR markup is missing the div/svg: ${html}`,
          );
        }
        if (!after.cases[type].client.includes('<svg')) {
          fail(
            `React ${version} ${type} client markup is missing the svg: ${after.cases[type].client}`,
          );
        }
      });
    }

    if (!after.crashed) {
      try {
        const reactModule = require(
          path.join(WORK, `after-${version}`, 'node_modules', 'react'),
        );
        const { renderToString } = require(
          path.join(
            WORK,
            `after-${version}`,
            'node_modules',
            'react-dom',
            'server',
          ),
        );
        const umd = loadUmd(reactModule, afterSource);
        const Loading = umd && umd.default;
        if (typeof Loading !== 'function') {
          fail(`React ${version}: UMD Loading.default is not a function`);
        } else {
          const html = renderToString(
            reactModule.createElement(Loading, { type: 'spin', color: '#fff' }),
          );
          if (html !== after.cases.spin.ssr) {
            fail(
              `React ${version}: UMD SSR markup differs from the CommonJS build\nUMD: ${html}\nCJS: ${after.cases.spin.ssr}`,
            );
          }
          row.umd = 'matched CJS';
        }
      } catch (error) {
        fail(
          `React ${version}: UMD load without process failed: ${error.message}`,
        );
      }
    }

    matrix.push(row);
    console.log(
      `React ${version}: 2.0.3 ${before.crashed ? `CRASH (${before.message})` : 'rendered'} | ` +
        `2.0.4 ${after.crashed ? `CRASH (${after.message})` : 'rendered'}`,
    );
  });

  fs.writeFileSync(
    path.join(WORK, 'matrix.json'),
    `${JSON.stringify(
      {
        beforeSize,
        afterSize,
        budget: SIZE_BUDGET,
        matrix,
        failures,
      },
      null,
      2,
    )}\n`,
  );

  console.log('');
  if (failures.length) {
    console.error(`${failures.length} failure(s):`);
    failures.forEach((message) => {
      console.error(`- ${message}`);
    });
    process.exit(1);
  }

  console.log('Compatibility matrix passed.');
  console.log(`Details: ${path.join(WORK, 'matrix.json')}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
