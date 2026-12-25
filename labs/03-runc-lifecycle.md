# Lab 3: what runc does before your program starts

**Objective:** trace a container's creation. See [architecture](../docs/02-architecture.md).

```bash
command -v strace || apt-get update && apt-get install -y strace
./experiments/phase1/run.sh
cat experiments/phase1/evidence/02-default-hostview.txt experiments/phase1/evidence/02-userns-hostview.txt
grep -nE 'execve\("/proc/self/fd|unshare|pivot_root|PR_SET_NO_NEW_PRIVS|capset' experiments/phase1/evidence/03-syscalls.txt
```
**Expected:** host UID `0` for the default container and `100000` with a user namespace. The last command shows, in order: runc re-executing from a file descriptor, `unshare`, `pivot_root`, no-new-privileges, `capset`.

The script **overwrites** `evidence/`. Run `git diff --stat` to see the change, then keep your copy in `notes/`.
**Interpretation and troubleshooting:** [runbook](../docs/01-runbook.md).
**Done when:** you can explain why the order matters for the mount-race CVEs in [the matrix](../docs/00-phase0-cve-matrix.md).
