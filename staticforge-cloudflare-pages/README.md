# StaticForge — Cloudflare Pages Full-Stack Service

A two-stage web application hosted on [Cloudflare Pages](https://developers.cloudflare.com/pages/) that crawls any live URL, stages the converted static HTML build in [Cloudflare R2](https://developers.cloudflare.com/r2/) for side-by-side comparison, and lets users either:
1. **Download a complete `.zip` HTML folder** (`index.html`, `/features/index.html`, `/pricing/index.html`, `/assets/styles.css`, `_headers`, `_redirects`) to upload or host anywhere themselves, OR
2. **Push directly to their own Cloudflare Pages account** using their Cloudflare Account ID, Project Name, and API Token (`Account -> Cloudflare Pages -> Edit`).

## Quick Deployment to Cloudflare Pages

1. Create the R2 staging bucket:
   ```bash
   npx wrangler r2 bucket create staticforge-staging
   ```
2. Run locally with Browser Run support:
   ```bash
   npm install
   npm run dev
   ```
3. Deploy the service to Cloudflare Pages:
   ```bash
   npm run deploy
   ```
 
