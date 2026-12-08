# Changelog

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
