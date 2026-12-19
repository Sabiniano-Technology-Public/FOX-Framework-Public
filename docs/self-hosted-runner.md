# Run FOX workflows on a self-hosted runner

Every FOX workflow can run on your own machine instead of GitHub-hosted runners. Use this when hosted
minutes are unavailable or you want builds on hardware you control. Nothing changes until you set the
variables below; unset, workflows keep using GitHub-hosted runners.

## 1. Pick the machine

Use a dedicated Linux VM or container host, not a laptop you work on: builds compete for memory and CPU.
2 vCPU and 4 GB RAM covers FOX itself; product builds (Rust, Node, Docker) need more.

## 2. Register the runner (repository or organisation owner)

Registering a runner is a GitHub settings change. Only the owner should do it.

1. GitHub → repository (or organisation) → **Settings → Actions → Runners → New self-hosted runner**.
2. Choose Linux and run the download and `./config.sh` commands GitHub shows on the VM. Add a label such
   as `fox` if several runners share the organisation.
3. Install it as a service so it survives reboots: `sudo ./svc.sh install && sudo ./svc.sh start`.

Use the registration token only on the VM. Never paste it into chat, issues, commits or logs.

## 3. Point the workflows at it

Settings → **Secrets and variables → Actions → Variables**:

| Variable | Example | Used by |
|---|---|---|
| `FOX_RUNS_ON` | `["self-hosted","linux"]` | pages, patrol, release, sync-trails, issueops, fleet-matrix, codeql |
| `FOX_CI_OS` | `[["self-hosted","linux"]]` | the reusable CI matrix (`fox-reusable.yml`) |

Set them at organisation level to cover every repository at once.

## Security

- Self-hosted runners execute workflow code from pull requests. Keep them on **private** repositories,
  or require approval for workflows from outside contributors.
- Give the runner user no access to production credentials. Workflows get secrets only through
  GitHub secrets or your secret store.
- To roll back, delete the variables. Workflows return to GitHub-hosted runners on the next run.
