#!/usr/bin/env bash
# H6. Run ./labs/setup-detection.sh first. Then this, from anywhere.
set -euo pipefail
cd "$(dirname "$0")/.."
helm upgrade falco falcosecurity/falco --version 9.2.2 -n falco --reuse-values \
  --set-file 'customRules.mb\.yaml=labs/detections/falco/mount_bpf_rules.yaml' >/dev/null
kubectl -n falco rollout status ds/falco --timeout=300s
kubectl apply -f labs/detections/tetragon/mount-bpf/
sleep 30
echo "--- policies (must say enabled)"
kubectl -n kube-system exec ds/tetragon -c tetragon -- tetra tracingpolicy list | grep oer-mb
for pod in hostusers seccomp-only; do
  node=$(kubectl -n oer-open get pod "$pod" -o jsonpath='{.spec.nodeName}')
  falco=$(kubectl -n falco get pod -l app.kubernetes.io/name=falco --field-selector "spec.nodeName=$node" -o jsonpath='{.items[0].metadata.name}')
  tg=$(kubectl -n kube-system get pod -l app.kubernetes.io/name=tetragon --field-selector "spec.nodeName=$node" -o jsonpath='{.items[0].metadata.name}')
  for call in mount bpf; do
    sleep 3; start=$(date -u +%Y-%m-%dT%H:%M:%SZ); errs=""
    for _ in $(seq 10); do
      errs+="$(kubectl -n oer-open exec -i "$pod" -- python3 - "$call" < labs/probe_syscall.py) "
    done
    sleep 10
    t=$(kubectl -n kube-system logs "$tg" -c export-stdout --since-time="$start" | python3 labs/count_events.py "$pod" "$call")
    f=$(kubectl -n falco logs "$falco" -c falco --since-time="$start" | grep -c "refused $call .*k8s_pod_name=$pod " || true)
    echo "== $pod $call: results=$(echo "$errs" | tr ' ' '\n' | grep . | sort | uniq -c | xargs) | tetragon $t | falco=$f"
  done
done
