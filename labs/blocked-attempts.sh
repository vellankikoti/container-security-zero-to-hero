#!/usr/bin/env bash
# 10 attempts of `unshare -U` per pod; what does each sensor record?
# Asks only the sensor agents on the pod's own node, so nothing is counted twice.
set -euo pipefail
run() { # namespace pod
  local ns=$1 pod=$2 node falco tg start ok=0 no=0
  node=$(kubectl -n "$ns" get pod "$pod" -o jsonpath='{.spec.nodeName}')
  falco=$(kubectl -n falco get pod -l app.kubernetes.io/name=falco --field-selector "spec.nodeName=$node" -o jsonpath='{.items[0].metadata.name}')
  tg=$(kubectl -n kube-system get pod -l app.kubernetes.io/name=tetragon --field-selector "spec.nodeName=$node" -o jsonpath='{.items[0].metadata.name}')
  counts() { kubectl -n kube-system exec "$tg" -c tetragon -- tetra tracingpolicy list |
    awk '$2 ~ /^oer-userns/ {printf "%s[%s]=%s ", $2, $4, $(NF-2)}'; }
  echo "== $ns/$pod on $node"
  echo "tetragon before: $(counts)"
  sleep 2; start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  for _ in $(seq 10); do
    if kubectl -n "$ns" exec "$pod" -- unshare -U true >/dev/null 2>&1; then ok=$((ok+1)); else no=$((no+1)); fi
    sleep 2
  done
  sleep 10
  echo "tetragon after : $(counts)"
  echo "allowed=$ok refused=$no"
  echo "falco alerts   : $(kubectl -n falco logs "$falco" -c falco --since-time="$start" | grep -c "userns unshare.*k8s_pod_name=$pod k8s_ns_name=$ns" || true)"
}
run oer-open hostusers        # control: nothing blocks the call
run oer-open seccomp-only     # only difference: seccomp
