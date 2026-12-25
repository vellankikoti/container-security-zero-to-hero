# Experiments, findings and limits

## Design correction: use a 2x2, not three arms
User namespaces (`hostUsers`) are independent of Pod Security level. Comparing
default / Restricted / userns changes two variables at once. Test
{privileged-level, restricted} x {hostUsers true, false}.

Also: for `hostUsers: false` pods, Pod Security admission **stops checking** `runAsNonRoot` and
`runAsUser` ([docs](https://kubernetes.io/docs/concepts/workloads/pods/user-namespaces/)).
A "restricted + userns" pod may run as root inside the container. Set the fields explicitly and record the UID.

Requirements per Kubernetes docs: stable in 1.36; Linux 6.3+ in practice; containerd 2.0+; runc 1.2+.

## Verified here (E = experiment)
Environment: nested VM, kernel 6.18.44-fc-v5705, Ubuntu 24.04, **cgroup v1**, no AppArmor observed,
runc 1.5.3, containerd 2.4.3, Docker 29.10.2. This is not a stock Ubuntu or EKS node.

- **E1** `runc spec` default: caps KILL, NET_BIND_SERVICE, AUDIT_WRITE; NoNewPrivs 1; no seccomp; no userns.
- **E2** adding a user namespace: container UID 0 is host UID 100000; capability mask reads the same inside.
- **E3** Docker matrix (`experiments/controls/results.txt`):

| Probe | default | hardened | hardened, seccomp off | default, seccomp off | default + SYS_ADMIN |
|---|---|---|---|---|---|
| open core_pattern for write | EROFS | EACCES | EACCES | EROFS | EROFS |
| AF_ALG socket | EPERM | EPERM | EAFNOSUPPORT | EAFNOSUPPORT | EPERM |
| unshare(user) | EPERM | EPERM | **allowed** | **allowed** | **allowed** |

Readings: with seccomp off, a non-root process with no capabilities and no-new-privileges could
still create a user namespace on this kernel. `EAFNOSUPPORT` shows this kernel has no AF_ALG, so
Docker's `EPERM` is a filter result, and **this host cannot test CVE-2026-31431**.
These results are Docker's profile, not Kubernetes'.

This lab's runc 1.5.3 is inside the upstream affected range for CVE-2026-151720; per the advisory,
Docker and containerd do not use the vulnerable option.

## Not yet run
Latency and false-positive measurement; any vulnerability validation. Kubernetes and detection results
from the iximuz cluster are in [notes](../notes/).

## Hypotheses
- H1 userns reduces impact for more classes than any other single control. Caveat: for 52881 the advisory names rootless runc, not userns.
- H2 Restricted does not stop setup-phase bugs.
- H3 behaviour rules survive exploit variation better than CVE signatures.
- H4 Tetragon syscall kprobes do not see calls that seccomp rejects, while syscall tracepoints may see some. **Kprobe half confirmed here over repeated trials with seccomp as the only change** ([notes/lab05.md](../notes/lab05.md)). A `sys_exit` tracepoint policy did see refused calls (10 of 10, second cluster).

## Validating vulnerabilities safely
Compare version and package changelog, then observe the fix behaviour with upstream's own regression
tests on an isolated VM. Do not write or run escape exploits.
