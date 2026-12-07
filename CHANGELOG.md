# Changelog

## 2.0.6

Released 7 December 2026.

Documentation only. The component code is unchanged.

The 2.x readme now shows the CI badge, the npm version badge, and the coverage badge.


## 2.0.5

Released 7 December 2026.

Documentation and the release workflow only. The component code is unchanged.

The readme no longer links to v3 docs or a migration guide that are not in the repository. The v3 plan is [issue #88](https://github.com/fakiolinho/react-loading/issues/88). Releases are published by pushing a tag. GitHub Actions publishes to npm and opens the GitHub release. A prerelease, and any major other than 2, go to the next dist tag and do not move latest.

## 2.0.4

Released 7 December 2026.

React and react-dom are external in the published build, so the component uses the host application's React. This fixes the crash on React 19, where 2.0.3 shipped its own React 16.3.2 and React 19 rejected those elements. Markup on React 16, 17 and 18 matches 2.0.3. The bundle is smaller, about 55 KB instead of 108 KB. package.json points types at index.d.ts. height and width are typed as a number or a string, and other div attributes are accepted. The value at runtime is still the same class component.

process is read only when it exists, so a plain browser script no longer throws. Development warnings from prop-types still run when NODE_ENV is not production. prop-types stays inside the bundle so existing installs keep working.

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
