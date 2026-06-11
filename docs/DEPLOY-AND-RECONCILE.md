# byron — deploy & reconcile (read before touching live)

This theme (`blaze-commerce/blocksy-child`, byron's fork) keeps customizations in
**`clients/byronbay/`** via the `inc/loader.php` auto-discovery system. It is **not**
part of the `bc-site-customizations` monorepo and does **not** use a `custom/` folder.

## Why this doc exists

In June 2026 the entire theme implementation was found **untracked / unpushed** —
living only on the Kinsta filesystems — and **prod had direct edits** (`byronbay.css`
BOGO button) newer than staging. A naive staging→prod deploy would have destroyed
prod's work. PR #1 rescued and reconciled it. The rules below prevent a repeat.

## Environments (SSH aliases — origin IP 35.189.2.37, key in ssh config)

| Env | Alias | User | Port | Web root |
|-----|-------|------|------|----------|
| prod | `byronbaycandles.com` | byronbaycandlescom | 14054 | /www/byronbaycandlescom_213/public |
| staging | `byronbaycandles-staging` | byronbaycandlescom | 65236 | |
| sitebuild / V1 | `bbcv1.blz.au` | byronbaycandlessitebuild | 46945 | |

`*.kinsta.cloud` domains are Cloudflare-fronted (no SSH) — always use these aliases.

## Rules (non-negotiable)

1. **Never edit `custom`/theme code directly on prod.** That is what caused the drift.
   Edit on local/staging, commit, PR.
2. **`git` is the source of truth.** Every change is committed to a branch and merged
   via PR to `develop`. `develop` → production via `.github/workflows/deploy-production.yml`.
3. **Always diff prod before a staging→prod deploy.** Catches any out-of-band prod edit
   so it gets merged in instead of overwritten:
   ```bash
   # deploy-method-ok: read-only drift check
   ssh byronbaycandles.com 'cd /www/*/public/wp-content/themes && tar czf - blocksy-child' > /tmp/prod.tgz
   # extract, diff prod vs your branch, merge any prod-only changes, THEN deploy
   ```
4. **Back up first.** Before any deploy/migration, archive each env's theme dir
   (including `.git`) to a durable location and verify it is non-zero.

## Safe change flow

```
edit on staging/local → commit on branch → PR → review
  → deploy to staging, verify
  → DIFF PROD (rule 3); merge any prod-only edits
  → merge PR → develop deploys to prod via workflow
```
