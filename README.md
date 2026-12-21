# react-loading

[![CI](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/react-loading)](https://www.npmjs.com/package/react-loading) [![license](https://img.shields.io/npm/l/react-loading)](https://github.com/fakiolinho/react-loading/blob/main/LICENSE)

> **3.x is the stable release.** `npm i react-loading` installs the latest 3.x release.
>
> Need to stay on 2.x? Use `npm i react-loading@2`.
> Read the [2.x documentation](https://github.com/fakiolinho/react-loading/blob/v2/README.md), the [migration guide](https://github.com/fakiolinho/react-loading/blob/main/MIGRATION.md), or try the [live demo](https://fakiolinho.github.io/react-loading/).

Easy to use loading animations for React 18 and 19. Uses SVG animations from Brent Jackson's [loading](https://github.com/jxnblk/loading) project. This is a web-only component for React DOM; React Native is not supported.

## Why 3.x?

2.x still works and stays on the [`v2` branch](https://github.com/fakiolinho/react-loading/blob/v2/README.md) for apps on React 17 or older, but its internals date from an earlier era: a class component, `prop-types`, SVG markup injected as strings with `dangerouslySetInnerHTML`, a webpack UMD bundle, and hand-written types. 3.x rebuilds the same component for modern React apps. The API, defaults, and nine animation types are unchanged.

| Area               | 2.x                                                                             | 3.x                                                                                                                                                                    |
| :----------------- | :------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React              | Class component with `prop-types`; 2.0.4 fixed the React 19 crash               | Function component using hooks; `react` and `react-dom` peers are `>=18`; tested with React 18 and 19                                                                  |
| SSR and Next.js    | SVG strings rendered through `dangerouslySetInnerHTML`; no `"use client"`       | Real React `<svg>` elements, no HTML injection; server rendering tested with `renderToString`; starts with `"use client"` so Next.js App Router can import it directly |
| TypeScript         | Hand-written `index.d.ts` with an `any` workaround for duplicate `@types/react` | TypeScript source with generated declarations for both ESM and CJS; typed props and `ref`, exported `LoadingType`; no `prop-types`                                     |
| Build and bundling | UMD bundle (`window.Loading`), `main` only                                      | ESM and CJS builds, `exports` map, `sideEffects: false`; React is external, not bundled                                                                                |
| Sizing and styles  | `style` replaced `fill`, `height`, and `width`; fixed square SVG box            | `style` merges with `fill`, `height`, and `width`; `height` and `width` size the SVG independently (linear loaders fill the box, circular ones stay round)             |

Apps on React 18 or 19 can upgrade without changing component code; see the [migration guide](https://github.com/fakiolinho/react-loading/blob/main/MIGRATION.md) for the small breaking changes. React 17 and older should stay on `npm i react-loading@2`, which keeps receiving security and React compatibility fixes.

## Installation

Stable 3.x:

```bash
npm i react-loading
```

Stay on 2.x:

```bash
npm i react-loading@2
```

To try the newest 3.x build, including prereleases, install the `next` dist tag:

```bash
npm i react-loading@next
```

Peer dependencies are `react` `>=18` and `react-dom` `>=18` (`react-dom` is what server rendering uses).

## Loading types

Preview every type in the [live demo](https://fakiolinho.github.io/react-loading/).

- blank
- balls
- bars
- bubbles
- cubes
- cylon
- spin
- spinningBubbles
- spokes

## Examples

```javascript
import React from 'react';
import ReactLoading from 'react-loading';

const Example = ({ type, color }) => (
  <ReactLoading type={type} color={color} height={667} width={375} />
);

export default Example;
```

```javascript
import React from 'react';
import ReactLoading from 'react-loading';

const Example = ({ type, color }) => (
  <ReactLoading type={type} color={color} height={'20%'} width={'20%'} />
);

export default Example;
```

`ReactLoading` is also a named export, so editor auto-imports and named imports work:

```javascript
import { ReactLoading } from 'react-loading';
```

`height` and `width` are independent. Linear types (`balls`, `bars`, `bubbles`, `cubes`, `cylon`) fill that box. Circular types (`spin`, `spinningBubbles`, `spokes`) stay square inside it. A `style` object is merged with `fill`, `height` and `width` rather than replacing them.

### Props

| Name      | Type                                                                                                         | Default                                  |
| :-------- | :----------------------------------------------------------------------------------------------------------- | :--------------------------------------- |
| type      | `'blank' \| 'balls' \| 'bars' \| 'bubbles' \| 'cubes' \| 'cylon' \| 'spin' \| 'spinningBubbles' \| 'spokes'` | `balls`                                  |
| color     | string                                                                                                       | `#fff`                                   |
| delay     | number (milliseconds)                                                                                        | `0`                                      |
| height    | number or string                                                                                             | `64`                                     |
| width     | number or string                                                                                             | `64`                                     |
| className | string                                                                                                       |                                          |
| style     | CSS properties                                                                                               | merged with `fill`, `height` and `width` |

Other attributes (`id`, `aria-label`, `onClick`, and the rest of a `div`) are passed to the wrapper. `ref` is that `div`.

`delay` renders the `blank` type until the given number of milliseconds has passed. The entry file starts with `"use client"` so this works in the Next.js App Router.

## Docs

[Live demo](https://fakiolinho.github.io/react-loading/) · [Migration from 2.x](https://github.com/fakiolinho/react-loading/blob/main/MIGRATION.md) · [Changelog](https://github.com/fakiolinho/react-loading/blob/main/CHANGELOG.md) · [Contributing](https://github.com/fakiolinho/react-loading/blob/main/CONTRIBUTING.md) · [Security](https://github.com/fakiolinho/react-loading/blob/main/SECURITY.md) · [Code of Conduct](https://github.com/fakiolinho/react-loading/blob/main/CODE_OF_CONDUCT.md)

## Credits

Originally created by Cezary Wojtkowski and maintained by [Marios Fakiolas](https://github.com/fakiolinho). SVG animations from Brent Jackson's [loading](https://github.com/jxnblk/loading) project.

## License

[MIT](https://github.com/fakiolinho/react-loading/blob/main/LICENSE)
