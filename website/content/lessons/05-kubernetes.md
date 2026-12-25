---
title: "Kubernetes isolation, side by side"
kicker: "Lesson 5 of 7 · Isolation"
lede: "Four Pods, two security levels, with and without user namespaces."
playground: "Kubernetes cluster"
tools: "kubectl"
goal: "Compare what each Pod really got"
---
<div class="story" markdown>Four Pods, the same program. Two security levels, with and without a user namespace. They do not behave the same.</div>

<div class="flow" data-flow="userns"></div>

## Step 1. Create the four Pods
```bash
kubectl apply -f labs/manifests/matrix.yaml
kubectl get pods -A | grep oer-
```
**You should see** `hostusers` and `userns` in both namespaces, `Running`.

## Step 2. Ask each Pod what it got

!!! question "Guess first"
    Which of the four can still create a new user namespace?

```bash
./manifests/probe.sh
```
**We measured** (Kubernetes 1.37, kernel 6.1.194)

| Pod | UID | Seccomp | uid_map | new userns |
|---|---|---|---|---|
| open / hostUsers true | 0 | 0 | `0 0 4294967295` | allowed |
| open / hostUsers false | 0 | 0 | `0 3827630080 65536` | allowed |
| restricted / hostUsers true | 10001 | 2 | `0 0 4294967295` | denied |
| restricted / hostUsers false | 10001 | 2 | `0 3306553344 65536` | denied |

??? success "Meaning"
    The default Pod had **no seccomp filter**. A user namespace changes what root means on the node. It does not filter system calls. The strongest Pod has both.

## Step 3. The old-kernel surprise
```bash
kubectl -n oer-open run userns-token --image=python:3.13-alpine --overrides='{"spec":{"hostUsers":false}}' -- sleep 3600
sleep 30; kubectl -n oer-open get events --field-selector involvedObject.name=userns-token | tail -4
```
**On kernel 6.1 we saw**
```text
failed to set MOUNT_ATTR_IDMAP on .../kube-api-access-...: invalid argument
```
**What it means:** the service account token sits on tmpfs, and tmpfs gained the needed support in Linux 6.3. The Pods in step 1 ran because they mount no token. On a newer kernel you may see it run.
```bash
kubectl -n oer-open delete pod userns-token
```

## Step 4. A rule that relaxes itself
```bash
kubectl -n oer-restricted run bad --image=busybox:1.36 --overrides='{"spec":{"hostUsers":false}}' --dry-run=server -- sleep 60
```
**You should see** three complaints instead of four. `runAsNonRoot` is skipped, because root in a user namespace is not root on the node.

- [ ] I can say what a user namespace does and does not do

