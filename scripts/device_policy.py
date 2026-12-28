"""Device facts shared by discovery, validation and planning."""
import hashlib
import json
import re

HW_SERIAL_RE = re.compile(r"^[A-Za-z0-9._-]{4,64}$")
HW_SERIAL_PLACEHOLDERS = {
    "unknown",
    "null",
    "none",
    "default",
    "0123456789abcdef",
    "1234567890abcdef",
    "0123456789",
}
VALID_BINDING_SOURCES = {"transport", "ro.serialno"}
IP_PORT_RE = re.compile(r":\d{1,5}$")


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def is_ip_port_transport(serial: str) -> bool:
    text = (serial or "").strip()
    return not text.lower().startswith("usb:") and bool(IP_PORT_RE.search(text))


def is_wireless_transport(serial: str) -> bool:
    low = (serial or "").strip().lower()
    return is_ip_port_transport(serial) or "._adb-tls-connect._tcp" in low or "._adb._tcp" in low


def valid_hw_serial(*values: str) -> str:
    for raw in values:
        val = (raw or "").strip()
        low = val.lower()
        if val and HW_SERIAL_RE.fullmatch(val) and low not in HW_SERIAL_PLACEHOLDERS and len(set(low)) > 1:
            return val
    return ""


def validate_binding(binding) -> tuple[str, str, str]:
    if not isinstance(binding, dict):
        raise ValueError("Invalid device binding. Probe again.")
    salt = binding.get("salt")
    digest_hex = binding.get("digest")
    if not isinstance(salt, str) or not salt or not isinstance(digest_hex, str) or not digest_hex:
        raise ValueError("Invalid device binding. Probe again.")
    if "source" in binding:
        source = binding["source"]
        if not isinstance(source, str) or source not in VALID_BINDING_SOURCES:
            raise ValueError("Invalid device binding. Probe again.")
    else:
        source = "transport"
    return salt, digest_hex, source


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
