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
  - name: "Re-Tube"
    tagline: "Юзерскрипт для повернення класичного інтерфейсу YouTube і розширеного контролю сторінки перегляду"
    status: "OPEN SOURCE"
    category: "Userscript / Web"
    stack:
      - "TypeScript"
      - "Userscript"
      - "Bun"
      - "Playwright"
      - "just"
    repo: "https://github.com/kYaRick/re-tube"
    demo: "https://kyarick.github.io/re-tube/uk/"
    highlights:
      - "Повертає класичний макет перегляду (опис і коментарі під відео, рекомендації праворуч) з пресетами Performance / Balanced / Beauty."
      - "Додає панель підписок із пошуком і сортуванням за свіжими відео та командну палітру Ctrl+K."
      - "Інструменти для коментарів (підсвічування автора, фільтрація спаму, пошук) і чиста стрічка без Shorts і Playables."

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

  - name: "preflight.xml"
    tagline: "Візуальний конструктор autounattend.xml для авторозгортання Windows 10/11"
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
      - "Генерує файли відповідей autounattend.xml без ручного редагування XML."
      - "Працює повністю локально у браузері як offline-ready PWA без бекенду."
      - "Призначений для адмінів і HomeLab-збірок із контролем налаштувань інсталяції Windows."

  - name: "android-fleet-debloat"
    tagline: "Agent skill і PowerShell-інструмент для уніфікації та очищення парку Android-смартфонів"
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
      - "Працює через ADB на Windows, Linux і macOS без root і скидання до заводських."
      - "Декларативний fleet.config.jsonc із перевизначеннями за серійником/моделлю та 3 рівнями очищення."
      - "Підбір open-source APK за версією Android/CPU з перевіркою SHA-256 і журналом undo-команд для відкату."

  - name: "ProcessTracker"
    tagline: "Експериментальна утиліта відстеження й примусового завершення осиротілих COM-процесів"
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
      - "Народився під час розробки генератора техдокументації для кастомних партномерів (Dialog -> Renesas) через Word.Interop."
      - "Відстежує зв'язки батьківських і дочірніх процесів, щоб не лишалися завислі фонові інстанси Word/Excel."
      - "Автоматично та примусово прибирає осиротілі процеси при завершенні або аварійному падінні основної програми."
---
