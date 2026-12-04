# Cowos infrastructure

Staging runs in AWS `ap-south-1`: one app server (API, worker, renderer and Seq containers) plus managed PostgreSQL, with the app bundles on S3 + CloudFront (D2, [08-architecture.md](../docs/requirements/08-architecture.md) §14).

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
2. Makes sure Seq is running. The first time, it replaces Seq's first admin password and limits events to 30 days. Every step has a time limit. If Seq can't be set up, the release goes ahead and the workflow run shows a warning.
3. Runs `migrate` as the schema owner. The API and worker connect as `cowos_app`, which can't bypass row-level security. A failed migration leaves the previous release running.
4. Gives the worker up to 40 seconds to finish its jobs, then restarts the containers.
5. Checks the API, worker and renderer health. If a container doesn't start or a check fails, it restarts the previous release.

The first release makes the database password for `cowos_app`, the token signing and encryption keys and the cookie key ring on the server. Replacing the server makes new ones, which signs everyone out.

## Logs

The API, worker and renderer send structured events to Seq on the app server (D17). Every container's console output is also kept in CloudWatch Logs (`/cowos/staging/api`, `worker`, `renderer`, `seq`) for a year.

Running Seq accepts the Datalust licence agreement. The free licence covers **one user**: buy a subscription before anyone else signs in to this server.

Seq is not reachable from the internet. To open it you need the AWS CLI with the Session Manager plugin and access to the account:

```bash
# The instance id is the app_server_instance_id Terraform output.
aws ssm start-session --region ap-south-1 --target <instance-id> \
  --document-name AWS-StartPortForwardingSession --parameters portNumber=5340,localPortNumber=5340
```

Then browse to http://localhost:5340 and sign in as `admin`. The password is on the server, readable by root only:

```bash
aws ssm start-session --region ap-south-1 --target <instance-id>
sudo cat /var/lib/cowos/seq-admin-password
```

Seq's events are on an 8 GB filesystem of their own (`/var/lib/cowos/seq.img`), so they can't fill the server's disk; when it is full, Seq stops taking new events. They live on the app server, so replacing the server loses them; the CloudWatch copy remains. To upgrade Seq, change `SEQ_IMAGE` in `app-server/deploy.sh`.

## Known gaps

| Gap | Effect | Needed by |
|-----|--------|-----------|
| The API isn't given the CloudFront origin secret (`Cowos:OriginSecret`) | The API resolves no tenant from a hostname | Tenant domains (D4) |
| Login keys are files protected only by permissions | NFR-SEC-10 calls for AWS Secrets Manager | Production |
| CloudFront to the load balancer is plain HTTP with an origin secret header | No TLS on that hop | Tenant domains (D4) |
| Seq has no backup and no alerts are set up in it | Searchable history is lost with the server; nobody is told about errors (NFR-OBS-05) | Production |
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
