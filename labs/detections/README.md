# Detection pack

| Behaviour | Relevant classes | Falco | Tetragon |
|---|---|---|---|
| write open of core_pattern / sysrq-trigger (Falco also release_agent) | 2025 races, 0492 | yes | yes (not release_agent) |
| symlink onto /dev/null or /dev/console | 31133, 52565 preconditions | yes | yes (symlinkat only) |
| unshare(CLONE_NEWUSER) from a container | 0185, 1086 preconditions | yes | yes (not clone/clone3) |
| AF_ALG socket from a container | 31431 | yes | yes |

**Status**
- Falco: all four rules alerted on live probes in a kind cluster, kernel 6.1; see [notes/lab05.md](../../research/notes/lab05.md).
  Not measured: latency, false-positive rate, `release_agent`.
- Tetragon: version 1 policies loaded on kernel 6.1 and **missed** an `open()` of core_pattern (they hooked
  only `openat`). Version 2 was retested on the same probe and counted it.

**Known gaps**
- Nothing here detects the setup-phase race itself; these rules watch preconditions and consequences.
- Path matching misses relative paths, `..` and symlinked paths.
- Tetragon policies match syscall arguments, which are easier to evade than kernel-object hooks.
  Object hooks may miss attempts that fail early (EROFS). Measure both.

## Test on your VM
```bash
sudo labs/detections/falco/run-falco.sh && labs/detections/falco/triggers.sh && docker logs falco | grep '"rule"'
```
Expected: core_pattern, devnull and unshare triggers alert; `negative-control` does not.
AF_ALG alerts depend on whether a failed call is reported. Treat every expectation as unproven.

Tetragon: install from the release tarball (`install.sh`), then copy `tetragon/*.yaml` to
`/etc/tetragon/tetragon.tp.d/`, restart, and watch `tetra getevents`.

**Latency:** event time minus the trigger's `start=` time includes container startup. For real
numbers, timestamp inside the container just before the call. Run 30+ repetitions and report p50/p95.
**False positives:** run 24 h against a normal workload set and report alerts per rule.
