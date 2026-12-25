# Lab 2 notes: Docker security settings

**Where:** iximuz Labs `dev-machine`, kernel 6.1.194. Image `busybox:1.36`.

## Measured
| | default | `--privileged` | hardened |
|---|---|---|---|
| UID | 0 | 0 | 10001 |
| CapEff | `00000000a80425fb` | `000001ffffffffff` | `0000000000000000` |
| NoNewPrivs | 0 | 0 | 1 |
| Seccomp | 2 | 0 | 2 |
| entries in /dev | 15 | 134 | 15 |
| root filesystem | writable | writable | read-only |

## Difference from the lab's reference VM
Privileged `CapEff` was `000001fffeffffff` there: bit 24 (`CAP_SYS_RESOURCE`) was missing because
that sandbox did not have it. `/dev` counts depend on the host's devices.

## In my own words
- What `--privileged` removes:
- Which hardened setting made `/x` fail:
