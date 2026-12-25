# Lab 5 notes: detection

**Where:** iximuz Labs, 3-node kind cluster, kernel 6.1.194. Falco installed with Helm, `modern_ebpf`.
Falco and chart versions: not yet recorded.

## Falco, measured
| Probe (pod oer-open/hostusers) | Result |
|---|---|
| open `core_pattern` for write | refused (EROFS); **alerted**, `res=EROFS` |
| `unshare -U true` | succeeded; **alerted**, `res=SUCCESS` |
| `cat /etc/shadow` (built-in rule, control) | alerted |

Alerts carried pod name, namespace and image.

## Observations
- A built-in rule ("Executing binary not part of base image") fired on a `mount` in a `falco-yaml`
  volume path at startup. Likely a false positive from the deployment itself.
- First reading of "no alert" was a mistake: the search used the rule name, which text output omits.

## Not yet tested
`/dev/null` symlink, AF_ALG, negative control, Tetragon, latency, false-positive rate.
