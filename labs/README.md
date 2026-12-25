# Labs, in order

Run on Killercoda or iximuz Labs playgrounds. Sessions expire, so clone, run, and save your notes each time.

```bash
git clone https://github.com/vellankikoti/oci-escape-research.git
cd oci-escape-research && ./labs/preflight.sh
```

| Lab | Playground | Tested by the author? |
|---|---|---|
| [1 Linux kernel isolation](01-linux-kernel.md) | Ubuntu | yes, in a different VM |
| [2 Docker security](02-docker.md) | Ubuntu with Docker | yes, in a different VM |
| [3 What runc does](03-runc-lifecycle.md) | Ubuntu with Docker | yes, in a different VM |
| [4 Kubernetes isolation](04-kubernetes.md) | Kubernetes | yes, iximuz, kernel 6.1 |
| [5 Detection: Falco and Tetragon](05-detection.md) | Kubernetes | yes, iximuz, kernel 6.1 |
| [6 Does hardening blind detection?](06-blocked-attempts.md) | Kubernetes | partly; script and fix not run |

**Rules for shared platforms**
- Only the harmless probes in these labs, only inside your own playground. No exploit code, no scanning, check the platform's terms.
- Never put a long-lived token or real credential into a playground. A GitHub fine-grained token limited to this repo, read-only, expiring in a day, is enough to clone.

**For every lab, write `notes/labNN.md`:** date, `preflight.sh` output, commands run, actual output, what differed from "Expected", and why you think so.

## Playground expired?
Nothing on it matters: results live in `notes/`. Clone again, run `./labs/preflight.sh`, then for
labs 5 and 6 run `./labs/setup-detection.sh`.
