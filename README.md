# oci-escape-research

Defensive research on runc vulnerabilities, Kubernetes isolation and runtime detection.

**Watch it: https://vellankikoti.github.io/oci-escape-research/** (source in [website/](website/)).
Then read the [findings](docs/findings.md) and run the [labs](labs/README.md). The wider schedule is in [PLAN.md](PLAN.md).
No exploit code. Use only on systems you own.

| Path | Contents | Status |
|---|---|---|
| docs/00-phase0-cve-matrix.md | CVE matrix | checked against advisories, CVE records, NVD, Red Hat, Debian |
| docs/01-runbook.md | Phase 0 and 1 steps | |
| docs/02-architecture.md | lifecycle and trust boundaries | |
| docs/03-experiments.md | design, findings, hypotheses | |
| docs/04-lab-setup.md | macOS, Ubuntu VM, EC2 | untested |
| experiments/ | Phase 1 trace, control matrix | **run, evidence committed** |
| manifests/ | Kubernetes 2x2 | untested |
| detections/ | Falco, Tetragon | Falco syntax-checked only |
| blog/ | draft | draft |

No license chosen yet.
