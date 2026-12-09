# app (FRONT)

SPA React + Vite servida por el Worker `app`, que redirige `/api/*` a `leche-api` por Service Binding.

## Publicación

Flujo: se trabaja en `develop` (solo corre CI) y se publica con merge a `main`; el push a `main` corre el gate y, si pasa, despliega a Cloudflare (workflow `.github/workflows/ci.yml`).

- Al hacer push a `main` publica el Worker `app` (`wrangler deploy`, tras el build del gate).
- Secretos del repo: `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`. BACK y FRONT clonan DB (privado) con la deploy key `DB_DEPLOY_KEY`.
- Si un cambio cruza repos, se hace merge a `main` en orden DB, BACK, FRONT, esperando a que termine cada despliegue.
- El primer despliegue fue manual.
