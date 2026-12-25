---
title: "Watch runc build the walls"
kicker: "Lesson 4 of 7 · Isolation"
lede: "Trace the small program that builds every container."
playground: "Ubuntu with Docker"
tools: "runc, strace"
goal: "Explain why setup order matters"
---
<div class="story" markdown>Docker and Kubernetes both end at the same small program. It runs for a blink, and the order in which it works explains a family of vulnerabilities.</div>

<div class="flow" data-flow="runc"></div>

## Step 1. Install the listener
```bash
sudo apt-get update && sudo apt-get install -y strace
```
`strace` records what a program asks the kernel to do.

## Step 2. Trace a real container
```bash
sudo ./experiments/phase1/run.sh
```
**You should see** `evidence written to .../experiments/phase1/evidence`.

## Step 3. Who is root really?
```bash
cat experiments/phase1/evidence/02-default-hostview.txt experiments/phase1/evidence/02-userns-hostview.txt
```
**We saw** `Uid: 0` for the default container and `Uid: 100000` with a user namespace, although both say 0 inside.

## Step 4. Watch the order

!!! question "Guess first"
    Which comes first: switching to the new filesystem, or dropping root's powers?

```bash
grep -nE 'execve\("/proc/self/fd|unshare|pivot_root|PR_SET_NO_NEW_PRIVS|capset' experiments/phase1/evidence/03-syscalls.txt | cut -c1-160
```
**You should see**, in this order: `execve("/proc/self/fd/...` , `unshare(...)`, `pivot_root`, `PR_SET_NO_NEW_PRIVS`, `capset`.

??? success "Meaning"
    Filesystem first. runc is powerful while it handles paths that came from an image, which is where mount-race bugs live. Dropping capabilities protects you from your program, not from a bug during setup.

## Step 5. Check one protection from inside
```bash
docker run --rm busybox:1.36 sh -c 'ls -l /proc/kcore /proc/keys'
```
**We saw** both as character device `1, 3`. That is `/dev/null`, laid over sensitive files. CVE-2025-31133 abused this step by swapping what was used as the cover.

- [ ] I can explain why the order matters

