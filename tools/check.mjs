// Optional browser checks. No part of this file is loaded by the website.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// The override supports temporary QA installations outside the checkout.
const require = createRequire(process.env.COMPANION_QA_PACKAGES || import.meta.url);
const { chromium } = require('playwright');
const axe = require('axe-core');
const { HtmlValidate } = require('html-validate');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const banner = 'This website accompanies a web scraping guide. Example pages are provided for educational purposes.';
const mount = '/preview-subdirectory/';
const validator = new HtmlValidate({ extends: ['html-validate:recommended'] });
const pages = [];
const titles = new Set();
const exampleHeadingStyles = new Set();
const dogBreedRows = [
  ['Golden Retriever', '55–75', 'Long, double', 'United Kingdom'],
  ['Labrador Retriever', '55–80', 'Short, double', 'Canada'],
  ['Beagle (larger variety)', '20–30', 'Short, smooth', 'United Kingdom'],
  ['Border Collie', '30–55', 'Rough or smooth', 'United Kingdom'],
  ['Siberian Husky', '35–60', 'Thick, double', 'Russia'],
  ['Dachshund (standard)', '16–32', 'Smooth, long or wirehaired', 'Germany'],
  ['Pug', '14–18', 'Short, smooth', 'China'],
  ['Boxer', '50–80', 'Short, smooth', 'Germany'],
  ['Australian Cattle Dog', '35–50', 'Short, double', 'Australia'],
  ['Dalmatian', '45–70', 'Short, smooth', 'Croatia'],
];

async function findPages(directory) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    if (item.name.startsWith('.') || ['node_modules', 'tools'].includes(item.name)) continue;
    const path = join(directory, item.name);
    if (item.isDirectory()) await findPages(path);
    else if (item.name.endsWith('.html')) pages.push(path);
  }
}
await findPages(root);
assert.equal(pages.length, 10, 'Expected a homepage, a complete index and eight standalone example pages');
// Optional relative filenames keep content-only revisions scoped to changed pages.
const requestedPages = process.argv.slice(2).map(file => resolve(root, file));
for (const file of requestedPages) assert(pages.includes(file), `Unknown HTML page: ${file}`);
const selectedPages = requestedPages.length ? requestedPages : pages;

// Serve under a prefix to catch accidental root-relative paths before hosting.
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    assert(pathname.startsWith(mount));
    const relative = pathname.slice(mount.length) || 'index.html';
    assert(!relative.split('/').some(part => part.startsWith('.') || part === 'tools' || part === 'node_modules'));
    const path = resolve(root, relative);
    assert(path.startsWith(root + sep));
    const content = await readFile(path);
    const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' }[extname(path)] || 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}${mount}`;
let browser;
const warnings = [];
const output = process.env.COMPANION_QA_OUTPUT;
if (output) await mkdir(output, { recursive: true });

async function capture(page, relative, state) {
  if (!output) return;
  const name = relative.replace(/[^a-zA-Z0-9-]/g, '-');
  await page.screenshot({ path: join(output, `${name}-${state}.png`), fullPage: true });
}

async function focusedName(page) {
  return page.locator(':focus').evaluate(element => {
    const labelledBy = element.getAttribute('aria-labelledby');
    const label = labelledBy?.split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ');
    return (element.getAttribute('aria-label') || label || element.textContent).trim().replace(/\s+/g, ' ');
  });
}

async function checkLayout(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
    clipped: [...document.querySelectorAll('h1, h2, h3, p, a, th, td, caption')].filter(element => {
      const style = getComputedStyle(element);
      return ['hidden', 'clip'].includes(style.overflowY) && element.scrollHeight > element.clientHeight + 1;
    }).map(element => element.textContent.trim()),
  }));
  assert(dimensions.document <= dimensions.viewport + 1, `${label}: horizontal page overflow`);
  assert.deepEqual(dimensions.clipped, [], `${label}: clipped text`);
}

try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const file of selectedPages) {
    const relative = file.slice(root.length + 1).split(sep).join('/');
    const url = new URL(relative, base).href;
    const source = await readFile(file, 'utf8');
    assert(source.includes(banner), `${relative}: missing original-HTML educational banner`);
    const validation = await validator.validateString(source, file);
    assert(validation.valid, JSON.stringify(validation.results, null, 2));
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    page.on('requestfailed', request => errors.push(request.url()));
    await page.goto(url);
    const title = await page.title();
    assert(!titles.has(title), `${relative}: duplicate title`);
    titles.add(title);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('main').count(), 1);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    const match = relative.match(/^examples\/example-(\d+)\.html$/);
    const number = match ? Number(match[1]) : null;
    const chapter = number ? (number <= 3 ? 'IMPORTHTML' : 'IMPORTXML') : null;
    const isIndex = relative === 'all-examples.html';
    assert(number || isIndex || relative === 'index.html', `Unexpected page ${relative}`);
    const homeLink = page.getByRole('navigation', { name: 'Site', exact: true }).getByRole('link', { name: 'Home', exact: true });
    assert.equal(await homeLink.count(), 1);
    assert.equal((await homeLink.textContent()).trim(), '');
    assert.equal(await homeLink.locator('svg').getAttribute('aria-hidden'), 'true');
    assert.equal(await homeLink.getAttribute('aria-current'), relative === 'index.html' ? 'page' : null);
    const chapters = page.getByRole('navigation', { name: 'Chapters', exact: true });
    assert.deepEqual(await chapters.getByRole('link').allTextContents(), ['IMPORTHTML', 'IMPORTXML']);
    for (const [label, first] of [['IMPORTHTML', 1], ['IMPORTXML', 4]]) {
      const link = chapters.getByRole('link', { name: label, exact: true });
      assert.equal(await link.getAttribute('aria-current'), label === chapter ? 'true' : null);
      const href = await link.getAttribute('href');
      assert(new URL(href, url).pathname.endsWith(`/examples/example-${first}.html`));
    }
    if (number) {
      assert.equal(await page.locator('h1').innerText(), `Example ${number}`);
      if (number === 1) {
        assert.equal(await page.locator('table').count(), 1);
        assert.equal(await page.locator('main h2').innerText(), 'Dog breeds.');
        assert.equal(await page.locator('caption').count(), 0);
        assert.equal(await page.getByRole('table', { name: 'Dog breeds.', exact: true }).count(), 1);
        assert(await page.locator('table').evaluate(element => element.previousElementSibling.tagName === 'H2' && element.getAttribute('aria-labelledby') === element.previousElementSibling.id));
        assert.equal(await page.locator('table tr').count(), 11);
        assert.equal(await page.locator('thead tr').count(), 1);
        assert.equal(await page.locator('tbody tr').count(), 10);
        assert.deepEqual(await page.locator('thead th[scope="col"]').allTextContents(), ['Dog breed', 'Typical weight range (lbs)', 'Coat type', 'Country of origin']);
        assert.equal(await page.locator('tbody th[scope="row"]').count(), 10);
        assert.equal(await page.locator('tbody td').count(), 30);
        assert.equal(await page.locator('table [colspan], table [rowspan], table table, th *, td *').count(), 0);
        const rows = await page.locator('tbody tr').evaluateAll(elements => elements.map(row => [...row.children].map(cell => cell.textContent)));
        assert.deepEqual(rows, dogBreedRows);
        assert(await page.locator('table tr').evaluateAll(rows => rows.every(row => row.children.length === 4)));
        assert.equal(await page.getByRole('region', { name: 'Dog breeds.', exact: true }).getAttribute('tabindex'), '0');
      } else if (number === 2) {
        assert.equal(await page.locator('main ul').count(), 1);
        assert.equal(await page.locator('main ul > li').count(), 10);
        assert.equal(await page.locator('main table, main ul ul, main ul ol').count(), 0);
        assert.deepEqual(await page.locator('main ul > li').allTextContents(), ['Golden Retriever', 'Labrador Retriever', 'Beagle', 'Border Collie', 'Siberian Husky', 'Dachshund', 'Pug', 'Boxer', 'Australian Cattle Dog', 'Dalmatian']);
      } else if (number === 3) {
        assert.equal(await page.locator('main table').count(), 3);
        assert.equal(await page.locator('.breed-panel > h2').count(), 6);
        assert.equal(await page.locator('.breed-panel caption').count(), 0);
        for (const table of await page.locator('.breed-panel table').all()) {
          assert(await table.evaluate(element => element.previousElementSibling.tagName === 'H2' && element.getAttribute('aria-labelledby') === element.previousElementSibling.id));
          assert.equal(await table.getAttribute('aria-label'), null);
        }
        const headingStyles = await page.locator('.breed-panel > h2').evaluateAll(elements => elements.map(element => {
          const style = getComputedStyle(element);
          return [style.fontFamily, style.fontSize, style.fontWeight, style.lineHeight, style.marginTop, style.marginBottom, style.textAlign].join('|');
        }));
        assert.equal(new Set(headingStyles).size, 1);

        assert.equal(await page.locator('main ul').count(), 3);
        for (const table of await page.locator('main table').all()) {
          assert.equal(await table.locator('thead tr').count(), 1);
          assert.equal(await table.locator('thead th[scope="col"]').count(), 2);
          assert.equal(await table.locator('tbody tr').count(), 5);
          assert.equal(await table.locator('tbody th[scope="row"]').count(), 5);
        }
        for (const list of await page.locator('main ul').all()) assert.equal(await list.locator('li').count(), 5);
        const sourceOrder = await page.locator('.breed-panel').evaluateAll(elements => elements.map(element => element.className.split(' ')[1]));
        assert.deepEqual(sourceOrder, ['cats-list', 'horses-table', 'dogs-list', 'cats-table', 'horses-list', 'dogs-table']);
        const visualOrder = await page.locator('.breed-panel').evaluateAll(elements => elements.slice().sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(element=>element.className.split(' ')[1]));
        assert.deepEqual(visualOrder, ['dogs-table', 'dogs-list', 'cats-table', 'cats-list', 'horses-table', 'horses-list']);
        assert.equal(await page.locator('.breed-panel a, .breed-panel [tabindex]').count(), 0);
      } else if (number === 4) {
        assert.deepEqual(await page.locator('main h2').allTextContents(), ['Dogs', 'Cats', 'Horses']);
        assert.deepEqual(await page.locator('main h3').allTextContents(), ['Nutrition and feeding', 'Exercise and enrichment', 'Grooming and coat care', 'Indoor and outdoor environments', 'Play and stimulation', 'Social behavior', 'Pasture and grazing', 'Stable management', 'Exercise and training']);
        assert.equal(await page.locator('main p').count(), 9);
        assert(await page.locator('main h3').evaluateAll(elements => elements.every(element => element.nextElementSibling.tagName === 'P')));
      } else if (number === 5) {
        assert.deepEqual(await page.locator('main h2').allTextContents(), ['Dogs', 'Cats', 'Horses']);
        assert.equal(await page.locator('main p').count(), 9);
        assert.deepEqual(await page.locator('main a').evaluateAll(elements => elements.map(element => [element.textContent, element.getAttribute('href')])), [
          ['American Kennel Club', 'https://www.akc.org/'],
          ['The Kennel Club', 'https://www.thekennelclub.org.uk/'],
          ['Dogs Trust', 'https://www.dogstrust.org.uk/'],
          ['International Cat Care', 'https://icatcare.org/'],
          ["Cat Fanciers' Association", 'https://cfa.org/'],
          ['Cats Protection', 'https://www.cats.org.uk/'],
          ['American Quarter Horse Association', 'https://www.aqha.com/'],
          ['British Horse Society', 'https://www.bhs.org.uk/'],
          ['World Horse Welfare', 'https://www.worldhorsewelfare.org/'],
        ]);
        assert.equal(await page.locator('main a *').count(), 0);
      } else if (number === 6) {
        assert.deepEqual(await page.locator('main h2').allTextContents(), ['Dogs', 'Cats', 'Horses']);
        assert.deepEqual(await page.locator('.breed-profile h3').allTextContents(), ['Golden Retriever', 'Border Collie', 'Maine Coon', 'Siamese', 'Arabian', 'Thoroughbred']);
        assert.equal(await page.locator('article.breed-profile').count(), 6);
        assert.equal(await page.locator('main p').count(), 18);
        for (const profile of await page.locator('.breed-profile').all()) {
          assert.deepEqual(await profile.locator(':scope > p').evaluateAll(elements => elements.map(element => element.className)), ['description', 'origin', 'coat']);
        }
      } else if (number === 7) {
        assert.equal(await page.locator('main img').count(), 9);
        const sources = await page.locator('main img').evaluateAll(elements => elements.map(element => element.getAttribute('src')));
        assert.equal(new Set(sources).size, 9);
        for (const [id, names] of Object.entries({ dogs: ['Golden Retriever', 'Dalmatian', 'Siberian Husky'], cats: ['Siamese', 'Maine Coon', 'Persian'], horses: ['Arabian', 'Appaloosa', 'Friesian'] })) {
          const section = page.locator(`main section#${id}`);
          assert.equal(await section.locator(':scope > h2').innerText(), id[0].toUpperCase() + id.slice(1));
          assert.equal(await section.locator(':scope > figure > img').count(), 3);
          assert.deepEqual(await section.locator('figcaption').allTextContents(), names);
          assert.deepEqual(await section.locator('img').evaluateAll(elements => elements.map(element => element.alt)), names.map(name => `Placeholder for ${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name} photograph`));
          assert(await section.locator('img').evaluateAll(elements => elements.every(element => element.complete && element.naturalWidth > 0)));
        }
      } else if (number === 8) {
        assert.equal(await page.locator('main table, main ul, main ol').count(), 0);
        assert.equal(await page.locator('#rescue-directory > div.rescue-record').count(), 8);
        const records = await page.locator('.rescue-record').evaluateAll(elements => elements.map(element => [...element.querySelectorAll('.organization-name, .animal-type, .location, .animals-in-care')].map(field => field.textContent.trim())));
        assert.deepEqual(records, [
          ['Willow Creek Dog Rescue', 'Dogs', 'Alderbrook', '24'],
          ['Oak Valley Cat Sanctuary', 'Cats', 'Westfield', '38'],
          ['Silver Meadow Horse Rescue', 'Horses', 'Pine Ridge', '12'],
          ['Maple Lane Dog Haven', 'Dogs', 'Brookhaven', '17'],
          ['Fernwood Cat Rescue', 'Cats', 'Northwood', '29'],
          ['Cedar Hill Equine Sanctuary', 'Horses', 'Millbrook', '8'],
          ['Bluebell Animal Rescue', 'Dogs and cats', 'Rosewood', '42'],
          ['Evergreen Animal Sanctuary', 'Dogs, cats and horses', 'Greenfield', '31'],
        ]);
        for (const record of await page.locator('.rescue-record').all()) {
          assert.equal(await record.getAttribute('role'), 'group');
          assert.equal(await record.getAttribute('aria-labelledby'), await record.locator('.organization-name').getAttribute('id'));
          assert.deepEqual(await record.locator(':scope > div > span').allTextContents(), ['Animal type:', 'Location:', 'Animals in care:']);
          assert(await record.evaluate(element => element.tagName === 'DIV' && element.children.length === 4 && [...element.children].every(child => child.tagName === 'DIV') && [...element.children].slice(1).every(child => child.children.length === 2 && child.children[0].tagName === 'SPAN' && child.children[1].tagName === 'DIV')));
        }
      }
      const examples = page.getByRole('navigation', { name: `${chapter} examples`, exact: true });
      const start = number <= 3 ? 1 : 4;
      assert.deepEqual(await examples.getByRole('link').allTextContents(), Array.from({ length: number <= 3 ? 3 : 5 }, (_, i) => `Example ${start + i}`));
      assert.equal(await examples.locator('[aria-current="page"]').innerText(), `Example ${number}`);
      assert.equal(await examples.locator('[aria-current="page"]').count(), 1);
    } else if (isIndex) {
      assert.equal(await page.locator('nav').count(), 2);
      assert.equal(await page.locator('h1').innerText(), 'All examples');
      assert.deepEqual(await page.locator('main a').allTextContents(), Array.from({ length: 8 }, (_, i) => `Example ${i + 1}`));
      assert.deepEqual(await page.locator('main h2').allTextContents(), ['IMPORTHTML', 'IMPORTXML']);
    } else {
      assert.equal(await page.locator('nav').count(), 2);
      assert.equal(await page.locator('.guide-placeholder').innerText(), 'this guide');
      assert.equal(await page.getByRole('link', { name: 'this guide', exact: true }).count(), 0);
    }

    if ([1, 2, 3].includes(number)) {
      for (const style of await page.locator('main h2').evaluateAll(elements => elements.map(element => {
        const s = getComputedStyle(element);
        return [s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, s.marginTop, s.marginBottom, s.textAlign].join('|');
      }))) exampleHeadingStyles.add(style);
    }

    const indexLink = page.getByRole('contentinfo').getByRole('link', { name: 'All examples', exact: true });
    assert.equal(await indexLink.count(), 1);
    assert.equal(await indexLink.getAttribute('aria-current'), isIndex ? 'page' : null);
    assert(new URL(await indexLink.getAttribute('href'), url).pathname.endsWith('/all-examples.html'));

    if (output) {
      const session = await page.context().newCDPSession(page);
      const tree = await session.send('Accessibility.getFullAXTree');
      await writeFile(join(output, `${relative.replace(/[^a-zA-Z0-9-]/g, '-')}-accessibility-tree.json`), JSON.stringify(tree, null, 2));
      await session.detach();
    }

    // Verify destinations and dependencies without assuming a production origin.
    for (const [tag, target] of await page.locator('a[href], link[href], img[src], script[src]').evaluateAll(elements => elements.map(element => [element.tagName, element.getAttribute('href') || element.getAttribute('src')]))) {
      // Supplied resource-directory links are checked structurally, never fetched.
      if (tag === 'A' && /^https:\/\//.test(target)) continue;
      assert(!target.startsWith('/') && !/^https?:/.test(target), `${relative}: non-relative resource ${target}`);
      const destination = new URL(target, url);
      const response = await page.request.get(destination.href);
      assert(response.ok(), `${relative}: broken destination ${target}`);
      if (destination.hash) {
        const html = await response.text();
        const id = decodeURIComponent(destination.hash.slice(1));
        assert(html.includes(`id="${id}"`), `${relative}: missing fragment ${target}`);
      }
    }

    await page.addScriptTag({ content: axe.source });
    const audit = await page.evaluate(async () => axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    }));
    assert.equal(audit.violations.length, 0, JSON.stringify(audit.violations, null, 2));
    warnings.push(...audit.incomplete.map(item => `${relative}: ${item.id}`));

    // Genuine keyboard events, including skip-link activation and native anchors.
    await page.reload();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').textContent(), 'Skip to main content');
    const skip = await page.locator(':focus').boundingBox();
    assert(skip.y >= 0 && skip.width >= 44 && skip.height >= 44);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'main-content');
    assert.equal(await page.locator(':focus').evaluate(element => getComputedStyle(element).outlineStyle), 'solid');
    // A reload at #main-content can restore focus to main. Start a fresh
    // document so the sequence measures entry from the browser, not restoration.
    await page.goto('about:blank');
    await page.goto(url);
    const expectedOrder = ['Skip to main content', 'Home', 'IMPORTHTML', 'IMPORTXML'];
    if (number) {
      const start = number <= 3 ? 1 : 4;
      expectedOrder.push(...Array.from({ length: number <= 3 ? 3 : 5 }, (_, index) => `Example ${start + index}`));
    } else if (isIndex) expectedOrder.push(...Array.from({ length: 8 }, (_, index) => `Example ${index + 1}`));
    else expectedOrder.push('Click here to begin');
    if (number === 1) expectedOrder.push('Dog breeds.');
    if (number === 5) expectedOrder.push(...await page.locator('main a').allTextContents());
    expectedOrder.push('All examples');
    const order = [];
    for (let index = 0; index < expectedOrder.length; index++) {
      await page.keyboard.press('Tab');
      const focused = page.locator(':focus');
      order.push(await focusedName(page));
      assert.equal(await focused.evaluate(element => getComputedStyle(element).outlineStyle), 'solid');
      const bounds = await focused.boundingBox();
      // Resource links embedded in sentences use the WCAG inline-target exception.
      const isInlineLink = await focused.evaluate(element => element.matches('main p a'));
      if (!isInlineLink) assert(bounds.width >= 44 && bounds.height >= 44, 'Standalone link target below 44px');
    }
    assert.deepEqual(order, expectedOrder);
    for (const name of expectedOrder.slice(0, -1).reverse()) {
      await page.keyboard.press('Shift+Tab');
      const focused = page.locator(':focus');
      assert.equal(await focusedName(page), name);
    }

    await page.goto('about:blank');
    await page.goto(url);
    for (const width of [1440, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await checkLayout(page, `${relative} at ${width}px`);
      await capture(page, relative, `${width}px`);
    }
    if (number === 1) {
      const scrollRegion = page.getByRole('region', { name: 'Dog breeds.', exact: true });
      assert(await scrollRegion.evaluate(element => element.scrollWidth > element.clientWidth));
      await scrollRegion.focus();
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => document.querySelector('.table-scroll').scrollLeft > 0);
      assert.equal(await focusedName(page), 'Dog breeds.');
      await page.keyboard.press('Tab');
      assert.equal(await focusedName(page), 'All examples');
      await page.reload();
    }
    // Text enlargement is distinct from browser zoom; all tokens use rem units.
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await checkLayout(page, `${relative}: 200% text at 320px`);
    await capture(page, relative, '200-percent-text');
    await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }' });
    await checkLayout(page, `${relative}: WCAG text spacing plus enlarged text`);
    await capture(page, relative, 'text-spacing');
    await page.reload();
    for (const preferences of [{ forcedColors: 'active' }, { reducedMotion: 'reduce' }]) {
      await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference', ...preferences });
      await checkLayout(page, `${relative}: ${JSON.stringify(preferences)}`);
      await capture(page, relative, Object.keys(preferences)[0]);
    }
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
    await page.addScriptTag({ content: axe.source });
    const mobileAudit = await page.evaluate(async () => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
    assert.equal(mobileAudit.violations.length, 0, JSON.stringify(mobileAudit.violations, null, 2));
    warnings.push(...mobileAudit.incomplete.map(item => `${relative} mobile: ${item.id}`));
    assert.deepEqual(errors, [], `${relative}: console/network errors`);
    const noScript = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    const staticPage = await noScript.newPage();
    await staticPage.goto(url);
    assert.equal(await staticPage.locator('main').innerText(), await page.locator('main').innerText());
    await staticPage.getByRole('contentinfo').getByRole('link', { name: 'All examples', exact: true }).click();
    assert.equal(await staticPage.locator('h1').innerText(), 'All examples');
    assert.equal(await staticPage.locator('main a').count(), 8);
    await staticPage.locator('main').getByRole('link', { name: 'Example 8', exact: true }).click();
    assert.equal(await staticPage.locator('h1').innerText(), 'Example 8');
    await staticPage.getByRole('link', { name: 'Home', exact: true }).click();
    assert.equal(await staticPage.locator('h1').innerText(), 'Welcome to the web scraping tutorial');
    if (relative === 'index.html') {
      await staticPage.getByRole('link', { name: 'Click here to begin', exact: true }).click();
      assert.equal(await staticPage.locator('h1').innerText(), 'Example 1');
    }
    await noScript.close();
    await page.close();
    console.log(`PASS ${relative}: HTML, axe (${audit.passes.length} passed rules), links, keyboard, 4 viewport widths, text size/spacing, preference emulation, no-JS and subdirectory hosting`);
  }

  if (exampleHeadingStyles.size) assert.equal(exampleHeadingStyles.size, 1, 'Examples 1–3 must share the default H2 style');

  // Explicit token pairs, including secondary text and interactive states.
  const css = await readFile(join(root, 'assets/css/styles.css'), 'utf8');
  const tokens = Object.fromEntries([...css.matchAll(/--(color-[\w-]+): (#[\da-f]{6});/g)].map(match => [match[1], match[2]]));
  function luminance(hex) {
    const channels = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  }
  for (const foreground of ['color-ink', 'color-muted', 'color-accent', 'color-accent-hover']) {
    for (const background of ['color-paper', 'color-surface', 'color-tint']) {
      const values = [luminance(tokens[foreground]), luminance(tokens[background])].sort((a, b) => b - a);
      const ratio = (values[0] + 0.05) / (values[1] + 0.05);
      assert(ratio >= 4.5, `${foreground}/${background}: text contrast ${ratio}`);
      console.log(`Contrast ${foreground}/${background}: ${ratio.toFixed(2)}:1`);
    }
  }
  for (const background of ['color-paper', 'color-surface', 'color-tint']) {
    const ratio = (luminance(tokens[background]) + 0.05) / (luminance(tokens['color-control-border']) + 0.05);
    assert(ratio >= 3, `Control boundary contrast: ${ratio}`);
    console.log(`Control border/${background}: ${ratio.toFixed(2)}:1`);
  }
  console.log(`Axe items requiring manual review: ${warnings.length ? warnings.join(', ') : 'none'}`);
  console.log('Automated checks passed. Continue with the manual checklist in ACCESSIBILITY.md.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
