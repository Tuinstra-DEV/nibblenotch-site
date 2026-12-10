# nibblenotch.app

The website of NibbleNotch, a free Mac app that cleans up after Claude Code and Codex, and shows when their limits run out.

`public/appcast.xml` is the update feed the app reads once a day. `scripts/publish-release.sh` in the app repo writes it; don't edit it by hand.

Plain HTML in `public/`, served by nginx. No build step.

## Try it locally

```bash
docker build -t nibblenotch-site . && docker run --rm -p 8080:80 nibblenotch-site
```

Then open http://localhost:8080.

## Release

A push to `main` builds and scans the image, pushes it to `ghcr.io/tuinstra-dev/nibblenotch-site` and activates that exact digest on VPS01 through the restricted deploy endpoint of [Tuinstra-DEV/devops](https://github.com/Tuinstra-DEV/devops).

A new app version: put the notarized `NibbleNotch-<year>.<month>.<iteration>.dmg` in `public/`, point both download buttons in `public/index.html` at it, and remove the old one.

## Share image and icons

`public/og.png` (1200×630) is rendered from `og/og.html` with `og/render.sh` (local Chrome). After a new image, raise `?v=` on the three `og.png` links in `public/index.html`: apps that show link previews keep the old image per URL. The favicons and `apple-touch-icon.png` come from the app icon. Fonts are Sofia Sans, self-hosted under the SIL Open Font License (`public/fonts/OFL.txt`).

## Analytics

The page counts visits on nibblenotch.app with self-hosted Umami (`umami.tuinstra.dev`), without cookies; local copies are not counted. The download buttons send a `download` event.
