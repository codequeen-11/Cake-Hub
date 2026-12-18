# Deploying CakeHub SaaS

CakeHub is structured so you can deploy **Backend + PostgreSQL on Render** and **Frontend PWA on Vercel** today, or move to **Ethiodeploy / Ubuntu VPS** later using the included Docker & Nginx configs.

---

## 1. Backend + PostgreSQL on Render (`render.yaml`)

1. Push your repository to GitHub/GitLab.
2. In the Render Dashboard, click **New → Blueprint** and select this repository.
3. Render automatically reads `render.yaml` and provisions:
   - `cakehub-db` (PostgreSQL)
   - `cakehub-api` (NestJS API)
4. When prompted for environment variables:
   - `CORS_ORIGIN`: Set to your Vercel URL (e.g., `https://cakehub.vercel.app`) — you can update this right after deploying Vercel.
   - `TELEGRAM_BOT_TOKEN`: *(Optional)* Paste your Telegram bot token for instant order alerts.
5. Once live, seed the demo bakery once from Render's Shell (or locally with `DATABASE_URL` pointing to Render's External Database URL):
   ```bash
   npm run db:seed
   ```

> **Note on Uploaded Images:** Render's free tier uses an ephemeral filesystem (`./uploads`), so uploaded photos reset on redeploy. For production persistence on Render, attach a **Render Disk** mounted at `/var/data/uploads` and set `UPLOAD_DIR=/var/data/uploads` (or connect S3/Cloudinary later).

---

## 2. Frontend PWA on Vercel (`vercel.json`)

1. In Vercel, click **Add New → Project** and import the same repository.
2. Leave **Root Directory** as the repository root (`.`) — `vercel.json` handles building `@cakehub/shared` and `@cakehub/web` and serving `apps/web/dist/client`.
3. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy!
5. Copy your new Vercel URL (e.g., `https://cakehub.vercel.app`) and paste it into `CORS_ORIGIN` on Render.

---

## 3. Deploying Both Frontend & Backend on Ethiodeploy (Docker)

Using the Dockerfiles avoids Nixpacks monorepo auto-detection errors:

1. **PostgreSQL Database:** Create a PostgreSQL service on Ethiodeploy and copy its `DATABASE_URL`.
2. **Backend API (`apps/api`):**
   - **Build Pack:** Dockerfile → `infra/Dockerfile.api` (Build Context: `.`)
   - **Port:** `3001`
   - **Env Vars:** `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` (your frontend domain), `TELEGRAM_BOT_TOKEN` (optional), `UPLOAD_DIR=./uploads`
   - **Persistent Volume (recommended):** Mount at `/app/uploads` so uploaded cake/receipt images persist across redeploys.
3. **Frontend PWA (`apps/web`):**
   - **Build Pack:** Dockerfile → `infra/Dockerfile.web` (Build Context: `.`)
   - **Port:** `80`
   - **Build Arg / Env Var:** `VITE_API_URL=https://<your-api-domain>/api` (must be available at build time!)
4. **Seed Demo Data (once):** Run `npm run db:seed` in the API container shell.

### Optional: Raw Ubuntu VPS + Nginx
If deploying directly on a VPS without Ethiodeploy, copy `apps/web/dist/client` to `/var/www/cakehub/client` and use `infra/nginx/cakehub.conf`.
