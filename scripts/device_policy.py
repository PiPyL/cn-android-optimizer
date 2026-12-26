"""Device facts shared by discovery, validation and planning."""
import hashlib
import json
import re


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def rom_version(device, props=None):
    family = device.get("os_family")
    props = props or {}
    build = device.get("build_display", "")
    names = {"vivo_originos": ("OriginOS", "ro.vivo.os.version"),
             "xiaomi_hyperos": ("HyperOS", "ro.mi.os.version.name"),
             "honor_magicos": ("MagicOS", "ro.build.version.magic"),
             "oppo_coloros": ("ColorOS", "ro.build.version.oplusrom")}
    if family not in names:
        return ""
    label, key = names[family]
    signals = [device.get("rom_version", ""), props.get(key, "")]
    if family == "oppo_coloros":
        signals.append(props.get("ro.build.version.opporom", ""))
    versions = set()
    for value in signals:
        m = re.match(rf"^(?:{label}|OS|V)?\s*(\d{{1,2}})\b", value or "", re.I)
        if m:
            versions.add(m[1])
    match = re.search(rf"(?i)(?:^|[\s_]){label}\s*(\d+)\b", build)
    if family == "xiaomi_hyperos":
        match = re.search(r"(?i)^OS(\d+)\.", build) or match
    if family == "oppo_coloros" and "(CN" in build:
        match = re.search(r"_(\d+)\.", build) or match
    if match:
        versions.add(match[1])
    return label + " " + versions.pop() if len(versions) == 1 else ""


def removal_allowed(pkg, probe, rules):
    family = probe["device"]["os_family"]
    if pkg not in rules["safe_debloat_candidates"].get(family, []):
        return False
    if any(pkg in group for group in rules["oem_app_stores"].values()):
        return False
    if pkg in probe.get("roles", {}).values():
        return False
    return not any(pkg in group for source in (rules["app_categories"], probe.get("installed_categories", {}))
                   for group in source.values())
