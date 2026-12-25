# Lab 4: Kubernetes isolation (tested on kernel 6.1; see notes/lab04.md)

**Objective:** 2x2 comparison of Pod Security level and user namespaces.

```bash
kubectl version; kubectl get nodes -o wide     # record server, kernel and runtime versions
kubectl apply -f manifests/matrix.yaml
./manifests/probe.sh
```
**Expected (prediction, to verify):**

| Pod | UID | CapEff | uid_map |
|---|---|---|---|
| open/hostusers | 0 | non-zero | `0 0 4294967295` |
| open/userns | 0 | non-zero | starts at a high host ID |
| restricted/hostusers | 10001 | all zero | `0 0 4294967295` |
| restricted/userns | 10001 | all zero | starts at a high host ID |

`Seccomp` may be `0` in the open pods, unlike Docker in lab 2. Record it either way.

**Then try to break policy:** this should be rejected by admission.
```bash
kubectl -n oer-restricted run bad --image=busybox:1.36 --dry-run=server -- sleep 60
```
**Troubleshooting:** user namespace pods stuck or failing: check `kubectl describe pod`. They need recent Kubernetes, containerd 2.0+, runc 1.2+ and idmap mount support in practice Linux 6.3+. If the playground is too old, record that and run only the two `hostusers` pods.
**Clean up:** `kubectl delete -f manifests/matrix.yaml`
**Done when:** the table is filled with your real values and each difference is explained.
