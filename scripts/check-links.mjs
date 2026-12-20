import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const markdownFiles = readdirSync(root)
  .filter((name) => name.endsWith('.md'))
  .sort();

function stripCodeFences(source) {
  let inFence = false;
  const lines = [];

  for (const line of source.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) {
      lines.push(line);
    }
  }

  return lines.join('\n');
}

function extractLinks(source) {
  const links = [];
  const markdownLink = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const autolink = /<(https?:\/\/[^>]+)>/g;

  for (const match of source.matchAll(markdownLink)) {
    links.push(match[1]);
  }
  for (const match of source.matchAll(autolink)) {
    links.push(match[1]);
  }

  return links;
}

function isExternal(url) {
  return /^https?:\/\//.test(url);
}

function checkLocalLink(file, url) {
  const clean = decodeURIComponent(url.split('#')[0].split('?')[0]);

  if (!clean) {
    return null;
  }

  const target = resolve(root, clean);
  return existsSync(target)
    ? null
    : `${file}: missing local link ${url} (resolved ${clean})`;
}

function npmRegistryUrl(url) {
  const parsed = new URL(url);

  if (
    parsed.hostname === 'www.npmjs.com' &&
    parsed.pathname.startsWith('/package/')
  ) {
    return `https://registry.npmjs.org/${parsed.pathname.slice('/package/'.length)}`;
  }

  return null;
}

async function request(url, method) {
  const response = await fetch(url, {
    method,
    redirect: 'follow',
    headers: {
      'user-agent': 'react-loading-link-check',
    },
    signal: AbortSignal.timeout(15000),
  });

  return response.status;
}

async function checkExternalLink(url) {
  let status = null;
  let error = null;

  for (const method of ['HEAD', 'GET']) {
    try {
      const responseStatus = await request(url, method);

      if (responseStatus < 400) {
        return null;
      }
      status = responseStatus;
      error = null;
    } catch (caught) {
      error = caught instanceof Error ? caught.message : String(caught);
    }
  }

  // npmjs.com blocks automated requests with 403; the registry API confirms
  // the same package still exists.
  const registryUrl = npmRegistryUrl(url);
  if (status === 403 && registryUrl) {
    try {
      if ((await request(registryUrl, 'HEAD')) < 400) {
        return null;
      }
    } catch {
      // Fall through to the original failure.
    }
  }

  const reason = status ? `HTTP ${status}` : (error ?? 'request failed');
  return `${url}: ${reason}`;
}

const localLinks = [];
const externalLinks = new Set();

for (const file of markdownFiles) {
  const source = stripCodeFences(readFileSync(resolve(root, file), 'utf8'));

  for (const url of extractLinks(source)) {
    if (url.startsWith('#') || /^(mailto|tel):/.test(url)) {
      continue;
    }
    if (url.startsWith('<') && url.endsWith('>')) {
      continue;
    }
    if (isExternal(url)) {
      externalLinks.add(url);
    } else {
      localLinks.push({ file, url });
    }
  }
}

const failures = [];

for (const { file, url } of localLinks) {
  const failure = checkLocalLink(file, url);
  if (failure) {
    failures.push(failure);
  }
}

const uniqueExternal = [...externalLinks];
const externalChecks = await Promise.all(
  uniqueExternal.map(async (url) => ({
    url,
    failure: await checkExternalLink(url),
  })),
);

for (const { url, failure } of externalChecks) {
  if (failure) {
    failures.push(failure);
  } else {
    process.stdout.write(`ok ${url}\n`);
  }
}

if (failures.length > 0) {
  process.stderr.write(`${failures.join('\n')}\n`);
  process.exit(1);
}

process.stdout.write(
  `Checked ${markdownFiles.length} markdown files: ${localLinks.length} local links and ${uniqueExternal.length} external links.\n`,
);
