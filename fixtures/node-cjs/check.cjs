const fs = require('fs');
const React = require('react');
const { renderToString } = require('react-dom/server');

const ReactLoading = require('react-loading');
const deep = require('react-loading/dist/react-loading.js');

function assert(condition, message) {
  if (!condition) {
    process.stderr.write(`${message}\n`);
    process.exit(1);
  }
}

function isComponent(value) {
  return (
    typeof value === 'function' ||
    (value != null &&
      (typeof value === 'object' || typeof value === 'function') &&
      value.$$typeof)
  );
}

assert(isComponent(ReactLoading), 'require() should return the component');
assert(
  ReactLoading.default === ReactLoading,
  'require().default should be the component',
);
assert(
  ReactLoading.ReactLoading === ReactLoading,
  'require().ReactLoading should be the component',
);
assert(isComponent(deep), 'deep import should return the component');
assert(deep.default === deep, 'deep import .default should be the component');

const html = renderToString(
  React.createElement(ReactLoading, {
    type: 'spin',
    color: '#000',
    height: 32,
    width: 40,
  }),
);
assert(html.includes('<svg'), 'expected an svg element');
assert(html.includes('width="40"'), 'expected the width on the svg');
assert(html.includes('height="32"'), 'expected the height on the svg');
assert(
  !html.includes('dangerouslySetInnerHTML'),
  'markup should be real elements',
);
assert(!html.includes('<script'), 'svg should not contain a script');

const source = fs.readFileSync(require.resolve('react-loading'), 'utf8');
assert(!/\bprocess\b/.test(source), 'cjs build should not reference process');
assert(
  source.startsWith('"use client"'),
  'cjs build should start with use client',
);

process.stdout.write('node require ok\n');
