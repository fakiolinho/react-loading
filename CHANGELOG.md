# Changelog

## [2.0.4] - 2026-12-07

Patch release. The import, default export, props, defaults, and rendered markup are unchanged, so `^2.0.3` and `~2.0.3` can take it. It is not 2.1.0 because there is no new feature to opt into, and a minor would skip projects pinned with a tilde.

### Fixed

- The published bundle no longer ships its own React 16.3.2. It uses the host app's React, which fixes the React 19 crash (#76, #65) where an element created by the bundled React was rejected. Markup on React 16, 17 and 18 matches 2.0.3.
- `process` is only read behind a `typeof process` check, so a plain browser script no longer throws `process is not defined` (#64). When `process` exists, `NODE_ENV` is unchanged, and development prop-type warnings still run.
- TypeScript: `package.json` sets `"types": "index.d.ts"`. `height` and `width` are `number | string`, `type` is the animation union, and other `<div>` attributes are accepted. The component is typed as a function returning `any` so `<ReactLoading />` typechecks on `@types/react` 16, 17, 18 and 19 even when two copies are installed (#66). The runtime value is still the same class.

### Changed

- `react` and `react-dom` are externals. `prop-types` stays inside the bundle, as in 2.0.3, so installs that never received that peer and script tags without a `PropTypes` global keep working.
- `dist/react-loading.js` is about 55 KB, down from 108 KB. The 20 KB sketch was not reachable while prop-types and its development warnings stay in the file. The size check fails above 60 KB, which still catches React being bundled again.

## [2.0.3] - 2018-07-12

- `height` and `width` accept a string or a number.
- Source maps for the bundle.
- README example for percentage sizes.

## [2.0.2] - 2018-04-20

- Published 2.0.2.

## [2.0.1] - 2018-04-19

- Fixed the delay timer.

## [2.0.0] - 2018-04-18

- `delay` defaults to `0`.
