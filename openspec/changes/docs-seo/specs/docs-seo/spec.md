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

The production build SHALL write static HTML for the overview, every showcase and the 404 page, containing the page's rendered content, and the client SHALL hydrate it without a mismatch.

#### Scenario: Crawler without JavaScript

- **WHEN** a client fetches `/dialog` without running scripts
- **THEN** the HTML contains the Dialog heading and description, and the source code of each example that has code

#### Scenario: Hydration

- **WHEN** any pre-rendered page loads in a browser, including on a later day than the build
- **THEN** React hydrates it without a recoverable hydration error

### Requirement: Page metadata

Each pre-rendered page SHALL have its own `<title>`, meta description and Open Graph title and description; indexable pages SHALL have a canonical and Open Graph URL on `https://ui.rixl.com`, and the 404 page SHALL be `noindex`.

#### Scenario: Component page head

- **WHEN** the build writes the Button page
- **THEN** its head has title `Button · Rixl UI`, the Button description and canonical `https://ui.rixl.com/button`

#### Scenario: In-app navigation updates the head

- **WHEN** a visitor navigates in the app from `/` to `/dialog`
- **THEN** the document's title, meta description, canonical and Open Graph URL are the Dialog page's

#### Scenario: 404 page head

- **WHEN** the build writes the 404 page
- **THEN** its head has `<meta name="robots" content="noindex" />` and no canonical link

### Requirement: Crawler files

The production build SHALL write `robots.txt` allowing all crawlers and naming the sitemap, `sitemap.xml` listing every indexable page, and `llms.txt` linking every showcase.

#### Scenario: robots.txt

- **WHEN** a crawler fetches `/robots.txt`
- **THEN** it gets `User-agent: *`, `Allow: /` and `Sitemap: https://ui.rixl.com/sitemap.xml`

#### Scenario: Sitemap and llms.txt

- **WHEN** the build finishes
- **THEN** `sitemap.xml` lists `/` and every showcase path but not the 404 page, and `llms.txt` links every showcase with an import path that `@rixl/ui` exports
