# Lab 6: does hardening blind your detection?

**Objective:** find out whether a sensor still records an attempt that seccomp refuses.
**Needs:** lab 5 step 1.

## Step 1: run
```bash
./labs/blocked-attempts.sh
```
About two minutes. It tries `unshare -U` ten times in two pods that differ only in seccomp.

## Step 2: read the result
| Line | Meaning |
|---|---|
| `allowed` / `refused` | what the pod did |
| `oer-userns-unshare[...]=N` | Tetragon **kprobe** policy (hooks the syscall function) |
| `oer-userns-denied-exit[...]=N` | Tetragon **exit tracepoint** policy (reports refused calls only) |
| `falco alerts` | alerts naming this pod |

Subtract `before` from `after`.

## Measured
| 10 attempts | Falco | Tetragon kprobe | Tetragon exit tracepoint |
|---|---|---|---|
| allowed | 10 | 10 | 0 (it reports refusals only) |
| refused by seccomp | 10 | **0** | **10** |

From `./labs/blocked-attempts.sh` on a second, fresh cluster (pods on `node-01` and `node-02`).
The first two columns also matched an earlier run by hand on a kind cluster, kernel 6.1.194.

| | first cluster | second cluster |
|---|---|---|
| nodes | kind (containers, one kernel) | `cplane-01`, `node-01`, `node-02`, each Ubuntu 24.04.5 |
| Kubernetes | 1.37.0 | 1.38.0 |
| containerd | 2.3.4 | 2.4.4 |
| kernel | 6.1.194 | 6.1.194 |
| Falco / Tetragon | not recorded | 0.45.2 (chart 9.2.2) / 1.8.0 (chart 1.8.0) |

The kernel is the same in both, so this is not evidence about other kernels.

## Why (read in kernel source, v6.1 `kernel/entry/common.c`)
A seccomp refusal returns before `trace_sys_enter`, and the syscall function is never called.
The exit path can still call `trace_sys_exit`. The entry-side blindness is already known, for example in
[Datadog agent PR 63215](https://github.com/DataDog/datadog-agent/pull/63215).

## Limits
One syscall, one kernel. The exit policy has no access to arguments, so it reports any refused `unshare`.

**Done when:** you have filled both "not run" cells and can explain the result to a colleague.

## Step 3: mount and bpf
```bash
./labs/setup-detection.sh      # fresh playground only
./labs/mount-bpf.sh
```
Both pods are refused with `EPERM`: one by seccomp, one by the kernel's capability check.
**Measured:** without seccomp both sensors and both policies record 10 of 10; with seccomp the kprobe
records 0 while the exit tracepoint and Falco record 10. Numbers in [notes/lab05.md](../notes/lab05.md).

**Run it twice.** Our first batch after creating the policies recorded nothing for `mount` in the
control pod; the second run did. Discard the first run after loading a policy.
