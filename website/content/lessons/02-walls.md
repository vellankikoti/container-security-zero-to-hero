---
title: "The four walls"
kicker: "Lesson 2 of 7 · Foundations"
lede: "Namespaces, capabilities, seccomp and cgroups, one knock at a time."
playground: "Ubuntu with Docker"
tools: "unshare, docker"
goal: "Explain what each wall restricts"
---
<div class="story" markdown>A container is a normal Linux process wearing blinkers, with some powers removed, a guard at the door and a ration card. All of them share one kernel.</div>

<div class="flow" data-flow="walls"></div>

## Step 1. Blinkers: namespaces
```bash
sudo unshare --uts sh -c 'hostname inside-ns; hostname'; hostname
sudo unshare --pid --fork --mount-proc ps -ef
```
**We saw**
```text
inside-ns
dev-machine
UID          PID    PPID  C STIME TTY          TIME CMD
root           1       0  0 10:48 pts/2    00:00:00 ps -ef
```
**What it means:** you renamed the machine and the machine did not notice. `ps` thinks it is alone in the world.

??? bug "Operation not permitted"
    You left out `sudo`. Creating these namespaces needs root.

## Step 2. A kind of root that is not root

!!! question "Guess first"
    As a normal user, can you become root inside a user namespace? If so, can you then rename the machine?

```bash
unshare --user --map-root-user sh -c 'id -u; cat /proc/self/uid_map; hostname x'
```
**We saw**
```text
0
         0       1001          1
hostname: you must be root to change the host name
```
??? success "Meaning"
    Yes, and no. User `0` inside is user `1001` outside, for exactly one ID. You are king of a very small country.

## Step 3. Root in pieces: capabilities
```bash
docker run --rm busybox:1.36 sh -c 'grep CapEff /proc/self/status; ip link set lo mtu 1400'
docker run --rm --cap-add NET_ADMIN busybox:1.36 sh -c 'grep CapEff /proc/self/status; ip link set lo mtu 1400 && echo changed'
```
**We saw**
```text
CapEff: 00000000a80425fb
ip: SIOCSIFMTU: Operation not permitted
CapEff: 00000000a80435fb
changed
```
**What it means:** one bit, number 12 (`NET_ADMIN`), decided it.

## Step 4. The guard: seccomp
```bash
docker run --rm busybox:1.36 sh -c 'grep Seccomp: /proc/self/status; unshare -U true && echo allowed'
docker run --rm --security-opt seccomp=unconfined busybox:1.36 sh -c 'grep Seccomp: /proc/self/status; unshare -U true && echo allowed'
```
**We saw**
```text
Seccomp:        2
unshare: unshare(0x10000000): Operation not permitted
Seccomp:        0
allowed
```
**What it means:** root in the container was refused something your ordinary user could do in step 2.

## Step 5. The ration card: cgroups
```bash
docker run --rm --pids-limit 20 busybox:1.36 sh -c 'cat /sys/fs/cgroup/pids.max'
```
**We saw** `20`. On an older cgroup v1 machine the file is `/sys/fs/cgroup/pids/pids.max`.

## Check yourself
??? question "Which wall still helps if the kernel itself has a bug?"
    Seccomp can, if it blocks the call that reaches the bug. None of the four repairs the kernel. Patch it.

- [ ] I can explain each wall in one sentence

