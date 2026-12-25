# Lab 1 notes: Linux kernel isolation

**Where:** iximuz Labs `dev-machine`, user `laborant`. Kernel 6.1.194, Ubuntu 24.04.5, cgroup v2,
runc 1.5.3, containerd 2.4.3, max_user_namespaces 14825.

## Measured
| Step | Result |
|---|---|
| `unshare --uts` as normal user | `Operation not permitted` |
| `sudo unshare --uts` | `inside-ns` inside; host name stayed `dev-machine` |
| `sudo unshare --pid --fork --mount-proc ps -ef` | only `ps`, as PID 1 |
| `unshare --user --map-root-user` as normal user | allowed; UID 0; map `0 1001 1`; changing hostname refused |
| `sysctl kernel.apparmor_restrict_unprivileged_userns` | key does not exist |

## In my own words
- What a namespace restricts:
- Why "root" inside the user namespace could not change the hostname:
- Why user namespaces are both a protection and a risk:

## Still to do
Steps 3 (capabilities), 4 (seccomp), 5 (cgroups).
