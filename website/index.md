---
hide: [navigation, toc]
---
# Your container is not a box

<div class="story" markdown>
Picture this. Someone gets a shell inside one of your Pods. What stops them from reaching the server?
And if they try and fail, would anyone notice?
</div>

By the end you can answer both, because you will have tried it yourself on a disposable playground.
You **watch** each idea move, **guess** what happens, **run** it, and **read** what came back.

<div class="cards">
<a href="lessons/00-setup/"><img src="assets/icons/kubernetes.svg" alt=""><b>Start: set up</b><span>A free-to-break playground</span></a>
<a href="lessons/01-journey/"><img src="assets/icons/api.svg" alt=""><b>1. YAML to process</b><span>Who does what after you press Enter</span></a>
<a href="lessons/02-walls/"><img src="assets/icons/linux.svg" alt=""><b>2. The four walls</b><span>Namespaces, capabilities, seccomp, cgroups</span></a>
<a href="lessons/03-docker/"><img src="assets/icons/docker.svg" alt=""><b>3. Docker</b><span>Default, privileged, hardened</span></a>
<a href="lessons/04-runc/"><img src="assets/icons/oci.svg" alt=""><b>4. Watch runc build</b><span>Trace the system calls</span></a>
<a href="lessons/05-kubernetes/"><img src="assets/icons/pod.svg" alt=""><b>5. Kubernetes isolation</b><span>Four Pods, side by side</span></a>
<a href="lessons/06-detection/"><img src="assets/icons/falco.svg" alt=""><b>6. Catch it happening</b><span>Falco and Tetragon</span></a>
<a href="lessons/07-blind-spot/"><img src="assets/icons/cilium.svg" alt=""><b>7. The blind spot</b><span>Hardening that hid the evidence</span></a>
</div>

!!! warning "Rules of the game"
    Use only machines you own or disposable playgrounds. Every probe here is harmless. There is no exploit code.
