# Web scraping guide companion

A minimal companion website for an external guide to Google Sheets’ **IMPORTHTML** and **IMPORTXML** functions. The homepage leads to eight standalone example pages. Example 1 contains the supplied dog breed table; Example 2 presents the same information as one native unordered list; Example 3 contains three independently reordered tables and three lists; Examples 4–8 retain “Example content forthcoming.” Additional content and HTML requirements will be supplied individually.

## Structure and navigation

```text
index.html                 Centered introduction and link to Example 1
all-examples.html          Minimal complete index, grouped by chapter
examples/example-1.html    IMPORTHTML, Example 1: dog breed table
examples/example-2.html    IMPORTHTML, Example 2: breed list
examples/example-3.html    IMPORTHTML, Example 3: reordered tables and lists
examples/example-4.html    IMPORTXML, Example 4
examples/example-5.html    IMPORTXML, Example 5
examples/example-6.html    IMPORTXML, Example 6
examples/example-7.html    IMPORTXML, Example 7
examples/example-8.html    IMPORTXML, Example 8
assets/css/styles.css      Shared design tokens, navigation and content styles
README.md                  Preview, authoring and hosting guidance
ACCESSIBILITY.md           Actual test results, limitations and regression checklist
AGENTS.md                  Persistent project requirements for Codex
tools/                     Optional development-only accessibility checks
```

Every page contains its own educational banner, icon-only Home link, chapter navigation, main content and quiet “All examples” footer link in the original HTML. Chapter links lead to Example 1 (IMPORTHTML) and Example 4 (IMPORTXML). Example pages also show their chapter’s three or five numbered examples. Numbers continue across chapters: **1–3**, then **4–8**. The homepage and complete index have no active chapter or example navigation. The footer leads to `all-examples.html`, which links directly to all eight examples and provides a second navigation method alongside the chapter menus. Its footer link is marked current on the index itself.

All navigation uses native links. `aria-current="page"` marks Home on the homepage or the current example in the secondary navigation. `aria-current="true"` identifies the current chapter without incorrectly claiming its first example is the current page. Chapter links are styled like tabs but are not ARIA tab widgets. The Home link has `aria-label="Home"`; its inline SVG is decorative and hidden from assistive technology.

## Local preview

From the repository directory, with Python 3 installed:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local homepage](http://127.0.0.1:8000/). Stop with **Ctrl+C**. Choose another port if necessary. An editor’s static Live Preview/Live Server also works. No Node.js installation or package installation is required to preview the website.

**Google Sheets’ IMPORTHTML and IMPORTXML require publicly reachable URLs. Neither can retrieve a localhost preview or a file on your computer.** Hosting is a later, separately authorized step.

## Set the guide URL

In `index.html`, find the `GUIDE_URL` comment and the immediately preceding `<span class="guide-placeholder">this guide</span>`. Replace that span with a native link once the actual URL is supplied, retaining the visible text “this guide.” Until then it is ordinary text, has no link styling, and adds no keyboard stop. Do not use `href="#"`, an invented address or a disabled-looking link.

The prominent “Click here to begin” link already leads to `examples/example-1.html`.

## Add the content for an example

1. Open the requested `examples/example-N.html`. Keep its header, navigation, document language, unique title, stylesheet link and skip link. Retain the single H1 and `<main id="main-content" tabindex="-1">`.
2. Replace the placeholder paragraph and authoring comment with only the explicitly requested content and HTML structure. Each main area can contain a very different structure without changes to the site architecture. Use native semantics, consecutive heading levels and unique IDs.
3. Keep meaningful information in the HTML returned by the server. IMPORTHTML and IMPORTXML do not execute JavaScript to obtain page content. Do not inject datasets, headers, navigation or footers with scripts, and do not add client-side routing.
4. Apply shared styles or a descriptive page-specific class. Keep layout classes independent of deliberate data hooks so later changes to scenario attributes do not break presentation or accessibility. Avoid broad selectors that assume all datasets have the same nesting or class names.
5. Use relative URLs. Examples link to `../index.html` and `../assets/css/styles.css`; sibling examples use `example-N.html`. Never hardcode an origin or use root-relative local paths.
6. Run the checks and complete the manual procedures in `ACCESSIBILITY.md`. Update the review with actual findings and testing limits. If the site’s page count or navigation is deliberately changed later, update the regression expectations as part of that requested change.

Headers are duplicated intentionally to preserve original-HTML navigation. When changing shared navigation or banner wording, edit all ten documents consistently. There is no runtime component loader, template engine or generation step.

## Shared visual styles

The `:root` block in `assets/css/styles.css` centralizes colors, typography, spacing, borders, dimensions, targets, focus indicators and interactive states. The neutral editorial design uses warm off-white, deep navy, muted teal, one system sans-serif font throughout, using size and weight for hierarchy. Example page H1s are 2.25rem at weight 700; every H2 uses the smaller shared 1.5rem size at weight 600. No externally hosted fonts or assets are used.

| Pattern | Purpose |
| --- | --- |
| `.site-container` | Shared content width and responsive gutters |
| `.educational-banner` | Existing top-banner visual treatment, with neutral educational copy |
| `.home-navigation`, `.home-link` | Centered icon with a minimum 44px interactive target |
| `.chapter-navigation`, `.example-navigation` | Consistent centered, wrapping native navigation |
| `.home-main`, `.home-introduction` | Spacious introduction centered in available height; natural growth on small screens |
| `.example-main` | Flexible content area with no imposed dataset structure |
| `.example-index`, `.index-links`, `.site-footer` | Simple complete index and shared footer access |
| `.prose`, `.content-notice`, `.metadata` | Readable text, optional notices and supporting information |
| Native headings, lists, links, `figure`, `img`, `figcaption` | Semantic future content; add purpose-appropriate alt text and captions |
| `.directory-entry`, `.breadcrumbs` | Optional generic entry and breadcrumb styling; use appropriate semantics |
| Native table elements, `.table-scroll` | Semantic tables and labelled overflow regions when necessary |
| `.button`, native controls and `label` | Links styled as calls to action and baseline styles for genuine future controls |

Use buttons for actions and links for navigation. A future form needs visible associated labels, instructions and accessible validation; styling alone does not provide these. Example 1 uses one conventional table with four columns, one header row and ten data rows. Its breed names are row headers; all cells contain plain text. A preceding H2 names the table through `aria-labelledby`. Content H2 headings across Examples 1–3 inherit the same shared style as Example 2; use this default for future content headings unless explicitly requested otherwise. Table-specific styles are scoped to `.dog-breeds-table`, leaving the other example pages unchanged. The labelled, focusable `.table-scroll` section preserves native table semantics and keyboard horizontal scrolling without JavaScript. Its single tab stop remains available at wider sizes as well.

A wide table needs a caption and correct header associations. If it genuinely requires horizontal scrolling, use a labelled `.table-scroll` region with `tabindex="0"` and visible scrolling instructions. Avoid unnecessary tab stops on tables that fit. Test every new component’s actual content and behavior when introduced.

## Optional accessibility checks

Development checks need Node.js compatible with the pinned packages (Node 24 was used), npm and Google Chrome. They are separate from the website and introduce no production dependency or build requirement.

```sh
npm ci --prefix tools
npm run check --prefix tools
```

The suite discovers all ten HTML pages, serves them under a repository-style subdirectory, validates HTML, runs axe at desktop/mobile widths, checks links/assets and navigation/current states, complete-index coverage, exact Example 1 table data/header associations, keyboard focus and targets, responsive layout, text enlargement/spacing, preference emulation and no-JavaScript navigation. It also verifies color-token contrast. It starts and stops its own loopback server; no preview server is needed for this command. Chrome is used through Playwright’s installed-Chrome channel, so no browser download is required.

Optional screenshots and accessibility-tree dumps:

```sh
COMPANION_QA_OUTPUT=/tmp/companion-review npm run check --prefix tools
```

With the Python preview running separately, audit the homepage with Lighthouse:

```sh
npm run lighthouse --prefix tools
```

The ignored report is written to `tools/lighthouse-report.json`. Use the executable in `tools/node_modules/.bin/` with an example URL to audit another page. Review manual audit items too. Internet access is required to install the optional tools, not to serve the site or run installed checks. See `ACCESSIBILITY.md` for remaining manual requirements; clean automated results do not establish WCAG conformance.

## Static hosting

Deployable files are `index.html`, `all-examples.html`, `examples/` and `assets/`. They need no production dependencies, JavaScript, backend, database, build process, API keys, authentication, analytics, cookies, tracking or external resources. Documentation and development tools need not be included in a public upload.

Relative paths support a GitHub Pages repository subdirectory and other static hosts. An editor can later select a branch/root for GitHub Pages or upload the same directory structure to another provider. No deployment workflow or domain-specific configuration is required. Serve HTML/CSS as UTF-8 with standard MIME types.

No publishing, deployment, GitHub Pages configuration, repository visibility changes or remote pushes are authorized for this revision.


### Example 3 source and visual order

Example 3's six independent sections intentionally differ in source and CSS display order. In HTML, tables are horses → cats → dogs; content lists are cats → dogs → horses. CSS displays dogs table/list, cats table/list, then horses table/list. Each section has its own label and no interactive controls. Never reorder table rows, dependent instructions or controls using this pattern. The chapter-navigation lists also exist in the HTML before the three content lists, so they count toward document-wide list indexing.

IMPORTHTML now ends at Example 3. IMPORTXML begins at `examples/example-4.html` and ends at `examples/example-8.html`; update external guide links that used the previous numbering.
