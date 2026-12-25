#!/usr/bin/env bash
# Read-only check of what this playground can do. Run first in every new session.
echo "kernel    : $(uname -r)"
echo "os        : $(. /etc/os-release; echo "$PRETTY_NAME")"
case "$(stat -fc %T /sys/fs/cgroup)" in cgroup2fs) echo "cgroup    : v2";; *) echo "cgroup    : v1 or hybrid";; esac
echo "btf       : $([ -e /sys/kernel/btf/vmlinux ] && echo yes || echo 'no (eBPF tools may fail)')"
echo "max userns: $(cat /proc/sys/user/max_user_namespaces 2>/dev/null)"
for t in docker runc containerd strace python3 kubectl helm; do
  printf '%-10s: %s\n' "$t" "$(command -v $t >/dev/null && echo yes || echo MISSING)"; done
command -v runc >/dev/null && runc --version | head -1
command -v containerd >/dev/null && containerd --version
command -v kubectl >/dev/null && kubectl get nodes -o wide 2>/dev/null
exit 0   # a missing optional tool is not a failure
