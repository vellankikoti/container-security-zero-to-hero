---
title: "From YAML to a process"
kicker: "Lesson 1 of 7 · Foundations"
lede: "Follow one Pod from your keyboard to a running process."
playground: "Kubernetes cluster"
tools: "kubectl"
goal: "Name every actor and what it does"
---
<div class="story" markdown>You press Enter on <code>kubectl apply</code>. A moment later something is running. Nine different actors worked for you, and only one of them builds walls.</div>

**Watch it first.** Press *Next* and follow the dot.

<div class="flow" data-flow="apply"></div>

This lesson describes standard Kubernetes behaviour. The one thing we measured ourselves is step 2 below.

## Step 1. Make a place to experiment
```bash
kubectl apply -f labs/manifests/matrix.yaml
kubectl get ns | grep oer
```
**You should see** `oer-open` and `oer-restricted`. One lets almost anything in. One enforces Pod Security *Restricted*.

## Step 2. Meet the checkpoint

!!! question "Guess first"
    You ask the restricted namespace for a plain Pod with no security settings. How many complaints?

```bash
kubectl -n oer-restricted run bad --image=busybox:1.36 --dry-run=server -- sleep 60
```
`--dry-run=server` runs every check and creates nothing.

**You should see** `Forbidden`, naming four things: `allowPrivilegeEscalation`, `capabilities`, `runAsNonRoot` and `seccompProfile`.

??? success "Answer and meaning"
    Four. Admission is a gate at creation time. It limits what a Pod may **ask for**. It does not protect against a bug in the runtime or kernel.

## Step 3. Follow a Pod that is let in
```bash
kubectl -n oer-open get pod hostusers -o wide
kubectl -n oer-open describe pod hostusers | sed -n '/Events/,$p'
```
**You should see** events such as `Scheduled`, `Pulled`, `Created`, `Started`. Match each one to a step in the diagram.

- [ ] I can say what the scheduler does and does not do
- [ ] I can name the actor that talks to containerd

