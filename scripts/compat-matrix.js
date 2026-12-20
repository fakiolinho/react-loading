const { spawnSync } = require('child_process');
const { createRequire } = require('module');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const repo = path.join(__dirname, '..');
const tmp = path.join(repo, '.tmp', 'compat');
const reactVersions = [
  { name: '16', version: '16.14.0' },
  { name: '17', version: '17.0.2' },
  { name: '18', version: '18.3.1' },
  { name: '19', version: '19.2.0' },
];

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    const detail = `${result.stdout || ''}\n${result.stderr || ''}\n${result.error || ''}`;
    throw new Error(`${command} ${args.join(' ')} failed in ${cwd}\n${detail}`);
  }
  return result.stdout || '';
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function installJsdom() {
  const dir = path.join(tmp, 'jsdom');
  ensureDir(dir);
  const pkg = path.join(dir, 'package.json');
  if (!fs.existsSync(path.join(dir, 'node_modules', 'jsdom'))) {
    writeJson(pkg, { name: 'jsdom-tool', private: true });
    run(
      'npm',
      ['install', '--no-save', '--no-package-lock', '--silent', 'jsdom@24.1.3'],
      dir,
    );
  }
  return pkg;
}

function packCurrent() {
  run('npm', ['run', 'build'], repo);
  run('node', ['scripts/size-check.js'], repo);
  const stdout = run('npm', ['pack', '--silent'], repo);
  const name = stdout.trim().split('\n').pop();
  return path.join(repo, name);
}

function packPublished() {
  const stdout = run('npm', ['pack', 'react-loading@2.0.3', '--silent'], tmp);
  const name = stdout.trim().split('\n').pop();
  return path.join(tmp, name);
}

function installFixture(version, tarball) {
  const dir = path.join(tmp, `react-${version}`);
  ensureDir(dir);
  writeJson(path.join(dir, 'package.json'), {
    name: `fixture-react-${version}`,
    private: true,
  });
  run(
    'npm',
    [
      'install',
      '--no-save',
      '--no-package-lock',
      '--legacy-peer-deps',
      '--silent',
      `react@${version}`,
      `react-dom@${version}`,
      tarball,
    ],
    dir,
  );
  return dir;
}

function renderFixture(dir, jsdomPackageJson) {
  const result = spawnSync(
    process.execPath,
    [path.join(__dirname, 'render-one.js'), dir, jsdomPackageJson],
    { encoding: 'utf8', timeout: 30000 },
  );
  const line = (result.stdout || '').trim().split('\n').pop();
  let parsed = null;
  if (line) {
    try {
      parsed = JSON.parse(line);
    } catch (error) {
      parsed = null;
    }
  }
  return {
    status: result.status,
    parsed,
    stderr: result.stderr || '',
    stdout: result.stdout || '',
  };
}

function diffMarkup(before, after) {
  const modes = ['ssr', 'client'];
  const problems = [];
  modes.forEach((mode) => {
    const left = before[mode];
    const right = after[mode];
    Object.keys(left).forEach((name) => {
      if (left[name] !== right[name]) {
        problems.push(`${mode} ${name}`);
      }
    });
  });
  return problems;
}

function assertExports(row, label) {
  const exp = row.exports;
  if (
    !exp.esModule ||
    !exp.defaultIsFunction ||
    exp.defaultName !== 'Loading'
  ) {
    throw new Error(`${label} export shape changed: ${JSON.stringify(exp)}`);
  }
  const props = exp.defaultProps;
  const expected = {
    color: '#fff',
    delay: 0,
    type: 'balls',
    height: 64,
    width: 64,
  };
  Object.keys(expected).forEach((key) => {
    if (!props || props[key] !== expected[key]) {
      throw new Error(`${label} defaultProps.${key} is ${props && props[key]}`);
    }
  });
  ['color', 'delay', 'type', 'height', 'width'].forEach((key) => {
    if (exp.propTypeKeys.indexOf(key) === -1) {
      throw new Error(`${label} missing propType ${key}`);
    }
  });
}

function loadUmd(bundlePath, reactDir) {
  const code = fs.readFileSync(bundlePath, 'utf8');
  const fixtureRequire = createRequire(path.join(reactDir, 'package.json'));
  const React = fixtureRequire('react');
  const context = {
    console,
    setTimeout,
    clearTimeout,
    React,
    self: null,
  };
  context.self = context;
  vm.createContext(context);
  vm.runInContext(code, context, { filename: bundlePath });
  return { context, React, fixtureRequire };
}

function umdSmoke(bundlePath, reactDir) {
  const loaded = loadUmd(bundlePath, reactDir);
  const exported = loaded.context.Loading;
  if (!exported || typeof exported.default !== 'function') {
    throw new Error('UMD global Loading.default is missing');
  }
  const ReactDOMServer = loaded.fixtureRequire('react-dom/server');
  const html = ReactDOMServer.renderToString(
    loaded.React.createElement(exported.default, {
      type: 'balls',
      color: '#fff',
    }),
  );
  if (html.indexOf('<div') !== 0 || html.indexOf('animateTransform') === -1) {
    throw new Error(
      `UMD render did not produce the balls svg: ${html.slice(0, 180)}`,
    );
  }
  return html;
}

function expectProcessCrash(bundlePath, reactDir) {
  try {
    loadUmd(bundlePath, reactDir);
  } catch (error) {
    if (error && /process is not defined/.test(error.message)) {
      return error.message;
    }
    throw error;
  }
  throw new Error('2.0.3 UMD bundle loaded without process and did not throw');
}

function crashLooksLikeReact19(message) {
  return /React child|older version of React|\$\$typeof|incompatible/.test(
    message || '',
  );
}

function main() {
  ensureDir(tmp);
  const jsdomPackageJson = installJsdom();
  const fixedTarball = packCurrent();
  const baselineTarball = packPublished();
  const baselineFile = path.join(tmp, 'baseline.js');
  const extracted = spawnSync(
    'tar',
    ['-xOf', baselineTarball, 'package/dist/react-loading.js'],
    {
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024,
    },
  );
  if (extracted.status !== 0) {
    throw new Error(extracted.stderr || 'failed to read the 2.0.3 bundle');
  }
  fs.writeFileSync(baselineFile, extracted.stdout);
  const baselineSize = fs.statSync(baselineFile).size;
  if (baselineSize !== 108182) {
    throw new Error(
      `Downloaded 2.0.3 dist is ${baselineSize} bytes, expected 108182`,
    );
  }

  const fixedDist = path.join(repo, 'dist', 'react-loading.js');
  const fixedSize = fs.statSync(fixedDist).size;
  const rows = [];

  reactVersions.forEach((entry) => {
    const baselineDir = installFixture(entry.version, baselineTarball);
    const before = renderFixture(baselineDir, jsdomPackageJson);
    const fixedDir = installFixture(entry.version, fixedTarball);
    const after = renderFixture(fixedDir, jsdomPackageJson);

    if (entry.name === '19') {
      if (
        !before.parsed ||
        before.parsed.ok ||
        !crashLooksLikeReact19(before.parsed.message)
      ) {
        throw new Error(
          `2.0.3 on React 19 should crash. Got ${before.stdout}\n${before.stderr}`,
        );
      }
      if (!after.parsed || !after.parsed.ok) {
        throw new Error(
          `Fix should render on React 19. Got ${after.stdout}\n${after.stderr}`,
        );
      }
      assertExports(after.parsed, 'React 19 fix');
      if (after.parsed.ssr['type:balls'].indexOf('animateTransform') === -1) {
        throw new Error('React 19 SSR markup is missing the balls animation');
      }
      rows.push({
        react: entry.version,
        baseline: `crash: ${before.parsed.message.split('\n')[0]}`,
        fixed: `rendered ${Object.keys(after.parsed.ssr).length} cases`,
      });
      return;
    }

    if (!before.parsed || !before.parsed.ok) {
      throw new Error(
        `2.0.3 failed on React ${entry.version}\n${before.stdout}\n${before.stderr}`,
      );
    }
    if (!after.parsed || !after.parsed.ok) {
      throw new Error(
        `Fix failed on React ${entry.version}\n${after.stdout}\n${after.stderr}`,
      );
    }
    assertExports(before.parsed, `2.0.3 React ${entry.version}`);
    assertExports(after.parsed, `fix React ${entry.version}`);
    const problems = diffMarkup(before.parsed, after.parsed);
    if (problems.length) {
      const sample = problems[0];
      const mode = sample.split(' ')[0];
      const name = sample.slice(mode.length + 1);
      throw new Error(
        `Markup mismatch on React ${entry.version}: ${problems.join(
          ', ',
        )}\n--- 2.0.3 ${sample} ---\n${
          before.parsed[mode][name]
        }\n--- fix ---\n${after.parsed[mode][name]}`,
      );
    }
    rows.push({
      react: entry.version,
      baseline: 'ok',
      fixed: `identical ssr+client (${Object.keys(after.parsed.ssr).length} cases)`,
    });
  });

  const react18Dir = path.join(tmp, 'react-18.3.1');
  const processCrash = expectProcessCrash(baselineFile, react18Dir);
  const umdHtml = umdSmoke(fixedDist, react18Dir);

  process.stdout.write('\nCompatibility matrix\n');
  process.stdout.write(`2.0.3 dist ${baselineSize} bytes\n`);
  process.stdout.write(`fixed dist ${fixedSize} bytes\n`);
  rows.forEach((row) => {
    process.stdout.write(
      `React ${row.react} | 2.0.3 ${row.baseline} | fix ${row.fixed}\n`,
    );
  });
  process.stdout.write(`2.0.3 UMD without process: ${processCrash}\n`);
  process.stdout.write(
    `fixed UMD without process: rendered ${umdHtml.length} chars\n`,
  );
  process.stdout.write('compat matrix passed\n');
}

try {
  main();
} catch (error) {
  process.stderr.write((error && error.stack) || String(error));
  process.stderr.write('\n');
  process.exit(1);
}
