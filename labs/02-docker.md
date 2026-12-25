# Lab 2: Docker security settings

**Objective:** compare default, privileged and hardened containers.

```bash
for f in "" "--privileged" "--user 10001 --cap-drop ALL --security-opt no-new-privileges --read-only"; do
  echo "-- ${f:-default}"
  docker run --rm $f busybox:1.36 sh -c 'id -u; grep -E "^(CapEff|NoNewPrivs|Seccomp):" /proc/self/status; ls /dev | wc -l; touch /x && echo rootfs-writable'
done
```
**Expected** (from our VM; numbers can differ slightly):

| | default | privileged | hardened |
|---|---|---|---|
| UID | 0 | 0 | 10001 |
| CapEff | 00000000a80425fb | 000001fffeffffff | 0000000000000000 |
| NoNewPrivs | 0 | 0 | 1 |
| Seccomp | 2 | 0 | 2 |
| entries in /dev | 14 | 112 | 14 |
| root filesystem | writable | writable | read-only |

**Meaning:** `--privileged` removes most of the walls at once, including device access.

Then run the probe matrix and compare with the committed results:
```bash
./experiments/controls/run.sh && git diff experiments/controls/results.txt
```
**Troubleshooting:** `touch: Read-only file system` in the hardened run is the expected result, and gives a non-zero exit.
**Done when:** you can explain each cell, especially why seccomp-off allows a user namespace even for the hardened container.
