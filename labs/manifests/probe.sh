#!/usr/bin/env bash
# Run after: kubectl apply -f labs/manifests/matrix.yaml. Prints identity and confinement per pod.
for ns in oer-open oer-restricted; do for p in hostusers userns; do
  kubectl -n $ns wait --for=condition=Ready pod/$p --timeout=120s >/dev/null || continue
  echo "== $ns/$p"
  kubectl -n $ns exec $p -- sh -c 'id -u; grep -E "^(CapEff|NoNewPrivs|Seccomp):" /proc/self/status; cat /proc/self/uid_map; unshare -U true && echo userns=allowed || echo userns=denied'
done; done
