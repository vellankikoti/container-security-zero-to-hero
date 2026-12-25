# Labs, in order

Run on Killercoda or iximuz Labs playgrounds. Sessions expire, so clone, run, and save your notes each time.

```bash
git clone https://github.com/vellankikoti/oci-escape-research.git   # if private: use a short-lived, read-only token
cd oci-escape-research && ./labs/preflight.sh
```

| Lab | Playground | Tested by the author? |
|---|---|---|
| [1 Linux kernel isolation](01-linux-kernel.md) | Ubuntu | yes, in a different VM |
| [2 Docker security](02-docker.md) | Ubuntu with Docker | yes, in a different VM |
| [3 What runc does](03-runc-lifecycle.md) | Ubuntu with Docker | yes, in a different VM |
| [4 Kubernetes isolation](04-kubernetes.md) | Kubernetes | yes, iximuz, kernel 6.1 |
| [5 Detection: Falco and Tetragon](05-detection.md) | Kubernetes | yes, iximuz, kernel 6.1 |

**Rules for shared platforms**
- Only the harmless probes in these labs, only inside your own playground. No exploit code, no scanning, check the platform's terms.
- Never put a long-lived token or real credential into a playground. A GitHub fine-grained token limited to this repo, read-only, expiring in a day, is enough to clone.

**For every lab, write `notes/labNN.md`:** date, `preflight.sh` output, commands run, actual output, what differed from "Expected", and why you think so.
