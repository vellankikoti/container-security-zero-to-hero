# Lab 3 notes: what runc does before the program starts

**Where:** iximuz Labs `dev-machine`, kernel 6.1.194, cgroup v2, runc 1.5.3.

## Measured
- Host view of container init: default container UID 0; user-namespace container UID 100000.
- Trace order: `execve /proc/self/fd/6 (runc init)`, `unshare` (mount, cgroup, UTS, IPC, PID, net),
  `pivot_root`, `PR_SET_NO_NEW_PRIVS`, `capset`, `execve /bin/sh`.
- After `pivot_root`: read-only `/`, `/proc/{bus,fs,irq,sys,sysrq-trigger}`; tmpfs over `/proc/acpi`;
  bind mounts over other paths from `/proc/thread-self/fd/N`.
- Docker container: `/proc/kcore` and `/proc/keys` are character device `1,3` with mount source `/null`.

## Interpretation (not proven by the measurements)
- Re-executing from a descriptor relates to the CVE-2019-5736 defence.
- Privileges are dropped after mounting, so setup is the window for mount-race bugs.

## Difference from the reference VM
`CLONE_NEWCGROUP` appears here; the reference VM used cgroup v1 and did not create a cgroup namespace.
