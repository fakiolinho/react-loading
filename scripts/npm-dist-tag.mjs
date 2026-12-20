const tag = process.argv[2];

if (!tag) {
  process.stderr.write('Usage: node scripts/npm-dist-tag.mjs <tag>\n');
  process.exit(1);
}

const response = await fetch(
  `https://registry.npmjs.org/react-loading?t=${Date.now()}`,
  {
    headers: { 'cache-control': 'no-cache' },
  },
);

if (!response.ok) {
  process.stderr.write(`npm registry returned HTTP ${response.status}\n`);
  process.exit(1);
}

const metadata = await response.json();
process.stdout.write(metadata['dist-tags']?.[tag] ?? '');
