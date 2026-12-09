# nibblenotch.app

The website of NibbleNotch, a free Mac app that shows when your Claude Code and Codex limits run out.

Plain HTML in `public/`, served by nginx. No build step.

## Try it locally

```bash
docker build -t nibblenotch-site . && docker run --rm -p 8080:80 nibblenotch-site
```

Then open http://localhost:8080.

## Release

A push to `main` builds and scans the image, pushes it to `ghcr.io/tuinstra-dev/nibblenotch-site` and activates that exact digest on VPS01 through the restricted deploy endpoint of [Tuinstra-DEV/devops](https://github.com/Tuinstra-DEV/devops).

A new app version: put the notarized `NibbleNotch-<year>.<month>.<iteration>.dmg` in `public/`, point both download buttons in `public/index.html` at it, and remove the old one.

## Analytics

The page counts visits with self-hosted Umami (`umami.tuinstra.dev`), without cookies. The download buttons send a `download` event.
