#!/usr/bin/env bash
# Which container settings block which harmless probe operation? Docker only, NOT Kubernetes.
cd "$(dirname "$0")"
P='
import os,socket,ctypes,errno
libc=ctypes.CDLL(None,use_errno=True)
def r(name,f):
    try: f(); print(name+"=allowed")
    except OSError as e: print(name+"=denied:"+errno.errorcode[e.errno])
s=dict(l.split(":\t",1) for l in open("/proc/self/status").read().splitlines() if ":\t" in l)
print("uid=%d CapEff=%s NoNewPrivs=%s Seccomp=%s"%(os.getuid(),s["CapEff"],s["NoNewPrivs"],s["Seccomp"]))
r("core_pattern_write_open",lambda: os.close(os.open("/proc/sys/kernel/core_pattern",os.O_WRONLY)))
r("af_alg_socket",lambda: socket.socket(38,socket.SOCK_SEQPACKET,0).close())
def u():
    pid=os.fork()
    if pid==0: os._exit(0 if libc.unshare(0x10000000)==0 else ctypes.get_errno())
    rc=os.waitpid(pid,0)[1]>>8
    if rc: raise OSError(rc,"")
r("unshare_userns",u)
'
run() { n=$1; shift; echo "## $n  (docker run $*)"; docker run --rm "$@" python:3.13-alpine python3 -c "$P"; }
{ date -u +%FT%TZ; uname -r; docker version --format 'docker {{.Server.Version}}'
  docker image inspect python:3.13-alpine --format '{{index .RepoDigests 0}}'
  run default
  run hardened --user 10001 --cap-drop ALL --security-opt no-new-privileges --read-only
  run hardened-seccomp-off --user 10001 --cap-drop ALL --security-opt no-new-privileges --read-only --security-opt seccomp=unconfined
  run default-seccomp-off --security-opt seccomp=unconfined
  run default-sys-admin --cap-add SYS_ADMIN
} 2>&1 | tee results.txt
