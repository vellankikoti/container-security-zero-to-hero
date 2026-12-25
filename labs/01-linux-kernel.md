# Lab 1: Linux kernel isolation

**Objective:** see the four building blocks of a container, without Docker for the first two. Steps 1 and 3-5 need root or Docker access; run step 2 as a normal user too.

**Background:** a container is a normal process with a restricted *view* (namespaces), restricted *powers* (capabilities), restricted *system calls* (seccomp) and restricted *resources* (cgroups). All containers share one kernel.

## 1. Namespaces
```bash
sudo unshare --uts sh -c 'hostname inside-ns; hostname'; hostname
sudo unshare --pid --fork --mount-proc ps -ef
```
**Expected:** `inside-ns`, then your unchanged hostname. The second `ps` shows only itself, as PID 1.
**Meaning:** same kernel, private view.

## 2. User namespaces
```bash
unshare --user --map-root-user sh -c 'id -u; cat /proc/self/uid_map; hostname x'
```
**Expected:** `0`, a one-line map, then `hostname: you must be root to change the host name`.
**Meaning:** "root" inside the new user namespace has no power over things owned outside it.

## 3. Capabilities (root's powers, split up)
```bash
docker run --rm busybox:1.36 sh -c 'grep CapEff /proc/self/status; ip link set lo mtu 1400'
docker run --rm --cap-add NET_ADMIN busybox:1.36 sh -c 'grep CapEff /proc/self/status; ip link set lo mtu 1400 && echo changed'
```
**Expected:** first fails with `Operation not permitted`; second prints `changed`. `CapEff` differs by one bit.
Decode with `capsh --decode=<value>` if installed.

## 4. Seccomp (system call filter)
```bash
docker run --rm busybox:1.36 sh -c 'grep Seccomp: /proc/self/status; unshare -U true && echo allowed'
docker run --rm --security-opt seccomp=unconfined busybox:1.36 sh -c 'grep Seccomp: /proc/self/status; unshare -U true && echo allowed'
```
**Expected:** `Seccomp: 2` and `Operation not permitted`; then `Seccomp: 0` and `allowed`.
Some distributions also restrict user namespaces with AppArmor. If the second is still denied, record that.

## 5. Cgroups (resource limits)
```bash
docker run --rm --pids-limit 20 busybox:1.36 sh -c 'cat /sys/fs/cgroup/pids.max 2>/dev/null || cat /sys/fs/cgroup/pids/pids.max'
```
**Expected:** `20`.

**Troubleshooting:** `unshare: Operation not permitted` on the host means you are not root or the platform restricts it. `Cannot connect to the Docker daemon`: pick a playground with Docker.
**Done when:** you can say in one sentence each what namespaces, capabilities, seccomp and cgroups restrict.
**Question to answer in your notes:** which of the four would still matter if the kernel itself had a bug?
