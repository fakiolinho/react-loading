# Contributing to react-loading

Thanks for helping. react-loading is an npm package: a React component that renders SVG loading animations.

Apps mount it while they wait, so a broken render or a changed default shows up on every page that uses it. That shapes how we work: documented props stay as they are, every change has a test, and anything uncertain is called out.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a wrong render** with the props, the React version, the react-loading version, and what you expected to see.
- **Report a security problem privately.** Script inside an SVG, or a prop written into the page as HTML, counts. See [SECURITY.md](SECURITY.md). Please don't open a public issue for these.
- **Fix a loading type** the README already lists: `blank`, `balls`, `bars`, `bubbles`, `cubes`, `cylon`, `spin`, `spinningBubbles`, `spokes`.
- **Improve the docs.** If something confused you, it will confuse the next person.
- **Propose a feature** in an issue before writing a large change.

This repository has no issue forms. Open an issue at <https://github.com/fakiolinho/react-loading/issues>. Include the react-loading version, the React version, and whether you installed with npm or Yarn, so we can reproduce it without a round trip.

## Set up

You need Node.js and npm. `package.json` does not set an `engines` field. `package-lock.json` is the lockfile for npm. `yarn.lock` is also in the repository if you use Yarn. Peer dependencies are `react` `>=0.14.0` and `prop-types` `^15.6.0`.

```bash
git clone https://github.com/fakiolinho/react-loading.git && cd react-loading
```

```bash
npm install
```

## The checks

These are the scripts in `package.json`. Run lint, tests, and the build locally before you push. `npm test` runs lint first, because `pretest` is `npm run lint`.

| Check           | Command                                                  |
| --------------- | -------------------------------------------------------- |
| Install         | `npm install`                                            |
| Lint            | `npm run lint` (`eslint ./lib/**.jsx --color`)           |
| Tests           | `npm test` (`jest`, after the `pretest` lint)            |
| Build           | `npm run build` (`rimraf dist && mkdir dist && webpack`) |
| Watch the build | `npm start` (`webpack -w`)                               |

`.travis.yml` runs `npm run travis` on `master`. That script is `npm run build && npm test && npm run coveralls`. `prepublish` is `npm run build`. `prepush` is `yarn test`. Maintainers publish with `npm run release` (`np`).

## How the code is organised

| Path                                   | What it is                                                           |
| -------------------------------------- | -------------------------------------------------------------------- |
| `lib/react-loading.jsx`                | The component: props, the delay, and the div that renders the SVG    |
| `lib/svg/`                             | SVG animations, imported as raw text                                 |
| `lib/svg/index.js`                     | Maps each `type` name to its SVG                                     |
| `lib/__tests__/react-loading.spec.jsx` | Jest tests (Enzyme)                                                  |
| `index.d.ts`                           | TypeScript declarations for the component                            |
| `webpack.config.js`                    | UMD build written to `dist/react-loading.js`, library name `Loading` |
| `.travis.yml`                          | CI: `npm run travis` on `master`                                     |

## Rules for changes

1. **Keep documented props working.** The README props are `type`, `color`, `delay`, `height`, `width`, and `className`. Defaults live in `defaultProps` in `lib/react-loading.jsx`: `color` is `#fff`, `delay` is `0`, `type` is `balls`, `height` is `64`, `width` is `64`. A default change needs a test and a note in the pull request.
2. **Test the behaviour you change.** Tests live in `lib/__tests__/react-loading.spec.jsx`.
3. **Keep the SVG files as drawing markup.** They are inserted with `dangerouslySetInnerHTML`. Do not add a `script` element, an event handler, or a URL the browser will request.
4. **Small pull requests.** One fix per pull request is easier to review and to revert.

## Commit messages and pull requests

- Write the subject line in the imperative ("Fix the delay test"), under about 70 characters. Use the body to explain why.
- This repository has no pull request template.
- CI on `master` is the Travis script above. A maintainer reviews every pull request.

## Releases

Maintainers publish with `npm run release`, which runs `np`. Published tags on this repository run from v0.1.0 to v2.0.3. The `package.json` version is 2.0.3.

## License

react-loading is under the MIT license. By contributing, you agree that your contributions are licensed under the same [terms](LICENSE).
