# Lab 5: detection with Falco and Tetragon

**Objective:** see which harmless probes each sensor records.
**Tested** step by step on iximuz Labs (3-node kind cluster, kernel 6.1.194, Kubernetes 1.37.0).
Another kernel or chart version can give different results. Run everything from the repository root.

## Step 1: set up
```bash
./labs/setup-detection.sh
```
Takes a few minutes. **Expected:** Falco and Tetragon roll out; every `oer-` policy says `enabled`
(`oer-userns-denied-exit` belongs to lab 6). Save the version lines in your notes.
**If it fails:** `kubectl get pods -A | grep -E 'falco|tetragon'`, then `kubectl logs` on the failing pod.

## Step 2: confirm Falco loaded our rules
```bash
kubectl -n falco logs -l app.kubernetes.io/name=falco -c falco --tail=-1 | grep 'oci.yaml'
```
**Expected:** `schema validation: ok`, once per node.

## Step 3: run the probes
```bash
P="kubectl -n oer-open exec hostusers --"
$P sh -c ': >> /proc/sys/kernel/core_pattern'      # fails: read-only. That is correct.
$P unshare -U true
$P python3 -c 'import socket; socket.socket(38, socket.SOCK_SEQPACKET, 0)'
$P sh -c 'ln -sf /tmp/x /dev/null'                 # breaks /dev/null in this pod only
sleep 10
```

## Step 4: read Falco
```bash
kubectl -n falco logs -l app.kubernetes.io/name=falco -c falco --tail=-1 --prefix=true |
  grep -E 'escape surface|dev node symlinked|userns unshare|AF_ALG socket'
```
Search for the **message**: Falco's text output does not print rule names.
**Expected:** all four. On kind you see each **three times**, because the nodes share one kernel;
only the agent on the pod's node adds the pod name.

## Step 5: read Tetragon
```bash
kubectl -n kube-system exec ds/tetragon -c tetragon -- tetra tracingpolicy list
```
**Expected:** `NPOST` at least 1 for the four probe policies.
**Lesson we learned:** the first version watched only `openat`, and Alpine's shell uses `open`, so it
missed the attempt. The committed policy covers both.

## Step 6: negative control, then clean up
```bash
kubectl -n oer-open delete pod hostusers && kubectl apply -f manifests/matrix.yaml
kubectl -n oer-open wait --for=condition=Ready pod/hostusers --timeout=90s
kubectl -n oer-open exec hostusers -- sh -c 'echo ok > /tmp/f; ln -sf /tmp/f /tmp/g; cat /proc/sys/kernel/core_pattern >/dev/null'
sleep 10
kubectl -n falco logs -l app.kubernetes.io/name=falco -c falco --since=15s | grep -cE 'escape surface|dev node symlinked|userns unshare|AF_ALG socket'
```
**Expected:** `0`.

**Done when:** you can say what each sensor saw, and why the counts differ.
