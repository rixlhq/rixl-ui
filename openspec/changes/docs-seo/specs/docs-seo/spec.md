# Docs SEO

## Purpose

Make every documentation page readable by crawlers that don't run JavaScript and indexable at its own URL.

## ADDED Requirements

### Requirement: Path URL per page

The docs SHALL serve the overview at `/` and each showcase at `/<path>`, and SHALL redirect a legacy `#/<path>` link to `/<path>`.

#### Scenario: Legacy hash link

- **WHEN** a visitor opens `/#/switch`
- **THEN** the URL becomes `/switch` and the Switch page renders

#### Scenario: In-app navigation

- **WHEN** a visitor clicks a link to another docs page
- **THEN** the page changes without a full reload and the back button returns to the previous page

#### Scenario: Unknown path

- **WHEN** a visitor opens a path that matches no page
- **THEN** a "Page not found" page renders with HTTP status 404

### Requirement: Pre-rendered page content

The production build SHALL write static HTML for the overview and every showcase, containing the page's rendered content, plus the app shell as the 404 page, and the client SHALL hydrate it without a mismatch.

#### Scenario: Crawler without JavaScript

- **WHEN** a client fetches `/dialog` without running scripts
- **THEN** the HTML contains the Dialog heading and description, and the source code of each example that has code

#### Scenario: Hydration

- **WHEN** any pre-rendered page loads in a browser, including on a later day than the build or in a non-English locale
- **THEN** React hydrates it without a recoverable hydration error

### Requirement: Page metadata

Each pre-rendered page SHALL have its own `<title>`, meta description, Open Graph title, description and URL, and a canonical URL on `https://ui.rixl.com`; the "Page not found" view SHALL be `noindex`.

#### Scenario: Component page head

- **WHEN** the build writes the Button page
- **THEN** its head has title `Button · Rixl UI`, the Button description and canonical `https://ui.rixl.com/button`

#### Scenario: In-app navigation updates the head

- **WHEN** a visitor navigates in the app from `/` to `/dialog`
- **THEN** the document's title, meta description, canonical and Open Graph URL are the Dialog page's

#### Scenario: Not-found head

- **WHEN** the "Page not found" view renders
- **THEN** the document has `<meta name="robots" content="noindex" />`, the title `Page not found · Rixl UI` and no canonical link

### Requirement: Crawler files

The production build SHALL write `robots.txt` allowing all crawlers and naming the sitemap, `sitemap.xml` listing every indexable page, and `llms.txt` linking every showcase.

#### Scenario: robots.txt

- **WHEN** a crawler fetches `/robots.txt`
- **THEN** it gets `User-agent: *`, `Allow: /` and `Sitemap: https://ui.rixl.com/sitemap.xml`

#### Scenario: Sitemap and llms.txt

- **WHEN** the build finishes
- **THEN** `sitemap.xml` lists `/` and every showcase path but not the 404 page, and `llms.txt` links every showcase with an import path that `@rixl/ui` exports
