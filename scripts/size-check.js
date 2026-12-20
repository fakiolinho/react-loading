const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'dist', 'react-loading.js');
const mapFile = path.join(__dirname, '..', 'dist', 'react-loading.js.map');

// Byte size of the published react-loading@2.0.3 dist/react-loading.js.
const PUBLISHED_2_0_3 = 108182;

// Sketch target in #77 was 20KB. prop-types stays bundled so installs that
// never received the peer, and script tags without a PropTypes global, keep
// working. Dev and prod prop-types both have to be in the file so NODE_ENV
// warnings behave as they do today. 60KB still fails if React is inlined
// again (that file is about 108KB).
const BUDGET = 60 * 1024;
const GUARD =
  '(typeof process!=="undefined"&&process.env&&process.env.NODE_ENV)';

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

if (!fs.existsSync(file)) {
  fail('Missing dist/react-loading.js. Run npm run build.');
}

const src = fs.readFileSync(file, 'utf8');
const { size } = fs.statSync(file);
const mapStat = fs.existsSync(mapFile) ? fs.statSync(mapFile) : null;
const mapSize = mapStat ? mapStat.size : 0;

process.stdout.write(
  `dist/react-loading.js ${size} bytes (2.0.3 was ${PUBLISHED_2_0_3})\n`,
);
process.stdout.write(
  `dist/react-loading.js.map ${mapSize} bytes (2.0.3 was 126992)\n`,
);
process.stdout.write(`budget ${BUDGET} bytes\n`);

if (size > BUDGET) {
  fail(`Bundle is ${size} bytes, over the ${BUDGET} byte budget.`);
}
if (size >= PUBLISHED_2_0_3) {
  fail('Bundle did not shrink compared with 2.0.3.');
}

const forbidden = [
  'ReactCurrentOwner',
  '__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED',
  '16.3.2',
  'require("prop-types")',
  "require('prop-types')",
  'require("react-dom")',
  "require('react-dom')",
];
forbidden.forEach((token) => {
  if (src.indexOf(token) !== -1) {
    fail(`Bundle contains forbidden token: ${token}`);
  }
});

if (src.indexOf('require("react")') === -1) {
  fail('CJS build does not externalize react.');
}
if (
  src.indexOf('root["React"]') === -1 ||
  src.indexOf('root["Loading"]') === -1
) {
  fail('UMD build does not read the React global or assign Loading.');
}
if (src.indexOf("typeof self !== 'undefined' ? self : this") === -1) {
  fail('UMD root expression does not match published 2.0.3.');
}
if (src.indexOf(GUARD) === -1) {
  fail('NODE_ENV guard is missing.');
}
if (/\bprocess\b/.test(src.split(GUARD).join(''))) {
  fail('Bundle still has a bare process reference.');
}
if (!fs.existsSync(mapFile)) {
  fail('Missing dist/react-loading.js.map.');
}

process.stdout.write('size check passed\n');
