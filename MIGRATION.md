# Migrating to react-loading 3

3.0.0 keeps the default import, the prop names, and the defaults. Most apps change nothing except the React version they already run.

```jsx
import ReactLoading from 'react-loading';

<ReactLoading type="spin" color="#fff" height={64} width={64} />;
```

`color` still defaults to `#fff`, `delay` to `0`, `type` to `balls`, and `height` and `width` to `64`.

## Stay on 2.x

Anyone on React 17 or older, or anyone who wants the 2.x line, should not take 3. `^2.0.0` does not install 3. To be explicit:

```bash
npm i react-loading@2
```

2.x stays on the [`v2` branch](https://github.com/fakiolinho/react-loading/blob/v2/README.md). It keeps getting security and React compatibility fixes, and it will not take a breaking change.

`npm i react-loading` installs the stable 3.x release. New 2.x releases publish to the npm `v2-latest` dist tag, and `npm i react-loading@2` always selects the latest 2.x version. You can also install `react-loading@v2-latest`.

## Breaking changes

| Change                                                                            | What to do                                                                                                                                                                                                                                                               |
| :-------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Peer is `react >=18` (and `react-dom` for SSR)                                    | Stay on `react-loading@2` if you are on React 17 or older. Server rendering needs `react-dom` 18 or newer in the same app.                                                                                                                                               |
| Function component: `ref` points at the wrapper `div`, not a class instance       | Only matters if you call instance methods. There are none. `ref` is still the outer `div`.                                                                                                                                                                               |
| `prop-types` dropped, no runtime prop warnings                                    | Use the TypeScript types. `prop-types` is not a peer and not a dependency.                                                                                                                                                                                               |
| Inner markup is a real `<svg>` element instead of an injected string              | Update DOM snapshots. The component no longer uses `dangerouslySetInnerHTML`.                                                                                                                                                                                            |
| A user `style` merges with `fill`, `height` and `width` instead of replacing them | Nothing, unless you relied on the old override. A `style` that only set `margin` used to wipe `fill`, `height` and `width`. Those three still apply, and your other rules still apply. A `style` rule for `fill`, `height` or `width` still overrides that one property. |
| `height` and `width` apply to the SVG independently                               | Check layouts that relied on the square box. See below.                                                                                                                                                                                                                  |
| No UMD global `Loading`                                                           | Use a bundler or an ESM CDN. A `<script>` tag that expected `window.Loading` will not work.                                                                                                                                                                              |

### Height and width

`height` and `width` are separate. A number is pixels. A string such as `"20%"` is passed through, same as 2.x.

The SVG is drawn into that box:

- `balls`, `bars`, `bubbles`, `cubes` and `cylon` use `preserveAspectRatio="none"`, so a wide, short box uses the full width instead of leaving empty bands around a square drawing.
- `spin`, `spinningBubbles`, `spokes` and `blank` use `preserveAspectRatio="xMidYMid meet"`, so circles stay circles inside the box.
- Equal sides, including the default 64 by 64, look the same as 2.x.

### Imports that still work

```js
import ReactLoading from 'react-loading';
import { ReactLoading } from 'react-loading';
```

```js
const ReactLoading = require('react-loading');
require('react-loading').default;
require('react-loading').ReactLoading;
```

`require('react-loading/dist/react-loading.js')` still returns the component. That file is the CommonJS build. It is not the old UMD bundle, and it does not set `window.Loading`.

There is one named component, `ReactLoading`, plus the default export. The package does not export a separate component per animation.

The entry file starts with `"use client"` because `delay` uses state, so the App Router can import it.
