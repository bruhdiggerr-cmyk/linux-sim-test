(() => {
  "use strict";

  // ==========================
  // DOM Elements
  // ==========================
  const outputEl = document.getElementById("wt-output");
  const viewportEl = document.getElementById("wt-viewport");
  const promptEl = document.getElementById("wt-prompt");
  const inputEl = document.getElementById("wt-input");
  const overlayEl = document.getElementById("wt-overlay");
  const overlayHeader = document.getElementById("wt-overlay-header");
  const overlayBody = document.getElementById("wt-overlay-body");
  const overlayFooter = document.getElementById("wt-overlay-footer");
  const tabsEl = document.getElementById("wt-tabs");
  const newTabBtn = document.getElementById("wt-new-tab");

  // ==========================
  // State
  // ==========================
  const HOSTNAME = "MOVLY-ARCH-PC";
  const DEFAULT_USER = "player";

  const makeInitialFS = () => ({
    "/": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: ["home", "etc", "var", "usr", "mnt", "tmp"] },
    "/home": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: ["player"] },
    "/home/player": {
      type: "dir",
      mode: "drwxr-xr-x",
      owner: "player",
      group: "player",
      children: ["games", "Documents", "Downloads", "notes.txt", "config.ini", "server.log", "backup.tar.gz"]
    },
    "/home/player/games": { type: "dir", mode: "drwxr-xr-x", owner: "player", group: "player", children: ["movly-engine", "saves"] },
    "/home/player/games/movly-engine": { type: "dir", mode: "drwxr-xr-x", owner: "player", group: "player", children: ["build.sh", "README.md"] },
    "/home/player/games/movly-engine/build.sh": {
      type: "file", mode: "-rwxr-xr-x", owner: "player", group: "player",
      content: "#!/usr/bin/env bash\necho \"Building MovlyGames Engine v2.4...\"\necho \"Done!\"\n"
    },
    "/home/player/games/movly-engine/README.md": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "# MovlyGames Engine\nHigh-performance game runtime powered by Arch & MovlyGames Terminal.\n"
    },
    "/home/player/games/saves": { type: "dir", mode: "drwxr-xr-x", owner: "player", group: "player", children: ["slot1.sav"] },
    "/home/player/games/saves/slot1.sav": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "MOVLY_SAVE_V1\nlevel=12\nscore=48200\nplayer=MovlyHero\n"
    },
    "/home/player/Documents": { type: "dir", mode: "drwxr-xr-x", owner: "player", group: "player", children: ["commands.txt", "todo.txt"] },
    "/home/player/Documents/commands.txt": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "pacman -Syu\nsystemctl status sshd\njournalctl -xeu NetworkManager\nlsblk\nip a\n"
    },
    "/home/player/Documents/todo.txt": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "1. Update packages with pacman -Syu\n2. Check disk usage with df -h\n3. Verify firewall & sshd\n"
    },
    "/home/player/Downloads": { type: "dir", mode: "drwxr-xr-x", owner: "player", group: "player", children: ["patch-notes.zip"] },
    "/home/player/Downloads/patch-notes.zip": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "[binary zip archive: patch-notes.txt, changelog.md]"
    },
    "/home/player/notes.txt": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "MovlyGames Terminal Notes\nLine 2: Arch + Windows Terminal hybrid shell\nLine 3: Press Tab for autocomplete\nLine 4: Press F11 for fullscreen\nLine 5: Type help to see all commands\n"
    },
    "/home/player/config.ini": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "[terminal]\ntheme=MovlyDark\nfont=Cascadia Mono\nfullscreen=true\n\n[network]\nhost=movlygames.local\nport=8080\n"
    },
    "/home/player/server.log": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "[INFO] MovlyGames daemon started\n[INFO] Listening on 0.0.0.0:8080\n[WARN] Cache usage reached 72%\n[INFO] Player session authenticated\n[ERROR] Sample timeout while pinging mirror.movlygames.net\n[INFO] Recovered cleanly\n"
    },
    "/home/player/backup.tar.gz": {
      type: "file", mode: "-rw-r--r--", owner: "player", group: "player",
      content: "[binary gzip compressed tar archive]"
    },
    "/etc": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: ["hostname", "os-release", "passwd"] },
    "/etc/hostname": { type: "file", mode: "-rw-r--r--", owner: "root", group: "root", content: `${HOSTNAME}\n` },
    "/etc/os-release": {
      type: "file", mode: "-rw-r--r--", owner: "root", group: "root",
      content: "NAME=\"MovlyGames Arch Edition\"\nPRETTY_NAME=\"MovlyGames Windows Terminal [Arch Subsystem]\"\nID=movlyarch\nHOME_URL=\"https://movlygames.local\"\n"
    },
    "/etc/passwd": {
      type: "file", mode: "-rw-r--r--", owner: "root", group: "root",
      content: "root:x:0:0:root:/root:/bin/bash\nplayer:x:1000:1000:MovlyGames Player:/home/player:/bin/bash\n"
    },
    "/var": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: ["log"] },
    "/var/log": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: ["pacman.log"] },
    "/var/log/pacman.log": {
      type: "file", mode: "-rw-r--r--", owner: "root", group: "root",
      content: "[2026-12-29T05:10:00-0700] [PACMAN] Running 'pacman -Syu'\n[2026-12-29T05:10:04-0700] [ALPM] upgraded linux (6.12.4 -> 6.12.6)\n"
    },
    "/usr": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: ["bin"] },
    "/usr/bin": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: [] },
    "/mnt": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: ["usb", "data"] },
    "/mnt/usb": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: [] },
    "/mnt/data": { type: "dir", mode: "drwxr-xr-x", owner: "root", group: "root", children: [] },
    "/tmp": { type: "dir", mode: "drwxrwxrwt", owner: "root", group: "root", children: [] }
  });

  const makeInitialPackages = () => ({
    base: { version: "3-2", desc: "Minimal package set to define a basic MovlyGames Arch system", explicit: true },
    linux: { version: "6.12.6.arch1-1", desc: "The Linux kernel and modules", explicit: true },
    neovim: { version: "0.10.2-1", desc: "Fork of Vim aiming to improve user experience, plugins, and GUIs", explicit: true },
    git: { version: "2.47.1-1", desc: "the fast distributed version control system", explicit: true },
    curl: { version: "8.11.1-1", desc: "command line tool and library for transferring data with URLs", explicit: true },
    htop: { version: "3.3.0-3", desc: "Interactive process viewer", explicit: true },
    btop: { version: "1.4.0-2", desc: "A monitor of system resources", explicit: true },
    fd: { version: "10.2.0-1", desc: "Simple, fast and user-friendly alternative to find", explicit: true },
    tree: { version: "2.1.3-1", desc: "A directory listing program displaying a depth indented list of files", explicit: true },
    rsync: { version: "3.3.0-2", desc: "A fast and versatile file copying tool", explicit: true },
    unzip: { version: "6.0-22", desc: "For extracting and viewing files in .zip archives", explicit: true },
    zstd: { version: "1.5.6-1", desc: "Zstandard - Fast real-time compression algorithm", explicit: true },
    yay: { version: "12.4.2-1", desc: "Yet another yogurt. Pacman wrapper and AUR helper", explicit: true },
    paru: { version: "2.0.4-1", desc: "Feature packed AUR helper", explicit: true },
    "libold-compat": { version: "1.0.4-1", desc: "Legacy compatibility library", explicit: false, orphan: true },
    "python-unused": { version: "2.3.1-1", desc: "Unneeded build dependency", explicit: false, orphan: true }
  });

  const makeRepoCatalog = () => ({
    firefox: { repo: "extra", version: "133.0.3-1", desc: "Fast, Private & Safe Web Browser" },
    discord: { repo: "extra", version: "0.0.78-1", desc: "All-in-one voice and text chat for gamers" },
    steam: { repo: "multilib", version: "1.0.0.81-2", desc: "Valve's digital software delivery system" },
    vlc: { repo: "extra", version: "3.0.21-8", desc: "Multi-platform MPEG, VCD/DVD, and DivX player" },
    docker: { repo: "extra", version: "27.4.1-1", desc: "Pack, ship and run any application as a lightweight container" },
    tmux: { repo: "extra", version: "3.5a-1", desc: "Terminal multiplexer" },
    fastfetch: { repo: "extra", version: "2.32.1-1", desc: "A feature-rich and performance oriented neofetch-like tool" },
    "movly-launcher": { repo: "aur", version: "3.1.0-1", desc: "Official MovlyGames desktop launcher" },
    "visual-studio-code-bin": { repo: "aur", version: "1.96.2-1", desc: "Visual Studio Code (binary release)" },
    "mangohud": { repo: "extra", version: "0.7.2-2", desc: "A Vulkan overlay layer for monitoring FPS, temps, CPU/GPU load" },
    "wine": { repo: "extra", version: "9.22-1", desc: "A compatibility layer for running Windows programs" }
  });

  const makeInitialServices = () => ({
    NetworkManager: { active: "active", sub: "running", enabled: true, pid: 512, desc: "Network Manager" },
    sshd: { active: "active", sub: "running", enabled: true, pid: 634, desc: "OpenSSH Daemon" },
    "movly-daemon": { active: "active", sub: "running", enabled: true, pid: 890, desc: "MovlyGames Runtime Service" },
    bluetooth: { active: "inactive", sub: "dead", enabled: false, pid: 0, desc: "Bluetooth service" },
    docker: { active: "inactive", sub: "dead", enabled: false, pid: 0, desc: "Docker Application Container Engine" },
    "systemd-journald": { active: "active", sub: "running", enabled: true, pid: 245, desc: "Journal Service" }
  });

  const makeInitialProcesses = () => ([
    { user: "root", pid: 1, cpu: 0.0, mem: 0.1, vsz: 168420, rss: 12920, tty: "?", stat: "Ss", time: "0:03", cmd: "/sbin/init" },
    { user: "root", pid: 245, cpu: 0.1, mem: 0.2, vsz: 92400, rss: 28400, tty: "?", stat: "Ss", time: "0:01", cmd: "/usr/lib/systemd/systemd-journald" },
    { user: "root", pid: 512, cpu: 0.3, mem: 0.3, vsz: 245100, rss: 44120, tty: "?", stat: "Ssl", time: "0:08", cmd: "/usr/bin/NetworkManager --no-daemon" },
    { user: "root", pid: 634, cpu: 0.0, mem: 0.1, vsz: 15800, rss: 9800, tty: "?", stat: "Ss", time: "0:00", cmd: "sshd: /usr/bin/sshd -D" },
    { user: "player", pid: 890, cpu: 2.4, mem: 1.8, vsz: 842100, rss: 294500, tty: "?", stat: "Ssl", time: "0:42", cmd: "/usr/bin/movly-daemon --fullscreen" },
    { user: "player", pid: 1024, cpu: 1.1, mem: 0.9, vsz: 512040, rss: 148200, tty: "pts/0", stat: "Ss", time: "0:14", cmd: "movly-terminal --shell bash" },
    { user: "player", pid: 1201, cpu: 0.2, mem: 0.1, vsz: 24100, rss: 14200, tty: "pts/0", stat: "R+", time: "0:00", cmd: "bash" }
  ]);

  const state = {
    fs: makeInitialFS(),
    cwd: "/home/player",
    user: DEFAULT_USER,
    users: [
      { name: "root", uid: 0, gid: 0, groups: "root" },
      { name: "player", uid: 1000, gid: 1000, groups: "player,wheel,audio,video" }
    ],
    packages: makeInitialPackages(),
    repos: makeRepoCatalog(),
    services: makeInitialServices(),
    processes: makeInitialProcesses(),
    mounts: [
      { dev: "/dev/nvme0n1p2", target: "/", type: "ext4", size: "500G", used: "142G", avail: "332G", usePct: "30%", opts: "rw,relatime" },
      { dev: "/dev/nvme0n1p1", target: "/boot", type: "vfat", size: "512M", used: "94M", avail: "418M", usePct: "19%", opts: "rw,relatime,fmask=0022" },
      { dev: "tmpfs", target: "/tmp", type: "tmpfs", size: "16G", used: "12M", avail: "16G", usePct: "1%", opts: "rw,nosuid,nodev" }
    ],
    history: [],
    historyIdx: -1,
    overlayTimer: null,
    overlayActive: false,
    cacheMB: 420
  };

  // Multi-tab transcript snapshots
  let tabCounter = 1;
  let activeTabId = "0";
  const tabs = new Map();
  tabs.set("0", { title: "MovlyGames Terminal", html: "", cwd: "/home/player", user: DEFAULT_USER });

  // ==========================
  // Helpers
  // ==========================
  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const printHtml = (html = "") => {
    const div = document.createElement("div");
    div.className = "wt-line";
    div.innerHTML = html;
    outputEl.appendChild(div);
    viewportEl.scrollTop = viewportEl.scrollHeight;
  };

  const printText = (text = "") => printHtml(escapeHtml(text));

  const clearOutput = () => {
    outputEl.innerHTML = "";
  };

  const getPromptText = () => {
    const displayDir = state.cwd === "/home/player"
      ? "~"
      : state.cwd.startsWith("/home/player/")
        ? "~" + state.cwd.slice("/home/player".length)
        : state.cwd;
    const sym = state.user === "root" ? "#" : "$";
    return `${state.user}@${HOSTNAME}:${displayDir}${sym} `;
  };

  const updatePrompt = () => {
    const displayDir = state.cwd === "/home/player"
      ? "~"
      : state.cwd.startsWith("/home/player/")
        ? "~" + state.cwd.slice("/home/player".length)
        : state.cwd;
    const sym = state.user === "root" ? "#" : "$";
    const userClass = state.user === "root" ? "c-red" : "c-bgreen";
    promptEl.innerHTML =
      `<span class="${userClass} c-bold">${escapeHtml(state.user)}@${HOSTNAME}</span>` +
      `<span class="c-white">:</span>` +
      `<span class="c-bblue c-bold">${escapeHtml(displayDir)}</span>` +
      `<span class="c-white">${sym} </span>`;
  };

  const showBanner = () => {
    printHtml(`<span class="c-white">MovlyGames Windows [Version 10.0.26100.2894]</span>`);
    printHtml(`<span class="c-white">(c) MovlyGames Corporation. All rights reserved.</span>`);
    printHtml(`<span class="c-dim">MovlyGames Arch Subsystem initialized. Type <span class="c-bcyan">help</span> for commands or press <span class="c-bcyan">F11</span> for fullscreen.</span>`);
    printText("");
  };

  const normalizePath = (p, base = state.cwd) => {
    if (!p || p === "~") return "/home/player";
    if (p.startsWith("~/")) p = "/home/player/" + p.slice(2);
    let combined = p.startsWith("/") ? p : (base === "/" ? "/" : base + "/") + p;
    const parts = combined.split("/");
    const stack = [];
    for (const part of parts) {
      if (!part || part === ".") continue;
      if (part === "..") stack.pop();
      else stack.push(part);
    }
    return "/" + stack.join("/");
  };

  const parentOf = (p) => {
    if (p === "/") return "/";
    const idx = p.lastIndexOf("/");
    return idx <= 0 ? "/" : p.slice(0, idx);
  };

  const baseName = (p) => {
    if (p === "/") return "/";
    const idx = p.lastIndexOf("/");
    return p.slice(idx + 1);
  };

  const addChild = (dirPath, name) => {
    const d = state.fs[dirPath];
    if (d && d.type === "dir" && !d.children.includes(name)) {
      d.children.push(name);
    }
  };

  const removeChild = (dirPath, name) => {
    const d = state.fs[dirPath];
    if (d && d.type === "dir") {
      d.children = d.children.filter((c) => c !== name);
    }
  };

  const tokenize = (raw) => {
    const tokens = [];
    let current = "";
    let quote = null;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (quote) {
        if (ch === quote) quote = null;
        else current += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (current) {
          tokens.push(current);
          current = "";
        }
      } else {
        current += ch;
      }
    }
    if (current) tokens.push(current);
    return tokens;
  };

  // ==========================
  // Interactive Overlay (top / htop / btop / less)
  // ==========================
  const closeOverlay = () => {
    if (state.overlayTimer) {
      clearInterval(state.overlayTimer);
      state.overlayTimer = null;
    }
    state.overlayActive = false;
    overlayEl.classList.add("hidden");
    inputEl.focus();
  };

  const openLess = (title, content) => {
    state.overlayActive = true;
    overlayHeader.innerHTML = `<span>${escapeHtml(title)}</span><span>MovlyGames pager</span>`;
    overlayBody.textContent = content;
    overlayFooter.innerHTML = `<span>:${escapeHtml(title)} (END)</span><span>Press q to quit</span>`;
    overlayEl.classList.remove("hidden");
  };

  const openProcessMonitor = (mode) => {
    state.overlayActive = true;
    const render = () => {
      const cpuLoad = (6 + Math.random() * 14).toFixed(1);
      const memUsed = (3.4 + Math.random() * 0.4).toFixed(2);
      const bar = (pct, len = 24) => {
        const fill = Math.round((pct / 100) * len);
        return "[" + "|".repeat(fill) + " ".repeat(Math.max(0, len - fill)) + ` ${pct.toFixed(1)}%]`;
      };
      const title = mode === "btop" ? "btop++ MovlyGames Resource Monitor" : mode === "htop" ? "htop - MovlyGames System Monitor" : "top - MovlyGames Process Viewer";
      overlayHeader.innerHTML = `<span>${title}</span><span>Host: ${HOSTNAME}</span>`;
      const lines = [
        `  CPU  ${bar(Number(cpuLoad), 32)}   Tasks: ${state.processes.length}, 1 running`,
        `  Mem  ${bar((Number(memUsed) / 16) * 100, 32)}   ${memUsed}Gi / 16.0Gi`,
        `  Swp  ${bar(2.1, 32)}   168Mi / 8.00Gi`,
        "",
        "  PID USER      %CPU  %MEM    RSS   STAT  TIME     COMMAND",
        "  --- --------  ----  ----  -----   ----  -------  ------------------------------------"
      ];
      for (const p of state.processes) {
        const jitter = Math.max(0, p.cpu + (Math.random() - 0.5) * 0.6).toFixed(1);
        lines.push(
          `  ${String(p.pid).padStart(4)} ${p.user.padEnd(8)}  ${jitter.padStart(4)}  ${p.mem.toFixed(1).padStart(4)}  ${String(p.rss).padStart(6)}  ${p.stat.padEnd(5)} ${p.time.padEnd(8)} ${p.cmd}`
        );
      }
      overlayBody.textContent = lines.join("\n");
      overlayFooter.innerHTML = `<span>Refresh: 1.0s | Mode: ${mode}</span><span>Press q to quit</span>`;
    };
    render();
    overlayEl.classList.remove("hidden");
    state.overlayTimer = setInterval(render, 1000);
  };

  // ==========================
  // Command List for Autocomplete
  // ==========================
  const KNOWN_COMMANDS = [
    "pacman", "yay", "paru", "systemctl", "journalctl",
    "ls", "cd", "pwd", "cp", "mv", "rm", "mkdir", "ln", "find", "fd", "tree", "touch",
    "cat", "less", "head", "tail", "grep", "awk", "sed", "diff", "wc",
    "chmod", "chown", "sudo", "su", "useradd", "usermod", "passwd", "id", "whoami",
    "lsblk", "blkid", "df", "du", "mount", "umount", "findmnt",
    "ip", "ss", "ping", "curl", "dig", "nmcli", "iwctl",
    "ps", "top", "htop", "btop", "kill", "uname", "lscpu", "lspci", "lsusb", "free",
    "tar", "gzip", "xz", "zstd", "unzip", "rsync", "scp",
    "help", "clear", "cls", "echo", "history", "exit"
  ];

  // ==========================
  // Command Implementations
  // ==========================
  const runCommand = (rawLine) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    // Basic pipe support (e.g. `cat file | grep pattern`)
    if (trimmed.includes("|")) {
      const stages = trimmed.split("|").map((s) => s.trim());
      if (stages.length === 2) {
        const captured = [];
        const origPrintHtml = printHtml;
        const origPrintText = printText;
        // Temporarily capture stage 1 plain output
        const captureDiv = document.createElement("div");
        const tempAppend = (html) => {
          captureDiv.innerHTML = html;
          captured.push(captureDiv.textContent);
        };
        const out = executeSingleCommand(stages[0], null, tempAppend);
        if (out !== "__PIPE_ERR__") {
          executeSingleCommand(stages[1], captured.join("\n"), null);
          return;
        }
        void origPrintHtml;
        void origPrintText;
      }
    }

    executeSingleCommand(trimmed, null, null);
  };

  const executeSingleCommand = (line, pipedInput = null, captureFn = null) => {
    const out = (html) => (captureFn ? captureFn(html) : printHtml(html));
    const outText = (txt) => out(escapeHtml(txt));

    const tokens = tokenize(line);
    if (!tokens.length) return;

    let cmd = tokens[0];
    let args = tokens.slice(1);

    // Handle sudo wrapper
    let isSudo = false;
    if (cmd === "sudo") {
      if (!args.length) {
        outText("usage: sudo <command> [args...]");
        return;
      }
      isSudo = true;
      cmd = args[0];
      args = args.slice(1);
    }

    switch (cmd) {
      case "help": {
        const sections = [
          ["[ PACMAN & PACKAGES ]", [
            "pacman -Syu            Full system sync and upgrade",
            "pacman -S <pkg>        Install a package",
            "pacman -Rns <pkg>      Remove package & unused dependencies",
            "pacman -Ss <query>     Search repositories",
            "pacman -Qi <pkg>       Inspect an installed package",
            "pacman -Sc             Clean old cached packages",
            "pacman -Qdt            List orphaned dependencies",
            "pacman -Qe             List explicitly installed packages",
            "yay -Syu               Full system + AUR upgrade with yay",
            "paru -S <pkg>          Install an AUR package with paru"
          ]],
          ["[ SERVICES (systemd) ]", [
            "systemctl status|start|stop|enable|disable <unit>",
            "journalctl -xeu <unit> View logs for a specific service"
          ]],
          ["[ FILES & DIRECTORIES ]", [
            "ls  cd  pwd  cp  mv  rm  mkdir  ln  find  fd  tree  touch"
          ]],
          ["[ TEXT & INSPECTION ]", [
            "cat  less  head  tail  grep  awk  sed  diff  wc"
          ]],
          ["[ PERMISSIONS & USERS ]", [
            "chmod  chown  sudo  su  useradd  usermod  passwd  id  whoami"
          ]],
          ["[ DISKS, MOUNTS & FILESYSTEMS ]", [
            "lsblk  blkid  df -h  du -sh <path>  mount  umount  findmnt"
          ]],
          ["[ NETWORKING ]", [
            "ip a  ip r  ss -tulpn  ping  curl  dig  nmcli  iwctl"
          ]],
          ["[ PROCESSES & HARDWARE ]", [
            "ps aux  top  htop  btop  kill  uname -a  lscpu  lspci  lsusb  free -h"
          ]],
          ["[ ARCHIVES & TRANSFERS ]", [
            "tar  gzip  xz  zstd  unzip  rsync  scp"
          ]],
          ["[ TERMINAL ]", [
            "clear / cls   history   echo   exit   F11 (fullscreen)"
          ]]
        ];
        out(`<span class="c-bblue c-bold">MovlyGames Terminal - Available Commands</span>`);
        for (const [header, lines] of sections) {
          out(`<span class="c-byellow c-bold">${escapeHtml(header)}</span>`);
          for (const l of lines) outText("  " + l);
        }
        break;
      }

      case "clear":
      case "cls":
        clearOutput();
        break;

      case "echo":
        outText(args.join(" "));
        break;

      case "history":
        state.history.forEach((h, i) => outText(`${String(i + 1).padStart(4)}  ${h}`));
        break;

      case "exit":
        clearOutput();
        showBanner();
        out(`<span class="c-yellow">Session reset. (MovlyGames Terminal)</span>`);
        break;

      // ========================
      // PACMAN & AUR HELPERS
      // ========================
      case "pacman": {
        const flag = args[0] || "";
        const target = args[1];
        if (flag === "-Syu") {
          out(`<span class="c-bblue">::</span> Synchronizing package databases...`);
          outText(" core is up to date");
          outText(" extra is up to date");
          outText(" multilib is up to date");
          out(`<span class="c-bblue">::</span> Starting full system upgrade...`);
          outText(" there is nothing to do");
          out(`<span class="c-bgreen">MovlyGames Arch system is up to date.</span>`);
        } else if (flag === "-S") {
          if (!target) {
            out(`<span class="c-red">error:</span> no targets specified (use -h for help)`);
            break;
          }
          const repoPkg = state.repos[target];
          const ver = repoPkg ? repoPkg.version : "1.0.0-1";
          const desc = repoPkg ? repoPkg.desc : "Package installed from MovlyGames mirror";
          state.packages[target] = { version: ver, desc, explicit: true };
          outText(`resolving dependencies...`);
          outText(`looking for conflicting packages...`);
          outText(`\nPackages (1) ${target}-${ver}\n`);
          out(`<span class="c-bgreen">::</span> installing ${escapeHtml(target)} (${escapeHtml(ver)})... done`);
        } else if (flag === "-Rns") {
          if (!target) {
            out(`<span class="c-red">error:</span> no targets specified`);
            break;
          }
          if (!state.packages[target]) {
            out(`<span class="c-red">error:</span> target not found: ${escapeHtml(target)}`);
            break;
          }
          const ver = state.packages[target].version;
          delete state.packages[target];
          outText(`checking dependencies...`);
          outText(`removing ${target} (${ver})...`);
          out(`<span class="c-bgreen">::</span> Removed ${escapeHtml(target)} and unused dependencies.`);
        } else if (flag === "-Ss") {
          const q = (target || "").toLowerCase();
          let found = 0;
          for (const [name, info] of Object.entries(state.repos)) {
            if (!q || name.toLowerCase().includes(q) || info.desc.toLowerCase().includes(q)) {
              const inst = state.packages[name] ? ` <span class="c-cyan">[installed]</span>` : "";
              out(`<span class="c-magenta c-bold">${info.repo}/</span><span class="c-white c-bold">${escapeHtml(name)}</span> <span class="c-bgreen">${info.version}</span>${inst}`);
              outText(`    ${info.desc}`);
              found++;
            }
          }
          if (!found) outText(`No packages found matching '${q}'.`);
        } else if (flag === "-Qi") {
          if (!target || !state.packages[target]) {
            out(`<span class="c-red">error:</span> package '${escapeHtml(target || "")}' was not found`);
            break;
          }
          const p = state.packages[target];
          outText(`Name            : ${target}`);
          outText(`Version         : ${p.version}`);
          outText(`Description     : ${p.desc}`);
          outText(`Architecture    : x86_64`);
          outText(`Install Reason  : ${p.explicit ? "Explicitly installed" : "Installed as a dependency"}`);
          outText(`Packager        : MovlyGames Build Server <build@movlygames.local>`);
        } else if (flag === "-Sc") {
          const freed = state.cacheMB;
          state.cacheMB = 0;
          outText("Cache directory: /var/cache/pacman/pkg/");
          outText(`removing old packages from cache...`);
          out(`<span class="c-bgreen">Freed ${freed} MiB of cached package files.</span>`);
        } else if (flag === "-Qdt") {
          const orphans = Object.entries(state.packages).filter(([, p]) => p.orphan);
          if (!orphans.length) outText("No orphaned packages found.");
          else orphans.forEach(([n, p]) => outText(`${n} ${p.version}`));
        } else if (flag === "-Qe") {
          Object.entries(state.packages)
            .filter(([, p]) => p.explicit)
            .forEach(([n, p]) => outText(`${n} ${p.version}`));
        } else {
          outText("usage: pacman <-Syu | -S pkg | -Rns pkg | -Ss query | -Qi pkg | -Sc | -Qdt | -Qe>");
        }
        break;
      }

      case "yay": {
        if (args[0] === "-Syu" || args.length === 0) {
          out(`<span class="c-bblue">::</span> Synchronizing package databases...`);
          outText(" core is up to date\n extra is up to date\n multilib is up to date");
          out(`<span class="c-bblue">::</span> Searching AUR for updates...`);
          out(`<span class="c-bgreen"> there is nothing to do</span>`);
        } else if (args[0] === "-S" && args[1]) {
          state.packages[args[1]] = { version: "1.0.0-1", desc: "AUR package via yay", explicit: true };
          out(`<span class="c-bgreen">::</span> Built and installed ${escapeHtml(args[1])} from AUR.`);
        } else {
          outText("usage: yay -Syu | yay -S <pkg>");
        }
        break;
      }

      case "paru": {
        if (args[0] === "-S" && args[1]) {
          const pkg = args[1];
          const info = state.repos[pkg] || { version: "1.0.0-1", desc: "AUR package via paru" };
          state.packages[pkg] = { version: info.version, desc: info.desc, explicit: true };
          out(`<span class="c-bblue">::</span> Resolving AUR dependencies for ${escapeHtml(pkg)}...`);
          outText(`PKGBUILD downloaded & validated.`);
          out(`<span class="c-bgreen">::</span> Installed ${escapeHtml(pkg)}-${escapeHtml(info.version)} via paru.`);
        } else {
          outText("usage: paru -S <pkg>");
        }
        break;
      }

      // ========================
      // SERVICES (systemd)
      // ========================
      case "systemctl": {
        const sub = args[0];
        const unit = (args[1] || "").replace(/\.service$/, "");
        if (!sub || !unit) {
          outText("usage: systemctl <status|start|stop|enable|disable> <unit>");
          break;
        }
        if (!state.services[unit]) {
          state.services[unit] = { active: "inactive", sub: "dead", enabled: false, pid: 0, desc: `${unit} custom service` };
        }
        const svc = state.services[unit];
        if (sub === "status") {
          const dot = svc.active === "active" ? `<span class="c-bgreen">●</span>` : `<span class="c-dim">○</span>`;
          const actColor = svc.active === "active" ? "c-bgreen" : "c-dim";
          out(`${dot} ${escapeHtml(unit)}.service - ${escapeHtml(svc.desc)}`);
          out(`   Loaded: loaded (/usr/lib/systemd/system/${escapeHtml(unit)}.service; <span class="c-white">${svc.enabled ? "enabled" : "disabled"}</span>)`);
          out(`   Active: <span class="${actColor}">${svc.active} (${svc.sub})</span>`);
          if (svc.pid) outText(` Main PID: ${svc.pid} (${unit})`);
        } else if (sub === "start") {
          svc.active = "active";
          svc.sub = "running";
          svc.pid = svc.pid || Math.floor(1000 + Math.random() * 8000);
          out(`<span class="c-bgreen">Started ${escapeHtml(unit)}.service.</span>`);
        } else if (sub === "stop") {
          svc.active = "inactive";
          svc.sub = "dead";
          svc.pid = 0;
          outText(`Stopped ${unit}.service.`);
        } else if (sub === "enable") {
          svc.enabled = true;
          outText(`Created symlink /etc/systemd/system/multi-user.target.wants/${unit}.service -> /usr/lib/systemd/system/${unit}.service.`);
        } else if (sub === "disable") {
          svc.enabled = false;
          outText(`Removed /etc/systemd/system/multi-user.target.wants/${unit}.service.`);
        } else {
          outText(`Unknown systemctl subcommand: ${sub}`);
        }
        break;
      }

      case "journalctl": {
        const unit = args[args.length - 1] || "movly-daemon";
        const cleanUnit = unit.replace(/^-xeu$/, "movly-daemon").replace(/\.service$/, "");
        outText(`Dec 29 06:08:12 ${HOSTNAME} systemd[1]: Starting ${cleanUnit}.service...`);
        outText(`Dec 29 06:08:12 ${HOSTNAME} ${cleanUnit}[890]: Service initialized on MovlyGames Arch Subsystem.`);
        outText(`Dec 29 06:08:13 ${HOSTNAME} systemd[1]: Started ${cleanUnit}.service.`);
        break;
      }

      // ========================
      // FILES & DIRECTORIES
      // ========================
      case "pwd":
        outText(state.cwd);
        break;

      case "cd": {
        const target = normalizePath(args[0] || "~");
        const node = state.fs[target];
        if (!node) outText(`cd: ${args[0]}: No such file or directory`);
        else if (node.type !== "dir") outText(`cd: ${args[0]}: Not a directory`);
        else {
          state.cwd = target;
          updatePrompt();
        }
        break;
      }

      case "ls": {
        const showLong = args.some((a) => a.startsWith("-") && a.includes("l"));
        const showAll = args.some((a) => a.startsWith("-") && a.includes("a"));
        const pathArg = args.find((a) => !a.startsWith("-"));
        const target = normalizePath(pathArg || state.cwd);
        const node = state.fs[target];
        if (!node) {
          outText(`ls: cannot access '${pathArg}': No such file or directory`);
          break;
        }
        if (node.type !== "dir") {
          outText(showLong ? `${node.mode} 1 ${node.owner} ${node.group} ${String((node.content || "").length).padStart(5)} Dec 29 06:10 ${baseName(target)}` : baseName(target));
          break;
        }
        const entries = [...node.children].sort();
        if (showAll) entries.unshift(".", "..");
        if (showLong) {
          outText(`total ${entries.length * 4}`);
          for (const name of entries) {
            if (name === "." || name === "..") {
              outText(`drwxr-xr-x 1 root root  4096 Dec 29 06:10 ${name}`);
              continue;
            }
            const child = state.fs[normalizePath(name, target)];
            if (!child) continue;
            const size = child.type === "dir" ? 4096 : (child.content || "").length;
            const label = child.type === "dir"
              ? `<span class="c-bblue c-bold">${escapeHtml(name)}</span>`
              : child.mode.includes("x")
                ? `<span class="c-bgreen c-bold">${escapeHtml(name)}</span>`
                : escapeHtml(name);
            out(`${child.mode} 1 ${child.owner.padEnd(6)} ${child.group.padEnd(6)} ${String(size).padStart(5)} Dec 29 06:10 ${label}`);
          }
        } else {
          const colored = entries.map((name) => {
            if (name === "." || name === "..") return `<span class="c-bblue c-bold">${name}</span>`;
            const child = state.fs[normalizePath(name, target)];
            if (child && child.type === "dir") return `<span class="c-bblue c-bold">${escapeHtml(name)}</span>`;
            if (child && child.mode.includes("x")) return `<span class="c-bgreen c-bold">${escapeHtml(name)}</span>`;
            return escapeHtml(name);
          });
          out(colored.join("  "));
        }
        break;
      }

      case "mkdir": {
        const names = args.filter((a) => !a.startsWith("-"));
        if (!names.length) {
          outText("mkdir: missing operand");
          break;
        }
        for (const n of names) {
          const full = normalizePath(n);
          const par = parentOf(full);
          if (!state.fs[par] || state.fs[par].type !== "dir") {
            outText(`mkdir: cannot create directory '${n}': No such file or directory`);
          } else if (state.fs[full]) {
            outText(`mkdir: cannot create directory '${n}': File exists`);
          } else {
            state.fs[full] = { type: "dir", mode: "drwxr-xr-x", owner: state.user, group: state.user, children: [] };
            addChild(par, baseName(full));
          }
        }
        break;
      }

      case "touch": {
        for (const n of args) {
          const full = normalizePath(n);
          if (!state.fs[full]) {
            const par = parentOf(full);
            if (state.fs[par] && state.fs[par].type === "dir") {
              state.fs[full] = { type: "file", mode: "-rw-r--r--", owner: state.user, group: state.user, content: "" };
              addChild(par, baseName(full));
            }
          }
        }
        break;
      }

      case "cp": {
        const paths = args.filter((a) => !a.startsWith("-"));
        if (paths.length < 2) {
          outText("cp: missing file operand");
          break;
        }
        const src = normalizePath(paths[0]);
        let dst = normalizePath(paths[1]);
        if (!state.fs[src]) {
          outText(`cp: cannot stat '${paths[0]}': No such file or directory`);
          break;
        }
        if (state.fs[dst] && state.fs[dst].type === "dir") {
          dst = normalizePath(baseName(src), dst);
        }
        const par = parentOf(dst);
        if (!state.fs[par]) {
          outText(`cp: cannot create '${paths[1]}': No such file or directory`);
          break;
        }
        state.fs[dst] = JSON.parse(JSON.stringify(state.fs[src]));
        addChild(par, baseName(dst));
        break;
      }

      case "mv": {
        const paths = args.filter((a) => !a.startsWith("-"));
        if (paths.length < 2) {
          outText("mv: missing file operand");
          break;
        }
        const src = normalizePath(paths[0]);
        let dst = normalizePath(paths[1]);
        if (!state.fs[src]) {
          outText(`mv: cannot stat '${paths[0]}': No such file or directory`);
          break;
        }
        if (state.fs[dst] && state.fs[dst].type === "dir") {
          dst = normalizePath(baseName(src), dst);
        }
        state.fs[dst] = state.fs[src];
        delete state.fs[src];
        removeChild(parentOf(src), baseName(src));
        addChild(parentOf(dst), baseName(dst));
        break;
      }

      case "rm": {
        const paths = args.filter((a) => !a.startsWith("-"));
        const recursive = args.some((a) => a.startsWith("-") && a.includes("r"));
        if (!paths.length) {
          outText("rm: missing operand");
          break;
        }
        for (const p of paths) {
          const full = normalizePath(p);
          if (!state.fs[full]) {
            outText(`rm: cannot remove '${p}': No such file or directory`);
            continue;
          }
          if (state.fs[full].type === "dir" && !recursive) {
            outText(`rm: cannot remove '${p}': Is a directory (use -r)`);
            continue;
          }
          delete state.fs[full];
          removeChild(parentOf(full), baseName(full));
        }
        break;
      }

      case "ln": {
        const paths = args.filter((a) => !a.startsWith("-"));
        const isSym = args.includes("-s");
        if (paths.length < 2) {
          outText("ln: missing file operand");
          break;
        }
        const dst = normalizePath(paths[1]);
        const par = parentOf(dst);
        if (!state.fs[par]) {
          outText(`ln: failed to create link '${paths[1]}'`);
          break;
        }
        state.fs[dst] = { type: "file", mode: isSym ? "lrwxrwxrwx" : "-rw-r--r--", owner: state.user, group: state.user, content: `-> ${paths[0]}` };
        addChild(par, baseName(dst));
        outText(`${isSym ? "Symbolic" : "Hard"} link created: ${paths[1]} -> ${paths[0]}`);
        break;
      }

      case "find":
      case "fd": {
        const query = args.find((a) => !a.startsWith("-") && a !== "." && a !== "-name") || "";
        const results = Object.keys(state.fs).filter((p) => {
          if (p === "/") return false;
          if (!p.startsWith(state.cwd) && state.cwd !== "/") return false;
          return !query || baseName(p).toLowerCase().includes(query.toLowerCase());
        });
        results.forEach((r) => outText(r));
        break;
      }

      case "tree": {
        const start = normalizePath(args[0] || state.cwd);
        if (!state.fs[start] || state.fs[start].type !== "dir") {
          outText(`${args[0] || state.cwd} [error opening dir]`);
          break;
        }
        let dirs = 0;
        let files = 0;
        out(`<span class="c-bblue c-bold">${escapeHtml(start)}</span>`);
        const walk = (dirPath, prefix) => {
          const children = [...(state.fs[dirPath]?.children || [])].sort();
          children.forEach((child, idx) => {
            const isLast = idx === children.length - 1;
            const branch = isLast ? "└── " : "├── ";
            const full = normalizePath(child, dirPath);
            const node = state.fs[full];
            if (node && node.type === "dir") {
              dirs++;
              out(`${escapeHtml(prefix + branch)}<span class="c-bblue c-bold">${escapeHtml(child)}</span>`);
              walk(full, prefix + (isLast ? "    " : "│   "));
            } else {
              files++;
              outText(prefix + branch + child);
            }
          });
        };
        walk(start, "");
        outText(`\n${dirs} directories, ${files} files`);
        break;
      }

      // ========================
      // TEXT & INSPECTION
      // ========================
      case "cat": {
        if (!args.length && pipedInput !== null) {
          pipedInput.split("\n").forEach((l) => outText(l));
          break;
        }
        if (!args.length) {
          outText("cat: missing file operand");
          break;
        }
        for (const f of args) {
          const node = state.fs[normalizePath(f)];
          if (!node) outText(`cat: ${f}: No such file or directory`);
          else if (node.type === "dir") outText(`cat: ${f}: Is a directory`);
          else node.content.replace(/\n$/, "").split("\n").forEach((l) => outText(l));
        }
        break;
      }

      case "less": {
        const f = args[0];
        if (!f) {
          outText("less: missing filename");
          break;
        }
        const node = state.fs[normalizePath(f)];
        if (!node || node.type === "dir") {
          outText(`less: ${f}: Cannot open file`);
          break;
        }
        openLess(f, node.content);
        break;
      }

      case "head":
      case "tail": {
        let count = 10;
        let fileArg = null;
        for (let i = 0; i < args.length; i++) {
          if (args[i] === "-n" && args[i + 1]) {
            count = parseInt(args[i + 1], 10) || 10;
            i++;
          } else if (!args[i].startsWith("-")) {
            fileArg = args[i];
          }
        }
        const text = fileArg ? state.fs[normalizePath(fileArg)]?.content : pipedInput;
        if (text == null) {
          outText(`${cmd}: cannot open '${fileArg || ""}'`);
          break;
        }
        const lines = text.replace(/\n$/, "").split("\n");
        const slice = cmd === "head" ? lines.slice(0, count) : lines.slice(-count);
        slice.forEach((l) => outText(l));
        break;
      }

      case "grep": {
        const pattern = args.find((a) => !a.startsWith("-")) || "";
        const fileArg = args.filter((a) => !a.startsWith("-"))[1];
        const caseInsensitive = args.includes("-i");
        const text = fileArg ? state.fs[normalizePath(fileArg)]?.content : pipedInput;
        if (text == null) {
          outText("grep: usage: grep [-i] <pattern> <file>");
          break;
        }
        const re = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), caseInsensitive ? "gi" : "g");
        text.split("\n").forEach((line) => {
          if (re.test(line)) {
            re.lastIndex = 0;
            out(escapeHtml(line).replace(re, (m) => `<span class="c-red c-bold">${m}</span>`));
          }
        });
        break;
      }

      case "awk": {
        const expr = args[0] || "{print}";
        const fileArg = args[1];
        const text = fileArg ? state.fs[normalizePath(fileArg)]?.content : pipedInput;
        if (text == null) {
          outText("awk: usage: awk '{print $1}' <file>");
          break;
        }
        const colMatch = expr.match(/\$(\d+)/);
        const col = colMatch ? parseInt(colMatch[1], 10) - 1 : -1;
        text.replace(/\n$/, "").split("\n").forEach((line) => {
          if (col >= 0) {
            const parts = line.trim().split(/\s+/);
            outText(parts[col] || "");
          } else {
            outText(line);
          }
        });
        break;
      }

      case "sed": {
        const expr = args[0] || "";
        const fileArg = args[1];
        const text = fileArg ? state.fs[normalizePath(fileArg)]?.content : pipedInput;
        if (text == null) {
          outText("sed: usage: sed 's/old/new/g' <file>");
          break;
        }
        const m = expr.match(/^s\/([^/]*)\/([^/]*)\/([g]?)$/);
        if (!m) {
          outText(text);
          break;
        }
        const re = new RegExp(m[1], m[3]);
        text.replace(/\n$/, "").split("\n").forEach((l) => outText(l.replace(re, m[2])));
        break;
      }

      case "diff": {
        if (args.length < 2) {
          outText("diff: usage: diff <file1> <file2>");
          break;
        }
        const a = state.fs[normalizePath(args[0])]?.content;
        const b = state.fs[normalizePath(args[1])]?.content;
        if (a == null || b == null) {
          outText("diff: one or more files not found");
          break;
        }
        if (a === b) {
          outText("Files are identical.");
          break;
        }
        const al = a.split("\n");
        const bl = b.split("\n");
        const max = Math.max(al.length, bl.length);
        for (let i = 0; i < max; i++) {
          if (al[i] !== bl[i]) {
            if (al[i] !== undefined) out(`<span class="c-red">&lt; ${escapeHtml(al[i])}</span>`);
            if (bl[i] !== undefined) out(`<span class="c-bgreen">&gt; ${escapeHtml(bl[i])}</span>`);
          }
        }
        break;
      }

      case "wc": {
        const fileArg = args.find((a) => !a.startsWith("-"));
        const text = fileArg ? state.fs[normalizePath(fileArg)]?.content : pipedInput;
        if (text == null) {
          outText("wc: missing file operand");
          break;
        }
        const lines = text ? text.split("\n").length - (text.endsWith("\n") ? 1 : 0) : 0;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const bytes = text.length;
        outText(`  ${lines}   ${words}   ${bytes} ${fileArg || ""}`.trimEnd());
        break;
      }

      // ========================
      // PERMISSIONS & USERS
      // ========================
      case "chmod": {
        if (args.length < 2) {
          outText("chmod: usage: chmod <mode> <file>");
          break;
        }
        const node = state.fs[normalizePath(args[1])];
        if (!node) {
          outText(`chmod: cannot access '${args[1]}': No such file or directory`);
          break;
        }
        if (args[0].includes("+x")) node.mode = "-rwxr-xr-x";
        else if (args[0].includes("-x")) node.mode = "-rw-r--r--";
        outText(`Updated permissions on ${args[1]} (${args[0]}).`);
        break;
      }

      case "chown": {
        if (args.length < 2) {
          outText("chown: usage: chown <user[:group]> <file>");
          break;
        }
        const node = state.fs[normalizePath(args[1])];
        if (!node) {
          outText(`chown: cannot access '${args[1]}': No such file or directory`);
          break;
        }
        const [u, g] = args[0].split(":");
        node.owner = u || node.owner;
        node.group = g || u || node.group;
        outText(`Changed ownership of ${args[1]} to ${node.owner}:${node.group}.`);
        break;
      }

      case "su": {
        const nextUser = args[0] === "-" ? (args[1] || "root") : (args[0] || "root");
        state.user = nextUser;
        if (!state.users.some((u) => u.name === nextUser)) {
          state.users.push({ name: nextUser, uid: 1001 + state.users.length, gid: 1001 + state.users.length, groups: nextUser });
        }
        updatePrompt();
        outText(`Switched user to ${nextUser}.`);
        break;
      }

      case "useradd": {
        const name = args.find((a) => !a.startsWith("-"));
        if (!name) {
          outText("useradd: missing username");
          break;
        }
        const uid = 1000 + state.users.length;
        state.users.push({ name, uid, gid: uid, groups: name });
        outText(`User '${name}' created (uid=${uid}).`);
        break;
      }

      case "usermod": {
        const name = args[args.length - 1];
        const u = state.users.find((x) => x.name === name);
        if (!u) outText(`usermod: user '${name}' does not exist`);
        else {
          if (args.includes("-aG") && args[args.indexOf("-aG") + 1]) {
            const grp = args[args.indexOf("-aG") + 1];
            u.groups += `,${grp}`;
          }
          outText(`Updated account '${name}' (groups=${u.groups}).`);
        }
        break;
      }

      case "passwd": {
        const name = args[0] || state.user;
        outText(`passwd: password updated successfully for ${name}`);
        break;
      }

      case "id": {
        const name = args[0] || state.user;
        const u = state.users.find((x) => x.name === name) || { uid: 1000, gid: 1000, groups: name };
        outText(`uid=${u.uid}(${name}) gid=${u.gid}(${name}) groups=${u.groups}`);
        break;
      }

      case "whoami":
        outText(isSudo ? "root" : state.user);
        break;

      // ========================
      // DISKS, MOUNTS & FILESYSTEMS
      // ========================
      case "lsblk":
        outText("NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS");
        outText("nvme0n1     259:0    0   512G  0 disk");
        outText("├─nvme0n1p1 259:1    0   512M  0 part /boot");
        outText("├─nvme0n1p2 259:2    0   500G  0 part /");
        outText("└─nvme0n1p3 259:3    0     8G  0 part [SWAP]");
        break;

      case "blkid":
        outText('/dev/nvme0n1p1: UUID="4A9F-1B2C" TYPE="vfat" PARTLABEL="EFI"');
        outText('/dev/nvme0n1p2: UUID="9e8b7a6c-1234-4d5e-8f9a-movlygames01" TYPE="ext4"');
        outText('/dev/nvme0n1p3: UUID="2d1c0b9a-5678-4321-b0a1-swap00000001" TYPE="swap"');
        break;

      case "df":
        outText("Filesystem      Size  Used Avail Use% Mounted on");
        state.mounts.forEach((m) => {
          outText(`${m.dev.padEnd(15)} ${m.size.padStart(4)}  ${m.used.padStart(4)}  ${m.avail.padStart(4)} ${m.usePct.padStart(4)} ${m.target}`);
        });
        break;

      case "du": {
        const p = args.find((a) => !a.startsWith("-")) || ".";
        const full = normalizePath(p);
        if (!state.fs[full]) outText(`du: cannot access '${p}': No such file or directory`);
        else outText(`1.4G\t${p}`);
        break;
      }

      case "mount": {
        if (args.length < 2) {
          state.mounts.forEach((m) => outText(`${m.dev} on ${m.target} type ${m.type} (${m.opts})`));
          break;
        }
        state.mounts.push({ dev: args[0], target: args[1], type: "ext4", size: "128G", used: "4G", avail: "124G", usePct: "3%", opts: "rw,relatime" });
        outText(`Mounted ${args[0]} at ${args[1]}.`);
        break;
      }

      case "umount": {
        if (!args[0]) {
          outText("umount: missing target");
          break;
        }
        const before = state.mounts.length;
        state.mounts = state.mounts.filter((m) => m.target !== args[0] && m.dev !== args[0]);
        outText(state.mounts.length < before ? `Unmounted ${args[0]}.` : `umount: ${args[0]}: not mounted`);
        break;
      }

      case "findmnt":
        outText("TARGET SOURCE         FSTYPE OPTIONS");
        state.mounts.forEach((m) => {
          outText(`${m.target.padEnd(6)} ${m.dev.padEnd(14)} ${m.type.padEnd(6)} ${m.opts}`);
        });
        break;

      // ========================
      // NETWORKING
      // ========================
      case "ip": {
        if (args[0] === "r" || args[0] === "route") {
          outText("default via 192.168.1.1 dev wlan0 proto dhcp src 192.168.1.42 metric 600");
          outText("192.168.1.0/24 dev wlan0 proto kernel scope link src 192.168.1.42 metric 600");
        } else {
          outText("1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN");
          outText("    inet 127.0.0.1/8 scope host lo");
          outText("2: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP");
          outText("    inet 192.168.1.42/24 brd 192.168.1.255 scope global dynamic wlan0");
        }
        break;
      }

      case "ss":
        outText("Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process");
        outText('tcp   LISTEN 0      128          0.0.0.0:22        0.0.0.0:*    users:(("sshd",pid=634,fd=3))');
        outText('tcp   LISTEN 0      511          0.0.0.0:8080      0.0.0.0:*    users:(("movly-daemon",pid=890,fd=7))');
        break;

      case "ping": {
        const host = args.find((a) => !a.startsWith("-")) || "movlygames.local";
        outText(`PING ${host} (104.21.48.10) 56(84) bytes of data.`);
        for (let i = 1; i <= 4; i++) {
          const ms = (11 + Math.random() * 8).toFixed(1);
          outText(`64 bytes from ${host} (104.21.48.10): icmp_seq=${i} ttl=57 time=${ms} ms`);
        }
        outText(`--- ${host} ping statistics ---`);
        outText("4 packets transmitted, 4 received, 0% packet loss");
        break;
      }

      case "curl": {
        const url = args.find((a) => a.startsWith("http")) || args[0] || "https://movlygames.local/api/status";
        outText(`HTTP/2 200 OK`);
        outText(`content-type: application/json`);
        outText(`{"service":"movlygames-api","status":"online","version":"2.4.0","url":"${url}"}`);
        break;
      }

      case "dig": {
        const domain = args[0] || "movlygames.local";
        outText(`; <<>> DiG 9.20 <<>> ${domain}`);
        outText(`;; ANSWER SECTION:`);
        outText(`${domain}.\t\t300\tIN\tA\t104.21.48.10`);
        break;
      }

      case "nmcli":
        outText("DEVICE  TYPE      STATE      CONNECTION");
        outText("wlan0   wifi      connected  MovlyGames-5G");
        outText("lo      loopback  connected  lo");
        break;

      case "iwctl":
        outText("NetworkConfigurationEnabled: enabled");
        outText("Station wlan0: connected to MovlyGames-5G (5 GHz, 866 Mbps)");
        break;

      // ========================
      // PROCESSES & HARDWARE
      // ========================
      case "ps":
        outText("USER       PID %CPU %MEM    VSZ   RSS TTY      STAT TIME  COMMAND");
        state.processes.forEach((p) => {
          outText(
            `${p.user.padEnd(8)} ${String(p.pid).padStart(5)}  ${p.cpu.toFixed(1).padStart(3)}  ${p.mem.toFixed(1).padStart(3)} ${String(p.vsz).padStart(6)} ${String(p.rss).padStart(5)} ${p.tty.padEnd(8)} ${p.stat.padEnd(4)} ${p.time.padEnd(5)} ${p.cmd}`
          );
        });
        break;

      case "top":
      case "htop":
      case "btop":
        openProcessMonitor(cmd);
        break;

      case "kill": {
        const pid = parseInt(args[args.length - 1], 10);
        if (!pid) {
          outText("kill: usage: kill [-9] <pid>");
          break;
        }
        const idx = state.processes.findIndex((p) => p.pid === pid);
        if (idx === -1) outText(`kill: (${pid}) - No such process`);
        else {
          state.processes.splice(idx, 1);
          outText(`Process ${pid} terminated.`);
        }
        break;
      }

      case "uname":
        outText(`Linux ${HOSTNAME} 6.12.6-arch1-1 #1 SMP PREEMPT_DYNAMIC MovlyGames x86_64 GNU/Linux`);
        break;

      case "lscpu":
        outText("Architecture:            x86_64");
        outText("CPU(s):                  16");
        outText("Model name:              AMD Ryzen 7 7800X3D 8-Core Processor");
        outText("Virtualization:          MovlyGames Hypervisor");
        break;

      case "lspci":
        outText("00:00.0 Host bridge: Advanced Micro Devices, Inc.");
        outText("01:00.0 VGA compatible controller: NVIDIA GeForce RTX 4080");
        outText("02:00.0 Network controller: Intel Wi-Fi 6E AX210");
        outText("03:00.0 Non-Volatile memory controller: MovlyGames NVMe SSD");
        break;

      case "lsusb":
        outText("Bus 001 Device 001: ID 1d6b:0002 Linux Foundation 2.0 root hub");
        outText("Bus 001 Device 002: ID 046d:c548 Logitech USB Receiver");
        outText("Bus 001 Device 003: ID 1337:0001 MovlyGames Pro Mechanical Keyboard");
        break;

      case "free":
        outText("               total        used        free      shared  buff/cache   available");
        outText("Mem:            15Gi       3.6Gi       8.9Gi       312Mi       3.4Gi        11Gi");
        outText("Swap:          8.0Gi       168Mi       7.8Gi");
        break;

      // ========================
      // ARCHIVES & TRANSFERS
      // ========================
      case "tar":
        outText(`tar: ${args.join(" ") || "missing options"} -> Archive operation completed cleanly.`);
        break;

      case "gzip":
      case "xz":
      case "zstd":
        outText(`${cmd}: compressed/decompressed ${args.filter((a) => !a.startsWith("-")).join(" ") || "input"} successfully.`);
        break;

      case "unzip":
        outText(`Archive:  ${args[0] || "archive.zip"}`);
        outText("  inflating: patch-notes.txt");
        outText("  inflating: changelog.md");
        break;

      case "rsync":
        outText("sending incremental file list");
        outText("sent 4,210 bytes  received 38 bytes  8,496.00 bytes/sec");
        outText("total size is 48,912  speedup is 11.51");
        break;

      case "scp":
        outText(`Transferred ${args[0] || "file"} -> ${args[1] || "remote:/tmp/"} (100% 42.1MB/s)`);
        break;

      default:
        out(`<span class="c-red">'${escapeHtml(cmd)}'</span> is not recognized as a MovlyGames Terminal command. Type <span class="c-bcyan">help</span> for the full list.`);
        return "__PIPE_ERR__";
    }
  };

  // ==========================
  // Input Handling & Autocomplete
  // ==========================
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const value = inputEl.value;
      printHtml(promptEl.innerHTML + `<span class="c-white">${escapeHtml(value)}</span>`);
      if (value.trim()) {
        state.history.push(value);
        state.historyIdx = state.history.length;
      }
      inputEl.value = "";
      runCommand(value);
      viewportEl.scrollTop = viewportEl.scrollHeight;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (state.historyIdx > 0) {
        state.historyIdx--;
        inputEl.value = state.history[state.historyIdx];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (state.historyIdx < state.history.length - 1) {
        state.historyIdx++;
        inputEl.value = state.history[state.historyIdx];
      } else {
        state.historyIdx = state.history.length;
        inputEl.value = "";
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = inputEl.value;
      if (!val.includes(" ")) {
        const match = KNOWN_COMMANDS.find((c) => c.startsWith(val));
        if (match) inputEl.value = match + " ";
      } else {
        const lastSpace = val.lastIndexOf(" ");
        const prefix = val.slice(lastSpace + 1);
        const dir = state.fs[state.cwd];
        if (dir && dir.children) {
          const match = dir.children.find((c) => c.startsWith(prefix));
          if (match) inputEl.value = val.slice(0, lastSpace + 1) + match;
        }
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      clearOutput();
    }
  });

  // Global keyboard shortcuts (overlay quit, fullscreen F11)
  document.addEventListener("keydown", (e) => {
    if (state.overlayActive && (e.key.toLowerCase() === "q" || e.key === "Escape")) {
      e.preventDefault();
      closeOverlay();
    } else if (e.key === "F11") {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  viewportEl.addEventListener("click", () => {
    if (!state.overlayActive && window.getSelection().toString() === "") {
      inputEl.focus();
    }
  });

  // ==========================
  // Tabs & Window Controls
  // ==========================
  const switchTab = (id) => {
    if (!tabs.has(id)) return;
    // save current
    const cur = tabs.get(activeTabId);
    if (cur) {
      cur.html = outputEl.innerHTML;
      cur.cwd = state.cwd;
      cur.user = state.user;
    }
    activeTabId = id;
    const next = tabs.get(id);
    outputEl.innerHTML = next.html;
    state.cwd = next.cwd;
    state.user = next.user;
    updatePrompt();

    document.querySelectorAll(".wt-tab").forEach((btn) => {
      const isAct = btn.dataset.tab === id;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", String(isAct));
    });
    inputEl.focus();
  };

  const createTab = () => {
    const id = String(tabCounter++);
    const title = `MovlyGames Terminal ${Number(id) + 1}`;
    tabs.set(id, { title, html: "", cwd: "/home/player", user: DEFAULT_USER });

    const btn = document.createElement("button");
    btn.className = "wt-tab";
    btn.dataset.tab = id;
    btn.role = "tab";
    btn.setAttribute("aria-selected", "false");
    btn.innerHTML = `
      <span class="wt-tab-icon" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14">
          <rect x="1" y="2" width="14" height="12" rx="2" fill="#2b2b2b" stroke="#60a5fa" stroke-width="1.2"/>
          <path d="M4 6l2.5 2L4 10" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="7.5" y1="10" x2="11.5" y2="10" stroke="#e5e7eb" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="wt-tab-title">${title}</span>
      <span class="wt-tab-close" data-close="${id}" title="Close tab">&times;</span>
    `;
    tabsEl.insertBefore(btn, newTabBtn);
    switchTab(id);
    showBanner();
  };

  tabsEl.addEventListener("click", (e) => {
    const closeId = e.target.dataset?.close;
    if (closeId) {
      e.stopPropagation();
      if (tabs.size <= 1) return;
      tabs.delete(closeId);
      const tabBtn = tabsEl.querySelector(`.wt-tab[data-tab="${closeId}"]`);
      if (tabBtn) tabBtn.remove();
      if (activeTabId === closeId) {
        switchTab([...tabs.keys()][0]);
      }
      return;
    }
    const tabBtn = e.target.closest(".wt-tab");
    if (tabBtn && tabBtn.dataset.tab) {
      switchTab(tabBtn.dataset.tab);
    }
  });

  newTabBtn.addEventListener("click", createTab);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  document.getElementById("btn-fullscreen").addEventListener("click", toggleFullscreen);
  document.getElementById("btn-help").addEventListener("click", () => {
    printHtml(promptEl.innerHTML + `<span class="c-white">help</span>`);
    runCommand("help");
    inputEl.focus();
  });
  document.getElementById("btn-minimize").addEventListener("click", () => {
    printHtml(`<span class="c-dim">[MovlyGames Terminal is running in fullscreen mode — press F11 to toggle]</span>`);
    inputEl.focus();
  });
  document.getElementById("btn-close").addEventListener("click", () => {
    clearOutput();
    showBanner();
    inputEl.focus();
  });

  // ==========================
  // Boot
  // ==========================
  showBanner();
  updatePrompt();
  inputEl.focus();
})();
