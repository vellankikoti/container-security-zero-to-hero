# Phase 0 and Phase 1 runbook

## Phase 0: verify advisories

1. **Objective:** every matrix row traces to a primary source.
2. **Explanation:** the GHSA is the maintainer's statement; the CVE record is the CNA's; the vendor tracker decides whether *your* package is fixed.
3. **Commands:**
   ```bash
   for id in 2024/21xxx/CVE-2024-21626 2025/31xxx/CVE-2025-31133; do
     curl -sS https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/$id.json |
       jq '{id:.cveMetadata.cveId, affected:.containers.cna.affected}'
   done
   gh api repos/opencontainers/runc/security-advisories --jq '.[] | [.ghsa_id,.cve_id,.published_at] | @tsv'
   apt-get changelog runc | grep -i CVE     # Ubuntu/Debian; Docker's package is containerd.io
   ```
4. **Expected:** version ranges matching the matrix. `gh api` needs a logged-in GitHub CLI (not run here).
5. **Interpret:** a newer advisory than the last row means the matrix is stale.
6. **Troubleshoot:** a brand-new CVE can 404 in cvelistV5 (CVE-2026-151720 did on 2026-12-25).
7. **Record:** date checked, source URL, disagreements.
8. **Done when:** NVD and your distro tracker are checked for every row. **Status: done** for the listed CVEs (CVE-2026-151720 has no NVD, Red Hat or Debian record yet). Rerun with `python3 tools/check_trackers.py`.

## Phase 1: observe the container lifecycle

1. **Objective:** see which kernel calls build the boundary, and in what order.
2. **Explanation:** see [architecture](02-architecture.md).
3. **Commands** (disposable Ubuntu VM with Docker and containerd):
   ```bash
   sudo apt-get install -y strace python3
   sudo ./experiments/phase1/run.sh
   less experiments/phase1/evidence/03-syscalls.txt
   ```
4. **Expected:** see the committed `evidence/` directory (from our run).
5. **Interpret:**
   - `execve("/proc/self/fd/6", ["runc","init"])`: runc runs init from a descriptor, not its on-disk path. [I] consistent with the CVE-2019-5736 defence.
   - `unshare(CLONE_NEWNS|...)`: namespaces. No `CLONE_NEWUSER` in the default spec.
   - mounts target `/proc/thread-self/fd/N`: descriptor-based targets. [I] consistent with race hardening.
   - `pivot_root`, then read-only and masked paths, then `PR_SET_NO_NEW_PRIVS`, `capset`, `execve`.
   - The `seccomp(...) = EFAULT` lines: [I] libseccomp probing kernel features, not a filter being installed. `runc spec` defines none.
   - Default: host UID 0. User namespace: host UID 100000.
6. **Troubleshoot:** `executable file not found` means the rootfs is empty. A userns run failing with permission errors usually means the bundle directory is not traversable by the mapped UID (the script sets 0755). Cgroup v2 hosts will show different cgroup mounts.
7. **Record:** kernel, runc, containerd, Docker, cgroup version (`00-versions.txt`).
8. **Done when:** you can explain each line of `03-syscalls.txt` and your run matches or you have explained the differences.
