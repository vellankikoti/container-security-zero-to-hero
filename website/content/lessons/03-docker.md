---
title: "Docker, open and locked"
kicker: "Lesson 3 of 7 · Foundations"
lede: "The same image three ways: default, privileged and hardened."
playground: "Ubuntu with Docker"
tools: "docker"
goal: "See exactly what --privileged removes"
---
<div class="story" markdown>Somebody types <code>--privileged</code> to make an error go away. The error goes away. So do the walls.</div>

<div class="flow" data-flow="docker"></div>

## Step 1. Run the same image three ways

!!! question "Guess first"
    In the privileged container, will `/dev` have more or fewer entries? What will `Seccomp` say?

```bash
for f in "" "--privileged" "--user 10001 --cap-drop ALL --security-opt no-new-privileges --read-only"; do
  echo "-- ${f:-default}"
  docker run --rm $f busybox:1.36 sh -c 'id -u; grep -E "^(CapEff|NoNewPrivs|Seccomp):" /proc/self/status; ls /dev | wc -l; touch /x && echo rootfs-writable'
done
```
**We measured**

| | default | privileged | hardened |
|---|---|---|---|
| UID | 0 | 0 | 10001 |
| CapEff | `00000000a80425fb` | `000001ffffffffff` | `0000000000000000` |
| NoNewPrivs | 0 | 0 | 1 |
| Seccomp | 2 | 0 | 2 |
| entries in `/dev` | 15 | 134 | 15 |
| root filesystem | writable | writable | read-only |

The hardened run ends with `touch: /x: Read-only file system`. That error is the goal.

??? success "Meaning"
    Privileged means every capability, no seccomp and the host's devices. Note that UID and `NoNewPrivs` look the same as default, so they will never tell you a container is privileged.

## Step 2. Poke each configuration
```bash
./experiments/controls/run.sh
```
It tries three harmless actions in five configurations. **Look for** which setting lets `unshare_userns=allowed` through even for a non-root user with no capabilities.

??? success "Answer"
    Turning seccomp off. A non-root process with no capabilities could then still create a user namespace on our machines.

- [ ] I know why `--privileged` is not a small change
- [ ] I ran my own image with the hardened flags and fixed what broke

