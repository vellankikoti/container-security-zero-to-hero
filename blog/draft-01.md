# What runc actually does before your container starts (draft)

Outline: the chain kubelet to runc; a traced run (excerpts from `experiments/phase1/evidence`);
why setup order matters for the 2024-2026 advisories; host UID 0 vs 100000; what hardening settings
do and do not cover.

Opening: A container is not a thing the kernel knows about. It is a process that runc prepared:
new namespaces, a rearranged mount table, fewer capabilities. In a traced run of `runc 1.5.3`,
runc re-executed itself from a file descriptor, unshared five namespaces, built the mount tree,
called `pivot_root`, and only then set no-new-privileges, dropped capabilities and ran the workload.

Do not publish until: the trace is reproduced on a stock Ubuntu VM.
