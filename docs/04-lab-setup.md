# Lab setup

| Layer | Use for | Do not use for |
|---|---|---|
| macOS + Colima/Docker Desktop + kind | manifests, admission behaviour | isolation conclusions (nodes are containers in one VM) |
| Dedicated Ubuntu 24.04 VM (snapshot it) | runc tracing, detections | shared workloads |
| Disposable EC2 | cloud boundary (IMDS, node role) | anything holding real credentials |

```bash
brew install colima docker kubectl kind
colima start --cpu 4 --memory 8
kind create cluster --name oer          # pin --image with its @sha256 digest from the kind release notes
kubectl version
docker exec oer-control-plane sh -c 'uname -r; runc --version; containerd --version; stat -fc %T /sys/fs/cgroup'
```
The macOS kernel is irrelevant: record the Linux VM's kernel. kind 0.33.0 defaults to Kubernetes 1.37.0.

EC2: no instance profile, IMDSv2 required with hop limit 1 (or IMDS disabled), no inbound access
except through your chosen admin path, terminate after use.
