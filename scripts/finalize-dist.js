const fs = require('fs');
const path = require('path');

// webpack 3.8.1 invokes the UMD factory with `this`. The published 2.0.3 file
// (built by a later 3.x) uses `self` first, which still works when `this` is
// undefined (workers, strict script evaluation). Keep that root expression.
const file = path.join(__dirname, '..', 'dist', 'react-loading.js');
const publishedRoot = "typeof self !== 'undefined' ? self : this";
const legacyCall = '})(this, function(';
const publishedCall = `})(${publishedRoot}, function(`;

let src = fs.readFileSync(file, 'utf8');

if (src.includes(publishedCall)) {
  process.stdout.write(
    'UMD root already matches the published 2.0.3 wrapper\n',
  );
} else if (src.includes(legacyCall)) {
  src = src.replace(legacyCall, publishedCall);
  fs.writeFileSync(file, src);
  process.stdout.write(
    'Rewrote UMD root to the published self/this expression\n',
  );
} else {
  process.stderr.write(
    'Could not find the UMD factory call in dist/react-loading.js\n',
  );
  process.exit(1);
}
