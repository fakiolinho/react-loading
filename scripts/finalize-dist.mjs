import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const directive = '"use client";\n';
const cjsInterop =
  'module.exports = Object.assign(exports.default, exports);\n';

function dedupeSourceMap(source) {
  return source.replace(
    /(\/\/# sourceMappingURL=\S+\n)(?:\/\/# sourceMappingURL=\S+\n)+/g,
    '$1',
  );
}

function withDirective(source) {
  const body = source.startsWith(directive)
    ? source.slice(directive.length)
    : source;
  return directive + dedupeSourceMap(body);
}

function finalizeCjs(file) {
  let source = readFileSync(file, 'utf8');
  if (!source.includes(cjsInterop.trim())) {
    source = `${source.replace(/\s*$/, '')}\n${cjsInterop}`;
  }
  writeFileSync(file, withDirective(source));
}

finalizeCjs('dist/index.cjs');
copyFileSync('dist/index.cjs', 'dist/react-loading.js');
writeFileSync(
  'dist/index.mjs',
  withDirective(readFileSync('dist/index.mjs', 'utf8')),
);

let dts = readFileSync('dist/index.d.ts', 'utf8');
dts = dts.replace(
  "import { HTMLAttributes } from 'react';",
  "import type { HTMLAttributes } from 'react';",
);
writeFileSync('dist/index.d.ts', dts);
writeFileSync('dist/index.d.mts', dts);
writeFileSync('dist/index.d.cts', dts);
// Node 10 resolves types for the deep CJS path by filename, not by exports.
writeFileSync('dist/react-loading.d.ts', dts);
