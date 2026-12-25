# Lab 5: detection with Falco and Tetragon (tested on kernel 6.1; see notes/lab05.md)

**Objective:** find out which harmless probes each tool sees. Needs Helm and a kernel that allows eBPF.
Do one tool at a time. Run lab 4's `kubectl apply` first.

## Falco
```bash
helm repo add falcosecurity https://falcosecurity.github.io/charts && helm repo update
helm install falco falcosecurity/falco -n falco --create-namespace \
  --set driver.kind=modern_ebpf --set tty=true \
  --set-file 'customRules.oci\.yaml=detections/falco/oci_escape_rules.yaml'
kubectl -n falco rollout status ds/falco
```
## Tetragon
```bash
helm repo add cilium https://helm.cilium.io && helm repo update
helm install tetragon cilium/tetragon -n kube-system
kubectl -n kube-system rollout status ds/tetragon
kubectl apply -f detections/tetragon/
```
## Probes (same for both)
```bash
P="kubectl -n oer-open exec hostusers -- "
$P sh -c ': >> /proc/sys/kernel/core_pattern'     # expect failure: read-only
$P sh -c 'ln -sf /tmp/x /dev/null'                # throwaway pod only
$P unshare -U true
$P python3 -c 'import socket; socket.socket(38, socket.SOCK_SEQPACKET, 0)'
$P sh -c 'echo ok > /tmp/f'                       # negative control: no alert expected
kubectl delete pod -n oer-open hostusers          # its /dev/null is now broken
```
## Read results
```bash
# Falco's text output shows each rule's message, not its name, so search for the messages
kubectl -n falco logs -l app.kubernetes.io/name=falco -c falco --tail=-1 |
  grep -E 'escape surface|dev node symlinked|userns unshare|AF_ALG socket'
kubectl -n kube-system logs ds/tetragon -c export-stdout | grep oer-
```
On a multi-node cluster, `logs ds/...` shows one pod only; check the pod on the node running the probe.

**Fill in:** probe x tool: alerted, missed or blocked before visible. A miss is a result, not a failure.
**Troubleshooting:** driver or BPF load errors mean the playground kernel or privileges do not allow it; try the other platform and record the error.
**Done when:** the table is filled, and you have a reason for every miss.
