# react-loading

[![CI](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/react-loading)](https://www.npmjs.com/package/react-loading) [![license](https://img.shields.io/npm/l/react-loading)](https://github.com/fakiolinho/react-loading/blob/main/LICENSE)

> **The stable release is 2.x.** This page documents 3.0, which is a prerelease on the `next` dist tag and is not what `npm i react-loading` installs.
>
> Stay on the current release with `npm i react-loading@2`.
> Read the [2.x documentation](https://github.com/fakiolinho/react-loading/blob/v2/README.md), the [migration guide](https://github.com/fakiolinho/react-loading/blob/main/MIGRATION.md), or try the [live demo](https://fakiolinho.github.io/react-loading/).

Easy to use loading animations for React 18 and 19. Uses SVG animations from Brent Jackson's [loading](https://github.com/jxnblk/loading) project. This is a web-only component for React DOM; React Native is not supported.

## Installation

Stable 2.x:

```bash
npm i react-loading@2
```

3.0.0 prerelease (currently `3.0.0-next.0`):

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

The same component is a named export, which is what automatic imports look up:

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
