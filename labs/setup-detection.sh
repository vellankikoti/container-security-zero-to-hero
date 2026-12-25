#!/usr/bin/env bash
# Rebuild the detection lab on a fresh Kubernetes playground. Run from the repository root.
set -euo pipefail
cd "$(dirname "$0")/.."
kubectl apply -f labs/manifests/matrix.yaml
helm repo add falcosecurity https://falcosecurity.github.io/charts >/dev/null
helm repo add cilium https://helm.cilium.io >/dev/null
helm repo update >/dev/null
helm upgrade --install falco falcosecurity/falco --version 9.2.2 -n falco --create-namespace \
  --set driver.kind=modern_ebpf --set tty=true \
  --set-file 'customRules.oci\.yaml=labs/detections/falco/oci_escape_rules.yaml' >/dev/null
helm upgrade --install tetragon cilium/tetragon --version 1.8.0 -n kube-system >/dev/null
kubectl -n falco rollout status ds/falco --timeout=300s
kubectl -n kube-system rollout status ds/tetragon --timeout=300s
kubectl apply -f labs/detections/tetragon/
kubectl -n oer-open get pod seccomp-only >/dev/null 2>&1 || kubectl -n oer-open run seccomp-only --image=python:3.13-alpine \
  --overrides='{"spec":{"securityContext":{"seccompProfile":{"type":"RuntimeDefault"}}}}' -- sleep 3600
kubectl -n oer-open wait --for=condition=Ready pod/hostusers pod/seccomp-only --timeout=180s
sleep 20
echo "--- versions (copy into your notes)"; date -u +%FT%TZ; uname -r; helm list -A
echo "--- Tetragon policies (all must say enabled)"
kubectl -n kube-system exec ds/tetragon -c tetragon -- tetra tracingpolicy list
