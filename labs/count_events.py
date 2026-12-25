# stdin: Tetragon JSON export. argv: pod name, "mount" or "bpf". Prints "kprobe=N exit=N".
import json, sys
pod, call = sys.argv[1], sys.argv[2]
number = {"mount": 165, "bpf": 321}[call]
k = x = 0
for line in sys.stdin:
    try:
        d = json.loads(line)
    except ValueError:
        continue
    for kind, ev in d.items():
        if not isinstance(ev, dict) or ev.get("process", {}).get("pod", {}).get("name") != pod:
            continue
        if ev.get("policy_name") == "oer-mb-kprobe" and ev.get("function_name", "").endswith("sys_" + call):
            k += 1
        if ev.get("policy_name") == "oer-mb-exit":
            args = [int(v) for a in ev.get("args", []) for key, v in a.items() if key.endswith("_arg")]
            if args[:1] == [number]:
                x += 1
print(f"kprobe={k} exit={x}")
