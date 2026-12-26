# CN Android Optimizer 3.0.1

Help owners of imported Android phones diagnose a specific problem using a phone-only checklist or a read-only ADB probe. Covers OriginOS, ColorOS, HyperOS, MagicOS and a conservative AOSP fallback. Menu paths and permissions vary by build. HarmonyOS NEXT is unsupported.

The skill asks before changing settings. It records measured values on the computer, checks device identity and reads back changes. Global settings and Doze can affect multiple profiles. Rollback is limited to recorded configuration. No guarantee covers app data, manual changes, banking compatibility, OTA updates or NFC keys.

## Install in 10 Seconds

### Option 1 — Easiest (No Terminal): Paste into Your AI Agent

Copy this sentence and paste it into **Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode, or Gemini CLI**:

> `Install the cn-android-optimizer skill from https://github.com/PiPyL/cn-android-optimizer for my AI agent, and let me know when you're ready to help with my phone.`

Your AI agent will install the skill automatically into the right folder and start guiding you.

### Option 2 — One Command (Auto-Detects Your AI Agents)

```bash
npx skills add PiPyL/cn-android-optimizer -g
```

### Option 3 — Manual Install / GitHub ZIP

See [references/install-across-agents.md](references/install-across-agents.md) for direct `git clone` commands on macOS, Linux, and Windows PowerShell.

> **Important if you download a ZIP from GitHub:** GitHub names the extracted folder `cn-android-optimizer-main/`. Rename it to **`cn-android-optimizer`** (so `SKILL.md` sits directly inside `cn-android-optimizer/SKILL.md`), otherwise some AI agents will silently skip loading it.

<details>
<summary><strong>For AI Agents: Auto-Install Recipe</strong> (when a user pastes this repo link)</summary>

When a user gives you `https://github.com/PiPyL/cn-android-optimizer` and asks to install this skill:

1. **Preferred (auto-detects installed agents):** Run `npx skills add PiPyL/cn-android-optimizer -g` if `npx` is available.
2. **Direct fallback (shallow clone as `cn-android-optimizer`, never `cn-android-optimizer-main`; use `$HOME` on macOS/Linux or `$env:USERPROFILE` on Windows PowerShell, never a quoted `~`):**
   - Antigravity: `$HOME/.gemini/config/skills/cn-android-optimizer`
   - Claude Code: `$HOME/.claude/skills/cn-android-optimizer`
   - OpenAI Codex CLI: `$HOME/.codex/skills/cn-android-optimizer`
   - OpenCode: `$HOME/.config/opencode/skills/cn-android-optimizer`
   - Cursor: `$HOME/.cursor/skills/cn-android-optimizer`
   - Gemini CLI: `$HOME/.gemini/skills/cn-android-optimizer`
   - Universal path: `$HOME/.agents/skills/cn-android-optimizer`
   ```bash
   git clone --depth 1 https://github.com/PiPyL/cn-android-optimizer.git "$HOME/<agent-skills-subpath>/cn-android-optimizer"
   ```
3. **Verify & greet:** Confirm `<target>/SKILL.md` exists, greet the user in their language without jargon, ask their phone model and symptom, and handle computer setup (`Python 3.9+` / `adb`) automatically after one confirmation if they choose USB mode (or switch to phone-only help).

</details>

---

## Examples

- “Zalo chỉ báo tin lúc mở app. Chỉ kiểm tra Zalo, đừng đổi pin toàn máy.”
- “Maps hears nothing. Keep my current assistant.”
- “Show me which app opens CH Play links. I only want advice.”

See [the full workflow](SKILL.md), [Vietnamese troubleshooting](references/aosp-playbooks.md) and [installation notes](references/install-across-agents.md). Use the version in the installed SKILL.md. Public installers may still serve an earlier release.

## CLI migration

Python 3.9+ is required for both Python and Bash entry points. Use py -3 on Windows. Probe again after upgrading. Old redacted probes lack device binding. The default profile is focused. An empty selection is advisory only. Keep one new private directory per operation. Reusing an output directory is rejected.

~~~bash
python3 scripts/probe.py --out work/probe.json --redact-serial
python3 scripts/generate_plan.py --probe work/probe.json --only-apps com.zing.zalo --out-dir work/session-01
~~~

Review work/session-01/plan_summary.md and obtain approval. Run python3 work/session-01/run_plan.py with one action at a time. Use apply once, verify to check settings again, or rollback to restore recorded values on the original device and build. Preserve the directory for recovery. Do not reuse an old script after updating the phone. On failure, review the log and journal. A successful exit covers configuration only. Test the actual app separately. Disable debugging and restore OEM security options afterward.

## Tests

Run python3 -B -m unittest discover -s scripts/tests -v. The suite uses simulated devices. Confirmation on real phones is separate.

## License

MIT — see [LICENSE](LICENSE).
