# Run public FOX workflows on disposable self-hosted runners

FOX requires a dedicated public pool. Jobs wait for a matching runner when capacity is missing.
The former `FOX_RUNS_ON` and `FOX_CI_OS` overrides have no effect.

| Workload | Required labels on the same runner | Node |
| --- | --- | --- |
| Reusable CI, Linux | `self-hosted`, `fox-public-ephemeral`, `linux` | 20 and 22 |
| Reusable CI, macOS | `self-hosted`, `fox-public-ephemeral`, `macOS` | 20 and 22 |
| Reusable CI, Windows | `self-hosted`, `fox-public-ephemeral`, `windows` | 20 and 22 |
| Other Actions jobs | `self-hosted`, `fox-public-ephemeral`, `linux` | Per workflow |

## Isolate the pool before enabling Actions

1. Restrict runner access to the intended public repository. Exclude this repository from all
   private, deployment and general-purpose runner groups. Check organization and enterprise grants.
   A contributor can propose changes to workflow files, so enforce separation outside the YAML.
2. Provision a clean VM per job. Register a just-in-time or `--ephemeral` runner with its native
   OS labels and `fox-public-ephemeral`. Forward diagnostic logs and destroy the entire VM
   after the job, including after cancellation or failure. A label alone cannot enforce disposal.
3. Deny access to production and private networks, cloud metadata, host sockets, persistent
   credentials and shared writable caches. Use a separate public pool for each forge.
4. Require approval for all outside contributors in the repository's Actions settings.
   Restrict deployment environments and release tags to reviewed code. Keep signing keys
   and other long-lived credentials off validation machines.

## Review changes and verify routing

The standard CI and CodeQL jobs skip pull requests from forks. A skipped job provides no test
evidence. Review outside changes, especially workflow and script edits, before bringing them
onto a maintainer branch. Validate that exact revision on the isolated pool before merging.

IssueOps accepts only `/fox score` and `/fox digest` from owners, members or collaborators.
Fleet applies the same author rule to issues labeled `fox:fleet`. Neither job needs a write token.

Run `node bin/fox test bootstrap` to check the workflow and both generated mirrors. In Actions,
verify all six Node and OS combinations finish successfully and confirm that each VM is destroyed.
If a job queues, check runner access, labels and pool capacity. Keep private runners excluded.

Repositories using `fox bootstrap --with-ci` need their own isolated capacity for the reusable
workflow. Review this requirement before adopting an updated reference. After changing
`.github/workflows/fox-reusable.yml`, run `node bin/fox sync` and review both generated Gitea
and Forgejo workflows. Verify the target forge enforces every requested label before enabling it.

## GitHub references

- [Runner labels and groups](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/use-in-a-workflow)
- [Ephemeral runner lifecycle](https://docs.github.com/en/actions/reference/runners/self-hosted-runners#ephemeral-runners-for-autoscaling)
- [Security guidance for self-hosted runners](https://docs.github.com/en/actions/reference/security/secure-use#hardening-for-self-hosted-runners)

## FoxForge Guard on the public framework

The read-only [Guard workflow](../.github/workflows/foxforge-guard.yml) runs on a disposable x64 Linux runner in the public pool. It compiles a Rust policy without checking out project code. The runner needs Python 3, Bash and access to the pinned Rust toolchain. Use an ordinary merge commit so the two parents and prior successful Guard job can be compared.

Guard checks the live head and base for a same-repository pull request into `main`. The push audit looks up its linked PR and earlier result. It flags direct writes after the update. It cannot stop a push or substitute for branch rules, independent approval, the full OS matrix or CodeQL. The existing local `fox guard` command compares staged plans and reports, a different task.

Use [the repository template](https://github.com/Sabiniano-Technology-Public/FOX-Org-Tamplate) for new projects. Private jobs and public jobs must never share runner access. Do not copy the public runner label onto an internal machine.
