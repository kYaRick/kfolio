---
lang: "uk"
headline: "Інженерна лабораторія, AI-воркфлоу та вибрані проєкти"
intro: "Практичні інструменти, конфігурації робочого середовища, кастомні AI-скіли, MCP-сервери та особисті open-source або HomeLab-проєкти."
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
  - name: "Кастомні AI-скіли та інженерні правила"
    category: "Agent Skills"
    status: "ACTIVE"
    summary: "Структуровані SKILL.md протоколи та жорсткі правила для AI-агентів: єдиний канон у Obsidian vault із синхронізацією в Claude Code, Codex і Gemini."
    tools:
      - "SKILL.md"
      - "Obsidian Canon"
      - "Claude Code"
      - "Codex"
      - "ASD-STE100"

  - name: "MCP-інструментарій та автоматизації"
    category: "MCP & Tooling"
    status: "PRODUCTION"
    summary: "Інтеграція агентів із CAD/слайсерами, браузером, локальними CLI та внутрішніми API для напівавтоматичної розробки й тестування."
    tools:
      - "Model Context Protocol"
      - "Playwright / CDP"
      - "PowerShell 7"
      - "Node.js"
      - "just"

  - name: "Локальні LLM та приватний інференс"
    category: "Local AI"
    status: "HOMELAB"
    summary: "Розгортання й тестування локальних кодер-моделей для офлайн-рефакторингу, генерації тестів та приватних задач."
    tools:
      - "LM Studio"
      - "Ollama"
      - "Qwen Coder"
      - "DeepSeek"
      - "Llama"

  - name: "Мультиагентні сценарії та боти"
    category: "Multi-Agent"
    status: "EXPERIMENTAL"
    summary: "Оркестрація паралельних воркерів (планувальник, виконавець, рев'ювер) і автономних ботів для рутинних завдань."
    tools:
      - "Hermes Agents"
      - "Subagent Pipelines"
      - "Grok Bot"
      - "Claude Duet"

projects:
  - name: "kfolio"
    tagline: "Термінальне двомовне CV, інженерний блог і машинний Agent API"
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
      - "Статична генерація без важких JS-фреймворків із підтримкою 4 тем і View Transitions."
      - "Вбудований JSON Agent API (llms.txt, llm.json, api/*.json) для AI-парсерів."
      - "Інтерактивний Print Wizard для генерації чистого A4 PDF."

  - name: "HomeLab & Smart Home Stack"
    tagline: "Відмовостійка домашня інфраструктура та автоматизація побуту"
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
      - "Віртуалізація сервісів у LXC/Docker за Caddy reverse proxy та приватною мережею NetBird."
      - "Сценарії Home Assistant для клімату, освітлення, безпеки й моніторингу 3D-друку."
      - "Регулярні автоматичні бекапи та декларативна конфігурація вузлів."

  - name: "GreenPAK Engineering & Timing Suite"
    tagline: "Інструменти розрахунку таймінгів, затримок і генерації техдокументації"
    status: "WORK / PROPRIETARY"
    category: ".NET / Hardware"
    stack:
      - "C# / .NET 8-10"
      - "AvaloniaUI"
      - "WPF"
      - "MAUI"
      - "GreenPAK (CMIC)"
    highlights:
      - "Точний розрахунок лічильників, блоків затримок і цифрової логіки (LUT, FSM)."
      - "Внутрішній рушій генерації даташитів та інженерних специфікацій для FAE."
      - "Кросплатформна міграція настільних продуктів зі збереженням зворотної сумісності."

  - name: "Dev & Windows Automation Toolkit"
    tagline: "Набір CLI-утиліт, скриптів розгортання та локальних помічників"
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
      - "Швидке розгортання dev-середовища Windows через Preflight і scoop."
      - "Автоматизація CI/CD, керування файлами, таймерами живлення та синхронізацією конфігів."
      - "Практичний підхід: мінімум залежностей, максимум швидкості."
---
