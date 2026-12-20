# react-loading

**This is the 2.x line** ([`v2` branch](https://github.com/fakiolinho/react-loading/tree/v2)). It keeps the same import, props, defaults, and rendered markup as 2.0.3.

**Using react-loading 3?** 3.x is the stable release on npm `latest`. See the [3.x documentation](https://github.com/fakiolinho/react-loading/blob/main/README.md) and the [migration guide](https://github.com/fakiolinho/react-loading/blob/main/MIGRATION.md). To stay on 2.x, install `react-loading@2`.

[![CI](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml/badge.svg?branch=v2)](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/react-loading)](https://www.npmjs.com/package/react-loading) [![license](https://img.shields.io/npm/l/react-loading)](https://github.com/fakiolinho/react-loading/blob/v2/LICENSE) [![coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml)

Easy to use loading animations for React projects. Uses SVG animations from Brent Jackson's [loading](https://github.com/jxnblk/loading) project.

Tested with React 16.14, 17, 18 and 19, in the browser and with `renderToString`. The peer dependency stays `react >= 0.14.0`, so this release does not add peer dependency warnings. React Native is not supported.

The UMD file (`dist/react-loading.js`) uses the page's React. Load React before this script. The global is `Loading`, and the component is `Loading.default`, same as 2.0.3.

## Installation

`latest` on npm points to 3.x. To stay on the 2.x line:

```
npm i react-loading@2
```

or

```
yarn add react-loading@2
```

## Demo

Try the [live demo](https://fakiolinho.github.io/react-loading/). It runs 3.x, which uses the same animation types and props as 2.x.

## Loading Types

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

### Props

|   Name    |       Type       | Default Value |
| :-------: | :--------------: | :-----------: |
|   type    |      String      |     balls     |
|   color   |      String      |   `#ffffff`   |
|   delay   |      Number      |   0 (msecs)   |
|  height   | Number or String |    64 (px)    |
|   width   | Number or String |    64 (px)    |
| className |      String      |     `''`      |

Other `<div>` attributes are passed through. `height` and `width` are `number | string` in `index.d.ts`. The package is still a class component at runtime. TypeScript sees a function component so it stays valid when a project has two copies of `@types/react` (#66). A `ref` still points at the class instance.

## Releasing

Push an annotated tag on the `v2` branch, for example `v2.0.5`. GitHub Actions (`.github/workflows/release.yml`) checks that the tag matches `package.json`, runs CI, publishes to npm with trusted publishing, and opens a GitHub release from the changelog. Do not run `npm publish` by hand.

`latest` on npm points to 3.x. A 2.x release publishes on the npm `v2-latest` dist tag and does not move `latest`. A prerelease (any version that contains a hyphen) and any major other than 2 publish on the `next` dist tag and do not move `latest`.

## Credits

Originally created by Cezary Wojtkowski and maintained by [Marios Fakiolas](https://github.com/fakiolinho). SVG animations from Brent Jackson's [loading](https://github.com/jxnblk/loading) project.

## License

[MIT](https://github.com/fakiolinho/react-loading/blob/v2/LICENSE)
