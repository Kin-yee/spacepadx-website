# SpacepadX Website

Static GitHub Pages site for SpacepadX.

## Local Preview

Serve the folder locally so root-relative asset and route links behave like GitHub Pages:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Verification

Run the offline SEO regression check before publishing:

```sh
node scripts/check-seo.mjs
```

The check validates canonical URLs, indexability, titles, descriptions, H1 targeting, image metadata, rendered JSON-LD source, the sitemap, and `robots.txt`.

## GitHub Pages Deployment

This repository is published from the repository root with GitHub Pages.

1. Push changes to the repository's `main` branch.
2. The included `.github/workflows/pages.yml` workflow deploys the static site on each push to `main`.
3. GitHub Pages is configured for the custom domain `spacepadx.com` with HTTPS enforced.

The included `CNAME` file contains:

```text
spacepadx.com
```

## Namecheap DNS

In Namecheap, configure DNS for `spacepadx.com` under `Domain List` -> `Manage` -> `Advanced DNS`.

Remove conflicting parking, forwarding, or existing `A`, `AAAA`, and `CNAME` records for `@` or `www`, then add:

```text
Type     Host   Value                 TTL
A        @      185.199.108.153       Automatic
A        @      185.199.109.153       Automatic
A        @      185.199.110.153       Automatic
A        @      185.199.111.153       Automatic
CNAME    www    kin-yee.github.io       Automatic
```

The `www` value should point to the GitHub organization host:

```text
kin-yee.github.io
```

Wait for DNS to propagate, then confirm GitHub Pages still reports the custom domain as valid with HTTPS enforced.

## Assets

The app icon and screenshots are copied from `../spacepadx-ios`:

- `apple-touch-icon.png`
- `images/screenshots/ipad-upcoming-map-list.webp`
- `images/screenshots/ipad-launch-detail.webp`
- `images/screenshots/iphone-upcoming-map-list.webp`
- `images/screenshots/iphone-past-map-list.webp`
- `images/screenshots/iphone-launch-detail.webp`
- `images/screenshots/iphone-settings.webp`
