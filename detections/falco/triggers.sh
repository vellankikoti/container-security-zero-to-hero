#!/usr/bin/env bash
# Harmless triggers: each runs in a throwaway container. Failures are expected.
B=busybox:1.36
t() { echo "### $1  start=$(date -u +%T.%N)"; shift; docker run --rm "$@" 2>&1 | head -3; sleep 2; }
t core_pattern-open $B sh -c ': >> /proc/sys/kernel/core_pattern'
t devnull-symlink  $B sh -c 'ln -sf /tmp/x /dev/null'
t userns-default-seccomp $B unshare -U true
t userns-unconfined --security-opt seccomp=unconfined $B unshare -U true
t afalg python:3.13-alpine python3 -c 'import socket; socket.socket(socket.AF_ALG, socket.SOCK_SEQPACKET, 0); print("AF_ALG socket created")'
t negative-control $B sh -c 'echo ok > /tmp/f; ln -s /tmp/f /tmp/g; cat /proc/sys/kernel/core_pattern >/dev/null'
