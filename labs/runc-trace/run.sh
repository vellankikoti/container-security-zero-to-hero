#!/usr/bin/env bash
# Phase 1: observe how runc builds a container. Benign; no exploit code.
# Run as root on a DISPOSABLE Linux VM with runc, docker, strace, python3.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "run as root" >&2; exit 1; }
OUT="$(cd "$(dirname "$0")" && pwd)/evidence"; mkdir -p "$OUT"
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT; chmod 755 "$W"; cd "$W"

{ date -u +%FT%TZ; uname -r; . /etc/os-release; echo "$PRETTY_NAME"; runc --version
  containerd --version; docker version --format 'docker {{.Server.Version}}'
  echo "cgroup fs: $(stat -fc %T /sys/fs/cgroup)"; } > "$OUT/00-versions.txt"

mkdir rootfs; cid=$(docker create busybox:1.36)
docker export "$cid" | tar -x -C rootfs --exclude=etc/mtab; docker rm "$cid" >/dev/null

runc spec
PROBE='id; grep -E "^(CapEff|NoNewPrivs|Seccomp):" /proc/self/status; cat /proc/self/uid_map; for n in user pid mnt net uts ipc cgroup; do echo "$n=$(readlink /proc/self/ns/$n)"; done; sleep 2'
python3 -I - "$PROBE" <<'P'
import json,sys
c=json.load(open('config.json'))
c['process']['terminal']=False
c['process']['args']=['sh','-c',sys.argv[1]]
json.dump(c,open('default.json','w'),indent=1)
c['linux']['namespaces'].append({'type':'user'})
m=[{'containerID':0,'hostID':100000,'size':65536}]
c['linux']['uidMappings']=m; c['linux']['gidMappings']=m
json.dump(c,open('userns.json','w'),indent=1)
P

for n in user pid mnt net uts ipc cgroup; do echo "$n=$(readlink /proc/self/ns/$n)"; done > "$OUT/01-host-namespaces.txt"

for v in default userns; do
  cp $v.json config.json
  runc run "p1-$v" > "$OUT/02-$v.txt" 2>&1 &
  pid=$!; sleep 1
  { echo "host view of container init:"; init=$(runc state "p1-$v" | python3 -I -c 'import json,sys;print(json.load(sys.stdin)["pid"])')
    grep -E '^(Uid|Gid):' "/proc/$init/status"; } > "$OUT/02-$v-hostview.txt"
  wait $pid
done

cp default.json config.json
strace -f -qq -s 120 -o trace.raw \
  -e trace=clone,clone3,unshare,setns,mount,open_tree,move_mount,mount_setattr,pivot_root,umount2,capset,prctl,seccomp,execve \
  runc run p1-trace >/dev/null 2>&1
grep -E 'CLONE_NEW|unshare\(|setns\(|pivot_root\(|capset\(|PR_SET_NO_NEW_PRIVS|execve\(|mount\(|move_mount\(|open_tree\(|mount_setattr\(|umount2\(|seccomp\(' trace.raw \
  | grep -v ENOENT | sed -E -e "s#$W#<workdir>#g" -e 's#(/sys/fs/cgroup/[a-z_,]+)/[^"]*/p1-trace#\1/<parent>/p1-trace#' > "$OUT/03-syscalls.txt"
echo "evidence written to $OUT"
