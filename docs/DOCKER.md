# Docker Guide

Run **The Cardiac Journal** in a lightweight, non-root production container using Next.js 16 `standalone` output — or launch the hot-reload development container.

---

## Files Included

| File | Purpose |
| :--- | :--- |
| [`Dockerfile`](../Dockerfile) | 3-stage production build (`deps` → `builder` → minimal non-root `runner` on `node:22-alpine`). |
| [`Dockerfile.dev`](../Dockerfile.dev) | Development container running `npm run dev` with hot reload. |
| [`.dockerignore`](../.dockerignore) | Keeps `node_modules`, `.next`, `.env*`, `.git`, and docs out of the build context. |
| [`compose.yaml`](../compose.yaml) | Orchestrates production (`web`, default) and development (`dev`, optional profile). |

> **Why `DOCKER_BUILD=true`?**
> `next.config.ts` enables `output: "standalone"` automatically inside the Docker builder stage while keeping local Windows and Vercel builds completely unaffected.

---

## 1. Production with Docker Compose (Recommended)

```bash
# Build and start in the background
docker compose up --build -d

# Check logs and health
docker compose ps
docker compose logs -f web

# Stop and remove container
docker compose down
```

Open [http://localhost:3000](http://localhost:3000).

> **Environment variables:** Compose reads `.env.local` automatically if present (`required: false`). No secrets are ever baked into the Docker image — `.dockerignore` excludes all `.env*` files, and the `builder` stage also removes any fallback `.env` files from `.next/standalone`.

---

## 2. Production with Plain `docker` CLI

```bash
# Build the image
docker build -t the-cardiac-journal:latest .

# Run without API keys (Home, ECG Lab, 3D Animation Lab, Bedside Tools work immediately)
docker run --rm -p 3000:3000 --name the-cardiac-journal the-cardiac-journal:latest

# Or pass runtime secrets from .env.local
docker run --rm -p 3000:3000 --env-file .env.local --name the-cardiac-journal the-cardiac-journal:latest
```

---

## 3. Development Container (Hot Reload)

```bash
docker compose --profile dev up --build dev
```

Your local source directory is bind-mounted into `/app`, while `node_modules` and `.next` stay inside named Linux volumes for fast performance.

*(On Windows and macOS, native `npm run dev` is still faster for everyday coding; Docker is ideal for reproducible production builds and self-hosting.)*

---

## 4. Security & Runtime Defaults

- **Non-root user:** Runs as `nextjs` (`UID 1001`, `GID 1001`).
- **No baked secrets:** `.dockerignore` blocks `.env*`; pass secrets strictly at runtime via `--env-file`, Compose `env_file`, or your container platform's secret manager.
- **Healthcheck:** Probes `http://127.0.0.1:3000/` every `30s` (does not depend on external APIs).
- **Minimal attack surface:** Only `.next/standalone`, `.next/static`, and `public/` ship in the final image.
- **Privilege hardening:** `no-new-privileges:true` enabled in `compose.yaml`.

---

## 5. Custom Port

```bash
# Host port 8080 → container port 3000
docker run --rm -p 8080:3000 the-cardiac-journal:latest

# Or change internal port too
docker run --rm -p 8080:8080 -e PORT=8080 the-cardiac-journal:latest
```

---

## 6. Troubleshooting

| Issue | Fix |
| :--- | :--- |
| `env_file` attribute `required` rejected | Update Docker Compose to v2.24+ (`docker compose version`), or remove `required: false` after creating `.env.local`. |
| Build fails copying `.next/standalone` | Ensure `DOCKER_BUILD=true` is set (included in `Dockerfile`) and `next.config.ts` was not modified to override `output`. |
| Live Notes/ECG/Echo libraries appear empty | Pass `GOOGLE_DRIVE_API_KEY` / `GOOGLE_SHEETS_API_KEY` (or `drivelink` / `spsheet`) at runtime and verify `GET http://localhost:3000/api/drive/sync`. |
| Container stuck starting | Check logs with `docker compose logs web` and confirm port `3000` is free on your host. |
