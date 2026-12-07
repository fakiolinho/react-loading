# react-loading

**This is the 2.x line.** The import, the props, the defaults and the rendered markup are the same as 2.0.3. Release 2.0.4 stops shipping a private copy of React, so the component uses the React already in your app and renders on React 19.

For the current major version, see the [v3 docs](https://github.com/fakiolinho/react-loading/blob/master/README.md). What changes between 2.x and 3.x is written up in [MIGRATION.md](https://github.com/fakiolinho/react-loading/blob/master/MIGRATION.md) (that guide lives on the default branch).

Tested with React 16.14, 17, 18 and 19, in the browser and with `renderToString`. The peer dependency stays `react >= 0.14.0`, so this release does not add a peer dependency warning. Versions older than 16.14 are still accepted by that range and are outside this test matrix.

`height` and `width` are typed as `number | string`, and other `<div>` attributes are accepted. A project with a single `@types/react` 16, 17, 18 or 19 can use `<ReactLoading />` without extra path mapping. If TypeScript still reports that `ReactLoading` is not a valid JSX component, the app has two copies of `@types/react` ([#66](https://github.com/fakiolinho/react-loading/issues/66)). Point `compilerOptions.paths.react` at one of them. Fixing that mismatch properly is left for v3.

A page that loads the UMD build from a script tag needs the `React` global first, which any page already rendering React has. The global name is still `Loading`.

**npm dist-tags.** Until 3.0.0 is published, 2.x releases use the `latest` tag. After 3.0.0 ships, publish further 2.x releases with `npm publish --tag v2-latest` so a 2.x publish never moves `latest` back from 3.x.

Easy to use loading animations for React projects. Uses SVG animations from Brent Jackson's [loading](https://github.com/jxnblk/loading) project.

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


## License

MIT
