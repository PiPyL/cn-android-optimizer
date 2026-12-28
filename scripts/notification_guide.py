#!/usr/bin/env python3
"""Prioritize notification checks and recognize only known labels on Settings screens."""
import argparse
import json
from pathlib import Path
import re
import shlex
import subprocess
import sys

import probe
from device_policy import digest, valid_hw_serial, validate_binding

FAMILY = {
    "vivo_originos": ("自启动 / 关联启动", "后台耗电管理 / 允许后台高耗电", "睡眠模式"),
    "oppo_coloros": ("自启动管理", "允许后台活动", "睡眠待机优化"),
    "xiaomi_hyperos": ("后台自启动", "省电策略 / 无限制", "锁屏后断开数据"),
    "honor_magicos": ("应用启动管理 / 允许关联启动", "允许后台活动", "休眠时始终保持网络连接"),
    "generic_aosp": ("自启动", "后台运行", "睡眠模式"),
}
SCREENS = {
    "vivo_originos": {"com.iqoo.secure", "com.vivo.permissionmanager", "com.iqoo.powersaving"},
    "xiaomi_hyperos": {"com.miui.securitycenter", "com.miui.powerkeeper"},
    "honor_magicos": {"com.hihonor.systemmanager"},
    "oppo_coloros": {"com.oplus.battery", "com.coloros.safecenter", "com.oplus.safecenter", "com.oplus.securitypermission"},
}
# Labels are literal, never commands. The agent translates the advice into the owner's language.
STEPS = {
    "missing": ("Confirm installation on the main profile. Use manual steps for clones.",
                "Kiểm tra bản cài ở hồ sơ chính. Chỉnh riêng bản nhân đôi bằng tay.", ""),
    "open": ("Check whether the app is disabled or paused. Reopen it privately after USB cleanup.",
             "Kiểm tra ứng dụng bị tắt hoặc tạm dừng. Tự mở lại sau khi ngắt gỡ lỗi.", ""),
    "notify": ("Check Allow notifications for this app and its relevant channel.",
               "Kiểm tra quyền cho phép thông báo của ứng dụng và từng loại tin.",
               "允许通知|通知管理|应用通知|Allow notifications|Notifications|Cho phép thông báo|Thông báo|Notificaciones|Notificações|Уведомления|الإشعارات|Notifikasi"),
    "call": ("Check the incoming call channel, ringtone and pop-up while locked.",
             "Xem kênh cuộc gọi đến, chuông và biểu ngữ khi khóa màn hình.",
             "Calls|Incoming calls|Cuộc gọi|Cuộc gọi đến|来电|通话|悬浮通知|Pop-up|Llamadas|Chamadas|Звонки|Panggilan|المكالمات"),
    "fullscreen": ("Check full-screen notifications for your calling app only.",
                   "Kiểm tra quyền thông báo toàn màn hình riêng cho ứng dụng gọi điện.",
                   "全屏通知|Full screen notifications|Full-screen notifications|Thông báo toàn màn hình|Notificaciones de pantalla completa|Notificações em tela cheia|Полноэкранные уведомления|Notifikasi layar penuh|إشعارات بملء الشاشة"),
    "lock": ("Check lock-screen alerts. Keep sensitive previews hidden.",
             "Kiểm tra báo tin trên màn hình khóa. Giữ ẩn nội dung nhạy cảm.",
             "锁屏通知|Lock screen notifications|Thông báo màn hình khóa|Notificaciones en pantalla de bloqueo|Notificações na tela de bloqueio|Уведомления на экране блокировки|Notifikasi layar kunci|إشعارات شاشة القفل"),
    "sound": ("Check silent channels, app sound and muted conversations.",
              "Kiểm tra kênh im lặng, âm báo và cuộc trò chuyện bị tắt tiếng.",
              "声音|Sound|Âm thanh|Silent|静默通知|Sonido|Som|Звук"),
    "dnd": ("Check Do Not Disturb rules and schedules.", "Kiểm tra lịch và ngoại lệ Không làm phiền.",
            "勿扰模式|Do Not Disturb|Không làm phiền|No molestar|Não perturbe|Не беспокоить"),
    "data": ("Check background mobile data and Data Saver exceptions for this app.",
             "Kiểm tra dữ liệu nền và ngoại lệ tiết kiệm dữ liệu của ứng dụng.",
             "后台数据|流量节省|Background data|Data Saver|Dữ liệu nền|Tiết kiệm dữ liệu|Datos en segundo plano|Dados em segundo plano|Фоновая передача данных|Data latar belakang|بيانات الخلفية"),
    "power": ("Check background activity and battery limits for this app.",
              "Kiểm tra giới hạn pin và quyền chạy nền riêng cho ứng dụng.",
              "电池|后台运行|后台高耗电|应用耗电管理|Battery usage|Battery saver|Allow background activity|No restrictions|Unrestricted|Không hạn chế|Cho phép hoạt động nền|Permitir actividad en segundo plano|Permitir atividade em segundo plano|Разрешить фоновую активность|Izinkan aktivitas latar belakang|السماح بالنشاط في الخلفية|Sin restricciones|Sem restrições|Без ограничений|Tanpa batasan|بلا قيود"),
    "start": ("Check auto-launch and associated launch for this app.",
              "Kiểm tra tự khởi động và khởi chạy liên kết riêng cho ứng dụng.",
              "自启动|允许自启动|关联启动|Autostart|Background autostart|Auto-launch|App launch|Tự khởi động|Inicio automático|Inicialização automática|Автозапуск|Mulai otomatis|التشغيل التلقائي"),
    "sleep": ("Check sleep network cutoffs. Changing this can affect the whole device.",
              "Xem máy có ngắt mạng lúc ngủ hay không. Thay đổi mục này có thể ảnh hưởng toàn máy.",
              "Sleep standby optimization|Sleep mode|Chế độ ngủ|Modo de suspensión|Modo de suspensão|Спящий режим|Mode tidur|وضع السكون"),
    "bank": ("Check in-app alert enrollment privately after disconnecting. SMS is separate.",
             "Sau khi tắt gỡ lỗi, tự kiểm tra đăng ký báo biến động trong ứng dụng. SMS xử lý riêng.", ""),
    "sms": ("Check SIM, reception, spam filters and carrier. Never share a code.",
            "Kiểm tra SIM, sóng, bộ lọc rác và nhà mạng. Không chia sẻ mã.", ""),
}
SYMPTOMS = ("delay", "call", "silent", "overnight", "bank", "sms")


def priorities(report, pkg, symptom):
    if symptom == "sms":
        return ["sms"]
    diag = report.get("notifications", {})
    app = diag.get("apps", {}).get(pkg, {})
    system = diag.get("system", {})
    channels = app.get("channels") or {}
    if pkg in diag.get("unavailable", []):
        return ["missing"]
    result = []
    if any(app.get(k) for k in ("stopped", "disabled", "suspended", "hidden")):
        result.append("open")
    if app.get("permission") is False or app.get("notifications_enabled") is False:
        result.append("notify")
    if symptom == "call":
        result.append("call")
        if (report["device"].get("sdk") or 0) >= 34:
            result.append("fullscreen")
    elif channels.get("blocked"):
        result.append("notify")
    if channels.get("calls_quiet") and symptom == "call":
        result.append("sound")
    if system.get("dnd") and symptom in ("silent", "call"):
        result.append("dnd")
    if system.get("lock_screen") is False:
        result.append("lock")
    if symptom == "silent":
        result.extend(["sound", "dnd", "notify", "lock"])
    elif symptom == "bank":
        result.append("bank")
    if symptom == "overnight":
        result.append("sleep")
    if app.get("data_denied") or (system.get("data_saver") and not app.get("data_exempt")):
        result.append("data")
    if symptom != "silent":
        ops = report.get("appops_user0", {}).get(pkg, {})
        bucket = report.get("standby_buckets", {}).get(pkg)
        if system.get("battery_saver") or bucket in (40, 45) or any(
                mode in {"ignore", "deny", "foreground"} for mode in ops.values()):
            result.append("power")
        if pkg in report.get("doze_whitelist_user", []):
            result.extend(["start", "data", "power", "notify"])
        else:
            result.extend(["power", "start", "data", "notify"])
    return list(dict.fromkeys(result))


def label_map(family):
    labels = {key: names.split("|") for key, (_, _, names) in STEPS.items() if names}
    for key, names in zip(("start", "power", "sleep"), FAMILY.get(family, FAMILY["generic_aosp"])):
        labels[key] = names.split(" / ") + labels[key]
    return labels


def checked_reader(report, serial):
    device = report["device"]
    selected, status = probe.pick_device(serial)
    try:
        salt, expected_digest, source = validate_binding(device.get("binding"))
    except ValueError as exc:
        raise ValueError("Device unavailable or changed. Probe again.") from exc
    if status != "device" or device["os_family"] == "huawei_harmonyos_next":
        raise ValueError("Device unavailable or changed. Probe again.")
    if source != "ro.serialno" and digest([salt, selected]) != expected_digest:
        raise ValueError("Device unavailable or changed. Probe again.")

    def read(command):
        rc, out, err = probe._run_adb(selected, "shell", command)
        if rc or err.strip():
            raise ValueError("ADB read unavailable. Use manual checks.")
        return out.replace("\r", "").strip()

    if source == "ro.serialno":
        identity = ""
        for prop in ("ro.serialno", "ro.boot.serialno"):
            try:
                identity = valid_hw_serial(read(f"getprop {prop}"))
            except ValueError:
                continue
            if identity:
                break
        if not identity or digest([salt, identity]) != expected_digest:
            raise ValueError("Device unavailable or changed. Probe again.")

    if (read("am get-current-user") != "0" or read("getprop ro.product.model") != device["model"]
            or read("getprop ro.build.display.id") != device["build_display"]):
        raise ValueError("Profile, model or build changed. Probe again.")
    return read


def screen_labels(read, family):
    allowed = SCREENS.get(family, set()) | {"com.android.settings"}
    focus = read("dumpsys window windows | grep -m1 'mCurrentFocus='")
    match = re.search(r"\bu0 ([\w.]+)/", focus)
    if not match or match[1] not in allowed:
        raise ValueError("Open the app's Settings page on the owner profile first.")
    # Only return indices into a fixed dictionary, never XML, control text or account names.
    words = [word for labels in label_map(family).values() for word in labels]
    filter_script = r'''
BEGIN { count=split(labels, words, "|") }
{ n=split($0,nodes,"<node ")
  for(i=2;i<=n;i++){
    if (!index(nodes[i],"package=\"" pkg "\"") || index(nodes[i],"password=\"true\"")) continue
    for(j=1;j<=count;j++)
      if(index(nodes[i],"text=\"" words[j] "\"") || index(nodes[i],"content-desc=\"" words[j] "\"")) print j
  }
}'''
    cmd = ("uiautomator dump --compressed /dev/stdout 2>/dev/null | awk -v pkg=" + shlex.quote(match[1])
           + " -v labels=" + shlex.quote("|".join(words)) + " " + shlex.quote(filter_script))
    return {words[int(n)-1] for n in read(cmd).splitlines() if re.fullmatch(r"[0-9]{1,4}", n) and 0 < int(n) <= len(words)}


def guide(report, pkg, symptom, lang, visible=(), done=()):
    labels = label_map(report["device"]["os_family"])
    todo = [key for key in priorities(report, pkg, symptom) if key not in done]
    matches = {key: next((s for s in labels.get(key, []) if s in visible), None) for key in todo}
    todo.sort(key=lambda k: not matches[k])
    for key in todo[:3]:
        hint = matches[key] or " / ".join(labels.get(key, [])[:2])
        yield {"check": key, "instruction": STEPS[key][lang == "vi"], "observed": bool(matches[key]), "label": hint}


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--probe")
    source.add_argument("--family", choices=FAMILY, help="Manual mode without USB")
    parser.add_argument("--sdk", type=int, help="Known Android API level for manual mode")
    parser.add_argument("--labels", nargs="+", help="Visible Settings labels confirmed by the owner")
    parser.add_argument("--app", required=True)
    parser.add_argument("--symptom", choices=SYMPTOMS, required=True)
    parser.add_argument("--screen", action="store_true", help="With consent, match labels on the current Settings screen")
    parser.add_argument("--confirm-settings-app", action="store_true",
                        help="Owner confirmed the current Settings page is for the chosen app")
    parser.add_argument("--serial")
    parser.add_argument("--done", nargs="+", choices=STEPS, default=[])
    parser.add_argument("--lang", choices=("en", "vi"), default="en")
    args = parser.parse_args()
    try:
        if args.screen and (args.family or args.labels):
            raise ValueError("--screen requires a bound probe and no manual labels")
        if args.family:
            report = {"device": {"os_family": args.family, "sdk": args.sdk},
                      "notifications": {"apps": {}, "system": {}, "unavailable": []}}
        else:
            report = json.loads(Path(args.probe).read_text(encoding="utf8"))
        diag = report["notifications"]
        if args.probe and args.app not in diag["apps"] and args.app not in diag["unavailable"]:
            raise ValueError("Probe again with --apps for this owner app.")
        if args.screen and not args.confirm_settings_app:
            raise ValueError("Ask the owner to check the app name on the Settings screen before using --confirm-settings-app")
        family = report["device"]["os_family"]
        if args.screen:
            visible = screen_labels(checked_reader(report, args.serial), family)
        else:
            known = {word for names in label_map(family).values() for word in names}
            visible = known.intersection(args.labels or [])
        print(json.dumps({"system": diag["system"], "app": diag["apps"].get(args.app),
                          "background_ops": report.get("appops_user0", {}).get(args.app),
                          "standby_bucket": report.get("standby_buckets", {}).get(args.app),
                          "user_doze_exception": True if args.app in report.get("doze_whitelist_user", []) else None,
                          "settings_labels_recognized": bool(visible),
                          "steps": list(guide(report, args.app, args.symptom, args.lang, visible, args.done))},
                         ensure_ascii=False, indent=2))
    except (OSError, KeyError, ValueError, RuntimeError, subprocess.TimeoutExpired) as error:
        parser.error("Read failed. Use the manual checklist." if isinstance(error, subprocess.TimeoutExpired) else str(error))


if __name__ == "__main__":
    main()
