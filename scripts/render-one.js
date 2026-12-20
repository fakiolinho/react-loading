const { createRequire } = require('module');
const path = require('path');

const fixtureDir = process.argv[2];
const jsdomPackageJson = process.argv[3];

if (!fixtureDir || !jsdomPackageJson) {
  process.stderr.write(
    'usage: render-one.js <fixtureDir> <jsdom package.json>\n',
  );
  process.exit(2);
}

const { JSDOM } = createRequire(jsdomPackageJson)('jsdom');
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
const { window } = dom;

function assignGlobal(name, value) {
  try {
    global[name] = value;
    return;
  } catch (error) {
    // Node 22 exposes some Web globals as non-writable getters.
  }
  try {
    Object.defineProperty(global, name, {
      configurable: true,
      enumerable: true,
      writable: true,
      value,
    });
  } catch (error) {
    // Keep the host global when it cannot be replaced.
  }
}

assignGlobal('window', window);
assignGlobal('document', window.document);
assignGlobal('navigator', window.navigator);
assignGlobal('HTMLElement', window.HTMLElement);
assignGlobal('SVGElement', window.SVGElement);
assignGlobal('Element', window.Element);
assignGlobal('Node', window.Node);
assignGlobal('DocumentFragment', window.DocumentFragment);
assignGlobal('getComputedStyle', window.getComputedStyle.bind(window));
global.requestAnimationFrame = function requestAnimationFrame(callback) {
  return setTimeout(callback, 0);
};
global.cancelAnimationFrame = function cancelAnimationFrame(id) {
  clearTimeout(id);
};
global.IS_REACT_ACT_ENVIRONMENT = true;

const fixtureRequire = createRequire(path.join(fixtureDir, 'package.json'));
const React = fixtureRequire('react');
const ReactDOM = fixtureRequire('react-dom');
const ReactDOMServer = fixtureRequire('react-dom/server');
const loaded = fixtureRequire('react-loading');

const major = Number(React.version.split('.')[0]);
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

const cases = TYPES.map((type) => ({
  name: `type:${type}`,
  props: { type, color: '#fff' },
}));

cases.push(
  { name: 'defaults', props: {} },
  {
    name: 'percent',
    props: {
      type: 'bars',
      height: '20%',
      width: '20%',
      color: 'red',
    },
  },
  { name: 'px-string', props: { type: 'spin', height: '40px', width: '40px' } },
  {
    name: 'numeric-string',
    props: { type: 'cubes', height: '64', width: '32' },
  },
  {
    name: 'className',
    props: { type: 'spokes', className: 'loader', id: 'spinner' },
  },
  { name: 'delay', props: { type: 'balls', delay: 500, color: '#fff' } },
);

function componentFrom(mod) {
  if (mod && typeof mod.default === 'function') {
    return mod.default;
  }
  if (typeof mod === 'function') {
    return mod;
  }
  throw new Error('react-loading export is not a component');
}

function clientHtml(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);

  if (major >= 18) {
    const { createRoot } = fixtureRequire('react-dom/client');
    const { flushSync } = ReactDOM;
    const root = createRoot(container);
    flushSync(() => {
      root.render(element);
    });
    const html = container.innerHTML;
    root.unmount();
    container.remove();
    return html;
  }

  ReactDOM.render(element, container);
  const html = container.innerHTML;
  ReactDOM.unmountComponentAtNode(container);
  container.remove();
  return html;
}

function renderAll(Loading) {
  const ssr = {};
  const client = {};
  cases.forEach((entry) => {
    const element = React.createElement(Loading, entry.props);
    ssr[entry.name] = ReactDOMServer.renderToString(element);
    client[entry.name] = clientHtml(React.createElement(Loading, entry.props));
  });
  return { ssr, client };
}

try {
  const Loading = componentFrom(loaded);
  const rendered = renderAll(Loading);
  const result = {
    ok: true,
    react: React.version,
    exports: {
      // Babel sets this non-enumerable flag; the name is fixed by the compiler.
      // eslint-disable-next-line no-underscore-dangle
      esModule: loaded.__esModule === true,
      keys: Object.keys(loaded).sort(),
      defaultIsFunction: typeof loaded.default === 'function',
      defaultName: loaded.default && loaded.default.name,
      defaultProps: loaded.default && loaded.default.defaultProps,
      propTypeKeys:
        loaded.default && loaded.default.propTypes
          ? Object.keys(loaded.default.propTypes).sort()
          : [],
    },
    ssr: rendered.ssr,
    client: rendered.client,
  };
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exit(0);
} catch (error) {
  process.stdout.write(
    `${JSON.stringify({
      ok: false,
      react: React.version,
      name: error && error.name,
      message: error && error.message,
    })}\n`,
  );
  process.exit(1);
}
