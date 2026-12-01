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
  - name: "kfolio"
    tagline: "Terminal-themed bilingual CV, engineering blog, and machine-readable Agent API"
    status: "OPEN SOURCE"
    category: "Web / SSG"
    stack:
      - "Astro 7"
      - "TypeScript"
      - "Vanilla CSS"
      - "Zod"
      - "GitHub Actions"
    repo: "https://github.com/kYaRick/kfolio"
    highlights:
      - "Zero-framework static output with 4 themes, View Transitions, and canvas backgrounds."
      - "Built-in JSON Agent API (llms.txt, llm.json, api/*.json) for LLM parsers."
      - "Interactive Print Wizard producing clean, theme-independent A4 PDFs."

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

  - name: "Dev & Windows Automation Toolkit"
    tagline: "Lightweight CLI utilities, provisioning scripts, and personal workflow tools"
    status: "OPEN SOURCE"
    category: "CLI / Tooling"
    stack:
      - "PowerShell 7"
      - "C#"
      - "just"
      - "scoop"
      - "Bash"
    repo: "https://github.com/kYaRick"
    highlights:
      - "Fast Windows workstation bootstrapping via Preflight and scoop manifests."
      - "CI/CD helpers, file utilities, and cross-agent config synchronization."
      - "Minimal dependencies and fast startup focused on daily engineering ergonomics."
---
