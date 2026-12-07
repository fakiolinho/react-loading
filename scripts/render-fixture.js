// Renders one installed react-loading build with the React in a fixture
// directory. Module lookup starts at the fixture, not at this file, so the
// repo's own devDependency React is not used.
const { createRequire } = require('module');
const path = require('path');

const fixture = process.argv[2];
const jsdomEntry = process.argv[3];

if (!fixture || !jsdomEntry) {
  console.error('usage: render-fixture.js <fixture-dir> <jsdom-entry>');
  process.exit(2);
}

const fixtureRequire = createRequire(path.join(fixture, 'package.json'));
const { JSDOM } = require(jsdomEntry);

const dom = new JSDOM('<!doctype html><html><body></body></html>');
const raf = (callback) => setTimeout(callback, 0);
const cancelRaf = (id) => clearTimeout(id);

global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;
global.HTMLElement = dom.window.HTMLElement;
global.Element = dom.window.Element;
global.Node = dom.window.Node;
global.SVGElement = dom.window.SVGElement;
global.Image = dom.window.Image;
global.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
global.requestAnimationFrame = raf;
global.cancelAnimationFrame = cancelRaf;
dom.window.requestAnimationFrame = raf;
dom.window.cancelAnimationFrame = cancelRaf;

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

const report = {
  crashed: false,
  message: null,
  stack: null,
  reactVersion: null,
  exports: null,
  cases: null,
};

function clientHtml(React, ReactDOM, element) {
  const major = Number(String(React.version).split('.')[0]);
  const mount = document.createElement('div');

  if (major >= 18) {
    const { createRoot } = fixtureRequire('react-dom/client');
    const root = createRoot(mount);
    ReactDOM.flushSync(() => {
      root.render(element);
    });
    const html = mount.innerHTML;
    root.unmount();
    return html;
  }

  ReactDOM.render(element, mount);
  return mount.innerHTML;
}

try {
  const React = fixtureRequire('react');
  const ReactDOM = fixtureRequire('react-dom');
  const { renderToString } = fixtureRequire('react-dom/server');
  const loaded = fixtureRequire('react-loading');
  const Loading = loaded && loaded.default;

  report.reactVersion = React.version;
  report.exports = {
    typeofModule: typeof loaded,
    typeofDefault: typeof Loading,
    keys: loaded && typeof loaded === 'object' ? Object.keys(loaded) : [],
    name: Loading && Loading.name,
    defaultProps: Loading && Loading.defaultProps ? Loading.defaultProps : null,
  };

  if (typeof Loading !== 'function') {
    throw new Error('require("react-loading").default is not a function');
  }

  const cases = {};

  TYPES.forEach((type) => {
    const element = React.createElement(Loading, {
      type,
      color: '#fff',
      height: 64,
      width: 64,
    });
    cases[type] = {
      ssr: renderToString(element),
      client: clientHtml(React, ReactDOM, element),
    };
  });

  const percent = React.createElement(Loading, {
    type: 'bars',
    color: 'red',
    height: '20%',
    width: '20%',
    className: 'spinner',
    id: 'loading',
  });
  cases.percent = {
    ssr: renderToString(percent),
    client: clientHtml(React, ReactDOM, percent),
  };

  // Numeric strings must stay unitless, matching 2.0.3. PR #62 would emit px.
  const numericString = React.createElement(Loading, {
    type: 'balls',
    color: '#fff',
    height: '64',
    width: '64',
  });
  cases.numericString = {
    ssr: renderToString(numericString),
    client: clientHtml(React, ReactDOM, numericString),
  };

  report.cases = cases;
} catch (error) {
  report.crashed = true;
  report.message =
    error && error.message ? String(error.message) : String(error);
  report.stack = error && error.stack ? String(error.stack) : null;
}

process.stdout.write(`${JSON.stringify(report)}\n`);
process.exit(0);
