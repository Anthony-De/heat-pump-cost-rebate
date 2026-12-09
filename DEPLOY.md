# Deployment

Free hosting for this site.

## Primary: Cloudflare Pages

- Repository: https://github.com/Anthony-De/heat-pump-cost-rebate
- Branch: `main`
- Install command: `npm ci`
- Build command: `npm run build`
- Output folder: `out`
- Node version: 22 (`.nvmrc` is in the repo; set `NODE_VERSION=22` if asked)
- Environment variables: none

## Backup: GitHub Pages

Pages is enabled with the source set to GitHub Actions. The workflow in
`.github/workflows/deploy-pages.yml` builds the site and publishes it to
https://anthony-de.github.io/heat-pump-cost-rebate/

Every push to `main` rebuilds that copy.

## Cost

Both hosts are free. No server, no monthly fee, no domain required.
