# Accessibility

## Standard and scope

**WCAG 2.2 Level AA is a non-negotiable project requirement.** This review covers the homepage, the complete example index, Examples 1–8 and their shared stylesheet. Preserve and improve accessibility in every revision. This record reports actual evidence and remaining concerns; it does **not** claim complete WCAG conformance.

References: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and the [WAI quick reference](https://www.w3.org/WAI/WCAG22/quickref/). A clean automated report cannot establish conformance.

## Design and implementation

- Every document contains its educational banner, native header/navigation/main/footer landmarks and meaningful content in its original HTML. No JavaScript is used by the website. There are no injected components, client-side routes or external assets.
- English is declared and each page has one H1 and a unique descriptive title including the chapter and example number where applicable. Main content can grow without imposed dataset nesting or fixed heights.
- The header contains two labelled navigation landmarks on Home (“Site” and “Chapters”) and three on examples (also “IMPORTHTML examples” or “IMPORTXML examples”). They retain identical order and positioning across chapters.
- Every page’s quiet footer links to the complete index. On the index, that footer link is marked current and no chapter or Home link is marked current. The index groups ten direct example links under two semantic chapter headings, with two columns on wide screens and one on narrow screens.
- The Home link has the accessible name “Home,” an inline SVG hidden with `aria-hidden="true"`, and a nonfocusable SVG. Its visible icon is 20px while its interactive target is at least 44px in both dimensions. There is no visible “Home” label.
- All navigation uses native links, not ARIA tabs. `aria-current="page"` marks Home on the homepage or the active example. `aria-current="true"` identifies the active chapter, whose URL still leads to its first example. Neither chapter is current on the homepage.
- Chapter state uses stronger weight and an underline. Example state uses stronger weight, a border and a subtle background. Color is never the sole indicator. Hover and focus provide additional visible feedback.
- Navigation is centered, wraps into rows and never requires horizontal scrolling. It has no collapsed menu, dropdown or pointer-only behavior. Equal chapter widths prevent active-state weight changes from shifting the navigation.
- The skip link becomes visible on focus and targets `main` with `tabindex="-1"`. It moves focus without adding an ordinary tab stop to the main area. No positive tabindex, custom shortcuts or keyboard traps are introduced.
- Focus uses a 3px navy outline, 4px offset and white separation. Main also receives a visible outline after skip navigation. No sticky headers or overlays obscure focus.
- Text uses relative sizes, comfortable line height, flexible widths and natural vertical growth. Primary body text is 1.0625rem; supporting navigation and banner text is 0.9375rem. Headings remain live text. The homepage introduction centers in the available space and grows naturally on narrow/enlarged layouts.
- Inline links are underlined. The homepage call to action is a native link to Example 1. The pending guide URL is plain text without link styling or a keyboard stop; there is no fake destination.
- The previous banner’s tint, border and typography are retained with neutral educational copy. Warm paper, navy and teal meet the contrast checks below.
- Forced-colors mode retains system-color focus and visible current-example borders. No animation, flashing, sound, time limits, hover-only information, gestures, custom controls, forms or dynamic messages are present. Reduced-motion preferences are respected.
- Example 1 contains one native table captioned “Dog breeds.”, with four scoped column headers and ten breed-name row headers. Data stays as plain text in the original HTML. A labelled native section provides horizontal overflow, a visible scrolling hint, keyboard focus and a clear outline. Its one permanent tab stop avoids depending on JavaScript to enable keyboard scrolling at smaller widths. Scoped styles left-align the headers and breed names and add subtle alternating paper/white rows.
- Shared future content styles do not establish accessibility by themselves. Real tables, images, forms or datasets require their own semantics, alternatives and behavior checks when introduced.

## Earlier foundation tests performed on 6 December 2026

Environment: macOS, Chromium-based in-app browser for visual and keyboard observation, Google Chrome 152 headless for repeatable checks, Node.js 24.9.0. Development tools: axe-core 4.14.1, Playwright 1.65.2, html-validate 11.26.0 and Lighthouse 13.7.0. Audits were local; no online validator, deployment or public hosting was used.

| Check | Actual result |
| --- | --- |
| axe on all 12 pages, desktop and 320px mobile | 24 audits, 0 violations; one mobile color-contrast incomplete item reviewed as described below. Desktop passed rules: 38 on Example 1, 33 on the complete index, 32 on other pages. WCAG A/AA through 2.2 and best-practice tags enabled |
| HTML validation on all 12 pages | 0 errors and 0 warnings with recommended validation rules |
| Lighthouse accessibility | Example 1 reaudited after adding the table: 100/100, no failed audits or run warnings. Earlier foundation audits of Home, the complete index and Example 6 were also 100/100; those documents are unchanged in this iteration |
| Native link destinations, fragments and CSS | All local destinations resolve under a repository-style subdirectory; no missing assets, failed requests or page-script errors detected |
| Navigation assertions | Both chapter starting URLs, five correct sibling numbers, continuous 1–10 numbering, active chapter/example semantics, icon-only Home name/SVG treatment, noninteractive guide reference, every footer link and complete-index coverage pass |
| Keyboard | Skip link focuses main; forward and reverse source-order navigation, solid visible outlines and minimum 44 × 44px standalone link targets pass on every page at the default desktop size. Example 1’s table region appears before the footer; ArrowRight scrolls it at 320px and Tab exits to the footer |
| Example 1 table | One table, caption “Dog breeds.”, exactly four cells per row, one header row and ten data rows; all supplied values match exactly, no merged/nested cells or child elements inside cells; four column and ten row headers verified |
| Reflow | All pages at 1440, 768, 375 and 320 CSS pixels: no horizontal page overflow or detected clipped text |
| 200% text enlargement | Root font increased to 200% at 320px on every page: no horizontal page overflow or detected clipping |
| Custom text spacing | Line-height 1.5, paragraph spacing 2em, letter spacing .12em and word spacing .16em combined with 200% text at 320px: no detected overflow or clipping |
| Preference emulation | Browser forced-colors and reduced-motion checks pass without detected layout overflow |
| JavaScript disabled | Main content matches the enabled document on all pages. Each footer reaches the complete index, its Example 10 link opens that example, Home returns to the homepage, and the homepage CTA reaches Example 1 |
| Production architecture | Plain HTML/CSS; no scripts, external resources, build step or production dependencies |

The repeatable check was adapted from the existing suite to cover all pages and the new navigation hierarchy. A visual review found the chapter labels wrapped unnecessarily at 320px; their flex basis and horizontal padding were adjusted. The suite was rerun successfully after that change. Following approval, the complete index and footer links were added, all twelve pages were tested again, and Lighthouse was rerun on the four representative layouts. After populating Example 1, the full suite was rerun again and Lighthouse rechecked that page. Only Example 1 changed among the example documents.

### Example 1 table review

The initial visual check exposed browser-default centering on `th` elements; scoped `text-align: start` now explicitly left-aligns all column and row headers. The validator preferred a native labelled section over a generic region wrapper; this was corrected before the successful final suite.

At 320px, axe reports one incomplete `color-contrast` item for cells in the horizontally clipped portion of the table, with the reason that they are partially obscured. This was reviewed rather than suppressed: actual computed text/background colors for all 44 cells and the caption were measured. The minimum ratio is **11.97:1**, with 13.04:1 on paper and 13.99:1 on white rows. Scrolling reveals the cells normally. This warning does not indicate a detected contrast failure, and is recorded so future reviews do not mistake an incomplete check for a pass.

Visually inspected Example 1 at 1440px desktop, 768px tablet and 320px mobile. The table stays centered within main; narrow layouts scroll the table region rather than the whole page. Header tint, alternating rows, left alignment, padding and horizontal rules remain consistent with the shared palette. Browser keyboard events reached the rightmost column (scroll position 520px of a 520px range at 320px) with a visible focus outline, and Tab moved to the footer without a trap. The repeatable suite additionally checks 375px, 200% text, custom text spacing, forced-colors/reduced-motion emulation, no-JavaScript content and repository-subdirectory hosting.

The browser accessibility tree exposes exactly one table, one caption, eleven rows, four column headers, ten row headers and thirty ordinary data cells. Native screen-reader announcements and table-navigation commands remain unverified; the environment limitations below still apply. No scraping instructions, formulas, controls or scripts were added to the page.

### Measured contrast

Ratios use sRGB relative luminance and were calculated programmatically.

| Foreground | Paper #f8f7f2 | White #ffffff | Tint #e8efeb |
| --- | --- | --- | --- |
| Navy #172e40 | 13.04:1 | 13.99:1 | 11.97:1 |
| Secondary #465b66 | 6.64:1 | 7.12:1 | 6.10:1 |
| Teal #215e62 | 6.89:1 | 7.39:1 | 6.33:1 |
| Hover teal #143e42 | 10.89:1 | 11.68:1 | 10.00:1 |
| Control border #637875 | 4.38:1 | 4.69:1 | 4.02:1 |

All tested text combinations exceed 4.5:1; primary text exceeds 7:1. The white CTA label on teal is 7.39:1, and its hover state is 11.68:1. The Home icon and current-example border exceed the applicable 3:1 non-text requirement. The navy focus outline against white exceeds 3:1. Pale dividers are decorative rather than the sole means of identifying controls or states. Recheck new color combinations and all interactive states when styles change.

### Visual and manual assessment

- Visually inspected the homepage and both chapter shells, including first and last IMPORTXML examples, at desktop, tablet and narrow mobile sizes. Also inspected the index at desktop and 320px, verified its headings/lists in the accessibility tree, and checked the footer’s keyboard focus and return route from Example 10. Navigation stays centered, the same header hierarchy is retained, and content remains readable with no missing information or page-level horizontal scrolling.
- Checked the mobile Home focus outline and skip-link activation through browser keyboard events. Activated the homepage CTA, chapter links, example links and Home. Forward and reverse keyboard order are also verified automatically on every page. Browser-bridge keyboard events are not physical keyboard or native assistive-technology testing.
- Reviewed enlarged-text, custom-spacing and forced-colors screenshots. At the combined 320px/200%/custom-spacing stress setting, long words can break across lines and rows grow vertically; information remains present. These stress tests do not replace actual browser zoom.
- Inspected browser accessibility trees and corresponding source: banner, named navigation landmarks, main, correctly named Home link, native example/chapter links and a single H1 are exposed. The decorative SVG does not appear as an extra image/control. Reading order follows the display order.
- Reviewed Lighthouse manual items: focusable controls, focus order, focus management, traps, interactive affordances, offscreen content, landmarks and visual/source order. No custom-control labels or roles need assessment because there are no custom controls.
- Read all copy linearly. Information does not depend on sound, sensory position, color alone, hover or animation. Navigation only changes context when activated.

## Navigation concern addressed

### Multiple ways to locate pages — WCAG 2.4.5

The previously identified lack of a second navigation method has been addressed with the approved `all-examples.html` index and a quiet footer link in every document. The index links directly to Examples 1–10, grouped by chapter, independently of the chapter/example menus. No search, JavaScript or new example content was introduced.

[W3C’s explanation of 2.4.5](https://www.w3.org/WAI/WCAG22/Understanding/multiple-ways.html) identifies a site map alongside related-page navigation as a sufficient combination. The complete index supplies that additional route. Its links, footer availability, keyboard access and no-JavaScript operation were verified across all twelve pages. Keep this route complete as the site evolves. This addresses the known navigation issue; it is not a claim of full WCAG conformance.

## Remaining testing limitations

### Environment-dependent verification

The following checks remain unverified:

- Actual 200% and 400% browser zoom, including 400% in a 1280px-wide desktop window. A 320 CSS-pixel viewport is equivalent for the reflow dimension but is not an actual zoom session. Root-font enlargement also differs from native text-only zoom.
- VoiceOver/Safari and preferably NVDA with Firefox or Chrome. Accessibility-tree inspection is not screen-reader interaction or speech-output testing.
- Actual operating-system contrast themes, especially Windows Contrast themes and their focus states. Browser forced-colors emulation is additional evidence, not an OS-level test.
- Physical keyboard/touch testing and browser engines beyond Chromium.
- Independent review with disabled users or an accessibility specialist, where practical.

Native computer control was unavailable in this session’s established environment: macOS had reported that Computer Use permission was not granted. The in-app browser and headless audits were usable. No native zoom or screen-reader test is claimed to have passed.

Unused shared styles for directories, breadcrumbs, images and forms have no corresponding example content yet. Their actual associations, labels, overflow, alternatives and interactions must be tested when real content is introduced. Automated overflow/clipping heuristics do not detect every possible overlap or readability issue.

## Running the repeatable checks

From the repository root, with compatible Node.js/npm and Google Chrome installed:

```sh
npm ci --prefix tools
npm run check --prefix tools
```

The suite starts and stops a loopback server and serves the pages under `/preview-subdirectory/`. Optional screenshots and accessibility-tree dumps:

```sh
COMPANION_QA_OUTPUT=/tmp/companion-review npm run check --prefix tools
```

With the static preview running at port 8000:

```sh
npm run lighthouse --prefix tools
```

The Lighthouse command audits Home; use its executable with another page URL for example audits. Keep tools out of deployed page resources. Review every incomplete axe item and manual Lighthouse audit, and fix findings rather than suppressing rules. See README for preview and hosting instructions.

## Manual verification procedures

1. **Keyboard:** Load each page fresh. Tab to the skip link, confirm it is fully visible, then activate it and confirm main receives focus. Reload; tab and Shift+Tab through Home, chapters, examples and any content controls. Check visible, unobscured focus, logical order, minimum targets, Enter/Space behavior as appropriate and absence of traps. Confirm all links lead to real destinations.
2. **Names and structure:** Inspect language, unique title, H1/heading outline, landmarks, link names and current states. Confirm Home is named and its SVG is hidden. With a native screen reader, read linearly, navigate by links/headings/landmarks and distinguish current chapter from current example. Confirm the guide placeholder is not presented as a link.
3. **Zoom and reflow:** Test default and 200% text size. At a desktop window about 1280px wide at 100%, increase actual browser zoom to 400%. Check complete information, wrapping navigation, one-direction reading and operable targets. Also check 320px and landscape viewports. Restore default zoom afterward.
4. **Text spacing:** Apply line-height 1.5, paragraph spacing 2em, letter spacing .12em and word spacing .16em. Inspect every page for clipping, overlap, fixed-height text and unusable controls. Test in combination with text enlargement.
5. **Colors and preferences:** Measure actual text/background, control and focus combinations in every used state. Verify color-independent active cues, browser forced colors, actual OS contrast themes, custom colors and reduced-motion settings.
6. **Content delivery and portability:** Disable JavaScript and reload. Read the original HTTP HTML to confirm all intended content and navigation are present. Test from a repository-style subdirectory; verify links, asset paths, direct example access and browser Back behavior.
7. **Future components:** Check semantic table captions and header associations with a screen reader; label overflow regions and make them keyboard-operable only where needed. Verify image alternatives/captions. Associate form labels/instructions and accessible errors; announce meaningful dynamic statuses. Unusual scenario markup must retain equivalent accessible information and operation.
8. **Navigation alternatives:** Verify that the complete index can locate every example independently, and remains available and understandable as content grows. Do not assume a process exception for otherwise independently accessible examples.

## Regression checklist

- [ ] Changes follow explicitly supplied example content/HTML requirements; no scenarios are invented.
- [ ] The educational banner remains in each original HTML document.
- [ ] Home is named, its SVG decorative, and all standalone targets are at least 44px where practical.
- [ ] Chapter URLs, continuous numbering, correct five-example menus and current states are accurate.
- [ ] Navigation stays centered, wraps without horizontal scrolling and remains keyboard-operable.
- [ ] Skip navigation, focus order/visibility and unobscured targets pass in both keyboard directions.
- [ ] Language, titles, semantic headings/landmarks, names and unique IDs remain correct.
- [ ] Text and controls meet contrast requirements; state never depends on color alone.
- [ ] Desktop/tablet/mobile, 200% text, actual 400% zoom and custom spacing preserve content and function.
- [ ] Reduced motion, forced colors and native contrast themes remain usable.
- [ ] Meaningful content remains in original readable HTML and works without JavaScript unless specifically authorized otherwise.
- [ ] New images, tables, forms and dynamic messages have the required semantics and equivalent access.
- [ ] axe, HTML validation and relevant regression checks pass; Lighthouse/manual items are reviewed.
- [ ] Native screen-reader checks are performed where supported; unsupported checks are recorded honestly.
- [ ] Every footer reaches the complete index, whose direct links remain complete, grouped correctly and functional without JavaScript.
- [ ] Relative links work under a hosting subdirectory; no production dependency/build is introduced.
- [ ] Documentation reflects actual tests, findings, limitations and navigation changes.

Accessibility defects are functional bugs. Deliberate DOM inconsistencies or other future scraping challenges must preserve semantics, reading order, keyboard use, equivalent information and the shared interface.

## Example 2 list review — 6 December 2026

Example 2 now presents the same ten breed records as one native unordered list in main, with one plain-text item per breed containing all four supplied fields. No nested lists, table, scripts or scraping instructions were added. Existing navigation lists remain unchanged. The approximation note follows the content list.

The complete regression suite was rerun: HTML validation, desktop/mobile axe checks, exact list-data assertions, keyboard navigation, four viewport widths, enlarged text/custom spacing, preference emulation, no-JavaScript content and subdirectory hosting pass. The previously documented Example 1 mobile contrast review remains applicable. Desktop and 320px screenshots of Example 2 were visually inspected; list items wrap naturally without horizontal page overflow. Native screen-reader, actual browser zoom and OS contrast testing remain unverified as documented above. Lighthouse was not rerun for this list-only revision.


## Current Example 3 and chapter revision — 6 December 2026

The site now has ten documents: Home, the complete index, IMPORTHTML Examples 1–3 and IMPORTXML Examples 4–8. The previous five IMPORTXML placeholders were renumbered from 6–10 to 4–8. The unused IMPORTHTML placeholders were removed; old Example 9/10 files no longer exist. All chapter links and index entries were updated. Earlier numbered test records above are historical snapshots.

Example 3 contains three native, captioned, two-column tables, each with one column-header row and five breed row headers, plus three native five-item breed-name lists. Lifespans are explicitly labelled illustrative averages. DOM table order is horses, cats, dogs; DOM content-list order is cats, dogs, horses. CSS flex `order` displays dogs table/list, cats table/list, then horses table/list at all viewport widths. The requested introductory paragraph explains the differing source and visual orders.

These are six independent, explicitly named sections. No section depends on a preceding section, no table rows or list items are rearranged, and there are no interactive elements inside reordered sections. Both the source sequence and displayed sequence preserve meaning; keyboard navigation outside those sections is unaffected. This is the intentional, scoped exception to matching visual/source order, consistent with WCAG 1.3.2's treatment of independent content: https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html . Do not generalize this pattern to dependent instructions, form controls or meaningful sequences.

The updated full regression suite passed on all ten pages: HTML validation, desktop/mobile axe (20 audits; zero violations), keyboard order, four viewport widths, enlarged text and text spacing, preference emulation, original-HTML/no-JavaScript availability, links and repository-subdirectory hosting. Example 3 checks verify all three tables' dimensions/headers, three five-item lists, differing DOM/visual order and absence of reordered interactive controls. The existing Example 1 mobile contrast incomplete item remains documented and reviewed; no new incomplete item appeared on Example 3. Stale assertions for the editor's existing simplified Example 2 and removed Example 1 note were corrected without restoring old content. A trailing whitespace-only line in Example 2 was removed for HTML validation.

Desktop and 320px screenshots were visually inspected: all sections appear in the intended visual order, tables retain semantics, text wraps, and there is no horizontal page overflow. The original source remains understandable as six independent sections. Native screen-reader, actual zoom and OS high-contrast limitations listed above remain unverified; automated checks do not prove full conformance.

Lighthouse accessibility for the final Example 3 page: 100/100, zero failed audits.

## Typography and caption revision — 6 December 2026

All pages now use the same system sans-serif font stack. Heading hierarchy is expressed through size and weight. Native table headers and cells are explicitly left-aligned in the shared stylesheet. Example 3 retains one visible caption per table; duplicate H2 labels were removed, with each section's accessible name now referencing its caption ID. Tables remain captioned and all scoped header associations and CSS source/visual ordering are preserved.

The full ten-page regression suite passes HTML validation, desktop/mobile axe with zero violations, keyboard, reflow, text enlargement/spacing, preference emulation, no-JavaScript and relative-link checks. The existing Example 1 mobile contrast incomplete item remains reviewed as documented above. Example 3 desktop and 320px screenshots were visually checked for the single labels, alignment and sans-serif hierarchy. Native screen-reader/zoom/OS contrast limitations remain unchanged. Lighthouse was not rerun for this typography revision.

## Example 3 consistent section headings — 6 December 2026

All six breed panels now have an H2. Each table immediately follows its H2 and uses aria-labelledby to reference that heading; the three captions were removed. All six headings share the same computed font, size, weight, line height, margins and alignment. Browser accessibility-tree inspection confirms one H1, six H2 headings and three correctly named tables. Datasets, row/column header associations, list structures, DOM section order and CSS visual order are preserved.

The full ten-page regression suite passes HTML validation, desktop/mobile axe (zero violations), keyboard, four viewport widths, enlarged text/spacing, preference emulation, no-JavaScript and relative-link checks. New assertions verify the six H2 elements, immediately preceding labels, no duplicate captions and identical computed heading styles. Mobile screenshots were visually reviewed. The existing Example 1 contrast incomplete item and native screen-reader/zoom/OS contrast limitations remain documented above. Lighthouse was not rerun for this focused change.


## Shared H2 default and Example 1 naming — 6 December 2026

Example 1 now has a preceding H2 naming its table via aria-labelledby, replacing its caption. The scrolling section references the same heading and remains keyboard-focusable. Example 3's smaller H2 override was removed so Examples 1, 2 and all six Example 3 panels inherit Example 2's existing shared H2 size, weight, line height, spacing and alignment. No data or source/visual ordering changed. This shared default is recorded in AGENTS.md for future iterations.

The regression suite verifies accessible table naming, the immediately preceding H2, no duplicate Example 1 caption, and identical computed desktop H2 styles across Examples 1–3, in addition to the existing full-site accessibility checks. Native screen-reader, actual browser zoom and OS contrast testing remain unverified. The previously reviewed Example 1 mobile contrast incomplete item remains applicable.

Final verification: the full ten-page suite passes with zero axe violations and no new incomplete items. Desktop screenshots of Examples 1 and 3 were visually inspected against the shared H2 style. Existing manual-testing limitations remain unchanged; Lighthouse was not rerun for this focused revision.

## Smaller shared H2 hierarchy — 6 December 2026

Corrected the visual heading scale: all H2s now use 1.5rem at weight 600, while example-page H1s retain 2.25rem at weight 700. Removed the redundant index H2 override. The same smaller H2 style applies across every page and is recorded in AGENTS.md. Heading semantics, accessible names, data and ordering are unchanged.

The full ten-page accessibility regression suite passes with zero axe violations, including shared heading consistency, HTML validation, keyboard, reflow and text-spacing/enlargement checks. The existing reviewed Example 1 mobile contrast incomplete item remains. Example 2's desktop screenshot was visually inspected for the clearer H1/H2 hierarchy. Existing native testing limitations remain unchanged; Lighthouse was not rerun for this size/weight adjustment.

## IMPORTXML content update — 6 December 2026

Populated Examples 4–8 with the requested heading outline, resource links, breed profiles, local placeholder galleries and fictional rescue records. Preserved the banner, navigation, shared heading sizes and original-HTML delivery. Examples 1–3 are unchanged. Gallery images have breed-specific alternative text and captions; rescue groups are named by their organization IDs, with separate visible field labels and values. Resource links are native underlined inline anchors.

Ran the existing suite only on the five modified pages, using the already installed development tools:

```sh
npm run check --prefix tools -- examples/example-4.html examples/example-5.html examples/example-6.html examples/example-7.html examples/example-8.html
```

Results: HTML validation passed; 10 axe audits (desktop and 320px) found zero violations and zero incomplete items. Requested element counts, classes, link values, gallery assets, record data/structure, keyboard order, skip-link focus and focus indicators passed. Local links/assets resolved under a hosting subdirectory. Layout checks passed at 1440, 768, 375 and 320px, including 200% root-font enlargement, custom text spacing and preference emulation. Content remained available without JavaScript. Existing palette contrast checks passed; no colors were added. Accessibility-tree inspection confirmed the heading outlines, nine named images and eight named rescue groups.

One targeted visual pass reviewed all five layouts using desktop/mobile screenshots, including the gallery at both sizes. No obvious spacing, hierarchy, clipping or ordering issues were found. No known new accessibility defects remain. Native screen-reader interaction, actual browser zoom and OS contrast-theme testing remain unverified as described above; no new Lighthouse or comprehensive site-wide audit was performed. External resource URLs were checked against the supplied specification but were not fetched or independently verified. No dependencies were installed, and no publication or deployment occurred.

## Example 1 additional breed tables — 6 December 2026

Added horse and cat tables after the unchanged dog dataset. All three have four columns, ten data rows, scoped row/column headers, H2-based accessible names and labelled keyboard-scrollable regions. Shared table styling now uses `.breed-data-table`.

Focused checks passed HTML validation, table counts/header associations, desktop and 320px axe (zero violations), 1440/768/320px page reflow, keyboard scrolling and Tab exit, and enlarged text/custom spacing. Desktop screenshot reviewed. The mobile axe contrast incomplete item concerns clipped table cells, as in the earlier table review; the same previously verified palette is retained. Native screen-reader and browser zoom limitations remain. The older full-suite Example 1 assertions still expect one table and require updating before that suite is next used; this revision used a focused temporary check.

## Example 2 additional breed lists — 6 December 2026

Added horse and cat H2 headings followed by native `ul.prose` lists, matching the dog list. Each contains ten breed names from its Example 1 table. Focused HTML validation, heading/list counts and desktop/320px axe checks passed with zero violations or incomplete items; no page-level horizontal overflow was detected. No interactive elements or new styles were added. Native screen-reader and browser zoom limitations remain unchanged. The older full-suite Example 2 assertions expect one list and need updating before reuse.
