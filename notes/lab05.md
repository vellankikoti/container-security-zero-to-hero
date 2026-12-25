# Lab 5 notes: detection

**Where:** iximuz Labs, 3-node kind cluster, kernel 6.1.194. Falco installed with Helm, `modern_ebpf`.
Falco and chart versions: not yet recorded.

## Falco, measured
| Probe (pod oer-open/hostusers) | Result |
|---|---|
| open `core_pattern` for write | refused (EROFS); **alerted**, `res=EROFS` |
| `unshare -U true` | succeeded; **alerted**, `res=SUCCESS` |
| `cat /etc/shadow` (built-in rule, control) | alerted |
| AF_ALG socket | succeeded; **alerted** |
| `ln -sf /tmp/x /dev/null` | succeeded; **alerted** |
| negative control (normal file, normal symlink, read `core_pattern`) | 0 alerts from our rules |

Alerts carried pod name, namespace and image.

## Observations
- A built-in rule ("Executing binary not part of base image") fired on a `mount` in a `falco-yaml`
  volume path at startup. Likely a false positive from the deployment itself.
- First reading of "no alert" was a mistake: the search used the rule name, which text output omits.

## Methodology finding: kind triples alert counts
Each event produced three alerts, one per Falco pod (`--prefix=true`). The nodes are containers on one
kernel, so every agent sees every event; only the agent on the pod's node (`falco-p7p5p`, on
`k8s-networking-worker`) added pod metadata. Count events once when measuring on this kind of cluster.

## Tetragon, measured
All four policies loaded and showed `enabled`.

| Probe | Result (policy version 1) |
|---|---|
| `: >> core_pattern` from Alpine shell | **missed** (`NPOST` 0) while Falco alerted |
| `openat` via `syscall(257, ...)` | counted (`NPOST` 1) |

**Inference:** the shell used `open`, which version 1 did not hook. Version 2 adds `open`, `openat2`
and `symlink`.

**Retest (measured):** the same shell probe against version 2 was counted (`NPOST` 1).

## Falco and Tetragon on the same probes (policy version 2)
| Probe (unconfined pod) | Falco | Tetragon |
|---|---|---|
| open core_pattern for write (refused, EROFS) | alerted | counted |
| unshare user namespace | alerted | counted |
| AF_ALG socket | alerted | counted |
| symlink onto /dev/null | alerted | counted |

Not covered by either test: user namespaces created through `clone`/`clone3`.

## H4: an attempt blocked by seccomp (restricted pod, `unshare -U`)
| Sensor | Result |
|---|---|
| Falco | 3 alerts (one event, three agents) |
| Tetragon syscall kprobe | nothing new (`NPOST` stayed 1) |

One trial. **Inference:** seccomp rejects the call before the hooked kernel function runs, while
Falco's tracepoint on syscall exit still fires. To do: repeat, and try a tracepoint-based TracingPolicy.

## H4 repeat: 10 blocked attempts
`oer-restricted/hostusers`, 10 runs of `unshare -U true`, 2 s apart. Counted on one agent of each sensor.

| Measure | Result |
|---|---|
| attempts refused by the pod | 10 / 10 |
| Falco alerts with `res=EPERM` | 10 / 10 (`falco-p7p5p`) |
| Tetragon `oer-userns-unshare` `NPOST` | 1 before, 1 after: 0 / 10 (`tetragon-qhg9l`) |

Control, `oer-open/hostusers`, 10 runs of the same command: 10 / 10 allowed, 10 / 10 Falco
`res=SUCCESS` alerts, Tetragon `NPOST` 1 to 11.

The two pods above also differ in UID, capabilities and `NoNewPrivs`, so a third pod isolates seccomp.

`oer-open/seccomp-only` (UID 0, `CapEff` `...425fb`, `NoNewPrivs` 0, only `seccompProfile: RuntimeDefault`
added): 10 / 10 refused, 10 / 10 Falco `res=EPERM`, Tetragon `NPOST` 11 to 11.

**Conclusion (measured, this cluster):** the seccomp refusal is what hides the attempt from this
kprobe policy. **Mechanism (inferred):** seccomp acts before the hooked function is entered.
**Not shown:** other kernels, other Tetragon hook types, other syscalls. Check existing Tetragon
documentation and issues before calling this new.

## H5: hooking syscall exit (prediction written before the test)
Linux v6.1 `kernel/entry/common.c`: `syscall_trace_enter` returns before `trace_sys_enter` when seccomp
refuses; `syscall_exit_work` calls `trace_sys_exit` without checking that entry was traced.
[Datadog agent PR 63215](https://github.com/DataDog/datadog-agent/pull/63215) reports the entry-side
blindness, so that half is prior work.

**Prediction:** `oer-userns-denied-exit` (a `raw_syscalls/sys_exit` policy) counts 10 of 10 refused
attempts from `oer-open/seccomp-only`.

**Result (measured, second cluster):** prediction held. Refused attempts: exit policy 10, kprobe
policy 0, Falco 10. Allowed attempts: exit policy 0, kprobe policy 10, Falco 10.

## H6: does the blind spot extend to mount and bpf? (prediction written before the test)
Both pods get `EPERM` for both calls (checked in Docker), from seccomp or from the capability check.

| 10 calls each | pod without seccomp | pod with RuntimeDefault |
|---|---|---|
| syscall kprobe | 10 | **0** |
| `sys_exit` tracepoint | 10 | 10 |
| Falco | 10 | 10 |

### H6 first run (10 calls each, all returned EPERM)
| Pod / call | kprobe | exit tracepoint | Falco |
|---|---|---|---|
| no seccomp / bpf | 10 | 10 | 10 |
| RuntimeDefault / bpf | 0 | 10 | 10 |
| RuntimeDefault / mount | 0 | 10 | 10 |
| no seccomp / mount | **0** | **0** | 10 |

The last row contradicts the prediction, so the mount result is **not yet valid**. It was the first
batch after the policies were created; agent warm-up is a guess. Rerun needed.

### H6 second run, policies already loaded (prediction held in every cell)
| Pod / call | kprobe | exit tracepoint | Falco |
|---|---|---|---|
| no seccomp / mount | 10 | 10 | 10 |
| no seccomp / bpf | 10 | 10 | 10 |
| RuntimeDefault / mount | 0 | 10 | 10 |
| RuntimeDefault / bpf | 0 | 10 | 10 |

The three other cells repeated their first-run values. Together with `unshare`, the kprobe blind spot
now appears for three system calls on kernel 6.1.194.

## Not yet tested
Latency, false-positive rate, the `release_agent` path, a cluster with separate kernels.
