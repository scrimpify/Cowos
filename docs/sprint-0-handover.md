# Sprint 0 · Handover note

> Written 2026-11-30 so a new Claude Code session (another account, VS Code) can finish Sprint 0.
> Branch: `claude/angry-volhard-eacc73`. Read `CLAUDE.md` and `docs/HANDOFF.md` first, then this note.

## 1. The task

Build Sprint 0 of `docs/requirements/14-build-plan.md` (§3 week 1 row, §8 checklist) following `docs/requirements/08-architecture.md`: an empty but deployable skeleton of every app.

Done looks like: every app and the API build, their tests pass locally and in CI, the empty apps are ready to deploy to staging, and the work is in a PR the owner can review, **with the build and test output shown in the PR, not just claimed**.

Project rules (from `CLAUDE.md` and the owner): use gstack skills only, never dl-sdlc skills, gates or trailers. Commits end with only `Co-Authored-By: Claude <model> <noreply@anthropic.com>`. Fixed stack: ASP.NET Core (.NET 10 LTS), React + TypeScript, PostgreSQL, AWS ap-south-1.

## 2. Owner's answers (2026-11-30)

Relayed by the coordinating session, quoting the owner's chosen answers:

| # | Question | Owner's answer | Meaning |
|---|----------|----------------|---------|
| 1 | D6 database tenancy | "Confirm D6 default" | Shared schema + `tenant_id` + PostgreSQL row-level security |
| 2 | D13 background jobs | "Confirm D13 default" | Hangfire on PostgreSQL |
| 3 | D14 auth server | "Confirm D14 default" | ASP.NET Core Identity + OpenIddict inside the API |
| 4 | D15 custom-domain edge | "Agree, spike later" | Default confirmed (CloudFront SaaS Manager). **No spike and no tenant multi-tenant distribution in this PR** |
| 5 | AWS staging | "Wire it, don't apply" | Ship the Terraform and the CI deploy job gated on repo variables. The owner creates the account, role and secrets and approves apply later. **Never run `terraform apply`** |
| 6 | Docker | "Yes, start it" | Docker Desktop may be started to run Testcontainers |
| 7 | Terraform CLI | "Yes, download it" | Official HashiCorp 1.x from releases.hashicorp.com, into a scratch folder only, no system install |

D6, D13, D14 and D15 are approved for this build. Updating their status in `docs/requirements/13-risks-open-questions-decisions.md` is optional; if you do, record it as "owner-confirmed 2026-11-30" and say so in the PR.

## 3. What is built (commit `13a17f4`)

| Area | What | Checked on 2026-11-30 |
|------|------|-----------------------|
| `web/` | pnpm workspace: apps `tenant-admin` (`/admin/`), `booking-app` (`/book/`), `super-admin` (`/ops/`), `marketing` (`/`), `renderer` (Node HTTP + React `renderToString`, `/healthz`, `/preview/<theme>`); packages `ui`, `api-client`, `themes`; `e2e` (Playwright) | lint, typecheck, `pnpm test` (2 token tests), `pnpm build` and `pnpm e2e` (5 of 5 smoke tests, one per app) all pass |
| `web/packages/ui` | DESIGN.md front matter → `src/styles/tokens.css` (light, dark by device, `data-theme` override) and `theme.css` (Tailwind v4 `@theme`) via `pnpm --filter @cowos/ui tokens`; shadcn/ui setup (`components.json`, `cn`, `Button` on Radix Slot, `AppShell`); fonts from `@fontsource-variable` | The token test fails if the CSS drifts from DESIGN.md |
| `web/packages/api-client` | `openapi-typescript` types from `api/openapi/cowos-api.json` + `openapi-fetch` client | Regenerate with `pnpm api-client:generate` |
| `api/` | `Cowos.slnx`: `Cowos.Api` (host, `/healthz`, `/readyz` with a PostgreSQL check, `/api/v1/status`, build-time OpenAPI), `Cowos.SharedKernel` (`ICowosModule`), 15 modules from 08 §4 (Memberships is P2, left out), `ModuleCatalog` | `dotnet build` clean, warnings as errors |
| `api/tests/Cowos.ArchitectureTests` | NetArchTest: one test per module boundary (15), shared kernel depends on no module, every module registered once | 17 of 17 pass. A deliberate Booking → Payments violation made the boundary test fail and name the type; it was reverted |
| `api/tests/Cowos.IntegrationTests` | Testcontainers `postgres:17-alpine` assembly fixture + `WebApplicationFactory<Program>`: ready when PostgreSQL answers, live but not ready when it is unreachable, status endpoint | **Compiles, not run yet** (Docker was not running) |
| `infra/` | `bootstrap/` (state bucket, GitHub OIDC provider, deploy role), `modules/` network, ecr, storage, alb, database (RDS PostgreSQL 17, managed master secret), app_server (Graviton EC2, SSM, auto-recovery alarm), edge (CloudFront + SPA routing function + `/api/*` to the ALB with an origin secret header), `envs/staging/`, `app-server/deploy.sh` | **Not validated yet** (no Terraform CLI). Never applied |
| `.github/workflows/` | `ci.yml` (every PR: API build + tests, OpenAPI drift check, web lint/types/tests/build/Playwright, generated-file drift check, `terraform fmt`/`validate`, shellcheck) and `deploy-staging.yml` (merge to main: CI, then apply, ARM64 images to ECR, bundles to S3 + invalidation, SSM deploy, smoke test; skipped with a warning until `AWS_DEPLOY_ROLE_ARN` is set) | Never run on GitHub yet |

## 4. What is left

1. **D6 tenant context + RLS.** 08 §5.2: every request and job step runs in one explicit transaction whose first statement is `SELECT set_config('app.tenant_id', @id, true)`; no session-level `SET` (add an architecture test that bans it); `cowos_app` role with `NOBYPASSRLS`; `FORCE ROW LEVEL SECURITY` and the fail-closed policy; EF Core global query filter. Tenant comes from the verified host (`X-Cowos-Host` only with the origin secret) or a signed token, never the client. Tests on Testcontainers: tenant A cannot read or write tenant B's rows; a missing setting returns zero rows; a pooled connection does not leak the tenant to the next borrower. First migration creates `btree_gist`, `pg_trgm`, `citext`. Then `deploy.sh` should connect as the app role, not the RDS master user (see the comment in it).
2. **D14 auth skeleton.** ASP.NET Core Identity + OpenIddict in the Identity module; BFF cookie for the admin SPAs; customer OTP → short-lived JWT is a later sprint, the skeleton only needs the server wired and one protected endpoint with a test (401 without auth, 200 with).
3. **D13 Hangfire worker host.** `src/Cowos.Worker` with Hangfire on PostgreSQL storage, a health endpoint, one integration test that a job runs. Add `worker` to `container_services` in `infra/envs/staging/variables.tf`, to `SERVICES` and a `docker run` in `infra/app-server/deploy.sh`, and an image build in `deploy-staging.yml` (the API Dockerfile takes `--build-arg PROJECT=Cowos.Worker`). Every job step sets the tenant first (08 §12).
4. **Run everything locally.** Start Docker Desktop, then `dotnet test --solution api/Cowos.slnx`. Download Terraform 1.x to a scratch folder and run `terraform fmt -check -recursive infra` and `terraform init -backend=false && terraform validate` in `infra/bootstrap` and `infra/envs/staging`.
5. **Code-repo `CLAUDE.md` additions** (14 §8): module rules, tests first from acceptance criteria, RLS rules (R3), how to run tests. Add them to the existing root `CLAUDE.md` under a "Code" section, or ask the owner.
6. **`infra/README.md`**: one-time bootstrap steps (apply `infra/bootstrap` with an admin, set repo variables `AWS_DEPLOY_ROLE_ARN` and `TF_STATE_BUCKET`, create the GitHub environment `staging`). The deploy workflow already points to this file.
7. **Open the PR** to `main` with the build and test output. Say plainly that staging was not applied (owner's answer 5) and that the D15 spike is not in it.

## 5. Decisions made while building (don't redo)

- **TypeScript held at 6.0.x** through the pnpm `catalog:` in `web/pnpm-workspace.yaml`: typescript-eslint does not support TypeScript 7 yet.
- **Microsoft and Npgsql packages on 10.0.x** (`api/Directory.Packages.props`), not 11.0 (an STS release). Central package management; `dotnet add package` crashes with it on this machine, so edit `Directory.Packages.props` by hand.
- **`api/nuget.config` clears sources to nuget.org only**: the machine has a second GitHub source and central package management refuses multiple unmapped sources.
- **`api/global.json` opts into Microsoft.Testing.Platform**: .NET 10 `dotnet test` no longer runs VSTest with xunit.v3. Run tests with `dotnet test --solution Cowos.slnx`. `tests/.editorconfig` allows underscores in test names.
- **Staging layout:** one CloudFront host, apps under `/`, `/admin/`, `/book/`, `/ops/`, API under `/api/`; each Vite app's base path can be overridden with `COWOS_BASE_PATH`. CloudFront → ALB is plain HTTP with an origin secret header until the domains exist (D4 is still Proposed).
- **Deploy is gated:** `deploy-staging.yml` skips with a warning while `AWS_DEPLOY_ROLE_ARN` is unset, so merges stay green before the AWS account exists.
- `e2e` lives at `web/e2e` (inside the pnpm workspace) rather than a repo-level `e2e/` as 14 §8 lists; move it if the owner prefers.

## 6. Commands

```
cd web
pnpm install
pnpm lint && pnpm typecheck && pnpm test && pnpm build
pnpm --filter @cowos/e2e exec playwright install chromium   # first time only
pnpm e2e

cd ../api
dotnet build Cowos.slnx
dotnet test --solution Cowos.slnx          # integration tests need Docker running
```
