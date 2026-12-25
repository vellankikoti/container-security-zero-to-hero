---
title: "Set up your playground"
kicker: "Before you start"
lede: "A disposable playground, the lab files and a notebook."
playground: "iximuz Labs or Killercoda"
tools: "git, bash"
goal: "Have a machine you can safely break"
---
<div class="story" markdown>You would not learn to drive on your own furniture. We break things somewhere disposable.</div>

**You need:** a browser and a playground on [iximuz Labs](https://labs.iximuz.com) or [Killercoda](https://killercoda.com).

| Lessons | Choose a playground with |
|---|---|
| 2, 3, 4 | Ubuntu with Docker |
| 5, 6, 7 | a Kubernetes cluster, `kubectl` and `helm` |

## Step 1. Get the lab files
```bash
git clone https://github.com/vellankikoti/container-security-zero-to-hero.git
cd container-security-zero-to-hero
```
**You should see:** `Cloning into 'container-security-zero-to-hero'...` and no error. Stay in this folder for every command.

## Step 2. Ask the machine what it can do
```bash
./labs/preflight.sh
```
**You should see** a list like this (an excerpt from one of our playgrounds):
```text
kernel    : 6.1.194
os        : Ubuntu 24.04.5 LTS
cgroup    : v2
btf       : yes
docker    : yes
strace    : MISSING
kubectl   : yes
```
**What it means:** `MISSING` is fine until a lesson needs the tool. `btf: yes` matters for lessons 6 and 7.

## Step 3. Start a notebook
```bash
mkdir -p notes && ./labs/preflight.sh > notes/my-machine.txt
```
Your results depend on the kernel and versions. Write them down before anything else.

- [ ] I cloned the repository
- [ ] I saved my machine's versions

??? tip "The playground expired"
    Nothing on it mattered. Start a new one and repeat steps 1 and 2. Copy your notes out before closing.

