---
title: "Findings"
lede: "What we measured, and where each result stops."
---
Kernel 6.1.194 unless noted. **Measured** means we ran it.

| Finding | Limit |
|---|---|
| A default Pod had no seccomp filter; a default Docker container did | our clusters' settings |
| A `hostUsers: false` Pod ran on 6.1 without a token volume and failed with one | Secret volumes not tested |
| On kind, one event produced three Falco alerts | containers sharing a kernel |
| A rule on `openat` alone missed an `open` | |
| Refusals by seccomp were not recorded by syscall kprobes for `unshare`, `mount`, `bpf` | one kernel, x86_64 |
| `sys_exit` tracepoint policies and Falco recorded them | exit policy has no arguments |

Full notes: [on GitHub](https://github.com/vellankikoti/container-security-zero-to-hero/tree/main/research/notes).
