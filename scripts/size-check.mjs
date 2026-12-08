import { gzipSync } from 'node:zlib';
import { readFileSync, statSync } from 'node:fs';

// The drawings are small. This fails if React is bundled again (that file is
// about 100KB) or if the ESM build grows without a matching budget change.
// About 8KB raw and 1.6KB gzip today. React inlined would be roughly 100KB.
const RAW_BUDGET = 12 * 1024;
const GZIP_BUDGET = 4 * 1024;

const files = ['dist/index.mjs', 'dist/index.cjs', 'dist/react-loading.js'];

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

for (const file of files) {
  let source;
  try {
    source = readFileSync(file, 'utf8');
  } catch {
    fail(`Missing ${file}. Run npm run build.`);
  }

  const raw = statSync(file).size;
  const gzip = gzipSync(source).length;
  process.stdout.write(`${file} ${raw} bytes, gzip ${gzip}\n`);

  if (file.endsWith('.mjs') && (raw > RAW_BUDGET || gzip > GZIP_BUDGET)) {
    fail(
      `${file} is over the budget (raw ${raw}/${RAW_BUDGET}, gzip ${gzip}/${GZIP_BUDGET}).`,
    );
  }

  if (source.includes('dangerouslySetInnerHTML')) {
    fail(`${file} still injects HTML.`);
  }
  if (/\bprocess\b/.test(source)) {
    fail(`${file} references process.`);
  }
  if (source.includes('prop-types')) {
    fail(`${file} still mentions prop-types.`);
  }
  if (!source.startsWith('"use client"')) {
    fail(`${file} is missing the use client directive.`);
  }
}

const esm = readFileSync('dist/index.mjs', 'utf8');
if (!/from['"]react['"]/.test(esm)) {
  fail('ESM build does not import react, so react may have been bundled.');
}

const cjs = readFileSync('dist/index.cjs', 'utf8');
if (!cjs.includes('require("react")') && !cjs.includes("require('react')")) {
  fail('CJS build does not require react.');
}
if (!cjs.includes('module.exports = Object.assign(exports.default, exports)')) {
  fail('CJS build does not export the component as module.exports.');
}

for (const declaration of ['dist/index.d.ts', 'dist/index.d.cts']) {
  if (!statSync(declaration).size) {
    fail(`Missing ${declaration}.`);
  }
}

process.stdout.write('size check passed\n');
