# Lab 4 notes: Kubernetes isolation, 2x2

**Where:** iximuz Labs, 3-node kind cluster, Kubernetes 1.37.0, node containerd 2.3.4, kernel 6.1.194.
Node runc version: not yet recorded.

## Measured (`labs/manifests/probe.sh`)
| Pod | UID | CapEff | NoNewPrivs | Seccomp | uid_map | create userns |
|---|---|---|---|---|---|---|
| open / hostUsers true | 0 | `00000000a80425fb` | 0 | 0 | `0 0 4294967295` | allowed |
| open / hostUsers false | 0 | `00000000a80425fb` | 0 | 0 | `0 3827630080 65536` | allowed |
| restricted / hostUsers true | 10001 | `0` | 1 | 2 | `0 0 4294967295` | denied |
| restricted / hostUsers false | 10001 | `0` | 1 | 2 | `0 3306553344 65536` | denied |

## Observations
- The default Pod has **no seccomp filter**, unlike the default Docker container in lab 2.
- User-namespace Pods **ran on kernel 6.1**, although the docs say about 6.3 is needed in practice.

## Hypothesis tested: tokens and old kernels
**Prediction:** a `hostUsers: false` Pod that mounts the service account token fails on kernel 6.1.

**Test:** `kubectl -n oer-open run userns-token --image=python:3.13-alpine --overrides='{"spec":{"hostUsers":false}}' -- sleep 3600`

**Result (measured):** `RunContainerError`: `failed to set MOUNT_ATTR_IDMAP on .../kubernetes.io~projected/kube-api-access-...: invalid argument`.
The same kind of Pod with `automountServiceAccountToken: false` ran.

**Not yet tested:** the same Pod on kernel 6.3+; Secret and other tmpfs volumes on 6.1.

## Admission check (measured)
`kubectl -n oer-restricted run bad --image=busybox:1.36 --dry-run=server -- sleep 60` was refused by
`restricted:latest` for four reasons: `allowPrivilegeEscalation`, capabilities not dropped,
`runAsNonRoot` not true, no `seccompProfile`.

Same command with `"hostUsers": false` added: refused for **three** reasons. The `runAsNonRoot` check
is skipped, matching the Kubernetes user-namespace documentation.
