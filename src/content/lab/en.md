---
lang: "en"
headline: "Engineering Lab, AI Workflows & Selected Projects"
intro: "Practical tooling, workstation environment specs, custom AI skills, MCP integrations, and curated open-source or HomeLab builds."
neofetch:
  host: "kyarick@hypervisor"
  os: "Windows 11 Pro / NixOS / Proxmox VE"
  shell: "PowerShell 7 (pwsh) + Bash"
  editor: "VS Code Insiders / Visual Studio 2026"
  homelab: "Proxmox VE + LXC + Docker + Caddy + NetBird + Home Assistant"
  printer: "Bambu Lab P2S"
  agents: "Claude Code, Codex, Antigravity, Hermes, MCP"
  localLlm: "Ollama, LM Studio (Qwen Coder, DeepSeek, Llama)"

aiWorkflow:
  - name: "Custom AI Skills & Engineering Rules"
    category: "Agent Skills"
    status: "ACTIVE"
    summary: "Structured SKILL.md playbooks and strict coding guardrails stored in a single Obsidian vault canon and synced across Claude Code, Codex, and Gemini."
    tools:
      - "SKILL.md"
      - "Obsidian Canon"
      - "Claude Code"
      - "Codex"
      - "ASD-STE100"

  - name: "MCP Tooling & Browser Automation"
    category: "MCP & Tooling"
    status: "PRODUCTION"
    summary: "Connecting coding agents to CAD/slicer tools, headless browsers, local CLIs, and internal APIs for semi-autonomous engineering and verification."
    tools:
      - "Model Context Protocol"
      - "Playwright / CDP"
      - "PowerShell 7"
      - "Node.js"
      - "just"

  - name: "Local LLMs & Private Inference"
    category: "Local AI"
    status: "HOMELAB"
    summary: "Self-hosted coder models for offline refactoring, test scaffolding, and privacy-sensitive engineering workloads."
    tools:
      - "LM Studio"
      - "Ollama"
      - "Qwen Coder"
      - "DeepSeek"
      - "Llama"

  - name: "Multi-Agent Orchestration & Bots"
    category: "Multi-Agent"
    status: "EXPERIMENTAL"
    summary: "Coordinating planner, executor, and reviewer subagents alongside automated bots for repetitive development tasks."
    tools:
      - "Hermes Agents"
      - "Subagent Pipelines"
      - "Grok Bot"
      - "Claude Duet"

projects:
  - name: "Re-Tube"
    tagline: "Userscript that restores classic YouTube watch layout and adds power-user controls"
    status: "OPEN SOURCE"
    category: "Userscript / Web"
    stack:
      - "TypeScript"
      - "Userscript"
      - "Bun"
      - "Playwright"
      - "just"
    repo: "https://github.com/kYaRick/re-tube"
    demo: "https://kyarick.github.io/re-tube/"
    highlights:
      - "Restores classic watch layout (description and comments below the player, recommendations on the right) with Performance, Balanced, and Beauty presets."
      - "Adds a searchable Subscriptions drawer sorted by latest uploads plus a Ctrl+K command palette."
      - "Includes comment tools (creator highlight, spam filter, search) and clean feeds without Shorts or Playables clutter."

  - name: "HomeLab & Smart Home Stack"
    tagline: "Resilient self-hosted infrastructure and home automation"
    status: "LIVE"
    category: "Infrastructure"
    stack:
      - "Proxmox VE"
      - "NixOS"
      - "Home Assistant"
      - "Caddy"
      - "NetBird"
      - "UrBackup"
    highlights:
      - "Virtualization via LXC/Docker behind Caddy reverse proxy and NetBird overlay mesh."
      - "Home Assistant routines for climate, lighting, security, and 3D print monitoring."
      - "Automated verified backups and declarative host configurations."

  - name: "GreenPAK Engineering & Timing Suite"
    tagline: "Internal timing calculators, delay modeling, and datasheet generation tools"
    status: "WORK / PROPRIETARY"
    category: ".NET / Hardware"
    stack:
      - "C# / .NET 8-10"
      - "AvaloniaUI"
      - "WPF"
      - "MAUI"
      - "GreenPAK (CMIC)"
    highlights:
      - "Precision counter, delay block, and digital logic (LUT, FSM) calculation engines."
      - "Automated technical datasheet and specification generation for FAEs."
      - "Cross-platform desktop migrations preserving strict backwards compatibility."

  - name: "preflight.xml"
    tagline: "Visual autounattend.xml builder for unattended Windows 10/11 installations"
    status: "OPEN SOURCE"
    category: "Windows / Blazor PWA"
    stack:
      - "C# / .NET 10"
      - "Blazor WASM"
      - "Fluent UI Blazor"
      - "PWA"
      - "XML"
    repo: "https://github.com/kYaRick/preflight.xml"
    demo: "https://kyarick.github.io/preflight.xml/"
    highlights:
      - "Crafts autounattend.xml answer files without touching raw XML by hand."
      - "Runs 100% locally in the browser as an offline-ready PWA with zero backend."
      - "Built for sysadmins and homelabbers automating repeatable Windows provisioning."

  - name: "android-fleet-debloat"
    tagline: "Agent skill and cross-platform PowerShell tool to debloat and unify Android phones over ADB"
    status: "OPEN SOURCE"
    category: "Agent Skill / ADB"
    stack:
      - "PowerShell 7"
      - "ADB"
      - "Agent Skill"
      - "JSONC"
      - "Android"
    repo: "https://github.com/kYaRick/android-fleet-debloat"
    demo: "https://kyarick.github.io/android-fleet-debloat/"
    highlights:
      - "Turns old Android phones into uniform daily devices over ADB without root or factory reset."
      - "Single fleet.config.jsonc with per-device overrides, three cleanup tiers, and undo command logging."
      - "Installs open-source apps matched to each phone's Android version and CPU with SHA-256 verification."

  - name: "ProcessTracker"
    tagline: "Experimental utility that hunts down and terminates orphaned COM child processes"
    status: "EXPERIMENTAL"
    category: ".NET / CLI"
    stack:
      - "C# / .NET 9"
      - "Spectre.Console"
      - "Windows COM"
      - "Word.Interop"
      - "CLI"
    repo: "https://github.com/kYaRick/ProcessTracker"
    highlights:
      - "Created while building a custom part-number technical documentation generator using Word.Interop (Dialog -> Renesas)."
      - "Tracks parent-child process relationships to eliminate lingering Word/Excel COM leftovers."
      - "Automatically and forcefully cleans up orphaned processes when the parent tool exits or crashes."
---
