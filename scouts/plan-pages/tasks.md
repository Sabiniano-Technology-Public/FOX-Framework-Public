# Acceptance

- [ ] `fox plan` writes PLAN.md, index.html and offidia.html; output is deterministic.
- [ ] Default mode exposes no task titles, owners or milestone names; `plan.details: true` adds them.
- [ ] Circular or missing dependencies hold the command without writing.
- [ ] `fox plan --check` exits non-zero when the plan is stale.
- [ ] `fox sync` regenerates the plan when enabled.
- [ ] README block and status strip link to the plan.
- [ ] Workflows honour `FOX_RUNS_ON`.
