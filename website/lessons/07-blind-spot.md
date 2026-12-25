---
title: "The blind spot"
kicker: "Lesson 7 of 7 · Detection"
lede: "Harden a Pod and discover that one sensor stopped hearing."
playground: "Kubernetes cluster"
tools: "kubectl, helm"
goal: "Find the blind spot and close it"
---
<div class="story" markdown>You add seccomp. The attack is refused. You open your sensor to admire the evidence. It shows zero.</div>

[Open the scroll-driven scene](../scene/index.html){ .md-button .md-button--primary } Scroll to move one system call through the kernel.

## Step 1. Ten attempts, two Pods
Do lesson 6, step 1 first. Then:
```bash
./labs/blocked-attempts.sh
```

!!! question "Guess first"
    The second Pod refuses all ten. How many does the Tetragon kprobe policy record?

**We saw**
```text
== oer-open/hostusers on node-01
tetragon before: oer-userns-denied-exit[enabled]=0 oer-userns-unshare[enabled]=0
tetragon after : oer-userns-denied-exit[enabled]=0 oer-userns-unshare[enabled]=10
allowed=10 refused=0
falco alerts   : 10
== oer-open/seccomp-only on node-02
tetragon before: oer-userns-denied-exit[enabled]=0 oer-userns-unshare[enabled]=0
tetragon after : oer-userns-denied-exit[enabled]=10 oer-userns-unshare[enabled]=0
allowed=0 refused=10
falco alerts   : 10
```
??? success "Meaning"
    Zero. When seccomp refuses, the kernel returns before `sys_enter` and never calls the function the kprobe hooks. The call still leaves through `sys_exit`, where the second policy and Falco saw it.

## Step 2. Is it only unshare?
```bash
./labs/mount-bpf.sh
```
**We saw**, on the second run:

| 10 calls, all refused with EPERM | kprobe | exit tracepoint | Falco |
|---|---|---|---|
| mount, refused by permission check | 10 | 10 | 10 |
| mount, refused by seccomp | 0 | 10 | 10 |
| bpf, refused by permission check | 10 | 10 | 10 |
| bpf, refused by seccomp | 0 | 10 | 10 |

!!! warning "Discard your first run"
    Right after loading the policies, one control recorded nothing. The second run recorded ten. We have not proven why.

## What this does not show
One kernel (6.1.194), x86_64, three system calls, and seccomp's "return an error" action. The entry-side behaviour is already known, for example in [Datadog agent PR 63215](https://github.com/DataDog/datadog-agent/pull/63215). Source for the ordering: [kernel/entry/common.c](https://github.com/torvalds/linux/blob/v6.1/kernel/entry/common.c).

## The habit to take to work
After every hardening change, try a blocked action and check that your sensor still reports it.

- [ ] I can explain the zero without looking
