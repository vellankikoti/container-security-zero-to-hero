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
Kernel and sensor versions of the second cluster: not yet recorded.

## Why (read in kernel source, v6.1 `kernel/entry/common.c`)
A seccomp refusal returns before `trace_sys_enter`, and the syscall function is never called.
The exit path can still call `trace_sys_exit`. The entry-side blindness is already known, for example in
[Datadog agent PR 63215](https://github.com/DataDog/datadog-agent/pull/63215).

## Limits
One syscall, one kernel. The exit policy has no access to arguments, so it reports any refused `unshare`.

**Done when:** you have filled both "not run" cells and can explain the result to a colleague.
