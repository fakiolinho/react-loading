# Changelog

## 3.0.2

Released 21 December 2026.

Documentation only. The component code is unchanged.

- README no longer pins a patch version and describes the `next` dist tag accurately.
- Security policy lists 3.x as the supported stable line, with 2.x supported on the `v2` branch.
- Demo no longer labels 3.x as a prerelease.
- Contributor docs and issue templates refer to current build tooling and versions.

## 3.0.1

Released 21 December 2026.

Documentation only. The component code is unchanged.

- README explains why 3.x exists and what it changes compared with 2.x: current React, SSR and Next.js App Router, TypeScript, and the ESM/CommonJS build.

## 3.0.0

Released 20 December 2026.

First stable 3.x release. `latest` now points to 3.x, so `npm i react-loading` installs 3.0.0. The component API and runtime behavior are the same as `3.0.0-next.0`.

- TypeScript source. Declarations are generated from the component.
- ESM and CommonJS builds, an `exports` map, and `sideEffects: false`.
- Peer dependency is `react` `>=18` and `react-dom` `>=18`. `prop-types` is gone.
- Each animation is a React SVG component. Nothing is injected with `dangerouslySetInnerHTML`.
- Default import, prop names and defaults are unchanged. `ReactLoading` is also a named export.
- A caller `style` merges with `fill`, `height` and `width`.
- `height` and `width` size the SVG independently.
- `ref` is the wrapper `div`. The file starts with `"use client"`.
- No UMD build and no `Loading` global.
- Live demo at https://fakiolinho.github.io/react-loading/.

See [MIGRATION.md](MIGRATION.md). To stay on 2.x: `npm i react-loading@2`.

2.x notes live on the [v2 branch](https://github.com/fakiolinho/react-loading/blob/v2/CHANGELOG.md).

## 3.0.0-next.0

Prerelease. Published to the npm dist tag `next` only. `latest` stays on 2.x.

- TypeScript source. Declarations are generated from the component.
- ESM and CommonJS builds, an `exports` map, and `sideEffects: false`.
- Peer dependency is `react` `>=18` and `react-dom` `>=18`. `prop-types` is gone.
- Each animation is a React SVG component. Nothing is injected with `dangerouslySetInnerHTML`.
- Default import, prop names and defaults are unchanged. `ReactLoading` is also a named export.
- A caller `style` merges with `fill`, `height` and `width`.
- `height` and `width` size the SVG independently.
- `ref` is the wrapper `div`. The file starts with `"use client"`.
- No UMD build and no `Loading` global.

See [MIGRATION.md](MIGRATION.md). To stay on the stable line: `npm i react-loading@2`.

2.x notes live on the [v2 branch](https://github.com/fakiolinho/react-loading/blob/v2/CHANGELOG.md).
