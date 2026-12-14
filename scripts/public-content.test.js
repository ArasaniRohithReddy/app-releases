const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const releaseData = require('../docs/release-data.js');
const { buildSnapshot } = require('./update-release-snapshot.js');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const exists = name => fs.existsSync(path.join(root, name));

// One entry per application on the hub. Shared expectations are asserted from this list, so a new
// product inherits them instead of needing its own copy of each test.
const products = [
  {
    name: 'threat-model-reviewer',
    prefix: 'threat-model-reviewer-v',
    productPage: 'docs/threat-model-reviewer/index.html',
    releasesPage: 'docs/threat-model-reviewer/releases/index.html',
    snapshot: 'docs/threat-model-reviewer/releases/releases.json',
    guides: 'products/threat-model-reviewer',
    kinds: ['msi', 'portable', 'setup', 'cli', 'skill', 'msix', 'cer', 'checksums', 'provenance'],
    recommendedKind: 'msi',
    fallback: 'https://github.com/ArasaniRohithReddy/app-releases/releases?q=threat-model-reviewer&expanded=true',
    requiredGuides: ['README.md', 'INSTALL.md', 'USER-GUIDE.md', 'FAQ.md', 'CHANGELOG.md', 'DATA-HANDLING.md']
  },
  {
    name: 'shot2code',
    prefix: 'shot2code-v',
    productPage: 'docs/shot2code/index.html',
    releasesPage: 'docs/shot2code/releases/index.html',
    snapshot: 'docs/shot2code/releases/releases.json',
    guides: 'products/shot2code',
    kinds: ['setup', 'msi', 'portable', 'checksums'],
    recommendedKind: 'setup',
    fallback: 'https://github.com/ArasaniRohithReddy/app-releases/releases?q=shot2code&expanded=true',
    requiredGuides: ['README.md', 'INSTALL.md', 'USER-GUIDE.md', 'INPUT-TABS.md', 'FAQ.md', 'TROUBLESHOOTING.md', 'ARCHITECTURE.md',
      'DATA-HANDLING.md', 'RELEASING.md', 'CHANGELOG.md', 'SECURITY.md', 'CONTRIBUTING.md', 'THIRD-PARTY-NOTICES.md']
  },
  {
    name: 'gurudrona',
    prefix: 'gurudrona-v',
    productPage: 'docs/gurudrona/index.html',
    releasesPage: 'docs/gurudrona/releases/index.html',
    snapshot: 'docs/gurudrona/releases/releases.json',
    guides: 'products/gurudrona',
    kinds: ['setup', 'checksums'],
    recommendedKind: 'setup',
    fallback: 'https://github.com/ArasaniRohithReddy/app-releases/releases?q=gurudrona&expanded=true',
    requiredGuides: ['README.md', 'INSTALL.md', 'USER-GUIDE.md', 'FAQ.md', 'DATA-HANDLING.md', 'ARCHITECTURE.md',
      'RELEASING.md', 'CHANGELOG.md', 'SECURITY.md', 'CONTRIBUTING.md', 'THIRD-PARTY-NOTICES.md']
  }
];

// The in-app Help centre opens these published targets by URL, so each one has to exist, be
// reachable from the product page or its guide index, and keep the heading the link points at.
// A guide is "indexed" when README.md's documentation table names it; it is "on the page" when
// docs/shot2code/index.html links it directly.
const shot2codeHelp = [
  { guide: 'INSTALL.md', onPage: true },
  { guide: 'USER-GUIDE.md', onPage: true },
  { guide: 'INPUT-TABS.md', onPage: true },
  { guide: 'FAQ.md', onPage: true },
  { guide: 'TROUBLESHOOTING.md', onPage: true },
  { guide: 'ARCHITECTURE.md', onPage: true },
  { guide: 'DATA-HANDLING.md', onPage: true },
  { guide: 'SECURITY.md', onPage: true },
  { guide: 'CONTRIBUTING.md', onPage: true },
  { guide: 'THIRD-PARTY-NOTICES.md', onPage: true },
  { guide: 'RELEASING.md', onPage: true },
  { guide: 'CHANGELOG.md', onPage: true }
];

const pages = ['docs/index.html', 'docs/releases/index.html', ...products.flatMap(p => [p.productPage, p.releasesPage])];
const product = read('docs/threat-model-reviewer/index.html');
const shot2code = read('docs/shot2code/index.html');
const sample = JSON.parse(read('docs/threat-model-reviewer/samples/customer-portal-review.json'));
const snapshot = JSON.parse(read('docs/threat-model-reviewer/releases/releases.json'));
const stable = releaseData.latestStable(releaseData.normalize(snapshot));
// Icon path data is full of number triples ("3.58 0 8c0 3.54 2.29"), so version scanning has to
// look at the markup a reader actually gets, not at the artwork.
const withoutArtwork = html => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
// The copy a reader is left with: no artwork, no stylesheet, no script, and no tags.
const visibleText = html => withoutArtwork(html)
  .replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim();
// Newest-first ordering for "0.3.10" vs "0.3.9", which a string sort gets backwards.
const compareVersions = (a, b) => {
  const left = a.split('.').map(Number), right = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return left[i] - right[i];
  return 0;
};
// GitHub's heading-fragment rule, which is also what the generated documentation uses. Code spans
// and emphasis are stripped first so `#the-code-tab` still matches "## The Code tab".
const anchorOf = heading => heading.trim().toLowerCase()
  .replace(/[`*_]/g, '')
  .replace(/&amp;/g, '')
  .replace(/[^\p{L}\p{N}\s_-]/gu, '')
  .trim()
  .replace(/\s/g, '-');
const anchorsOf = markdown => {
  const body = markdown.replace(/^```[\s\S]*?^```$/gm, '');
  const seen = new Map();
  const ids = [];
  for (const [, heading] of body.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) {
    const base = anchorOf(heading);
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    ids.push(count ? `${base}-${count}` : base);
  }
  return new Set(ids);
};

test('hero result describes the published synthetic sample', () => {
  for (const [attribute, value] of [['verdict', sample.verdict], ['score', sample.score], ['gating', sample.gatingFindings]]) {
    const match = product.match(new RegExp(`data-sample-${attribute}[^>]*>([^<]+)<`));
    assert.ok(match, `Missing sample ${attribute}`);
    assert.equal(match[1].trim(), String(value));
  }
  assert.ok(fs.existsSync(path.join(root, 'docs/threat-model-reviewer/samples/customer-portal.tm7')));
  assert.match(product, /href="samples\/customer-portal\.tm7" download/);
  assert.ok(product.includes(`${sample.checkCount} deterministic checks`));
});

test('current product copy does not carry retired feature or approval claims', () => {
  for (const name of ['README.md', 'products/threat-model-reviewer/README.md', 'products/threat-model-reviewer/ARCHITECTURE.md', 'docs/threat-model-reviewer/index.html']) {
    const text = read(name);
    assert.doesNotMatch(text, /hidden in the current desktop build|model authoring is in beta|pass SDL review the first time|latest-v2\.0\.3/i, name);
  }
  assert.match(product, /does not patch application code/);
  assert.match(product, /not Microsoft approval|guarantee Microsoft approval/);
  assert.doesNotMatch(product, /Every artifact is Authenticode-signed/);
});

test('only one download is recommended per product, and every kind is offered', () => {
  for (const entry of products) {
    const html = read(entry.productPage);
    const recommended = [...html.matchAll(/<div class="dl-card recommended">([\s\S]*?)<\/div>\s*<div class="dl-card">/g)];
    assert.equal(recommended.length, 1, entry.name);
    assert.match(recommended[0][1], new RegExp(`data-dl="${entry.recommendedKind}"`), entry.name);
    for (const kind of entry.kinds.filter(k => k !== entry.recommendedKind))
      assert.doesNotMatch(recommended[0][1], new RegExp(`data-dl="${kind}"`), `${entry.name}: ${kind}`);
    for (const kind of entry.kinds)
      assert.match(html, new RegExp(`data-dl="${kind}"`), `${entry.name}: ${kind}`);
  }
});

test('no page resolves downloads through the repository-wide latest release', () => {
  // /releases/latest returns whichever product shipped most recently, so a second application would
  // silently hand its build to the first one's download buttons. The shared loader is checked too,
  // because the pages that include it resolve their downloads through it.
  for (const name of [...pages, 'docs/release-data.js']) {
    const html = read(name);
    assert.doesNotMatch(html, /href="[^"]*\/releases\/latest"/, name);
    assert.doesNotMatch(html, /api\.github\.com\/repos\/[^"']*\/releases\/latest/, name);
    assert.doesNotMatch(html, /"downloadUrl":\s*"[^"]*\/releases\/latest"/, name);
  }
});

test('every product page falls back to its own release list without JavaScript', () => {
  for (const entry of products) {
    const html = read(entry.productPage);
    const escaped = entry.fallback.replace(/&/g, '&amp;');
    const hrefs = [...html.matchAll(/(?:id="hero-download"|data-dl="[a-z]+")[^>]*href="([^"]+)"|href="([^"]+)"[^>]*(?:id="hero-download"|data-dl="[a-z]+")/g)]
      .map(match => match[1] || match[2]);
    assert.ok(hrefs.length >= entry.kinds.length, `${entry.name}: expected static download links`);
    for (const href of hrefs) assert.equal(href, escaped, entry.name);
    // A fallback that names a version goes stale the moment the next build ships.
    assert.doesNotMatch(entry.fallback, /\d+\.\d+\.\d+/, `${entry.name}: the static fallback pins a version`);
    assert.doesNotMatch(html, /releases\/tag\//, `${entry.name}: links to a pinned release tag`);
  }
});

test('every product resolves its own releases by tag prefix', () => {
  // A page either queries the release list inline or includes the shared loader that does; both
  // must read the *list* and filter it, never the repository-wide latest release.
  const loader = read('docs/release-data.js');
  const usesLoader = html => /<script src="[^"]*release-data\.js"[^>]*>/.test(html);
  const listsReleases = html => /releases\?per_page=100/.test(html) ||
    (usesLoader(html) && loader.includes('"?per_page=100"'));
  const filtersOn = (html, prefix) => html.includes(`"${prefix}"`) ||
    (usesLoader(html) && loader.includes(`"${prefix}"`));
  for (const entry of products) {
    for (const page of [entry.productPage, entry.releasesPage]) {
      const html = read(page);
      assert.ok(listsReleases(html), `${page} does not read the release list`);
      assert.ok(filtersOn(html, entry.prefix), `${page} does not filter on ${entry.prefix}`);
    }
  }
  const portal = read('docs/index.html');
  for (const entry of products) assert.ok(filtersOn(portal, entry.prefix), `portal does not resolve ${entry.name}`);
  assert.ok(listsReleases(portal), 'the portal does not read the release list');
});

test('portal and native release hub share the published product registry and existing loader', () => {
  assert.deepEqual(releaseData.PRODUCTS.map(product => product.id), products.map(product => product.name));
  for (const product of releaseData.PRODUCTS) {
    const expected = products.find(entry => entry.name === product.id);
    assert.equal(product.prefix, expected.prefix);
    assert.equal('docs/' + product.snapshot, expected.snapshot);
    assert.equal(product.path, product.id + '/');
    assert.ok(exists('docs/' + product.path + 'releases/index.html'));
  }
  assert.match(read('docs/index.html'), /var PRODUCTS = ReleaseData\.PRODUCTS/);
  const hub = read('docs/releases/index.js');
  assert.match(hub, /ReleaseData\.PRODUCTS/);
  assert.match(hub, /ReleaseData\.load/);
  assert.match(hub, /prefix: state\.product\.prefix/);
  assert.match(hub, /ReleaseData\.latestStable/);
  assert.doesNotMatch(hub, /fetch\(|body_html|JSON\.parse/);
  const html = read('docs/releases/index.html');
  for (const product of products)
    assert.match(html, new RegExp(`href="../${product.name}/releases/"`));
  assert.match(html, /id="release-filters"[^>]*hidden/);
  assert.match(html, /id="release-status" role="status"/);
});

test('shared release navigation is native while explicit GitHub sources stay secondary', () => {
  for (const name of pages) {
    const html = read(name);
    for (const [, attributes, content] of html.matchAll(/<a\b([^>]+)>([\s\S]*?)<\/a>/g)) {
      const text = visibleText(content);
      if (!/^(?:All (?:apps['’] )?)?releases\b/i.test(text) || /GitHub/i.test(text + attributes)) continue;
      const href = attributes.match(/\bhref="([^"]+)"/)?.[1];
      assert.ok(href && !/^https?:/i.test(href), `${name}: primary ${text} leaves the native site`);
    }
  }
  const portal = read('docs/index.html');
  assert.equal([...portal.matchAll(/href="\.\/releases\/">(?:All releases|Releases)<\/a>/g)].length, 3);
  assert.match(portal, /class="catalog-note"[\s\S]*href="\.\/releases\/"/);
  assert.match(read('README.md'), /native \*\*\[all-app release index\]/);
  assert.match(read('scripts/build-docs.js'), /RELEASES: hubPage \? home \+ 'releases\/'/);
  assert.match(read('scripts/docs/layout.html'), /href="{{ROOT}}releases\/">All releases/);
});

test('native product release detail anchors preserve the existing rendering and recommendations', () => {
  for (const product of products) {
    const html = read(product.releasesPage);
    assert.match(html, /id="' \+ esc\(rel\.tag_name\)/, product.name);
    assert.match(html, /src="\.\.\/\.\.\/release-links\.js"/, product.name);
    assert.match(html, /href="\.\.\/\.\.\/releases\/">All apps' releases/);
    assert.match(html, /details class="notes"/);
  }
  assert.match(read('docs/threat-model-reviewer/releases/index.html'), /msi:[^\n]+rec: true/);
  assert.match(read('docs/shot2code/releases/index.html'), /setup:[^\n]+rec: true/);
  assert.match(read('docs/release-links.js'), /list\.contains\(target\)/);
  assert.match(read('docs/release-links.js'), /target\.focus\(\{ preventScroll: true \}\)/);
  assert.doesNotMatch(read('docs/release-links.js'), /fetch\(/);
});

test('release snapshots are per product and carry the published assets', () => {
  for (const entry of products) {
    const snapshot = JSON.parse(read(entry.snapshot));
    assert.ok(Array.isArray(snapshot) && snapshot.length > 0, entry.name);
    for (const release of snapshot) {
      assert.ok(release.tag_name.startsWith(entry.prefix), `${entry.name}: ${release.tag_name} is another product's release`);
      assert.match(release.tag_name, new RegExp(`^${entry.prefix}\\d+\\.\\d+\\.\\d+`), `${entry.name}: ${release.tag_name}`);
      assert.ok(Array.isArray(release.assets), entry.name);
    }
    const sorted = [...snapshot].sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
    assert.equal(snapshot[0].tag_name, sorted[0].tag_name, `${entry.name}: snapshot is not newest-first`);
  }
  // Shape, not version: the snapshot is regenerated by the workflow on every release, so pinning a
  // version here would fail the next build instead of catching a real problem.
  const latest = JSON.parse(read('docs/shot2code/releases/releases.json'))[0];
  const version = latest.tag_name.replace('shot2code-v', '');
  for (const pattern of [
    /^SHA256SUMS/,
    new RegExp(`^shot2code-${version.replace(/\./g, '\\.')}-x64\\.exe$`),
    new RegExp(`^shot2code-${version.replace(/\./g, '\\.')}-x64\\.msi$`),
    new RegExp(`^shot2code-${version.replace(/\./g, '\\.')}-x64\\.zip$`)
  ]) assert.ok(latest.assets.some(a => pattern.test(a.name)), `shot2code is missing an asset matching ${pattern}`);
  // Updater inputs may be attached to a release, but they are not hub downloads.
  assert.ok(latest.assets.every(a => a.browser_download_url.includes(latest.tag_name)));
});

test('the snapshot workflow regenerates every product', () => {
  const workflow = read('.github/workflows/update-releases-snapshot.yml');
  for (const entry of products)
    assert.match(workflow, new RegExp(`\\["${entry.prefix}"\\]="${entry.snapshot}"`), entry.name);
});

test('published guides have the public overview, quick start and current integration limits', () => {
  const overview = read('products/threat-model-reviewer/README.md');
  assert.match(overview, /Create\/Assistant/);
  assert.match(overview, /does not patch source code/);
  assert.match(read('products/threat-model-reviewer/USER-GUIDE.md'), /## Try the sample model/);
  assert.match(read('products/threat-model-reviewer/DATA-HANDLING.md'), /3\.5 Assistant data sources \(MCP\)/);
  assert.match(read('products/threat-model-reviewer/SKILL.md'), /`azure`[\s\S]*requires Azure network access/);
});

test('stable generation success is separate from the generated model readiness verdict', () => {
  for (const name of ['products/threat-model-reviewer/USER-GUIDE.md', 'products/threat-model-reviewer/CLI.md']) {
    const guide = read(name).replace(/[*`]/g, '').replace(/\s+/g, ' ');
    assert.match(guide, /For generate, exit 0 means generation succeeded/, name);
    assert.match(guide, /does not establish a readiness verdict/, name);
    assert.match(guide, /Run a separate review.*actual verdict, score and findings/, name);
    assert.match(guide, /ThreatModelReviewer\.Cli\.exe "model\.tm7"/, name);
    assert.doesNotMatch(guide, /structurally complete, so it passes the readiness gate/, name);
  }
  for (const name of ['README.md', 'products/threat-model-reviewer/README.md'])
    assert.doesNotMatch(read(name), /structurally complete, so it passes the readiness gate/, name);
});

test('stable SARIF copy distinguishes local output from a separately configured upload', () => {
  const cli = read('products/threat-model-reviewer/CLI.md').replace(/[*`]/g, '').replace(/\s+/g, ' ');
  assert.match(cli, /--sarif writes a local SARIF file/);
  assert.match(cli, /does not upload findings or transmit them automatically/);
  assert.match(cli, /separate upload-sarif step publishes/);
  assert.match(cli, /only if that step runs successfully/);
  const page = product.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  assert.match(page, /--sarif writes a local file; upload to code scanning is a separate workflow/);
  assert.match(product, /<span class="kbd" style="white-space:nowrap">--sarif<\/span>/);
  assert.doesNotMatch(page, /SARIF uploads to code scanning/);
});

test('stable enterprise MSI examples uninstall the deployed package, never its UpgradeCode', () => {
  const guide = read('products/threat-model-reviewer/ENTERPRISE-DEPLOYMENT.md');
  const declared = /Applies to Threat Model Reviewer v(\d+\.\d+\.\d+)\b/.exec(guide);
  assert.ok(declared, 'Deployment examples must identify their published product version');
  const version = declared[1];
  const installer = `ThreatModelReviewer-v${version}-x64.msi`;
  assert.ok(snapshot.find(r => r.tag_name === releaseData.PREFIX + version)?.assets.some(a => a.name === installer));
  const uninstalls = [...guide.matchAll(/^\s*msiexec\s+\/x\s+("[^"]+"|\S+).*$/gmi)];
  assert.equal(uninstalls.length, 3, 'Silent install, Intune and removal examples must all be checked');
  for (const [, target] of uninstalls) assert.equal(target, `"${installer}"`);
  const versions = [...guide.matchAll(/ThreatModelReviewer-v(\d+\.\d+\.\d+)-/g)].map(m => m[1]);
  assert.deepEqual([...new Set(versions)], [version]);
  assert.doesNotMatch(guide, /v2\.1\.2\b|\bINSTALLFOLDER\b/);
  assert.match(guide, /`APPLICATIONFOLDER="<path>"`/);
  const plain = guide.replace(/^>\s?/gm, '').replace(/[*`]/g, '').replace(/\s+/g, ' ');
  assert.match(plain, /MSI ProductCode \| Version-specific/);
  assert.match(plain, /UpgradeCode identifies the upgrade family/);
  assert.match(plain, /Never pass UpgradeCode to msiexec \/x/);
  assert.match(plain, /ProductCode from the MSI being deployed \(not UpgradeCode\)/);
});

test('stable enterprise signing and MSIX trust guidance keeps package and policy boundaries', () => {
  const guide = read('products/threat-model-reviewer/ENTERPRISE-DEPLOYMENT.md');
  const plain = guide.replace(/^>\s?/gm, '').replace(/[*`]/g, '').replace(/\s+/g, ' ');
  assert.match(plain, /desktop app and CLI are self-contained/i);
  assert.match(plain, /skill bundle requires the CLI/i);
  assert.match(plain, /ZIP containers and skill files are not/);
  assert.doesNotMatch(plain, /All packages are self-contained|All are Authenticode-signed/i);
  assert.doesNotMatch(plain, /do not surface the interactive SmartScreen prompt|will require no change on the client/);
  const trust = guide.split('## 6. Signing, SmartScreen and trust')[1].split('## 7.')[0];
  assert.match(trust, /\[INSTALL\.md\]\(INSTALL\.md\)/);
  assert.match(plain, /Local Machine → Trusted People/);
  assert.match(plain, /Trusted Publishers alone does not establish certificate-chain trust/);
  assert.match(plain, /do not guarantee that SmartScreen or policy warnings disappear/);
  assert.match(plain, /organization's software policy/);
  assert.doesNotMatch(guide, /ThreatModelReviewer\.Cli\.exe\s+(?:fleet|mcp)\b|^#{1,6}.*UNRELEASED.*MCP/im);
});

test('every product ships the guides its pages link to', () => {
  for (const entry of products)
    for (const guide of entry.requiredGuides)
      assert.ok(exists(`${entry.guides}/${guide}`), `${entry.guides}/${guide} is missing`);
});

test('every shot2code help target exists, is indexed, and is reachable from the product page', () => {
  const index = read('products/shot2code/README.md');
  for (const { guide, onPage } of shot2codeHelp) {
    assert.ok(exists(`products/shot2code/${guide}`), `products/shot2code/${guide} is missing`);
    const document = require('./docs/manifest.json').documents.find(
      entry => entry.source === `products/shot2code/${guide}`
    );
    assert.ok(document, `${guide} is missing from the static documentation manifest`);
    assert.ok(
      exists(`docs${document.route}index.html`),
      `${guide} has no generated site page`
    );
    // README.md is the guide index the Help centre and the repository both read from.
    assert.match(index, new RegExp(`\\]\\(${guide.replace('.', '\\.')}\\)`), `README.md does not index ${guide}`);
    if (onPage) {
      const localHref = `.${document.route.slice('/shot2code'.length)}`;
      assert.ok(
        shot2code.includes(`href="${localHref}"`),
        `the product page does not link the local page for ${guide}`
      );
    }
  }
  // The index is the complete set: a guide added to the folder has to be published, not stranded.
  const authored = fs.readdirSync(path.join(root, 'products/shot2code')).filter(name => name.endsWith('.md'));
  assert.deepEqual(authored.sort(), ['README.md', ...shot2codeHelp.map(entry => entry.guide)].sort(),
    'products/shot2code holds a guide that is not a published help target');
  // The Help centre entries also have to find each other: the newest guides are reachable from the
  // two documents a reader is most likely to open first.
  for (const from of ['FAQ.md', 'USER-GUIDE.md'])
    assert.match(read(`products/shot2code/${from}`), /\]\(TROUBLESHOOTING\.md/, `${from} does not link the runbook`);
  assert.match(read('products/shot2code/FAQ.md'), /\]\(CONTRIBUTING\.md\)/);
  assert.match(read('products/shot2code/TROUBLESHOOTING.md'), /\]\(FAQ\.md\)[\s\S]*\]\(USER-GUIDE\.md\)/);
});

test('every shot2code guide cross-link and heading fragment resolves', () => {
  const folder = path.join(root, 'products/shot2code');
  for (const name of fs.readdirSync(folder).filter(file => file.endsWith('.md'))) {
    const source = `products/shot2code/${name}`;
    const body = read(source).replace(/^```[\s\S]*?^```$/gm, '');
    for (const [, href] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      // Absolute hub links are checked against the file they name; everything else external is
      // left alone, because this suite does not reach the network.
      const hub = 'https://github.com/ArasaniRohithReddy/app-releases/blob/main/';
      let target = null, fragment = '';
      if (href.startsWith('#')) { target = source; fragment = href.slice(1); }
      else if (href.startsWith(hub)) [target, fragment = ''] = href.slice(hub.length).split('#');
      else if (!/^[a-z]+:/i.test(href)) {
        const [relative, hash = ''] = href.split('#');
        target = path.posix.normalize(path.posix.join('products/shot2code', relative));
        fragment = hash;
      }
      if (!target) continue;
      assert.ok(fs.existsSync(path.join(root, target)), `${source}: ${href} does not resolve`);
      if (fragment && target.endsWith('.md'))
        assert.ok(anchorsOf(read(target)).has(decodeURIComponent(fragment)), `${source}: ${href} names a missing heading`);
    }
  }
});

test('the shot2code troubleshooting runbook covers the diagnostics the app actually writes', () => {
  const runbook = read('products/shot2code/TROUBLESHOOTING.md');
  // Where the evidence is. Both log paths are what a report is triaged from.
  assert.match(runbook, /%APPDATA%\\shot2code-desktop\\shot2code-backend\.log/);
  assert.match(runbook, /%TEMP%\\shot2code-installer-preinstall\.log/);
  assert.match(runbook, /%LOCALAPPDATA%\\shot2code\\history\.sqlite3/);
  for (const section of ['The app will not start', 'Providers and the model catalogue',
    'Generation fails or is wrong', 'Screenshot preview, Chromium and screen recording',
    'Importing a project', 'Preview, export and CodePen', 'History and recent projects',
    'Installing and updating', 'Reporting a problem'])
    assert.match(runbook, new RegExp(`^## ${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm'),
      `TROUBLESHOOTING.md is missing the "${section}" section`);
  // Provider and catalogue behaviour, stated the way the build behaves.
  assert.match(runbook, /COPILOT_GITHUB_TOKEN.*GH_TOKEN.*GITHUB_TOKEN/);
  assert.match(runbook, /can no longer run/);
  assert.match(runbook, /Deprecated models are hidden|deprecated models are hidden/i);
  assert.match(runbook, /up to 4 options for a first generation, up to 2/i);
  // Chromium ships with the app and degrades to a skipped tool, rather than a failed run.
  assert.match(runbook, /chromium-headless-shell|headless shell/i);
  assert.match(runbook, /skips that tool|skip that tool/i);
  // Import parses, never executes.
  assert.match(runbook, /never\*{0,2} executes/i);
  // The issue-report contract, and the secrets that must never reach a public issue.
  assert.match(runbook, /Never paste secrets into a public issue/i);
  for (const secret of [/API keys/, /GitHub tokens/, /backend\\?\/\.env/, /history\.sqlite3/])
    assert.match(runbook, secret, 'TROUBLESHOOTING.md does not warn about a secret it should');
  assert.match(runbook, /revoke it with the provider immediately/i);
  // Support policy is linked, not restated per product.
  assert.match(runbook, /\]\(\.\.\/\.\.\/SUPPORT\.md\)/);
});

test('the shot2code contributor path separates hub issues from source-repository code', () => {
  const contributing = read('products/shot2code/CONTRIBUTING.md');
  // Prose wraps at the guide's column width, so read it the way a reader does.
  const plain = contributing.replace(/[*`]/g, '').replace(/\s+/g, ' ');
  // Code goes to the public source repository; this hub publishes builds and documentation.
  assert.match(contributing, /https:\/\/github\.com\/ArasaniRohithReddy\/shot2code\/blob\/main\/CONTRIBUTING\.md/);
  assert.match(plain, /does not contain the application source/i);
  assert.match(plain, /Code contributions go to the source repository, which is public/i);
  // shot2code's source is public, so the hub must not repeat the closed-source contribution rule.
  assert.doesNotMatch(plain, /source is maintained privately|code contributions aren't accepted|external code contributions are not accepted/i);
  // The public routes that stay here.
  assert.match(contributing, /issues\/new\/choose/);
  assert.match(contributing, /products\/shot2code/);
  assert.match(contributing, /\]\(\.\.\/\.\.\/CODE_OF_CONDUCT\.md\)/);
  assert.match(contributing, /\]\(\.\.\/\.\.\/SUPPORT\.md\)/);
  assert.match(contributing, /\]\(SECURITY\.md\)/);
  assert.match(contributing, /npm test/);
  assert.match(contributing, /No secrets, ever/);
});

test('the shot2code third-party notice is high level, sourced and not an exhaustive claim', () => {
  const notices = read('products/shot2code/THIRD-PARTY-NOTICES.md');
  // The bundled runtimes are the real licensing surface and none of them is single-licensed.
  for (const runtime of [/\*\*Electron\*\*/, /\*\*CPython\*\*/, /\*\*PyInstaller\*\*/, /chromium-headless-shell/i])
    assert.match(notices, runtime, 'THIRD-PARTY-NOTICES.md does not name a bundled runtime');
  assert.match(notices, /Chromium\*{0,2} is BSD-3-Clause \*{0,2}plus many other licenses/i);
  assert.match(notices, /Python Software Foundation License/);
  assert.match(notices, /bootloader exception/i);
  // Honest about its own scope: a summary that points at the manifests, not an SBOM.
  assert.match(notices, /\*\*not\*\* a complete list and not a transitive SBOM/i);
  assert.match(notices, /pointer, not a legal determination/i);
  assert.doesNotMatch(notices, /complete list of (?:all )?(?:the )?licen[cs]es|exhaustive licen[cs]e|full SBOM/i);
  // Every manifest it defers to has to be a real path in the public source repository.
  for (const manifest of ['backend/pyproject.toml', 'backend/uv.lock', 'frontend/package.json',
    'frontend/pnpm-lock.yaml', 'desktop/package.json', 'desktop/package-lock.json'])
    assert.ok(notices.includes(`https://github.com/ArasaniRohithReddy/shot2code/blob/main/${manifest}`),
      `THIRD-PARTY-NOTICES.md does not link ${manifest}`);
  // Stack libraries are referenced by generated projects; claiming to redistribute them is wrong.
  assert.match(notices, /referenced by generated projects\*{0,2}, not redistributed/i);
  // Optional services/formats are named as external, with their real caveats rather than as bundled code.
  assert.match(notices, /External services, metadata formats and optional local software/);
  assert.match(notices, /Iconify[\s\S]{0,500}no fixed public quota or SLA/i);
  assert.match(notices, /Ollama[\s\S]{0,300}not redistributed[\s\S]{0,250}hardware/i);
  assert.match(notices, /Built Storybook[\s\S]{0,300}never loaded or executed/i);
  assert.match(notices, /Openverse[\s\S]{0,300}CC0 and Public Domain Mark/i);
  // Same correction route as the other product's notice.
  assert.match(notices, /issues\/new\/choose/);
});

test('no Threat Model Reviewer copy leaks into the shot2code guides or page', () => {
  // The two products share a hub, a house style and a test suite — not their subject matter.
  const foreign = [/threat model/i, /\.tm7\b/, /Threat Dragon/i, /\bSTRIDE\b/, /ThreatModelReviewer/,
    /deterministic (?:verdict|review|rubric|checks)/i, /readiness (?:verdict|score)/i,
    /Copilot CLI skill/i, /MITRE ATT&CK|ATLAS™/, /Microsoft approval/i, /\.msix\b/i];
  const files = fs.readdirSync(path.join(root, 'products/shot2code'))
    .filter(name => name.endsWith('.md')).map(name => `products/shot2code/${name}`);
  for (const name of [...files, 'docs/shot2code/index.html'])
    for (const pattern of foreign)
      assert.doesNotMatch(read(name), pattern, `${name}: Threat Model Reviewer copy leaked in`);
  // The reverse leak matters too: shot2code's help targets are not linked from the other product.
  for (const name of ['products/threat-model-reviewer/README.md', 'docs/threat-model-reviewer/index.html'])
    assert.doesNotMatch(read(name), /products\/shot2code|shot2code\/docs/, `${name}: links a shot2code guide`);
});

test('the shot2code guides describe the shipped build', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  assert.match(guide, /## Choosing a model provider/);
  assert.match(guide, /## Exporting a project/);
  assert.match(guide, /Separate pages[\s\S]*Responsive views[\s\S]*UI states[\s\S]*Supporting references/);
  assert.match(guide, /Ctrl\+Alt\+E/);

  const install = read('products/shot2code/INSTALL.md');
  assert.match(install, /not \*\*code-signed\*\*|\*\*not code-signed\*\*/);
  // The example names a placeholder, not a release that will age out of the guide.
  assert.match(install, /Get-FileHash \.\\shot2code-<version>-x64\.exe -Algorithm SHA256/);
  assert.doesNotMatch(install, /shot2code-\d+\.\d+\.\d+-x64/);
  assert.match(install, /%LOCALAPPDATA%\\shot2code\\history\.sqlite3/);

  const data = read('products/shot2code/DATA-HANDLING.md');
  assert.match(data, /no analytics or telemetry SDK/i);
  assert.match(data, /Imported projects are never executed|never executed/i);

  const security = read('products/shot2code/SECURITY.md');
  assert.match(security, /not code-signed/);
  assert.match(security, /security\/advisories\/new/);
  // Support is expressed as "the newest published release", so it stays true across releases.
  assert.doesNotMatch(security, /\d+\.\d+\.\d+ *\| *✅/);

  const changelog = read('products/shot2code/CHANGELOG.md');
  assert.match(changelog, /## \[\d+\.\d+\.\d+\] — \d{4}-\d{2}-\d{2}/);
  assert.match(changelog, /could start a second installer/);

  // The hub documents the product; it does not re-host the source.
  for (const name of ['README.md', 'INSTALL.md', 'USER-GUIDE.md', 'INPUT-TABS.md', 'FAQ.md', 'TROUBLESHOOTING.md', 'ARCHITECTURE.md',
    'DATA-HANDLING.md', 'RELEASING.md', 'SECURITY.md', 'CONTRIBUTING.md', 'THIRD-PARTY-NOTICES.md'])
    assert.match(read(`products/shot2code/${name}`), /ArasaniRohithReddy\/(shot2code|app-releases)/, name);
});

test('the shot2code guides describe the v0.6.1 product and safety contract', () => {
  const overview = read('products/shot2code/README.md');
  const guide = read('products/shot2code/USER-GUIDE.md');
  const input = read('products/shot2code/INPUT-TABS.md');
  const faq = read('products/shot2code/FAQ.md');
  const runbook = read('products/shot2code/TROUBLESHOOTING.md');
  const architecture = read('products/shot2code/ARCHITECTURE.md');
  const changelog = read('products/shot2code/CHANGELOG.md');
  const security = read('products/shot2code/SECURITY.md');
  const data = read('products/shot2code/DATA-HANDLING.md');
  const releasing = read('products/shot2code/RELEASING.md');
  const copy = visibleText(shot2code);

  assert.match(changelog, /^## \[0\.6\.1\] — 2026-10-05$/m);
  assert.match(changelog, /app-releases\/releases\/tag\/shot2code-v0\.6\.1/);
  assert.match(changelog, /shot2code\/releases\/tag\/v0\.6\.1/);
  assert.match(changelog, /Copilot authentication\/model discovery[\s\S]{0,80}isolated worker/i);
  assert.match(runbook, /Chromium and Copilot process discovery[\s\S]{0,60}worker event loops/i);
  assert.match(
    architecture,
    /Playwright availability and Copilot[\s\S]{0,100}isolated worker event loops/i
  );

  // Local Ollama is a preset over the existing BYOK path, not bundled or silently free compute.
  assert.match(guide, /Configure local Ollama[\s\S]{0,180}http:\/\/localhost:11434\/v1/);
  assert.match(guide, /no paid API[\s\S]{0,260}(?:hardware|RAM\/VRAM)[\s\S]{0,260}licen[cs]e/i);
  assert.match(guide, /image input and tool calling/);
  assert.match(guide, /docs\.ollama\.com\/api\/openai-compatibility/);

  // Search and page reading remain separate, and the unbounded SDK built-in remains unavailable.
  assert.match(guide, /Separately consented bounded page reading/);
  assert.match(guide, /read_web_page/);
  assert.match(guide, /512 KB[\s\S]{0,120}16,000[\s\S]{0,180}two reads per turn[\s\S]{0,80}five per generation/i);
  assert.match(guide, /built-in `web_fetch` remains blocked/i);
  assert.match(security, /^## Bounded public-page reading$/m);
  assert.match(data, /A public page selected by a model/);

  // Every new design/context surface keeps its no-execution or bounded evidence contract.
  assert.match(input, /Built Storybook[\s\S]{0,220}index\.json[\s\S]{0,180}manifests\/components\.json[\s\S]{0,100}manifests\/docs\.json/);
  assert.match(input, /Story files, bundles, CSF[\s\S]{0,160}iframe\.html[\s\S]{0,80}never loaded or executed/i);
  assert.match(input, /Preview Figma frames[\s\S]{0,180}reused/);
  assert.match(input, /lazy-content[\s\S]{0,320}40,000px[\s\S]{0,120}36 million/i);
  assert.match(input, /blank\/truncation/);
  assert.match(architecture, /\/api\/storybook-context/);

  // GitHub is explicit about local open versus the selected-model/design-system edit.
  assert.match(input, /Leave \*\*First refinement instruction\*\* blank[\s\S]{0,100}no model request/);
  assert.match(input, /model selector[\s\S]{0,180}selected design system/);
  assert.match(input, /detected frontend stack is preserved/);

  // Full history exposes the persisted detail and ancestry instead of the compact recent list only.
  assert.match(guide, /Recent projects and Full history/);
  assert.match(guide, /requested[\s\S]{0,20}models[\s\S]{0,220}attachment count[\s\S]{0,100}agent activity[\s\S]{0,120}parent\/retry ancestry/i);
  assert.match(guide, /Full history[\s\S]{0,520}retry\/branch history/i);
  assert.match(architecture, /500-project pages/);

  // Iconify copy stays fixed-origin, hedged and licence/trademark aware.
  assert.match(guide, /https:\/\/api\.iconify\.design/);
  assert.match(guide, /permissive SPDX allowlist/);
  assert.match(guide, /currently accepts requests without an account or API key[\s\S]{0,160}no fixed public quota or SLA/i);
  assert.match(guide, /foreignObject[\s\S]{0,180}external references[\s\S]{0,120}removed/i);
  assert.match(guide, /retrieval-date provenance/);
  assert.match(guide, /trademark rights/);
  assert.match(security, /^## Localized icon search$/m);

  // Chat exposes an inventory, with the runtime and write/cost boundaries still intact.
  assert.match(guide, /Tools available to this Chat/);
  assert.match(guide, /provider\s+billing\s+applies|generated-image\s+readiness/i);
  assert.match(guide, /MCP[\s\S]{0,160}write tools[\s\S]{0,200}enabled Agent Skills/i);
  assert.match(guide, /MCP and Skills remain Copilot\s+SDK-only/i);

  // Public-domain photos remain the safe keyless photo path; arbitrary web images are excluded.
  assert.match(guide, /Openverse[\s\S]{0,180}CC0 or Public Domain Mark/);
  assert.match(guide, /Google, Bing or web-image[\s\S]{0,160}reuse right/i);

  // Failures are bounded rather than retried blindly.
  for (const body of [overview, guide, runbook, architecture, copy])
    assert.match(body, /circuit breaker/i);
  assert.match(guide, /credential, billing, quota, permission, model or[\s\S]{0,40}configuration failure/i);
  assert.match(guide, /nearly_blank|nearly blank/);
  assert.match(guide, /console errors[\s\S]{0,80}page errors/i);
  assert.match(architecture, /reloaded exactly once[\s\S]{0,220}static\s+recovery\s+screen/i);

  // Review now records source plus isolated runtime evidence and schema-v2 health.
  assert.match(guide, /Accessibility, Structure, Responsive[\s\S]{0,40}Document/);
  assert.match(guide, /Select filtered[\s\S]{0,160}preserves selections/i);
  assert.match(guide, /partial runtime coverage/);
  assert.match(guide, /schemaVersion: 2/);
  assert.match(guide, /not WCAG certification/i);

  // The current capture contract is published, not left as a future promise.
  for (const image of ['ollama-settings-light.png', 'page-reader-settings-dark.png',
    'iconify-settings-light.png', 'chat-tools-light.png', 'full-history-light.png',
    'history-expanded-light.png']) {
    assert.ok(releasing.includes(image), `${image}: missing from the versionless capture contract`);
    assert.ok(shot2code.includes(`img/${image}`), `${image}: missing from the product page`);
    assert.ok(exists(`docs/shot2code/img/${image}`), `${image}: product-page PNG does not exist`);
  }

  assert.match(copy, /Local Ollama and bounded page reading/);
  assert.match(copy, /Full history and explicit GitHub refinement/);
  assert.match(copy, /Storybook, Figma and full-page URL evidence/);
  assert.match(copy, /Review health and preview diagnostics/);

  const currentDocs = [overview, guide, input, faq, data, security, runbook, architecture].join('\n');
  assert.doesNotMatch(currentDocs, /(?:permanently free|always free|free forever|unlimited)/i);
  assert.doesNotMatch(currentDocs, /(?:featured|use)[^.\n]*Figma (?:Desktop|Remote) MCP|Replicate[^.\n]*source runs only/i);
});

test('the shot2code input-tab guide documents every current entry path', () => {
  const guide = read('products/shot2code/INPUT-TABS.md');
  for (const tab of ['Upload', 'URL', 'Text', 'Import', 'Figma', 'GitHub', 'Stitch'])
    assert.match(guide, new RegExp(`^## ${tab}$`, 'm'), `${tab}: no dedicated guide section`);
  for (const image of [
    'input-upload.png', 'input-url.png', 'input-text.png', 'input-import.png',
    'input-figma.png', 'input-github.png', 'input-stitch.png',
    'url-design-inspection.png', 'github-imported-project.png'
  ]) {
    assert.ok(guide.includes(`../../docs/shot2code/img/${image}`), `${image}: not used in the guide`);
    assert.ok(exists(`docs/shot2code/img/${image}`), `${image}: public image missing`);
  }
  for (const requirement of [
    /There is no separate Video tab/i,
    /No key for design inspection/i,
    /ScreenshotOne only for screenshot capture/i,
    /never\s+loads configuration modules or runs install\/build\/application code/i,
    /file_content:read/,
    /fine-grained token[\s\S]{0,80}Contents: read/i,
    /Built Storybook[\s\S]{0,420}iframe\.html[\s\S]{0,120}never loaded or executed/i,
    /Preview Figma frames[\s\S]{0,180}reused/i,
    /First refinement instruction[\s\S]{0,180}model selector[\s\S]{0,180}design system/i,
    /40,000px[\s\S]{0,120}36 million\s+pixels/i,
    /Stitch only[\s\S]{0,160}No second AI provider is called/i
  ]) assert.match(guide, requirement);
});

test('the shot2code changelog documents every published release it claims to cover', () => {
  // Versions come from the generated snapshot rather than being written here, so this asserts the
  // release contract in RELEASING.md without pinning a build that the next release supersedes.
  // Documentation lands before the snapshot workflow refreshes the feed, so the changelog is
  // allowed to be *ahead* of the snapshot — never behind it.
  const changelog = read('products/shot2code/CHANGELOG.md');
  const entries = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\] — (\d{4}-\d{2}-\d{2})$/gm)].map(m => m[1]);
  const published = releaseData.normalize(JSON.parse(read('docs/shot2code/releases/releases.json')), 'shot2code-v');
  const newest = releaseData.latestStable(published).tag_name.replace('shot2code-v', '');
  assert.ok(compareVersions(entries[0], newest) >= 0,
    `the changelog leads with ${entries[0]}, which is older than the published ${newest}`);
  // Every tracked release has an entry. Anything before 0.3.0 predates the changelog and is
  // downloadable without one, which the file says in as many words.
  for (const release of published) {
    const version = release.tag_name.replace('shot2code-v', '');
    if (compareVersions(version, '0.3.0') < 0) continue;
    assert.ok(entries.includes(version), `${version} is published but has no changelog entry`);
  }
  assert.deepEqual(entries, [...entries].sort((a, b) => compareVersions(b, a)), 'Entries are not newest-first');
  assert.match(changelog, /Versions before 0\.3\.0 were not tracked in a changelog/);
});

test('the shot2code guides describe deferred startup, resizable panes, Help and zoom', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  const changelog = read('products/shot2code/CHANGELOG.md');
  const architecture = read('products/shot2code/ARCHITECTURE.md');
  const runbook = read('products/shot2code/TROUBLESHOOTING.md');
  const faq = read('products/shot2code/FAQ.md');
  const data = read('products/shot2code/DATA-HANDLING.md');
  const install = read('products/shot2code/INSTALL.md');

  // Startup is staged, and readiness is asserted rather than assumed. The measured evidence is
  // stated once, in the changelog, because that is where a claim about a build belongs.
  assert.match(changelog, /10 of 10 relaunches with no timeouts/);
  assert.match(changelog, /299–347 seconds/, 'the changelog does not say what was actually wrong');
  for (const text of [changelog, guide, architecture, install])
    assert.match(text, /90-second|90 seconds/, 'a guide omits the cold-start deadline');
  assert.match(architecture, /^## Startup$/m);
  assert.match(architecture, /\{"ok": true\}/, 'ARCHITECTURE.md does not state the strict health contract');
  assert.match(architecture, /Heavy routers on first use|on first use/);
  assert.match(architecture, /bounded background work/);
  assert.match(architecture, /health fails from then on|health starts failing/i);
  assert.match(guide, /Chromium and Copilot checks run in the background|Chromium and Copilot checks run in\s+the background/);
  // The old "about a minute" promise must not survive anywhere.
  for (const [name, text] of [['USER-GUIDE.md', guide], ['INSTALL.md', install], ['FAQ.md', faq],
    ['TROUBLESHOOTING.md', runbook]])
    assert.doesNotMatch(text, /first launch takes about a minute|takes about a minute|splash screen for up to a minute/i,
      `${name} still promises a minute-long first launch`);

  // Resizable panes: where they appear, how the keyboard drives them, and what they are not.
  assert.match(guide, /^## Sizing the workspace$/m);
  assert.match(guide, /1280px/);
  for (const key of [/`Home` \/ `End`/, /`Shift` \+ `←` \/ `→`/, /`Escape`/, /16px/, /64px/])
    assert.match(guide, key, 'USER-GUIDE.md does not document a pane-resize key');
  assert.match(guide, /role.*separator|real separator/i);
  // UI-only persistence is the promise that matters: a view preference is not project data.
  for (const [name, text] of [['USER-GUIDE.md', guide], ['CHANGELOG.md', changelog],
    ['ARCHITECTURE.md', architecture], ['DATA-HANDLING.md', data], ['TROUBLESHOOTING.md', runbook]])
    assert.match(text.replace(/\s+/g, ' '),
      /(?:cannot|never|can never)[^.]{0,80}(?:create|change|alter)[^.]{0,40}version/i,
      `${name} does not say that resizing leaves project history alone`);
  assert.match(data.replace(/\s+/g, ' '), /view state in the app's own local storage, never in the history database/);
  assert.match(runbook, /^## The workspace layout$/m);

  // Help centre: the four sections, the published links, and the log action.
  assert.match(guide, /^## The Help centre$/m);
  for (const section of ['Get started', 'Guides', 'Support', 'Keyboard shortcuts'])
    assert.ok(guide.includes(section), `USER-GUIDE.md does not list the Help section "${section}"`);
  for (const [name, text] of [['USER-GUIDE.md', guide], ['TROUBLESHOOTING.md', runbook], ['FAQ.md', faq]])
    assert.match(text, /Open diagnostic logs/, `${name} does not mention the log action`);
  assert.match(guide, /browser\s+development build (?:writes no such log|has no)/i);

  // Zoom is desktop-only, bounded and deterministic.
  for (const [name, text] of [['USER-GUIDE.md', guide], ['CHANGELOG.md', changelog], ['FAQ.md', faq],
    ['TROUBLESHOOTING.md', runbook]]) {
    assert.match(text, /Ctrl\+=/, `${name} does not document zoom in`);
    assert.match(text, /Ctrl\+0/, `${name} does not document the zoom reset`);
    assert.match(text, /50%\s*(?:and|to|-|–)\s*300%/, `${name} does not state the zoom bounds`);
  }
  assert.match(guide, /10-point steps/);
  assert.match(changelog, /AltGr/, 'the changelog does not record the input-safety work');
});

test('the shot2code guides describe the v0.3.2 installer safeguard, model choice and History', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  // Model selection is no longer a Copilot-only feature: all four code providers are named.
  assert.match(guide, /^## Choosing which models run$/m);
  for (const provider of ['GitHub Copilot', 'OpenAI', 'Anthropic', 'Google Gemini'])
    assert.match(guide, new RegExp(`\\*\\*${provider}\\*\\*`), `USER-GUIDE.md: ${provider} is not offered as a model group`);
  assert.match(guide, /Tick nothing\*\* — \*automatic\*/);
  assert.match(guide, /one option per selected model/i);
  assert.match(guide, /Up to 4[\s\S]*Up to 2[\s\S]*Up to 2/, 'USER-GUIDE.md: the per-run option limits are not stated');
  assert.match(guide, /only the first\s+models up to the limit are used/i);
  assert.match(guide, /can no longer run/, 'USER-GUIDE.md: stale picks are not explained');
  assert.match(guide, /Deprecated models are hidden/);
  assert.match(guide, /video mode the list is filtered to models that can read video/i);
  // History replaced Versions in the user-facing vocabulary, including the shortcut reference.
  assert.match(guide, /^## History and retries$/m);
  assert.match(guide, /`Ctrl\+1` … `Ctrl\+4` \| Preview, Code, Chat, History/);
  assert.doesNotMatch(guide, /Preview, Code, Chat, Versions|\bVersions\b tab/);
  assert.match(guide, /centred inside a neutral framed\s+viewport/);

  const install = read('products/shot2code/INSTALL.md');
  assert.match(install, /installer repeats that check itself|pre-install safeguard/i);
  assert.match(install, /%TEMP%\\shot2code-installer-preinstall\.log/);
  assert.match(install, /never kills by process name|never kill by process name|by executable path|It never kills by process name/i);

  const security = read('products/shot2code/SECURITY.md');
  assert.match(security, /installer enforces the same rule independently|installer checks before it uninstalls/i);
  assert.match(security, /fails closed|fail closed|It fails closed/i);
  assert.match(security, /resources\\backend/);

  const architecture = read('products/shot2code/ARCHITECTURE.md');
  assert.match(architecture, /`\/api\/models`/);
  assert.match(architecture, /\*\*without\s+returning the credential itself\*\*/);
  assert.match(architecture, /cp1252/);

  const data = read('products/shot2code/DATA-HANDLING.md');
  assert.match(data, /`\/api\/models`/);
  assert.match(data, /never returns a key or\s+(?:a )?token/i);
  assert.match(data, /%TEMP%\\shot2code-installer-preinstall\.log/);

  const faq = read('products/shot2code/FAQ.md');
  assert.match(faq, /Can I run more than one model on the same screenshot\?/);
  assert.match(faq, /can no longer run/);
});

test('the shot2code guides describe BYOK as a separate, additive connection', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  assert.match(guide, /^## Using your own endpoint \(Copilot SDK BYOK\)$/m);
  // The three provider types it can reach, and the one it deliberately cannot.
  for (const provider of ['OpenAI-compatible', 'Azure OpenAI', 'Anthropic'])
    assert.ok(guide.includes(provider), `USER-GUIDE.md: BYOK does not offer ${provider}`);
  assert.match(guide, /\*\*There is no Gemini BYOK\.\*\*/);
  assert.match(guide, /No Copilot subscription is required/i);
  // A dedicated credential, with the single documented exception.
  assert.match(guide, /will \*\*not\*\* fall back to your direct OpenAI or Anthropic key/);
  assert.match(guide, /OpenAI-compatible endpoint on\s+`localhost`\*\*, which may run without a credential/);
  // The identity, and what it buys.
  assert.match(guide, /sdk-byok\/<provider>\/<base model>/);
  assert.match(guide, /can both be selected for the same generation/i);
  assert.match(guide, /A native pick is never re-routed/);
  assert.match(guide, /reasoning effort carries across|effort is part of the base model name/i);
  assert.match(guide, /retrying a BYOK option re-runs it on your endpoint/i);
  // An incomplete draft is a notice, not a blocker.
  assert.match(guide, /^### An incomplete connection does not block anything$/m);

  const readme = read('products/shot2code/README.md');
  assert.match(readme, /\*\*Copilot SDK BYOK\*\*/);
  assert.match(readme, /No Copilot subscription required/i);

  const faq = read('products/shot2code/FAQ.md');
  assert.match(faq, /\*\*Do I need a Copilot subscription to use BYOK\?\*\*/);
  assert.match(faq, /\*\*Can I point it at Gemini\?\*\*/);
  assert.match(faq, /\*\*Will it use my existing OpenAI or Anthropic key\?\*\*/);

  // Nothing claims BYOK reaches a provider the SDK has no adapter for.
  for (const name of ['README.md', 'USER-GUIDE.md', 'FAQ.md', 'ARCHITECTURE.md', 'SECURITY.md'])
    assert.doesNotMatch(read(`products/shot2code/${name}`), /BYOK[^.]{0,80}\bGemini\b(?![^.]*\b(no|never|cannot|has no|always use)\b)/i,
      `${name}: implies a Gemini BYOK provider`);
});

test('the shot2code guides describe the MCP trust model and its scope', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  assert.match(guide, /^## MCP servers$/m);
  for (const transport of ['stdio', 'HTTP', 'SSE'])
    assert.ok(guide.includes(transport), `USER-GUIDE.md: the ${transport} transport is not documented`);
  assert.match(guide, /\*\*eight\*\*|up to \*\*eight\*\*/i);
  // Both gates, then the separate write gate.
  assert.match(guide, /\*\*Enabled\*\*/);
  assert.match(guide, /\*\*Trusted\*\*/);
  assert.match(guide, /still \*\*read-only\*\*/);
  assert.match(guide, /\*\*Allow write tools\*\*/);
  // Local execution and transport safety.
  assert.match(guide, /\*\*argument vector, never through a shell\*\*/);
  assert.match(guide, /`https:\/\/` is required unless the host is `localhost`/);
  // Secrets.
  assert.match(guide, /\*\*masked\*\*/);
  assert.match(guide, /never\*\* written into a project snapshot/);
  // Scope: SDK runtimes only.
  assert.match(guide, /A model on your own OpenAI, Anthropic or Gemini key \| \*\*No\*\*/);
  assert.match(guide, /never blocks a direct generation/i);

  const security = read('products/shot2code/SECURITY.md');
  assert.match(security, /^## MCP servers$/m);
  assert.match(security, /\*\*Two switches, not one\.\*\*/);
  assert.match(security, /\*\*Read-only by default\.\*\*/);
  assert.match(security, /\*\*No shell\.\*\*/);

  const data = read('products/shot2code/DATA-HANDLING.md');
  assert.match(data, /MCP environment values and request headers are treated as secrets/i);
});

test('the shot2code guides describe source and runtime Review without claiming certification', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  assert.match(guide, /^## The Review workspace$/m);
  for (const width of ['1440', '768', '390', '320', '1920'])
    assert.ok(guide.includes(width), `USER-GUIDE.md: the Review width ${width} is not documented`);
  assert.match(guide, /actual\s+CSS widths/i);
  assert.match(guide, /horizontal overflow/);
  assert.match(guide, /deterministic source checks[\s\S]{0,200}bounded runtime evidence/i);
  assert.match(guide, /Accessibility, Structure, Responsive[\s\S]{0,40}Document/);
  assert.match(guide, /Select filtered[\s\S]{0,180}preserves selections/i);
  assert.match(guide, /timed-out or failed[\s\S]{0,100}isolated/i);
  assert.match(guide, /partial runtime coverage/);
  assert.match(guide, /schemaVersion: 2/);
  assert.match(guide, /no tools, MCP servers, Skills, web search or writes/i);

  // The certification disclaimer appears everywhere the audit is described.
  for (const name of ['README.md', 'USER-GUIDE.md', 'FAQ.md', 'DATA-HANDLING.md', 'SECURITY.md', 'TROUBLESHOOTING.md'])
    assert.match(read(`products/shot2code/${name}`), /not\s+\*{0,2}a\s+WCAG|not\s+WCAG\s+certification|NOT\s+a\s+WCAG/i,
      `${name}: describes the audit without disclaiming WCAG conformance`);
  for (const name of ['README.md', 'USER-GUIDE.md', 'FAQ.md', 'DATA-HANDLING.md', 'SECURITY.md'])
    assert.doesNotMatch(read(`products/shot2code/${name}`), /WCAG[- ](?:AA|AAA|2\.[12])\s*(?:compliant|conformant|certified)/i,
      `${name}: claims WCAG conformance`);
});

test('the shot2code guides describe the native menu and its shared commands', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  assert.match(guide, /^## The menu bar$/m);
  for (const menu of ['File', 'Edit', 'View', 'Window', 'Help'])
    assert.match(guide, new RegExp(`\\*\\*${menu}\\*\\*`), `USER-GUIDE.md: the ${menu} menu is not documented`);
  assert.match(guide, /driving exactly the same commands as the keyboard/i);
  assert.match(guide, /\*\*disabled\*\* until one is open/);
  // The one new accelerator is documented alongside the rest.
  assert.match(guide, /`Ctrl\+Alt\+C` \| Show the Chat panel/);
});

test('the shot2code 0.4.0 changelog entry matches the landed behaviour', () => {
  const changelog = read('products/shot2code/CHANGELOG.md');
  const entry = changelog.match(/## \[0\.4\.0\] — 2026-09-20([\s\S]*?)\n## \[0\.3\.3\]/);
  assert.ok(entry, 'CHANGELOG.md has no 0.4.0 entry dated 2026-09-20');
  const notes = entry[1];
  for (const claim of [
    /No Copilot subscription/i,
    /sdk-byok\/<provider>\/<base model>/,
    /\*\*never\*\* used as a fallback/,
    /`localhost` may run without a credential/,
    /\*\*stdio\*\*, \*\*HTTP\*\* or \*\*SSE\*\*/,
    /Up to \*\*8\*\*/,
    /\*\*enabled\*\* \*and\* explicitly\s+marked \*\*trusted\*\*/,
    /\*\*Read-only by default\.\*\*/,
    /argument vector, never through a shell/,
    /\*\*two to four real widths\*\*/,
    /\*\*1440\*\*, \*\*768\*\* and\s+\*\*390\*\*/,
    /\*\*320\*\* to \*\*1920\*\*/,
    /\*\*It is not sent for you\*\*/,
    /marked stale/,
    /\*\*File\*\*, \*\*Edit\*\*, \*\*View\*\*, \*\*Window\*\* and\s+\*\*Help\*\*/,
    /never block a direct generation/,
    /no Gemini BYOK/i,
    /not a WCAG conformance assessment/
  ]) assert.match(notes, claim, `the 0.4.0 entry does not state ${claim}`);

  // The release adds capability; it must not claim things the build does not do.
  assert.doesNotMatch(notes, /code[- ]signed(?! )|now signed|signing certificate/i);
  assert.doesNotMatch(notes, /\btelemetry\b(?![^.]*\bno\b)/i);
});

test('the shot2code 0.4.0 entry states the provider reliability behaviour', () => {
  const changelog = read('products/shot2code/CHANGELOG.md');
  const entry = changelog.match(/## \[0\.4\.0\] \u2014 2026-09-20([\s\S]*?)\n## \[0\.3\.3\]/);
  assert.ok(entry, 'CHANGELOG.md has no 0.4.0 entry dated 2026-09-20');
  const notes = entry[1];
  for (const claim of [
    // In-app sign-in, delegated and tokenless.
    /Sign in with GitHub/,
    /\*\*official\*\* GitHub Copilot CLI web flow/,
    /never receives, stores or sees the token/i,
    /fixed argument vector/i,
    /origin-guarded/i,
    // Live checks and what they cost.
    /one deliberately tiny request/i,
    /16 tokens/,
    /may use a small amount of quota|use a little quota/i,
    /account endpoint, so\s+it starts no prediction/i,
    // Every actionable category the UI can report.
    /\*\*Out of\s+credit\*\*/,
    /\*\*Key\s+rejected\*\*/,
    /\*\*Rate limited\*\*/,
    /\*\*Access denied\*\*/,
    /\*\*Model unavailable\*\*/,
    /\*\*Configuration problem\*\*/,
    /\*\*Could not reach the provider\*\*/,
    // Generic endpoint support and the derived wire API.
    /any endpoint\s+that speaks the OpenAI wire format|any endpoint that speaks the OpenAI\s+wire format/i,
    /\*\*Automatic\*\* is the default/,
    /\*\*Chat Completions\*\*/,
    /\*\*Responses\*\*/,
    // Endpoint models: discovery, manual fallback, identity, bounds.
    /`\/models`/,
    /typed by hand|is typed by hand/i,
    /up to \*\*128\*\* characters/,
    /sdk-byok\/<provider>\/custom\/<model>/,
    /No reasoning effort is sent for it/i,
    /image input and tool calling/i,
    // The key-borrowing guard and masking.
    /only ever used with the server's[\s\S]{0,4}own[\s\S]{0,4}endpoint/i,
    /Every API key field is masked/i,
    // Screenshot preview recovery.
    /Check again/,
    /bundled browser could not start/i
  ]) assert.match(notes, claim, `the 0.4.0 entry does not state ${claim}`);

  // Azure and Anthropic are preserved, not replaced by the generic mode.
  assert.match(notes, /\*\*Azure\s+OpenAI\*\*/);
  assert.match(notes, /\*\*Anthropic\*\*/);
  // Capability is never inferred from a model listing.
  assert.match(notes, /Neither the\s+connection check nor the endpoint's model list can tell you which models\s+qualify/i);
});

test('the shot2code guides document signing in, testing a provider and endpoint models', () => {
  const guide = read('products/shot2code/USER-GUIDE.md');
  const faq = read('products/shot2code/FAQ.md');
  const trouble = read('products/shot2code/TROUBLESHOOTING.md');

  // The sign-in button, and the promise that matters about it.
  assert.match(guide, /Sign in with\s+GitHub/);
  assert.match(guide, /\*\*shot2code never receives or saves your token\*\*/);
  assert.match(guide, /official/i);
  // The terminal ladder survives beside it.
  assert.match(guide, /gh auth login/);
  assert.match(guide, /paste it into Settings/i);

  // Connection checks: cost, isolation and every reported outcome.
  assert.match(guide, /Connection checks/);
  assert.match(guide, /one deliberately tiny\s+request/i);
  assert.match(guide, /Testing Gemini never puts your\s+OpenAI key on the wire/i);
  for (const outcome of ['Out of credit', 'Key rejected', 'Rate limited',
    'Access denied', 'Model unavailable', 'Configuration problem'])
    assert.ok(guide.includes(outcome), `the user guide does not report "${outcome}"`);

  // Endpoint models: both routes, the bound, and the capability caveat.
  assert.match(guide, /Endpoint model/);
  assert.match(guide, /`\/models`/);
  assert.match(guide, /Type the id yourself/i);
  assert.match(guide, /up to \*\*128\*\*/);
  assert.match(guide, /never which of those models can read images or call tools/i);
  assert.match(guide, /sdk-byok\/<provider>\/custom\/<model>/);

  // Automatic wire API, both directions.
  assert.match(guide, /\*\*Automatic\*\* is the default/);
  assert.match(guide, /Chat Completions/);
  assert.match(guide, /Responses/);

  // Azure and Anthropic keep their own route.
  assert.match(guide, /Azure OpenAI/);
  assert.match(guide, /deployment name/i);

  // The FAQ answers the money question honestly.
  assert.match(faq, /Does it cost anything\?/i);
  assert.match(faq, /not free/i);
  assert.match(faq, /Out of credit/);

  // Troubleshooting covers recovery, including the packaged app.
  assert.match(trouble, /Check again/);
  assert.match(trouble, /nothing needs installing/i);
  assert.match(trouble, /chromium-headless-shell/);
});

test('the shot2code security and data documents state the provider-check guards', () => {
  const security = read('products/shot2code/SECURITY.md');
  const data = read('products/shot2code/DATA-HANDLING.md');

  // Sign-in is delegated and guarded, and the guard is described accurately:
  // reading status is deliberately not guarded.
  assert.match(security, /fixed argument vector/i);
  assert.match(security, /(never|rather than)\s+through a shell/i);
  assert.match(security, /origin-guarded/i);
  assert.match(security, /`null` origin/);
  assert.match(security, /Reading the sign-in\s+status is not guarded/i);
  assert.match(security, /never receives the token/i);

  // The server's key is not lent to a caller-supplied URL.
  assert.match(security, /only ever used with the server's[\s\S]{0,4}own[\s\S]{0,4}endpoint/i);

  // The live check is listed as a real network destination, unlike validation.
  assert.match(data, /Connection checks/);
  assert.match(data, /16 tokens/);
  assert.match(data, /only the credential for the provider being tested/i);
  assert.match(data, /`\/models` route/);
  assert.match(data, /never sees the token/i);

  // Validation still contacts nothing, and the distinction is explicit.
  assert.match(data, /No endpoint is called, no MCP server is started/i);
});

test('the shot2code page describes BYOK, MCP, Review and the menu', () => {
  const copy = visibleText(shot2code);
  // BYOK: what it reaches, what it needs, and what it does not touch.
  assert.match(copy, /Copilot SDK BYOK/);
  assert.match(copy, /No Copilot subscription is required/i);
  for (const provider of ['OpenAI-compatible', 'Azure OpenAI', 'Anthropic'])
    assert.ok(copy.includes(provider), `the product page does not name the BYOK provider ${provider}`);
  assert.match(copy, /its own API key or bearer token/i);
  assert.match(copy, /never borrowed for it/i);
  assert.match(copy, /only an OpenAI-compatible endpoint on localhost may run without one/i);
  assert.match(copy, /no Gemini equivalent/i);
  // The placeholder form survives HTML-escaping, so match either rendering.
  assert.match(copy, /sdk-byok\/(?:<|&lt;)provider(?:>|&gt;)\/(?:<|&lt;)model(?:>|&gt;)/);
  assert.match(copy, /a native pick always runs on its native provider/i);
  assert.match(copy, /never blocks a direct generation/i);

  // MCP: the gates, the shell promise, the transport rule and the scope.
  assert.match(copy, /enabled and explicitly trusted|enabled and trusted/i);
  assert.match(copy, /read-only until (?:you|write)/i);
  assert.match(copy, /argument vector rather than through a shell/i);
  assert.match(copy, /https:\/\/ unless it is on localhost/i);
  assert.match(copy, /stdio, HTTP or SSE/i);
  assert.match(copy, /never sees them/i);

  // Review: real widths, the defaults, the range, and the honest limit.
  assert.match(copy, /two to four (?:real|actual) widths/i);
  for (const width of ['1440', '768', '390', '320', '1920'])
    assert.ok(copy.includes(width), `the product page does not name the Review width ${width}`);
  assert.match(copy, /horizontal overflow/i);
  assert.match(copy, /not (?:a WCAG conformance assessment|WCAG certification)/i);

  // The menu, and that it cannot drift from the keyboard.
  for (const menu of ['File', 'Edit', 'View', 'Window', 'Help'])
    assert.ok(copy.includes(menu), `the product page does not name the ${menu} menu`);
  assert.match(copy, /same commands as the keyboard/i);

  // Structured data stays inside what the build actually does.
  const featureList = JSON.parse(shot2code.match(/<script type="application\/ld\+json" id="structured-data">([\s\S]*?)<\/script>/)[1]).featureList.join(' ');
  assert.match(featureList, /Copilot SDK BYOK/);
  assert.match(featureList, /requiring no Copilot subscription/i);
  assert.match(featureList, /not (?:a WCAG conformance assessment|WCAG certification)/i);
  assert.doesNotMatch(featureList, /code[- ]signed|telemetry|cloud|hosted service|sync/i);
});

test('release-history copy names the canonical repository and the mirrored assets', () => {
  const releasing = read('products/shot2code/RELEASING.md');
  const plain = releasing.replace(/[*`]/g, '').replace(/\s+/g, ' ');
  assert.match(plain, /The complete release history is kept in \*{0,2}both\*{0,2} repositories/);
  assert.match(plain, /Canonical\./, 'RELEASING.md: the source repository is not identified as canonical');
  assert.match(plain, /feed electron-updater reads/);
  assert.match(plain, /mirrors the same build, with every file that release carries/);
  assert.match(plain, /public cards deliberately do not do is offer them as downloads/);
  assert.match(plain, /Nothing is pruned/);
  // Both repositories are named, so a reader can find the other half of the history.
  assert.match(releasing, /github\.com\/ArasaniRohithReddy\/shot2code\/releases/);
  assert.match(releasing, /github\.com\/ArasaniRohithReddy\/app-releases\/releases/);

  const releases = read('docs/shot2code/releases/index.html');
  const copy = visibleText(releases);
  assert.match(copy, /mirrors every shot2code release published in this hub/);
  assert.match(copy, /each card shows only what that release actually carries/);
  assert.match(copy, /not every build shipped all four formats/);
  assert.match(copy, /never offered as one of the download choices/);
  assert.match(copy, /canonical history, tagged vX\.Y\.Z and used as the updater feed/);
  // The loader itself stays generic: kinds are classified, not enumerated per release in markup.
  assert.match(releases, /function kindOf\(name\)/);
  // Every version on this page comes from the snapshot or the API. The copy may name the two
  // historical boundaries that never move — where checksums began and where the changelog starts —
  // but never the current build, which the next release would leave stale.
  const published = releaseData.normalize(JSON.parse(read('docs/shot2code/releases/releases.json')), 'shot2code-v');
  const newest = releaseData.latestStable(published).tag_name.replace('shot2code-v', '');
  assert.doesNotMatch(withoutArtwork(releases), new RegExp(`\\bv?${newest.replace(/\./g, '\\.')}\\b`),
    'the releases page hard-codes the current published version');
  for (const named of copy.match(/\bv?\d+\.\d+\.\d+\b/g) ?? [])
    assert.ok(['0.3.0', '0.3.1'].includes(named), `the releases page copy names ${named}`);
  // Those boundaries have to be true of the snapshot the page actually renders.
  const checksummed = published.filter(r => r.assets.some(a => /sha256sums/i.test(a.name)));
  assert.equal(
    checksummed.map(r => r.tag_name.replace('shot2code-v', '')).sort(compareVersions)[0], '0.3.1',
    'checksums no longer start at the version the page claims'
  );
  assert.ok(published.length > checksummed.length, 'every release has checksums, so the caveat is wrong');
});

test('the next shot2code screenshot capture has a versionless, secrets-safe contract', () => {
  const releasing = read('products/shot2code/RELEASING.md');
  const section = releasing.match(/## Final screenshot capture contract([\s\S]*?)\n## After publishing/);
  assert.ok(section, 'RELEASING.md has no final screenshot capture contract');
  const plan = section[1];
  const captures = [
    ['input-upload.png', '1426 × 893'],
    ['input-url.png', '1426 × 893'],
    ['input-text.png', '1426 × 893'],
    ['input-import.png', '1426 × 893'],
    ['input-figma.png', '1426 × 893'],
    ['input-github.png', '1426 × 893'],
    ['input-stitch.png', '1426 × 893'],
    ['url-design-inspection.png', '1426 × 893'],
    ['github-imported-project.png', '1426 × 893'],
    ['import-storybook.png', '1426 × 893'],
    ['review-workspace-og-light.png', '1920 × 1008'],
    ['mcp-menu-light.png', '1440 × 900'],
    ['byok-settings-dark.png', '1440 × 900'],
    ['ollama-settings-light.png', '1440 × 900'],
    ['page-reader-settings-dark.png', '1440 × 900'],
    ['iconify-settings-light.png', '1440 × 900'],
    ['chat-tools-light.png', '1440 × 900'],
    ['full-history-light.png', '1440 × 900'],
    ['history-expanded-light.png', '1440 × 900'],
    ['review-workspace-tablet.png', '900 × 1024']
  ];
  for (const [filename, dimensions] of captures) {
    assert.ok(plan.includes('`' + filename + '`'), `${filename} is not named`);
    assert.ok(plan.includes(dimensions), `${filename}: ${dimensions} is not specified`);
  }
  for (const requirement of [
    /device scale factor: \*\*1\*\*/i,
    /no real provider account or key/i,
    /connection[\s\S]{0,80}switched off/i,
    /Demo component library/i,
    /disabled and untrusted/i,
    /no live credential is permitted/i,
    /`object-fit: contain`/i,
    /Never switch[^.]+`cover`/i,
    /Point `og:image` at `review-workspace-og-light\.png`/i
  ]) assert.match(plan, requirement);
  assert.doesNotMatch(plan, /\bv?\d+\.\d+\.\d+\b/,
    'the future screenshot contract hard-codes a release version');
});

test('the shot2code page describes model choice, History and the installer safeguard', () => {
  const copy = visibleText(shot2code);
  // Every code provider the app can select models for is named in copy a reader actually sees.
  for (const provider of ['GitHub Copilot', 'OpenAI', 'Anthropic', 'Google Gemini'])
    assert.ok(copy.includes(provider), `shot2code page: ${provider} is missing from the model-selection copy`);
  assert.match(copy, /Settings → Models/);
  assert.match(copy, /one option per selected model/);
  assert.match(copy, /tick nothing and the choice stays automatic/i);
  assert.match(copy, /deprecated models stay hidden/i);
  // History, not Versions, and the centred preview.
  assert.match(copy, /Ctrl\+1–4 switch Preview, Code, Chat and History/);
  assert.ok(!/\bVersions\b/.test(copy), 'shot2code page: the retired "Versions" label is still used');
  assert.match(copy, /centred in a neutral frame|centred instead of pinned/);
  // The installer-level safeguard, stated as what it does rather than as a version number.
  assert.match(copy, /installer now stops the installed backend itself/);
  assert.match(copy, /matching processes by path under resources\\backend\s*, never by name/);
  assert.match(copy, /again by the installer itself/);
});

test('the shot2code page advertises fast startup, resizable panes, Help and zoom', () => {
  const copy = visibleText(shot2code);
  // Startup, stated as behaviour a reader can check rather than as a benchmark.
  assert.match(copy, /Only the core routes have to be ready/);
  assert.match(copy, /load on first use/);
  assert.match(copy, /run in the background/);
  assert.match(copy, /gives up after 90 seconds/);
  // Resizable panes, including the promise that a width is not project data.
  assert.match(copy, /drag the divider between Chat and the preview/i);
  assert.match(copy, /file tree and the editor/);
  assert.match(copy, /never (?:creates or changes|touch(?:es)? a project's versions|creates a version)/i);
  assert.match(copy, /Home and End jump to the limits|Home.*End.*limits/);
  // Help and the log action.
  assert.match(copy, /Help centre/);
  for (const section of ['Get started', 'Guides', 'Support'])
    assert.ok(copy.includes(section), `the product page does not name the Help section "${section}"`);
  assert.match(copy, /opens the backend log folder/);
  // Zoom, with its real bounds.
  assert.match(copy, /Ctrl\+= and Ctrl\+- zoom in fixed steps between 50% and 300%/);
  assert.match(copy, /Ctrl\+0/);
  // The claims stay tied to behaviour, never to the build that introduced them.
  const newest = releaseData.latestStable(
    releaseData.normalize(JSON.parse(read('docs/shot2code/releases/releases.json')), 'shot2code-v')
  ).tag_name.replace('shot2code-v', '');
  assert.doesNotMatch(withoutArtwork(shot2code), new RegExp(`\\bv?${newest.replace(/\./g, '\\.')}\\b`),
    'the product page names the current published version');
  // Structured data describes the same capabilities the copy does.
  const features = JSON.parse(shot2code.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]).featureList;
  assert.ok(features.some(f => /Resizable chat and file-explorer panes/.test(f)), 'featureList omits resizable panes');
  assert.ok(features.some(f => /Help centre/.test(f)), 'featureList omits the Help centre');
});

test('the shot2code page states the platform, the provider requirement and the signing status', () => {
  assert.match(shot2code, /Windows 10\/11 · x64/);
  assert.match(shot2code, /not code-signed/);
  assert.match(shot2code, /SmartScreen|Windows protected your PC/);
  assert.match(shot2code, /GitHub Copilot/);
  assert.match(shot2code, /Gemini, Anthropic, OpenAI/);
  assert.match(shot2code, /SQLite|%LOCALAPPDATA%\\shot2code/);
  assert.match(shot2code, /Twelve output stacks/);
  assert.match(shot2code, /opaque-origin sandbox/);
  assert.match(shot2code, /Ctrl\+\/|Ctrl\+Alt/);
  assert.match(shot2code, /Restart &amp; install|Restart & install/);
  assert.match(shot2code, /SHA256SUMS/);
  // Twelve stacks, listed rather than claimed.
  assert.equal([...shot2code.matchAll(/<li><span class="tick"/g)].length, 12);
  // No borrowed claims from the other product on the hub.
  assert.doesNotMatch(shot2code, /Authenticode|deterministic (verdict|checks)|threat model/i);
});

test('no page hard-codes a release version that the release feed should supply', () => {
  // A published build can be superseded at any time; a version baked into markup cannot follow it.
  // The portal and the shot2code page resolve every version they show. (The Threat Model Reviewer
  // page still carries its published version statically — pre-existing, and left alone here.)
  for (const name of ['docs/index.html', 'docs/shot2code/index.html']) {
    const html = read(name);
    assert.doesNotMatch(withoutArtwork(html), /\bv?\d+\.\d+\.\d+\b/, `${name}: a version is hard-coded into the page`);
  }
  const structured = JSON.parse(shot2code.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
  assert.equal(structured.softwareVersion, undefined, 'shot2code: structured data declares a static version');
  assert.doesNotMatch(structured.downloadUrl, /\d+\.\d+\.\d+/, 'shot2code: structured data pins a download');
  // Both version chips and the verification command are filled in from the resolved release.
  assert.match(shot2code, /id="version-chip">latest</);
  assert.match(shot2code, /id="version-chip-2">latest</);
  assert.match(shot2code, /id="verify-command">Get-FileHash \.\\shot2code-&lt;version&gt;-x64\.exe/);
  assert.match(shot2code, /id="structured-data"/);
  assert.match(shot2code, /data\.softwareVersion = version/);
});

test('shot2code screenshots are published with the page', () => {
  const images = [...shot2code.matchAll(/<img src="(img\/[^"]+)"/g)].map(match => match[1]);
  const expected = [
    'img/input-upload.png', 'img/input-url.png', 'img/input-text.png',
    'img/input-import.png', 'img/input-figma.png', 'img/input-github.png',
    'img/input-stitch.png', 'img/url-design-inspection.png',
    'img/github-imported-project.png', 'img/import-storybook.png',
    'img/review-workspace-og-light.png',
    'img/mcp-menu-light.png', 'img/byok-settings-dark.png',
    'img/ollama-settings-light.png', 'img/page-reader-settings-dark.png',
    'img/iconify-settings-light.png', 'img/chat-tools-light.png',
    'img/full-history-light.png', 'img/history-expanded-light.png',
    'img/review-workspace-tablet.png'
  ];
  assert.deepEqual([...new Set(images)].sort(), expected.sort());
  for (const image of new Set(images)) assert.ok(exists(`docs/shot2code/${image}`), image);
  for (const match of shot2code.matchAll(/<img[^>]*>/g)) assert.match(match[0], /alt="[^"]{25,}"/);
});

test('shot2code screenshot markup matches the files and the alternative text describes them', () => {
  // Declared intrinsic sizes reserve layout space before the image decodes, so a replaced
  // screenshot with different dimensions silently reintroduces a layout shift. The alternative
  // text names those dimensions too, so both are checked against the file on disk.
  const tags = [...shot2code.matchAll(/<img[^>]*src="(img\/[^"]+)"[^>]*>/g)];
  assert.equal(tags.length, 21,
    'the hero, seven tabs, three input outcomes and ten workspace screenshots must be present');
  for (const [tag, src] of tags) {
    const png = fs.readFileSync(path.join(root, 'docs/shot2code', src));
    assert.equal(png.readUInt32BE(12), 0x49484452, `${src}: not a PNG`);
    const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
    assert.equal(Number(tag.match(/ width="(\d+)"/)[1]), width, `${src}: declared width does not match the file`);
    assert.equal(Number(tag.match(/ height="(\d+)"/)[1]), height, `${src}: declared height does not match the file`);
    const alt = tag.match(/alt="([^"]+)"/)[1];
    const claimed = alt.match(/(\d+) by (\d+)/);
    assert.ok(claimed, `${src}: the alternative text does not say what size the screenshot is`);
    assert.deepEqual([Number(claimed[1]), Number(claimed[2])], [width, height], `${src}: the alternative text names the wrong size`);
    // The screenshots were retaken for the current build: they must describe it, not the old one.
    assert.doesNotMatch(alt, /\bVersions\b/, `${src}: the alternative text still says "Versions"`);
  }
  assert.equal(new Set(tags.map(([, src]) => src)).size, 20,
    'only the Review lead may be reused between hero and gallery');
  // Between them the screenshots have to document every input and the key
  // project/settings surfaces.
  const alts = tags.map(([tag]) => tag.match(/alt="([^"]+)"/)[1]).join(' ');
  for (const subject of [
    /Upload tab/, /URL tab/, /Text tab/, /Import tab/, /Figma tab/,
    /GitHub tab/, /Stitch tab/, /DESIGN\.md/, /Review workspace/,
    /Built Storybook/, /MCP Servers/, /Copilot SDK BYOK/, /local Ollama preset/,
    /bounded page reading/, /Iconify design add-on/, /Tools available to this Chat/,
    /Full history/, /project History/
  ])
    assert.match(alts, subject, `the screenshots do not describe ${subject}`);

  const frames = [...shot2code.matchAll(/<a class="shot-frame ([^"]+)"[^>]*>\s*<img/g)]
    .map(match => match[1]);
  assert.deepEqual(frames, [
    'shot-frame--og',
    ...Array(10).fill('shot-frame--detail'),
    'shot-frame--og',
    'shot-frame--detail', 'shot-frame--detail', 'shot-frame--compact',
    ...Array(6).fill('shot-frame--detail')
  ], 'the hero, input atlas and workspace gallery do not use their intended aspect wrappers');
  assert.match(shot2code, /\.shot-frame img\s*\{[^}]*object-fit:\s*contain;/s);
  assert.doesNotMatch(shot2code, /\.shot-frame img\s*\{[^}]*object-fit:\s*cover;/s);
  assert.match(shot2code, /\.shot-frame--og\s*\{\s*aspect-ratio:\s*40\s*\/\s*21;/);
  assert.match(shot2code, /\.shot-frame--16x9\s*\{\s*aspect-ratio:\s*16\s*\/\s*9;/);
  assert.match(shot2code, /\.shot-frame--detail\s*\{\s*aspect-ratio:\s*16\s*\/\s*10;/);
  assert.match(shot2code, /\.shot-frame--portrait\s*\{\s*aspect-ratio:\s*3\s*\/\s*4;/);
  assert.match(shot2code, /\.shot-frame--compact\s*\{\s*aspect-ratio:\s*225\s*\/\s*256;/);

  const inputSection = shot2code.match(/<section id="inputs"[\s\S]*?<\/section>/)?.[0] || '';
  const inputFigures = [...inputSection.matchAll(/<figure class="shot[^"]*"[\s\S]*?<\/figure>/g)]
    .map(match => match[0]);
  assert.equal(inputFigures.length, 10);
  for (const figure of inputFigures) {
    assert.match(figure, /<figcaption>[\s\S]+<\/figcaption>/,
      'an input screenshot has no explanatory caption');
    assert.match(figure, /aria-label="[^"]+ at \d+ by \d+"/,
      'an input screenshot link does not name its source dimensions');
  }

  const screenSection = shot2code.match(/<section id="screens"[\s\S]*?<\/section>/)?.[0] || '';
  const screenFigures = [...screenSection.matchAll(/<figure class="shot[^"]*"[\s\S]*?<\/figure>/g)]
    .map(match => match[0]);
  assert.equal(screenFigures.length, 10);
  for (const figure of screenFigures) {
    assert.match(figure, /<figcaption><strong>[^<]+ · \d+×\d+\.<\/strong>[^<]+<\/figcaption>/,
      'a gallery caption does not have a stable title and accurate dimensions');
    assert.match(figure, /aria-label="[^"]+ at \d+ by \d+"/,
      'a full-resolution gallery link does not name its source dimensions');
  }
});

test('shot2code Open Graph dimensions and alternative text match the source PNG', () => {
  const source = shot2code.match(/<meta property="og:image" content="[^"]+\/shot2code\/(img\/[^"]+)"/)?.[1];
  assert.ok(source, 'shot2code og:image does not point at a product image');
  const png = fs.readFileSync(path.join(root, 'docs/shot2code', source));
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  assert.equal(Number(shot2code.match(/<meta property="og:image:width" content="(\d+)"/)?.[1]), width);
  assert.equal(Number(shot2code.match(/<meta property="og:image:height" content="(\d+)"/)?.[1]), height);
  assert.match(shot2code, /<meta property="og:image:alt" content="[^"]{40,}"/);
  assert.match(shot2code, new RegExp(
    `<img src="${source.replace(/\./g, '\\.')}" width="${width}" height="${height}"`),
  'the Open Graph source is not also published with matching intrinsic dimensions');
});

test('the hub portal and README present every product', () => {
  const portal = read('docs/index.html');
  const readme = read('README.md');
  for (const entry of products) {
    assert.match(portal, new RegExp(`href="\\./${entry.name}/"`), `portal: ${entry.name}`);
    assert.match(readme, new RegExp(`products/${entry.name}/INSTALL\\.md`), `README: ${entry.name}`);
  }
  // The hub is not a single-product site any more, so its shared copy must not speak for one app.
  assert.doesNotMatch(portal, /Start with Threat Model Reviewer/);
  const jsonLd = JSON.parse(portal.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(jsonLd.hasPart.map(part => part.name), ['Threat Model Reviewer', 'shot2code', 'GuruDrona']);
});

test('portal cards are real products with the same header structure and concise summaries', () => {
  const portal = read('docs/index.html');
  assert.equal([...portal.matchAll(/<article class="app-card live"/g)].length, products.length);
  assert.doesNotMatch(portal, /app-card soon|More apps on the way/);
  assert.match(portal, /class="catalog-note"[\s\S]*releases\.atom/);
  for (const entry of products) {
    const card = portal.match(new RegExp(`<article[^>]*data-product="${entry.name}"[^>]*>([\\s\\S]*?)<\\/article>`))?.[1];
    assert.ok(card, entry.name);
    assert.match(card, /class="app-top"[\s\S]*class="app-icon"[\s\S]*class="app-heading"[\s\S]*class="app-title"/);
    assert.match(card, /class="app-heading"[\s\S]*class="status available"/);
    assert.match(card, /class="app-foot"[\s\S]*class="app-release"/);
    const description = visibleText(card.match(/<p class="desc">([\s\S]*?)<\/p>/)[1]);
    assert.ok(description.split(/\s+/).length <= 40, `${entry.name}: card summary became a feature inventory`);
  }
});

test('shared portal guidance makes product-specific requirements and policy boundaries explicit', () => {
  const portal = read('docs/index.html');
  const band = visibleText(portal.match(/<section class="band"[\s\S]*?<\/section>/)[0]);
  assert.match(band, /Requirements and policies vary by app and release/);
  assert.doesNotMatch(band, /Threat Model Reviewer|shot2code|Windows 10|Windows 11|self-contained|No runtime to install|no product analytics/i);
  for (const subject of ['Signing', 'Platform', 'Install', 'Privacy', 'Support', 'License'])
    assert.ok(band.includes(subject), subject);
  assert.match(band, /files, screenshots and logs/);
  assert.match(band, /credentials or private business data/);
  assert.doesNotMatch(visibleText(portal), /release assets are MIT-licensed|every release here looks like/i);
  assert.match(portal, /href="#apps">Apps &amp; guides/);
  assert.doesNotMatch(read('README.md'), /releases\/latest|documentation and release assets.*provided under/i);
  assert.match(read('README.md'), /MSI \(recommended\)/);
  assert.match(read('README.md'), /skill.*needs that CLI bundle/);
});

test('shared support is multi-app, privacy-safe and does not promise a universal updater or private source', () => {
  const support = read('SUPPORT.md');
  assert.match(support, /shared support policy/);
  assert.match(support, /## Choose your app/);
  for (const name of ['Threat Model Reviewer', 'shot2code']) assert.ok(support.includes(name));
  assert.match(support, /Operating system, build and architecture/);
  assert.match(support, /files, screenshots|Files, screenshots/);
  assert.match(support, /customer or business data/);
  assert.doesNotMatch(support, /Thank you for using \*\*Threat Model Reviewer|two-click operation|application source is maintained privately|no external code contributions/i);
  assert.match(support, /source and contribution policy vary by app/);
  assert.match(read('.github/ISSUE_TEMPLATE/bug_report.yml'), /label: Operating system and architecture/);
  for (const name of ['bug_report.yml', 'feature_request.yml']) {
    const form = read(`.github/ISSUE_TEMPLATE/${name}`);
    assert.match(form, /synthetic/i);
    assert.match(form, /business data|business information/i);
  }
});

test('issue templates cover every product', () => {
  for (const template of ['bug_report.yml', 'feature_request.yml']) {
    const text = read(`.github/ISSUE_TEMPLATE/${template}`);
    for (const entry of products.map(p => p.name === 'shot2code' ? 'shot2code' : 'Threat Model Reviewer'))
      assert.match(text, new RegExp(`- ${entry}`), `${template}: ${entry}`);
  }
  const bug = read('.github/ISSUE_TEMPLATE/bug_report.yml');
  // The secret warning must stay at least as strong while covering more than threat models.
  assert.match(bug, /no API keys or tokens/i);
  assert.match(bug, /threat.model/i);
  assert.match(bug, /- Installer \(MSI\)/);
  assert.match(bug, /NSIS \.exe/);
});

test('all published pages contain exactly one valid structured-data block and social image', () => {
  for (const name of pages) {
    const html = read(name);
    const blocks = [...html.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    assert.equal(blocks.length, 1, name);
    assert.equal(JSON.parse(blocks[0][1])['@context'], 'https://schema.org');
    assert.equal([...html.matchAll(/property="og:image"/g)].length, 1, name);
    assert.match(html, /<link rel="canonical" href="https:\/\/arasanirohithreddy\.github\.io\/app-releases\/[^"]*" \/>/, name);
  }
});

test('current copy distinguishes signing, private reports and released command surfaces', () => {
  const portal = read(pages[0]);
  const releases = read('docs/threat-model-reviewer/releases/index.html');
  assert.doesNotMatch(releases, /All packages are self-contained and Authenticode-signed/i);
  assert.match(releases, /separate skill needs the CLI/);
  assert.doesNotMatch(portal, /vulnerability reports all go to this public/i);
  assert.match(portal, /security\/advisories\/new">Report vulnerabilities privately/);
  for (const name of [...pages, 'README.md'])
    assert.doesNotMatch(read(name), /ThreatModelReviewer\.Cli\.exe\s+(?:fleet|mcp)\b/i, name);
});

test('software metadata uses the resolved release and static downloads remain product scoped', () => {
  const metadata = JSON.parse(product.match(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
  assert.equal(metadata.softwareVersion, undefined, 'Static metadata must not pin a superseded release');
  const resilient = products.find(entry => entry.name === 'threat-model-reviewer').fallback;
  assert.equal(metadata.downloadUrl, resilient);
  assert.doesNotMatch(metadata.downloadUrl, /\/releases\/tag\//);
  assert.match(product, /application\.softwareVersion = rel\.tag_name\.slice\(ReleaseData\.PREFIX\.length\)/);
  assert.match(product, /application\.downloadUrl = byKind\.msi \? byKind\.msi\.browser_download_url/);
  assert.doesNotMatch(product, /id="version-chip(?:-2)?"[^>]*>v\d+\.\d+\.\d+</);
  for (const match of product.matchAll(/<a[^>]+(?:id="hero-download"|data-dl="[^"]+")[^>]+href="([^"]+)"/g))
    assert.equal(match[1], resilient.replace(/&/g, '&amp;'));
});

test('page metadata, local assets and mapped public documentation links resolve', () => {
  const base = 'https://arasanirohithreddy.github.io/app-releases/';
  const github = 'https://github.com/ArasaniRohithReddy/app-releases/blob/main/';
  for (const name of pages) {
    const html = read(name);
    const url = base + name.slice('docs/'.length).replace(/index\.html$/, '');
    assert.ok(html.includes(`<link rel="canonical" href="${url}"`), name);
    assert.ok(html.includes(`<meta property="og:url" content="${url}"`), name);
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, match => match.startsWith('<script src=') ? match : '');
    for (const [, attribute, href] of markup.matchAll(/(href|src|content)="([^"]+)"/g)) {
      if (attribute === 'content' && !/^https?:/.test(href)) continue;
      if (!/^(?:https?:|\.{0,2}\/|#|img\/|samples\/)/.test(href)) continue;
      const link = new URL(href, url);
      let local;
      if (link.href.startsWith(github)) local = decodeURIComponent(link.pathname.slice('/ArasaniRohithReddy/app-releases/blob/main/'.length));
      else if (link.origin === new URL(base).origin && link.pathname.startsWith('/app-releases/')) {
        local = 'docs/' + decodeURIComponent(link.pathname.slice('/app-releases/'.length));
        if (local.endsWith('/')) local += 'index.html';
      }
      if (!local) continue;
      assert.ok(fs.existsSync(path.join(root, local)), `${name}: missing ${href}`);
      if (link.hash && local.endsWith('.html'))
        assert.ok(read(local).includes(`id="${decodeURIComponent(link.hash.slice(1))}"`), `${name}: missing anchor ${href}`);
      if (link.hash && local.endsWith('.md')) {
        const headings = [...read(local).matchAll(/^#{1,6}\s+(.+)$/gm)].map(m =>
          m[1].trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-'));
        assert.ok(headings.includes(decodeURIComponent(link.hash.slice(1))), `${name}: missing guide anchor ${href}`);
      }
    }
  }
  const png = fs.readFileSync(path.join(root, 'docs/img/social-card.png'));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  for (const [, href] of read('README.md').matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(href)) continue;
    assert.ok(fs.existsSync(path.join(root, href.split('#')[0])), `README.md: missing ${href}`);
  }
});

test('all snapshot packages classify without conflating desktop, CLI or skill ZIPs', () => {
  assert.deepEqual(releaseData.normalize(snapshot), snapshot);
  const before = JSON.stringify(snapshot);
  for (const release of snapshot)
    for (const asset of release.assets) assert.ok(releaseData.kindOf(asset.name), asset.name);
  const kinds = stable.assets.map(a => releaseData.kindOf(a.name)).sort();
  const expected = ['cer', 'cli', 'msi', 'msix', 'portable', 'setup', 'skill'];
  if (compareVersions(stable.tag_name.slice(releaseData.PREFIX.length), '2.6.0') >= 0)
    expected.push('checksums', 'provenance');
  assert.deepEqual(kinds, expected.sort());
  assert.equal(releaseData.kindOf('ThreatModelReviewer-v2.6.0-release.json'), 'provenance');
  assert.equal(releaseData.kindOf('ThreatModelReviewer-v2.6.0-SHA256SUMS.txt'), 'checksums');
  assert.equal(releaseData.kindOf('unknown-client.zip'), null);
  assert.equal(releaseData.kindOf('unknown-tool.exe'), null);
  assert.equal(releaseData.kindOf('unrelated-release.json'), null);
  assert.equal(releaseData.kindOf('other-product-v2.6.0-SHA256SUMS.txt'), null);
  assert.equal(releaseData.kindOf(null), null);
  assert.equal(JSON.stringify(snapshot), before, 'Classification must not mutate the generated snapshot');
});

test('malformed, draft and other-product data cannot become a stable download', () => {
  for (const json of [null, {}, [], [null], [{ ...stable, tag_name: 42 }], [{ ...stable, assets: {} }],
    [{ ...stable, draft: true }], [{ ...stable, prerelease: 'false' }], [{ ...stable, published_at: 'invalid' }],
    [{ ...stable, tag_name: 'other-app-v9.9.9' }], [{ ...stable, assets: [{ ...stable.assets[0], browser_download_url: 'javascript:void(0)' }] }]]) {
    assert.throws(() => releaseData.normalize(json), /release/i);
  }
  const preview = { ...stable, tag_name: releaseData.PREFIX + '9.9.9-preview', prerelease: true, published_at: '2099-01-01T00:00:00Z', assets: [] };
  const rels = releaseData.normalize([null, preview, ...snapshot]);
  assert.ok(rels.includes(preview), 'Pre-releases remain in the history');
  assert.equal(releaseData.latestStable(rels).tag_name, stable.tag_name);
  assert.equal(releaseData.latestStable([preview]), undefined);
});

test('a partial refresh keeps every saved release, asset and historical note', () => {
  const before = JSON.stringify(snapshot);
  const refresh = { ...stable, body_html: '', assets: [{ ...stable.assets[0], download_count: 123 }] };
  const merged = releaseData.merge(snapshot, [refresh]);
  assert.equal(merged.length, snapshot.length);
  assert.equal(merged.flatMap(r => r.assets).length, snapshot.flatMap(r => r.assets).length);
  assert.equal(merged[0].assets[0].download_count, 123);
  for (const saved of snapshot) {
    const current = merged.find(r => r.tag_name === saved.tag_name);
    assert.equal(current.body_html, saved.body_html, saved.tag_name);
    assert.deepEqual(current.assets.map(a => a.browser_download_url).sort(), saved.assets.map(a => a.browser_download_url).sort());
  }
  assert.equal(JSON.stringify(snapshot), before);
});

const response = (json, options = {}) => new Response(JSON.stringify(json), options);

test('loader renders the snapshot first and follows live pagination without losing history', async () => {
  const calls = [], sources = [];
  const extra = { ...stable, tag_name: releaseData.PREFIX + '9.9.9-preview', prerelease: true, assets: [] };
  const next = 'https://api.github.com/repos/ArasaniRohithReddy/app-releases/releases?per_page=100&page=2';
  const result = await releaseData.load('/snapshot', (rels, source) => sources.push([source, rels.length]), assert.fail, {
    fetch: async url => {
      calls.push(url);
      if (url === '/snapshot') return response(snapshot);
      if (url === next) return response([extra]);
      return response([stable], { headers: { link: `<${next}>; rel="next"` } });
    }
  });
  assert.equal(calls.length, 3);
  assert.deepEqual(sources, [['snapshot', snapshot.length], ['live', snapshot.length + 1]]);
  assert.equal(result.flatMap(r => r.assets).length, snapshot.flatMap(r => r.assets).length);
});

test('403, unavailable, malformed or empty live data leaves the same-origin snapshot usable', async () => {
  const failures = [
    () => response({}, { status: 403 }), () => response({}, { status: 503 }),
    () => { throw new Error('Offline'); }, () => new Response('not JSON'),
    () => response({ message: 'unexpected shape' }), () => response([]), () => response([null])
  ];
  for (const fail of failures) {
    const sources = [];
    const result = await releaseData.load('/snapshot', (_, source) => sources.push(source), assert.fail, {
      fetch: async url => url === '/snapshot' ? response(snapshot) : fail()
    });
    assert.deepEqual(result, snapshot);
    assert.deepEqual(sources, ['snapshot']);
  }
});

test('invalid snapshots recover through live data, or produce a terminal GitHub fallback', async () => {
  for (const invalid of [[], {}, null, [null]]) {
    const sources = [];
    const recovered = await releaseData.load('/snapshot', (_, source) => sources.push(source), assert.fail, {
      fetch: async url => response(url === '/snapshot' ? invalid : snapshot)
    });
    assert.deepEqual(recovered, snapshot);
    assert.deepEqual(sources, ['live']);
    const errors = [];
    assert.deepEqual(await releaseData.load('/snapshot', assert.fail, error => errors.push(error), {
      fetch: async () => response(invalid)
    }), []);
    assert.equal(errors.length, 1);
  }
});

test('stalled requests time out and invalid pagination never follows a different origin', async () => {
  let aborted = 0, error;
  await releaseData.load('/snapshot', assert.fail, e => error = e, {
    timeout: 1,
    fetch: (_, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => { aborted++; reject(new Error('Request timed out')); }, { once: true });
    })
  });
  assert.equal(aborted, 2);
  assert.match(error.message, /timed out/);
  const calls = [];
  const result = await releaseData.load('/snapshot', () => {}, assert.fail, {
    fetch: async url => {
      calls.push(url);
      return response(url === '/snapshot' ? snapshot : [stable], {
        headers: { link: '<https://example.invalid/releases?page=2>; rel="next"' }
      });
    }
  });
  assert.equal(calls.length, 2);
  assert.deepEqual(result, snapshot);
});

test('snapshot generation consumes all API pages without changing the existing schema or history', () => {
  const otherProducts = Array.from({ length: 100 }, (_, i) => ({ tag_name: `other-app-v1.0.${i}`, draft: false }));
  const api = snapshot.map(r => ({ ...r, draft: false, author: { login: 'not-part-of-the-snapshot' } }));
  const before = JSON.stringify(snapshot);
  assert.deepEqual(buildSnapshot(snapshot, [otherProducts, api]), snapshot);
  assert.deepEqual(buildSnapshot([], [otherProducts, api]), snapshot, 'Product releases on page two must not be missed');
  assert.equal(JSON.stringify(snapshot), before, 'The saved fixture must not be mutated');
});

test('snapshot generation preserves absent releases, assets and notes during partial refreshes', () => {
  const partial = { ...stable, body_html: '', body: 'Ignored raw API body', assets: [{ ...stable.assets[0], download_count: 123 }] };
  const result = buildSnapshot(snapshot, [[partial]]);
  assert.equal(result.length, snapshot.length);
  assert.equal(result.flatMap(r => r.assets).length, snapshot.flatMap(r => r.assets).length);
  for (const old of snapshot) {
    const saved = result.find(r => r.tag_name === old.tag_name);
    assert.equal(saved.body_html, old.body_html, old.tag_name);
    assert.deepEqual(saved.assets.map(a => a.browser_download_url), old.assets.map(a => a.browser_download_url));
    assert.equal(Object.hasOwn(saved, 'body'), false);
  }
  assert.equal(result.find(r => r.tag_name === stable.tag_name).assets[0].download_count, 123);
});

test('snapshot generation rejects malformed or empty API data instead of replacing saved history', () => {
  for (const pages of [null, {}, [], [null], [{}], [[]], [[null]], snapshot,
    [[{ ...stable, assets: {} }]], [[{ ...stable, body_html: undefined }]],
    [[{ ...stable, assets: [{ ...stable.assets[0], download_count: -1 }] }]]])
    assert.throws(() => buildSnapshot(snapshot, pages));
  assert.throws(() => buildSnapshot([null], [[stable]]));
});

test('snapshot CLI updates valid candidates and leaves an existing file intact on bad input', () => {
  const evidence = path.join(root, 'test-results');
  fs.mkdirSync(evidence, { recursive: true });
  const temporary = fs.mkdtempSync(path.join(evidence, 'snapshot-test-'));
  const file = path.join(temporary, 'releases.json');
  const original = JSON.stringify(snapshot) + '\n';
  try {
    fs.writeFileSync(file, original);
    const script = path.join(root, 'scripts/update-release-snapshot.js');
    const bad = spawnSync(process.execPath, [script, file], { input: '[[]]', encoding: 'utf8' });
    assert.equal(bad.status, 1);
    assert.equal(fs.readFileSync(file, 'utf8'), original);
    const good = spawnSync(process.execPath, [script, file], { input: JSON.stringify([snapshot]), encoding: 'utf8' });
    assert.equal(good.status, 0, good.stderr);
    assert.equal(fs.readFileSync(file, 'utf8'), original);
    const update = [[{ ...stable, assets: [{ ...stable.assets[0], download_count: 123 }] }]];
    const changed = spawnSync(process.execPath, [script, file], { input: JSON.stringify(update), encoding: 'utf8' });
    assert.equal(changed.status, 0, changed.stderr);
    assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), buildSnapshot(snapshot, update));
    assert.equal(fs.existsSync(file + '.tmp'), false);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('Pages deployment consumes only its successful check job and SHA-specific artifact', () => {
  const workflow = read('.github/workflows/site-checks.yml');
  const deploy = workflow.split('\n  deploy:')[1];
  assert.ok(deploy, 'Deployment must be part of the validation workflow');
  assert.match(workflow, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(workflow, /persist-credentials: false/);
  const checks = workflow.indexOf('- run: npm test');
  const archive = workflow.indexOf('git archive "${GITHUB_SHA}:docs"');
  const upload = workflow.indexOf('uses: actions/upload-pages-artifact@v3');
  assert.ok(checks >= 0 && checks < archive && archive < upload, 'Check the committed tree before archiving/uploading it');
  assert.match(workflow, /git status --porcelain --untracked-files=all --ignored -- docs/);
  assert.match(workflow, /name: github-pages-\$\{\{ github\.sha \}\}/);
  assert.match(deploy, /needs: check/);
  assert.match(deploy, /needs\.check\.result == 'success'/);
  assert.match(deploy, /artifact_name: github-pages-\$\{\{ github\.sha \}\}/);
  assert.match(deploy, /"\$main_sha" != "\$GITHUB_SHA"/);
  assert.ok(deploy.indexOf('"$main_sha" != "$GITHUB_SHA"') < deploy.indexOf('uses: actions/deploy-pages@v4'));
  assert.doesNotMatch(workflow, /workflow_run:|pull_request_target:|continue-on-error:/);
});

test('Pages deploy is opt-in, main-only and cannot silently enable legacy Pages', () => {
  const workflow = read('.github/workflows/site-checks.yml');
  const deploy = workflow.split('\n  deploy:')[1];
  for (const guard of [
    "github.repository == 'ArasaniRohithReddy/app-releases'",
    "github.ref == 'refs/heads/main'",
    "github.event_name != 'pull_request'",
    "vars.PAGES_DEPLOY_ENABLED == 'true'"
  ]) assert.equal(workflow.split(guard).length - 1, 3, `Stage, upload and deploy must all enforce: ${guard}`);
  assert.match(deploy, /pages: write/);
  assert.match(deploy, /id-token: write/);
  assert.match(deploy, /name: github-pages/);
  assert.match(deploy, /"\$build_type" != "workflow"/);
  assert.match(deploy, /enablement: false/);
  assert.doesNotMatch(workflow.split('\n  deploy:')[0], /pages: write|id-token: write/);
  assert.match(workflow, /push:\s+branches: \[main\]\s+workflow_dispatch:/);
});

test('snapshot workflow validates before push and explicitly dispatches checks even on no change', () => {
  const workflow = read('.github/workflows/update-releases-snapshot.yml');
  assert.match(workflow, /--paginate --slurp/);
  assert.match(workflow, /node scripts\/update-release-snapshot\.js/);
  assert.match(workflow, /actions: write/);
  assert.match(workflow, /ref: \$\{\{ github\.event\.repository\.default_branch \}\}/);
  assert.doesNotMatch(workflow, /\[skip ci\]|\[ci skip\]|git add -A|git push[^\n]*--force|git pull[^\n]*--rebase/i);
  const commit = workflow.indexOf('git commit -m');
  const validate = workflow.indexOf('run: npm test');
  const push = workflow.indexOf('git push origin');
  const dispatch = workflow.indexOf('gh workflow run site-checks.yml');
  assert.ok(commit >= 0 && commit < validate && validate < push && push < dispatch);
  const dispatchStep = workflow.slice(workflow.indexOf('- name: Dispatch same-SHA'));
  assert.doesNotMatch(dispatchStep, /\n\s+if:/, 'No-change refreshes must retry a previously missed dispatch');
  assert.match(dispatchStep, /--ref "\$\{\{ github\.event\.repository\.default_branch \}\}"/);
});

test('quota-blocked Pages migration retains legacy publication and has an explicit configuration rollback', () => {
  const plan = read('scripts/PAGES-DEPLOYMENT.md');
  const plain = plan.replace(/[*`]/g, '').replace(/\s+/g, ' ');
  assert.match(plain, /Keep Pages at build_type: legacy, source main:\/docs/);
  assert.match(plain, /PAGES_DEPLOY_ENABLED=false/);
  assert.match(plain, /before updating the publishing branch.*does not require an Actions artifact upload/);
  assert.match(plain, /GitHub Releases uploads are unaffected.*not proof/);
  assert.match(plain, /A successful upload is not a successful Pages deployment/);
  assert.match(plain, /does not implement or run an upload-only probe/);
  assert.doesNotMatch(plain, /Prefer changing the Pages source before merging|Keep Pages workflow-backed/);
  const rollback = plan.split('## Explicit rollback to the prior Pages configuration')[1];
  assert.ok(rollback, 'A source-only Actions rollback cannot recover from an artifact-quota blocker');
  const state = JSON.parse(rollback.match(/```json\s+([\s\S]*?)```/)[1]);
  assert.deepEqual(state, {
    build_type: 'legacy', source: { branch: 'main', path: '/docs' },
    https_enforced: true, cname: null
  });
  assert.match(plain, /restore Deploy from a branch.*main.*\/docs/);
  assert.match(plain, /Restoring the configuration does not pin the prior deployed SHA/);
  assert.match(plain, /ungated legacy publisher/);
  assert.match(plain, /No cleanup job, retention shortening of existing artifacts, or deletion/);
  assert.doesNotMatch(read('.github/workflows/update-releases-snapshot.yml'),
    /uses:\s*actions\/(?:upload(?:-pages)?-artifact|deploy-pages)@/,
    'The pre-push snapshot safeguard must not depend on artifact upload');
});
