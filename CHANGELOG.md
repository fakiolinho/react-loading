# Changelog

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
