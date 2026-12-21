# Security policy

react-loading renders loading animations inside other people's React apps. Markup that the component injects is a security bug when it is not the static SVG shipped in this repository. Examples:

- an animation component contains a `script` element, an event handler, or a URL that the browser will request (the `xmlns="http://www.w3.org/2000/svg"` namespace on an `<svg>` is not a request);
- a prop value is written into the page as HTML;
- the package published to npm is not the build this repository produces.

## Reporting a vulnerability

**Please don't open a public issue.** Contact the project maintainer, [@fakiolinho](https://github.com/fakiolinho), privately using the contact details on their GitHub profile.

Please include:

- what the problem is;
- how to reproduce it: a small React example, the props, and the HTML that was rendered;
- the react-loading version and the React version.

## What happens next

- We aim to acknowledge reports within 3 working days.
- We'll confirm the problem, agree on a disclosure timeline with you (normally within 90 days), and keep you informed.
- Fixes ship as a new npm version. We credit reporters unless they prefer not to be named.

## Supported versions

The stable supported line is 3.x (`npm i react-loading`). 2.x (`npm i react-loading@2`) stays supported on the `v2` branch for apps on React 17 or older. Every 3.x release publishes to the npm `next` dist tag first, and stable versions are then promoted to `latest`. Older tags are listed so a report can name the version it hit.

| Line | Tags                                                          |
| ---- | ------------------------------------------------------------- |
| 0.1  | v0.1.0 to v0.1.5                                              |
| 0.2  | v0.2.0 to v0.2.6                                              |
| 1.0  | v1.0.0 to v1.0.6                                              |
| 2.x  | v2.0.0 and later 2.x tags. Supported on the `v2` branch.      |
| 3.x  | v3.0.0 and later 3.x tags. This is the supported stable line. |

## Known limits that are not vulnerabilities

- **The app chooses the props.** `color`, `height`, `width`, `className`, and any other attributes passed through to the wrapper come from the application that renders the component.
- **The drawings are components in the package.** The component does not fetch animation data when it renders. The `xmlns` value is the SVG namespace.
- **An unknown `type` draws the blank loader.** Only the nine names in the README select an animation.
