# react-loading

**This is the 2.x line** ([`v2` branch](https://github.com/fakiolinho/react-loading/tree/v2)). It keeps the same import, props, defaults, and rendered markup as 2.0.3.

For the current major version, see the [v3 docs](https://github.com/fakiolinho/react-loading/blob/master/README.md) and the [migration guide](https://github.com/fakiolinho/react-loading/blob/master/MIGRATION.md).

[![CI](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml/badge.svg?branch=v2)](https://github.com/fakiolinho/react-loading/actions/workflows/ci.yml)

Easy to use loading animations for React projects. Uses SVG animations from Brent Jackson's [loading](https://github.com/jxnblk/loading) project.

Tested with React 16.14, 17, 18 and 19, in the browser and with `renderToString`. The peer dependency stays `react >= 0.14.0`, so this release does not add peer dependency warnings. React Native is not supported.

The UMD file (`dist/react-loading.js`) uses the page's React. Load React before this script. The global is `Loading`, and the component is `Loading.default`, same as 2.0.3.

## Installation

```
npm i react-loading
```
or

```
yarn add react-loading
```

## Demo

Check [here](https://codesandbox.io/s/mqx0ql55qp)

## Loading Types

* blank
* balls
* bars
* bubbles
* cubes
* cylon
* spin
* spinningBubbles
* spokes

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

| Name | Type | Default Value |
|:------:|:------:|:---------------:|
| type | String | balls |
| color | String | `#ffffff` |
| delay | Number | 0 (msecs) |
| height | Number or String | 64 (px) |
| width | Number or String | 64 (px) |
| className | String | `''` |

Other `<div>` attributes are passed through. `height` and `width` are `number | string` in `index.d.ts`. The package is still a class component at runtime. TypeScript sees a function component so it stays valid when a project has two copies of `@types/react` (#66). A `ref` still points at the class instance.

## Publishing 2.x

Do not publish this line onto the npm `latest` tag after 3.0.0 exists.

* Until 3.0.0 ships, publish with `npm publish` so the release stays on `latest`.
* After 3.0.0 ships, publish with `npm publish --tag v2-latest` so a 2.x release never moves `latest` backwards.

## License

MIT
