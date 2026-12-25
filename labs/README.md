# Labs

Run every command from the top folder of the repository. The [lessons](https://vellankikoti.github.io/container-security-zero-to-hero/) say when and why.

| Lesson | You run |
|---|---|
| Set up | `./labs/preflight.sh` |
| 1 and 5 | `labs/manifests/` |
| 3 | `./labs/docker-controls/run.sh` |
| 4 | `sudo ./labs/runc-trace/run.sh` |
| 6 | `./labs/setup-detection.sh` |
| 7 | `./labs/blocked-attempts.sh`, then `./labs/mount-bpf.sh` |

Detection rules are in [detections/](detections/). Both `run.sh` scripts overwrite the saved results beside them.
