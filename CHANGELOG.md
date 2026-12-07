# Changelog

## 2.0.4

Patch release on the 2.x line. Chosen over 2.1.0 so both `^2.0.3` and `~2.0.3` pick it up. Nothing new is added to the public API: the import path, the default export, `require('react-loading').default`, every prop, every default and the rendered markup stay as they were in 2.0.3. The peer dependency stays `react >= 0.14.0`.

The unreleased 2020 commits on `master` (PR #62, which coerces numeric strings such as `height="64"` into numbers so React prints `64px`) are not in this release. That changes the style attribute compared with 2.0.3, so it does not belong on a line whose rule is identical markup.

### Fixed

- The published file no longer contains a copy of React 16.3.2. `react` and `react-dom` are externals, so the UMD and CommonJS builds use the host app's React. React 19 can render the component (#76, #65, #77).
- Reads of `process.env.NODE_ENV` are guarded with `typeof process`, so a browser bundle no longer throws `process is not defined` (#64). Development prop-type warnings still run when `process.env.NODE_ENV` is not `production`.

### Changed

- `package.json` now sets `"types": "index.d.ts"`.
- `height` and `width` are typed as `number | string`. `type` is the existing animation union. Other `<div>` attributes are accepted. A project with one copy of `@types/react` 16, 17, 18 or 19 can render `<ReactLoading />` without the `paths` workaround from #66.

#66 itself stays open for v3. That error shows up when an app has two different copies of `@types/react`, and a clean one-copy fixture does not reproduce it. The workaround is still a `paths` entry that points `react` at a single `@types/react`.

`prop-types` stays inside the bundle. It is declared as a peer, but npm 6 and Yarn 1 never install peers on their own. Making it external would throw `Cannot find module 'prop-types'` (and, for a script tag, `PropTypes is not defined`) in apps that work today.

## 2.0.3 - 2018-07-12

Last release published to npm before 2.0.4. The bundle included React 16.3.2.

## 2.0.2 - 2018-04-20

## 2.0.1 - 2018-04-19

## 2.0.0 - 2018-04-18
