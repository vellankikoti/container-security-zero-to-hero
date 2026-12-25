# OCI runtime architecture and trust boundaries

```mermaid
flowchart TD
  U[User or controller] -->|B1 authn, RBAC, admission| API[kube-apiserver]
  API --> KL[kubelet, root]
  KL -->|B2 CRI gRPC| CD[containerd]
  CD --> SH[containerd-shim-runc-v2]
  SH -->|OCI bundle: config.json + rootfs| R[runc create]
  R --> I[runc init, host privileges then dropped]
  I -->|B3 execve| C[container process]
  C -->|B4 syscalls| K[shared Linux kernel]
  K -->|B5| M[node credentials, other pods, cloud metadata]
```

## Lifecycle
1. kubelet asks the CRI to create a pod sandbox, then each container.
2. containerd prepares the snapshot (rootfs) and writes `config.json`.
3. The shim calls `runc create`. runc re-executes itself as `runc init`, which creates or joins namespaces.
4. Parent configures cgroups and ID mappings; init mounts, `pivot_root`s, applies read-only and masked paths, rlimits, LSM label, seccomp, capabilities.
5. `runc start` releases init, which `execve`s the workload. `runc exec` joins an existing container and is a separate attack path.

Seccomp installation order depends on `noNewPrivileges`, so do not assume one fixed position.

## Boundaries and assumptions
| Boundary | Assumption | Broken when |
|---|---|---|
| B1 | only trusted principals choose pod specs | privileged or hostPath pods admitted |
| B2 | CRI socket is root-only | socket mounted into a pod |
| setup (R to I) | image and mount config cannot steer privileged setup | 2025 mount races, 41579, 151720, 119101 |
| B3/B4 | namespaces, caps, seccomp, LSM confine; kernel is correct | kernel CVEs |
| B5 | node compromise is contained | broad node IAM role, reachable IMDS |

**Key point:** setup-phase bugs run before the container's final seccomp, capabilities and LSM
confinement apply to the workload. A hardened `securityContext` is therefore not evidence of
protection against them.
