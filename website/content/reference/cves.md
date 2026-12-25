---
title: "Known vulnerabilities"
lede: "The runc and kernel issues behind these lessons."
---
Checked 2026-12-25. Always confirm against your distribution, which may backport fixes.

| CVE | Where | One line | Fixed upstream |
|---|---|---|---|
| CVE-2019-5736 | runc | host runc binary reachable | 1.0.0-rc7 |
| CVE-2024-21626 | runc | leaked file descriptor | 1.1.12 |
| CVE-2025-31133 | runc | masked path race | 1.2.8, 1.3.3, 1.4.0-rc.3 |
| CVE-2025-52565 | runc | /dev/console race | 1.2.8, 1.3.3, 1.4.0-rc.3 |
| CVE-2025-52881 | runc | redirected /proc writes | 1.2.8, 1.3.3, 1.4.0-rc.3 |
| CVE-2026-151720 | runc | tmpcopyup follows symlinks | 1.4.5, 1.5.4, 1.6.1 |
| CVE-2022-0185 | kernel | fs context overflow | 5.16.2 and stable branches |
| CVE-2022-0492 | kernel | cgroup v1 release_agent | 5.16.6 and stable branches |
| CVE-2024-1086 | kernel | nf_tables use after free | 6.6.15, 6.7.3 and stable branches |
| CVE-2026-31431 | kernel | algif_aead | 6.18.22, 6.19.12, 7.0 and stable branches |

The [full matrix](https://github.com/vellankikoti/container-security-zero-to-hero/blob/main/research/cve-matrix.md) has prerequisites, mitigations, sources and the entries left out here.
