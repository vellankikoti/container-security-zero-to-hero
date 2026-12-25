# 90-day plan: cloud-native security research

**One question drives everything:** *which Kubernetes settings and detections actually protect the
node when a container turns hostile?*

Assumes 2-3 hours a day, 5-6 days a week. A week is finished only when its proof is committed.
Track it in [PROGRESS.md](progress.md).

| Week | Topic | Do | Proof to commit | Article |
|---|---|---|---|---|
| 1 | Linux isolation | labs 1, 2 | `notes/lab01.md`, `lab02.md` | |
| 2 | runc lifecycle | lab 3; explain every line of the trace | annotated trace | 1: what runc does |
| 3 | CVE analysis | analyse 21626 and 31133: advisory, then fix diff | two write-ups in `notes/` | |
| 4 | Kubernetes isolation | lab 4 | filled 2x2 table | 2: user namespaces measured |
| 5 | RBAC and admission | build a weak role and a weak policy, then fix both | manifests plus before/after | |
| 6 | Falco | lab 5, Falco half; fix every miss you can | alert table | |
| 7 | Tetragon | lab 5, Tetragon half; test hypothesis H4 | comparison table | 3: what each sensor misses |
| 8 | Detection quality | 30 runs per probe for latency; 24 h of normal load for false positives | numbers and method | 4: measuring detections |
| 9 | AWS node boundary | on your own account: IMDS reachability from a pod, node IAM role scope | Terraform and findings | 5: from pod to cloud role |
| 10 | Tooling | exposure checker: runc and kernel versions against the matrix, backport aware | script with tests | |
| 11 | AI assistance | have Claude review manifests; score it against your lab results | scored test set | 6: where AI review fails |
| 12 | Reproduce | rerun everything on a clean machine; fix the guides | clean-run log | |
| 13 | Publish | write up the results; submit one talk; dry-run a workshop | report, proposal, workshop outline | |

**Targets:** one solid repository, 6 articles, 1 talk proposal, 1 workshop.
**Later, after day 90:** a general AWS auditor, a web app around the CVE data, a formal paper,
LLM application security.

## Week 1, day by day
| Day | Task (about 2 h) | Done when |
|---|---|---|
| 1 | Clone, run `labs/preflight.sh`, lab 1 steps 1-2 | output saved in `notes/lab01.md` |
| 2 | Lab 1 steps 3-5 | each of the four controls explained in your own words |
| 3 | Lab 2 | table filled with your values |
| 4 | Read `man 7 namespaces`, `man 7 capabilities`; redo anything unclear | 5 questions written and answered |
| 5 | Write a one-page summary; commit | `notes/week01.md` pushed |

## Rules
- Publish as you learn; do not save writing for the end.
- Mark every claim: **measured**, **read in a primary source**, or **guess**.
- Behind schedule? Drop week 11 first, then week 9. Never drop the reproduce week.
- Only your own machines and accounts.
