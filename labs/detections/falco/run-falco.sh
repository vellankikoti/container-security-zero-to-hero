#!/usr/bin/env bash
# Start Falco (modern eBPF) with only this rule file. Disposable lab VM only.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
docker rm -f falco >/dev/null 2>&1 || true
docker run -d --name falco --privileged --ulimit memlock=-1 \
  -v /var/run/docker.sock:/host/var/run/docker.sock -v /proc:/host/proc:ro -v /etc:/host/etc:ro \
  -v /sys/kernel/tracing:/sys/kernel/tracing:ro -v "$D:/r:ro" \
  falcosecurity/falco:0.45.2 falco -r /r/oci_escape_rules.yaml -o json_output=true -o engine.kind=modern_ebpf -U >/dev/null
sleep 15
