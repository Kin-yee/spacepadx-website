# SpacepadX Website

Static GitHub Pages site for SpacepadX.

## Local Preview

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## GitHub Pages Deployment

This folder is intended to become its own repository, published from the repository root.

1. Create a new GitHub repository, for example `spacepadx-website`.
2. Push the contents of this folder to the new repository's `main` branch.
3. In GitHub, open the repository settings.
4. Go to `Settings` -> `Pages`.
5. Under `Build and deployment`, set `Source` to `GitHub Actions`.
6. The included `.github/workflows/pages.yml` workflow will deploy the static site on each push to `main`.
7. Set the custom domain to `spacepadx.com` in the Pages settings and enable `Enforce HTTPS` after DNS has propagated.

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
CNAME    www    <github-user>.github.io Automatic
```

Replace `<github-user>` with the GitHub account or organization that owns the repository. For example, if the repository lives under `hoyelam`, use:

```text
hoyelam.github.io
```

Wait for DNS to propagate, then return to GitHub Pages settings and verify the domain. Once GitHub reports the domain is working, enable `Enforce HTTPS`.

## Assets

The app icon and screenshots are copied from `../spacepadx-ios`:

- `images/AppLogo.png`
- `images/screenshots/ipad-upcoming-map-list.webp`
- `images/screenshots/ipad-launch-detail.webp`
- `images/screenshots/iphone-upcoming-map-list.webp`
- `images/screenshots/iphone-past-map-list.webp`
- `images/screenshots/iphone-launch-detail.webp`
- `images/screenshots/iphone-settings.webp`
