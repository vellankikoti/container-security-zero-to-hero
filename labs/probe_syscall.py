# Usage: python3 - mount|bpf   Makes one harmless call that needs privileges, prints the error.
import ctypes, errno, os, sys
libc = ctypes.CDLL(None, use_errno=True)
if sys.argv[1] == "mount":    # x86_64 165: mount a tmpfs on /tmp (needs CAP_SYS_ADMIN)
    rc = libc.syscall(165, b"none", b"/tmp", b"tmpfs", 0, None)
else:                          # x86_64 321: BPF_PROG_GET_NEXT_ID (needs CAP_SYS_ADMIN)
    attr = ctypes.create_string_buffer(128)
    rc = libc.syscall(321, 11, attr, 128)
print("ok" if rc >= 0 else errno.errorcode[ctypes.get_errno()])
