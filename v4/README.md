# ONE ROOF — V4 corporate
New static multi-page institutional website for the family-owned property company. Work in progress; no production deployment authorized by this branch.
## Run
Node.js 22+, no runtime or build dependencies.
- npm run build: preview using Pexels CDN.
- npm test: structural, navigation, asset-reference and content tests.
- npm run media: download responsive JPEG variants; validate responses and write SHA-256 manifest.
- npm run build:local: preview with locally hosted photographs.
- npm run build:production: explicitly gated until company identity, content and image rights are confirmed, actual portfolio entries are supplied, and local images exist.
Serve dist with a static HTTP server. The generated preview in preview/ is also accessible via a local HTTP server.
## Structure
content.mjs: company identity, editorial pages, photo registry.
render.mjs: shared header/footer and page templates, progressive enhancement.
assets/site.css: responsive editorial grid, design tokens, reduced-motion and print support.
assets/motion.js: mobile navigation, image reveals, scroll progress, constrained parallax, section tracking, native view transitions.
tests/site.test.mjs: automated smoke tests. CI builds artifacts only; no secrets or hosting actions.
## Publishing
Only copy dist/ into the domain's document root after completing the production gate and reviewing the build. Do not copy repository files, raw data or renovation management tools. Backup the existing document root first. No bank logos, fictional performance, fake owned assets or unverified testimonials. The site draft is for review, not a financial disclosure.
## Content to confirm
Registered name, legal form, RC, ICE, address, email, telephone; actual owned assets and original photographs; ownership and management facts; proposed investment methodology and public copy. Replace illustrative images with originals when available; verify third-party building/image rights. Pexels credits are recorded in content.mjs and the credits page.
## Design references
Brixton Capital by Bop Design, Sanders Equities by League Design, Agus Holdings. Corporate editorial approach, not copied layouts.
