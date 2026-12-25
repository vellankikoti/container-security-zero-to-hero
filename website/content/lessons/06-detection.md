---
title: "Catch it happening"
kicker: "Lesson 6 of 7 · Detection"
lede: "Knock on the walls while Falco and Tetragon listen."
playground: "Kubernetes cluster"
tools: "kubectl, helm"
goal: "Turn four actions into alerts"
---
<div class="story" markdown>Walls are good. A camera is how you learn that somebody is pushing on them.</div>

<div class="flow" data-flow="detect"></div>

## Step 1. Install both sensors
```bash
./labs/setup-detection.sh
```
This takes a few minutes. **You should see** every `oer-` policy listed as `enabled`.

## Step 2. Knock four times
```bash
P="kubectl -n oer-open exec hostusers --"
$P sh -c ': >> /proc/sys/kernel/core_pattern'
$P unshare -U true
$P python3 -c 'import socket; socket.socket(38, socket.SOCK_SEQPACKET, 0)'
$P sh -c 'ln -sf /tmp/x /dev/null'
sleep 10
```
The first line fails with `Read-only file system`. Good. The last breaks `/dev/null` inside this test Pod only.

## Step 3. Read Falco
```bash
kubectl -n falco logs -l app.kubernetes.io/name=falco -c falco --tail=-1 --prefix=true |
  grep -E 'escape surface|dev node symlinked|userns unshare|AF_ALG socket'
```
**You should see** all four. Search for the message text, because Falco's text output does not print rule names. We learned that by declaring it blind when it was not.

??? info "Why do I see three of each?"
    On a kind cluster the nodes are containers sharing one kernel, so every agent sees every event. Count events once.

## Step 4. Read Tetragon
```bash
kubectl -n kube-system exec ds/tetragon -c tetragon -- tetra tracingpolicy list
```
**Look at** the `NPOST` column: events reported per policy.

??? example "A real miss"
    Our first policy watched only `openat`. The shell in this image used `open`. Falco alerted, the policy counted nothing. The policy in the repository covers both.

## Step 5. The quiet test
```bash
kubectl -n oer-open delete pod hostusers && kubectl apply -f labs/manifests/matrix.yaml
kubectl -n oer-open wait --for=condition=Ready pod/hostusers --timeout=90s
kubectl -n oer-open exec hostusers -- sh -c 'echo ok > /tmp/f; ln -sf /tmp/f /tmp/g; cat /proc/sys/kernel/core_pattern >/dev/null'
sleep 10
kubectl -n falco logs -l app.kubernetes.io/name=falco -c falco --since=15s | grep -cE 'escape surface|dev node symlinked|userns unshare|AF_ALG socket'
```
**You should see** `0`. A rule that fires on normal work gets switched off by the people who receive it.

- [ ] I saw each probe in Falco
- [ ] I can explain the miss

