# Contributing to react-loading

Thanks for helping. react-loading is an npm package: a React component that renders SVG loading animations.

Apps mount it while they wait, so a broken render or a changed default shows up on every page that uses it. That shapes how we work: documented props stay as they are, every change has a test, and anything uncertain is called out.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a wrong render** with the props, the React version, the react-loading version, and what you expected to see.
- **Report a security problem privately.** A script inside an SVG, or a prop written into the page as HTML, counts. See [SECURITY.md](SECURITY.md). Please don't open a public issue for these.
- **Fix a loading type** the README already lists: `blank`, `balls`, `bars`, `bubbles`, `cubes`, `cylon`, `spin`, `spinningBubbles`, `spokes`.
- **Improve the docs.** If something confused you, it will confuse the next person.
- **Propose a feature** in an issue before writing a large change.

Open an issue at <https://github.com/fakiolinho/react-loading/issues>. The forms ask for the react-loading version, the React version, and how you installed it.

2.x fixes go to the `v2` branch. This branch is 3.x. A 2.x change should not land here, and a breaking 3.x change should not land on `v2`.

## Set up

You need Node.js 18 or newer and npm. `package-lock.json` is the lockfile. Peer dependencies are `react` `>=18` and `react-dom` `>=18`.

```bash
git clone https://github.com/fakiolinho/react-loading.git && cd react-loading
```

```bash
npm install
```

## The checks

| Check            | Command                |
| ---------------- | ---------------------- |
| Install          | `npm install`          |
| Lint             | `npm run lint`         |
| Format           | `npm run format:check` |
| Types            | `npm run ts-check`     |
| Tests            | `npm test`             |
| Build            | `npm run build`        |
| Size             | `npm run size`         |
| All of the above | `npm run check`        |

GitHub Actions (`.github/workflows/ci.yml`) runs those checks on pull requests and on pushes to `main`, plus publint, `@arethetypeswrong/cli`, `npm audit`, a React 18.3 and 19 run, and type and consumer fixtures. `prepublishOnly` is `npm run build`.

## How the code is organised

| Path                            | What it is                                             |
| ------------------------------- | ------------------------------------------------------ |
| `src/index.tsx`                 | The component: props, the delay, and the wrapper `div` |
| `src/animations/`               | One React SVG component per loading type               |
| `demo/`                         | Vite demo deployed to GitHub Pages                     |
| `test/`                         | Vitest and React Testing Library                       |
| `tsup.config.ts`                | ESM and CommonJS build, with generated declarations    |
| `.github/workflows/ci.yml`      | CI                                                     |
| `.github/workflows/pages.yml`   | Builds and deploys the demo to GitHub Pages            |
| `.github/workflows/release.yml` | Publishes a 3.x tag to the npm `next` dist tag         |

## Rules for changes

1. **Keep documented props working.** The README props are `type`, `color`, `delay`, `height`, `width`, `className`, and `style`. Defaults live in `src/index.tsx`: `color` is `#fff`, `delay` is `0`, `type` is `balls`, `height` is `64`, `width` is `64`. A default change needs a test and a note in the pull request.
2. **Test the behaviour you change.** Tests live in `test/`.
3. **Draw with React elements.** Do not inject SVG text, and do not add a `script` element, an event handler, or a URL the browser will request.
4. **Small pull requests.** One fix per pull request is easier to review and to revert.

## Commit messages and pull requests

- Write the subject line in the imperative ("Fix the delay test"), under about 70 characters. Use the body to explain why.
- Pull requests use the template in `.github/pull_request_template.md`.
- CI is the GitHub Actions workflow above. A maintainer reviews every pull request.

## Releases

Maintainers publish by pushing a tag that matches `package.json`, such as `v3.0.0-next.0`. GitHub Actions publishes to npm with trusted publishing. 3.x tags go to the `next` dist tag and do not move `latest`. To promote an already-published stable 3.x version from `next` to `latest`, manually run the `Release` workflow with that version and confirm `yes`; the `promote-latest` job checks it is the current `next` version and newer than `latest` before moving the dist tag. Dispatching the same workflow with a published stable 2.x version tags it as `v2-latest` (only after `latest` is 3.x). See [MIGRATION.md](MIGRATION.md).

## License

react-loading is under the MIT license. By contributing, you agree that your contributions are licensed under the same [terms](LICENSE).
