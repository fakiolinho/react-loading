// Webpack 3 hashes with OpenSSL's legacy MD4. Node 17+ disables that
// algorithm unless the legacy provider is turned on. Node 16 has MD4 and
// rejects the flag, so only pass it when this runtime needs it.
const { spawnSync } = require('child_process');
const { resolve } = require('path');

const major = Number(process.versions.node.split('.')[0]);
const args = [];

if (major >= 17) {
  args.push('--openssl-legacy-provider');
}

args.push(resolve(__dirname, '../node_modules/webpack/bin/webpack.js'));

const result = spawnSync(process.execPath, args, {
  stdio: 'inherit',
  cwd: resolve(__dirname, '..'),
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status == null ? 1 : result.status);
