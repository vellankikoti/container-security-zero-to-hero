# Findings on one page

Kernel 6.1.194 unless noted. **Measured** means we ran it. Details are in [notes](../notes/).

| # | Finding | Evidence | Limit |
|---|---|---|---|
| 1 | A default Pod had no seccomp filter; a default Docker container did | measured | our clusters' kubelet settings |
| 2 | A `hostUsers: false` Pod ran on 6.1 without a token volume and failed with one | measured | Secret volumes not tested |
| 3 | On kind, one event produced three Falco alerts | measured | containers sharing a kernel |
| 4 | A Tetragon rule on `openat` alone missed an `open` | measured | |
| 5 | Refusals by seccomp were not recorded by syscall kprobes for `unshare`, `mount`, `bpf` | measured, 10 attempts each | one kernel, x86_64, error-return action only |
| 6 | `sys_exit` tracepoint policies and Falco recorded them | measured | exit policy has no syscall arguments |

One first run after loading a policy recorded nothing in a control. The cause is not established.

**See it:** download [interactive.html](interactive.html) and open it in a browser.
