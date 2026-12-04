# Cowos infrastructure

Staging runs in AWS `ap-south-1`: one app server (API, worker and renderer containers) plus managed PostgreSQL, with the app bundles on S3 + CloudFront (D2, [08-architecture.md](../docs/requirements/08-architecture.md) §14).

| Folder | What it is | Who applies it |
|--------|------------|----------------|
| `bootstrap/` | Terraform state bucket, GitHub OIDC provider and the deploy role | An AWS administrator, once per account, from their own machine |
| `envs/staging/`, `modules/` | The staging stack | GitHub Actions, on every merge to `main` |
| `app-server/deploy.sh` | One release on the app server: migrate, restart, health check, roll back | GitHub Actions, through SSM |

**Nothing here has been applied yet.** `terraform fmt` and `validate` pass; no plan or apply has run against an AWS account.

## One-time setup

You need an AWS account used **only for staging** (the deploy role has administrator rights in it), administrator credentials for it on your machine, Terraform 1.13.x (the version CI uses), and admin rights on the GitHub repository.

### 1. Create the state bucket and deploy role

```bash
cd infra/bootstrap
terraform init
terraform apply -var github_repository=scrimpify/Cowos
```

Review the plan before you confirm it. Note the two outputs, `state_bucket` and `deploy_role_arn`.

The bootstrap state stays in `infra/bootstrap/terraform.tfstate` on your machine. Git ignores it, so store a copy somewhere safe: without it, Terraform can't change these resources later.

### 2. Configure the GitHub repository

1. **Settings → Environments → New environment**: create `staging`. The deploy role trusts only runs in this environment.
2. Add yourself as a **required reviewer** on that environment if you want to approve each deploy. Without it, every merge to `main` applies Terraform with no further prompt.
3. **Settings → Secrets and variables → Actions → Variables**: add these repository variables.

| Variable | Value |
|----------|-------|
| `AWS_DEPLOY_ROLE_ARN` | the `deploy_role_arn` output |
| `TF_STATE_BUCKET` | the `state_bucket` output |

Until `AWS_DEPLOY_ROLE_ARN` is set, the deploy job is skipped with a warning.

If `main` gets branch protection, let GitHub Actions push to it: the `status` job commits `docs/STATUS.md` after each run.

### 3. Deploy

Merge to `main`, or run the **Deploy staging** workflow by hand. It runs CI, applies Terraform, pushes the container images and app bundles, deploys to the app server and runs a smoke test. The staging address is shown on the workflow run's `staging` environment.

## What a release does on the app server

1. Reads the database master secret and writes root-only environment files under `/var/lib/cowos`.
2. Runs `migrate` as the schema owner. The API and worker connect as `cowos_app`, which can't bypass row-level security. A failed migration leaves the previous release running.
3. Gives the worker up to 40 seconds to finish its jobs, then restarts the containers.
4. Checks the API, worker and renderer health. If a container doesn't start or a check fails, it restarts the previous release.

The first release makes the database password for `cowos_app`, the token signing and encryption keys and the cookie key ring on the server. Replacing the server makes new ones, which signs everyone out.

## Known gaps

| Gap | Effect | Needed by |
|-----|--------|-----------|
| The API isn't given the CloudFront origin secret (`Cowos:OriginSecret`) | The API resolves no tenant from a hostname | Tenant domains (D4) |
| Login keys are files protected only by permissions | NFR-SEC-10 calls for AWS Secrets Manager | Production |
| CloudFront to the load balancer is plain HTTP with an origin secret header | No TLS on that hop | Tenant domains (D4) |
| The custom-domain edge (D15) isn't built or tried | Tenants can't use their own domain | Build plan week 7 |

## Checks

```bash
terraform fmt -check -recursive infra
terraform -chdir=infra/bootstrap init -backend=false && terraform -chdir=infra/bootstrap validate
terraform -chdir=infra/envs/staging init -backend=false && terraform -chdir=infra/envs/staging validate
terraform -chdir=infra/envs/staging test        # plans from an empty account, with mocked providers
shellcheck infra/app-server/deploy.sh infra/app-server/deploy.test.sh
bash infra/app-server/deploy.test.sh            # needs bash and jq
node --test infra/modules/edge/functions.test.mjs scripts/status-auto.test.mjs
docker run --rm -v "$PWD:/repo:ro" -w /repo rhysd/actionlint:1.7.12
```

Commit changes to the `.terraform.lock.hcl` files. After changing providers, refresh them for all platforms:

```bash
terraform -chdir=infra/envs/staging providers lock -platform=linux_amd64 -platform=windows_amd64 -platform=darwin_arm64
```
