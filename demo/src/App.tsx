import { useEffect, useState } from 'react';
import { Highlight, type PrismTheme } from 'prism-react-renderer';
import ReactLoading, { type LoadingType } from 'react-loading';

const codeTheme: PrismTheme = {
  plain: {
    color: '#e2e8f0',
    backgroundColor: 'rgba(2, 6, 23, 0.62)',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: { color: '#64748b', fontStyle: 'italic' },
    },
    {
      types: ['punctuation'],
      style: { color: '#94a3b8' },
    },
    {
      types: ['tag', 'selector'],
      style: { color: '#7dd3fc' },
    },
    {
      types: ['attr-name', 'property'],
      style: { color: '#fbbf24' },
    },
    {
      types: ['attr-value', 'string', 'char', 'inserted'],
      style: { color: '#86efac' },
    },
    {
      types: ['keyword', 'atrule'],
      style: { color: '#c084fc' },
    },
    {
      types: ['number', 'boolean'],
      style: { color: '#fda4af' },
    },
    {
      types: [
        'function',
        'class-name',
        'maybe-class-name',
        'imports',
        'builtin',
      ],
      style: { color: '#f0abfc' },
    },
    {
      types: ['operator', 'entity', 'url', 'variable'],
      style: { color: '#bae6fd' },
    },
  ],
};

const loadingTypes: LoadingType[] = [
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

function buildSnippet(
  type: LoadingType,
  color: string,
  size: number,
  delay: number,
): string {
  const delayLine = delay > 0 ? `\n  delay={${delay}}` : '';

  return `import ReactLoading from 'react-loading';

<ReactLoading
  type="${type}"
  color="${color}"
  height={${size}}
  width={${size}}${delayLine}
/>`;
}

function App() {
  const [type, setType] = useState<LoadingType>('spin');
  const [color, setColor] = useState('#ffffff');
  const [size, setSize] = useState(64);
  const [delay, setDelay] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setCopied(false);
    }, 1600);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [copied]);

  const snippet = buildSnippet(type, color, size, delay);

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">react-loading 3.0 prerelease</p>
          <h1>Loading animations for React</h1>
          <p className="lede">
            Try every animation with live color, size, and delay controls, then
            copy the JSX for your app.
          </p>
        </div>
        <nav className="links" aria-label="Project links">
          <a href="https://github.com/fakiolinho/react-loading">GitHub</a>
          <a href="https://www.npmjs.com/package/react-loading">npm</a>
          <a href="https://github.com/fakiolinho/react-loading/blob/main/MIGRATION.md">
            Migration guide
          </a>
        </nav>
      </header>

      <main>
        <section className="panel" aria-labelledby="controls-heading">
          <h2 id="controls-heading" className="sr-only">
            Loader controls
          </h2>
          <div className="controls">
            <label className="control">
              <span className="control-label">Color</span>
              <span className="color-field">
                <input
                  type="color"
                  value={color}
                  onChange={(event) => {
                    setColor(event.target.value);
                  }}
                />
                <code>{color}</code>
              </span>
            </label>

            <label className="control">
              <span className="control-label">
                Size <output>{size}px</output>
              </span>
              <input
                type="range"
                min={16}
                max={128}
                step={4}
                value={size}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                }}
              />
            </label>

            <label className="control">
              <span className="control-label">
                Delay <output>{delay} ms</output>
              </span>
              <input
                type="range"
                min={0}
                max={2000}
                step={100}
                value={delay}
                onChange={(event) => {
                  setDelay(Number(event.target.value));
                }}
              />
            </label>
          </div>
        </section>

        <section aria-labelledby="types-heading">
          <div className="section-head">
            <div>
              <h2 id="types-heading">All loading types</h2>
              <p>Select a type to use it in the snippet below.</p>
            </div>
          </div>

          <div className="grid">
            {loadingTypes.map((loadingType) => {
              const selected = loadingType === type;

              return (
                <article
                  key={loadingType}
                  className={`card${selected ? ' card--selected' : ''}`}
                >
                  <div className="preview" aria-hidden="true">
                    <ReactLoading
                      type={loadingType}
                      color={color}
                      height={size}
                      width={size}
                      delay={delay}
                    />
                  </div>
                  <span className="type-label" aria-hidden="true">
                    {loadingType}
                  </span>
                  <button
                    type="button"
                    className="tile-button"
                    aria-label={`Select ${loadingType} loading type`}
                    aria-pressed={selected}
                    onClick={() => {
                      setType(loadingType);
                    }}
                  />
                </article>
              );
            })}
          </div>
        </section>

        <section className="snippet" aria-labelledby="snippet-heading">
          <div className="section-head">
            <div>
              <h2 id="snippet-heading">Copy snippet</h2>
              <p>Uses the current type, color, size, and delay.</p>
            </div>
            <button type="button" className="copy-button" onClick={copySnippet}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <Highlight theme={codeTheme} code={snippet} language="jsx">
            {({ className, tokens, getLineProps, getTokenProps }) => (
              <pre className={className}>
                {tokens.map((line, lineIndex) => (
                  <div key={lineIndex} {...getLineProps({ line })}>
                    {line.map((token, tokenIndex) => (
                      <span key={tokenIndex} {...getTokenProps({ token })} />
                    ))}
                  </div>
                ))}
              </pre>
            )}
          </Highlight>
        </section>
      </main>

      <footer className="footer">
        <p>
          SVG animations from Brent Jackson&apos;s{' '}
          <a href="https://github.com/jxnblk/loading">loading</a> project.
          react-loading is MIT licensed.
        </p>
      </footer>
    </div>
  );
}

export default App;
