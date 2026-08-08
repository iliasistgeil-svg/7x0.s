export type QuizCategory = "cheat-tools" | "detection" | "file-analysis" | "system" | "basics";

export type QuizQuestion = {
  id: number;
  question: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  explanation: string;
  category: QuizCategory;
};

export const QUESTIONS: QuizQuestion[] = [
  // ─── CHEAT TOOLS ────────────────────────────────────────────────────────────
  {
    id: 1,
    category: "cheat-tools",
    question: "What does 'KaZo' refer to in FiveM?",
    options: ["A legitimate FiveM mod", "An anti-cheat framework", "A known FiveM cheat software", "A FiveM server-side framework"],
    correct: 2,
    explanation: "KaZo is a known cheat tool in the FiveM ecosystem that 7x0 detects.",
  },
  {
    id: 2,
    category: "cheat-tools",
    question: "What is 'HX' in the context of the 7x0 platform?",
    options: ["A FiveM server framework", "A known cheat software detected by 7x0", "An official FiveM anti-cheat plugin", "A screen recording tool"],
    correct: 1,
    explanation: "HX is one of the known cheat tools that the 7x0 detection platform monitors for.",
  },
  {
    id: 3,
    category: "cheat-tools",
    question: "What is 'Susano' in the FiveM cheat ecosystem?",
    options: ["A FiveM server plugin", "A known mod menu / cheat tool", "A FiveM anti-cheat solution", "A vehicle customization pack"],
    correct: 1,
    explanation: "Susano is a known FiveM mod menu / cheat tool.",
  },
  {
    id: 4,
    category: "cheat-tools",
    question: "What does 'Ambani' refer to in FiveM cheat detection?",
    options: ["A legitimate FiveM resource pack", "A known cheat software", "An open-source anti-cheat", "A server-side exploit"],
    correct: 1,
    explanation: "Ambani is a known FiveM cheat tool in the ecosystem 7x0 tracks.",
  },
  {
    id: 5,
    category: "cheat-tools",
    question: "What is 'Keyser' in the FiveM cheat ecosystem?",
    options: ["A server security plugin", "A known cheat / bypass tool", "FiveM's official launcher", "A voice chat mod"],
    correct: 1,
    explanation: "Keyser is a known tool in the FiveM cheating ecosystem that 7x0 tracks.",
  },
  {
    id: 6,
    category: "cheat-tools",
    question: "What is 'TZX' in the 7x0 detection context?",
    options: ["A FiveM server protection framework", "A known cheat tool variant", "A file encryption utility", "A FiveM graphics mod"],
    correct: 1,
    explanation: "TZX is a known FiveM cheat variant that the 7x0 platform is built to detect.",
  },
  {
    id: 7,
    category: "cheat-tools",
    question: "What is 'Seryx' in the FiveM cheat ecosystem?",
    options: ["An anti-cheat service", "A FiveM roleplay mod", "A known cheat tool 7x0 detects", "A server-side plugin"],
    correct: 2,
    explanation: "Seryx is another known cheat in the ecosystem the 7x0 platform actively detects.",
  },
  {
    id: 8,
    category: "cheat-tools",
    question: "What is a 'bypass' in FiveM cheat terminology?",
    options: ["A keyboard shortcut in FiveM", "A method to skip loading screens", "A technique to evade detection by anti-cheat software", "A way to boost in-game FPS"],
    correct: 2,
    explanation: "A bypass is code or a technique designed specifically to evade anti-cheat scanning.",
  },
  {
    id: 29,
    category: "cheat-tools",
    question: "What is 'Eulen' in the FiveM cheat world?",
    options: ["A FiveM server protection tool", "A known mod menu / cheat software", "An official FiveM resource manager", "A Discord bot for servers"],
    correct: 1,
    explanation: "Eulen is a well-known FiveM mod menu that provides god mode, ESP, teleport and other cheats.",
  },
  {
    id: 30,
    category: "cheat-tools",
    question: "What does a 'loader' do in cheat software?",
    options: ["Speeds up FiveM loading screens", "Injects the actual cheat DLL into the game process", "Loads custom vehicle mods", "Manages FiveM server resources"],
    correct: 1,
    explanation: "A loader is a separate executable that injects the cheat DLL into the target game process at runtime.",
  },
  {
    id: 31,
    category: "cheat-tools",
    question: "What is 'HWID spoofing' used for in the cheat ecosystem?",
    options: ["Increasing FPS", "Faking hardware identifiers to bypass hardware bans", "Changing in-game character appearance", "Modifying server-side data"],
    correct: 1,
    explanation: "HWID spoofing fakes CPU, disk, GPU and other hardware IDs so a banned player appears as a new machine.",
  },
  {
    id: 32,
    category: "cheat-tools",
    question: "What is 'Lynx' in the context of FiveM cheating?",
    options: ["A FiveM performance tool", "A known paid cheat / mod menu", "An official FiveM debugging utility", "A voice chat plugin"],
    correct: 1,
    explanation: "Lynx is a known paid cheat menu circulating in the FiveM cheating community.",
  },
  {
    id: 33,
    category: "cheat-tools",
    question: "What does 'internal cheat' mean compared to an 'external cheat'?",
    options: ["It runs on a second PC", "It is injected into the game process memory", "It modifies server files directly", "It runs as a browser extension"],
    correct: 1,
    explanation: "An internal cheat is injected into the game process and runs inside it, giving direct memory access. External cheats run as separate processes.",
  },
  {
    id: 34,
    category: "cheat-tools",
    question: "What is 'RedEngine' in FiveM cheat terminology?",
    options: ["Rockstar's game engine", "A known FiveM cheat tool / injector", "A server-side anti-cheat system", "A FiveM map editor"],
    correct: 1,
    explanation: "RedEngine is a known FiveM cheat injector tracked in the cheating community.",
  },
  {
    id: 35,
    category: "cheat-tools",
    question: "Why do cheat sellers use a 'license key' system?",
    options: ["To comply with software regulations", "To control access, prevent sharing, and tie usage to paying customers", "To improve cheat performance", "To log player data for anti-cheat purposes"],
    correct: 1,
    explanation: "License key systems let cheat developers control distribution, revoke access, and prevent free sharing of their tools.",
  },

  // ─── DETECTION METHODS ──────────────────────────────────────────────────────
  {
    id: 9,
    category: "detection",
    question: "What is a trigger bot in FiveM cheating?",
    options: ["A bot that spams chat messages", "Software that auto-fires when the crosshair is on an enemy", "A macro for faster reloading", "An auto-run script"],
    correct: 1,
    explanation: "A trigger bot detects when the crosshair is over a target and fires automatically.",
  },
  {
    id: 10,
    category: "detection",
    question: "What does a color bot use to aim at targets?",
    options: ["Packet sniffing", "Memory reading", "Pixel color detection on screen", "Sound analysis"],
    correct: 2,
    explanation: "Color bots scan screen pixels for specific colors (like player nameplates) and move the mouse toward them.",
  },
  {
    id: 11,
    category: "detection",
    question: "A player has unusually perfect headshot accuracy in every gunfight. What is the most likely explanation?",
    options: ["They have high-end hardware", "They are using an aimbot", "They have low ping", "They play with high sensitivity"],
    correct: 1,
    explanation: "Consistent perfect accuracy across many gunfights is the classic indicator of aimbot usage.",
  },
  {
    id: 12,
    category: "detection",
    question: "An unusual number of outbound network connections from FiveM.exe could indicate what?",
    options: ["A fast internet connection", "A software update", "Possible C2 communication by cheat software", "Normal game networking"],
    correct: 2,
    explanation: "Cheat tools often connect to remote servers (C2) for license validation or receiving aimbot updates.",
  },
  {
    id: 13,
    category: "detection",
    question: "What is a 'mod menu' in FiveM?",
    options: ["An official FiveM settings panel", "An in-game cheat interface with options like god mode, teleport, and weapons", "A server admin panel", "A graphics settings tool"],
    correct: 1,
    explanation: "Mod menus are in-game cheat GUIs that give players unauthorized abilities like godmode, teleport, or ESP.",
  },
  {
    id: 14,
    category: "detection",
    question: "What behavior might indicate a player is using ESP (wallhack)?",
    options: ["They have very low FPS", "They consistently know enemy positions without line of sight", "They crash the server often", "They type faster than normal"],
    correct: 1,
    explanation: "ESP gives players information overlays that show enemy positions through walls, leading to suspiciously accurate pre-aiming.",
  },
  {
    id: 36,
    category: "detection",
    question: "What is 'god mode' in FiveM cheating?",
    options: ["A creative mode for building", "Making the player invincible to all damage", "A high-performance graphics setting", "Admin privilege on the server"],
    correct: 1,
    explanation: "God mode sets the player's health to max continuously, making them immune to all damage.",
  },
  {
    id: 37,
    category: "detection",
    question: "A player teleports across the map instantly during a chase. What cheat does this indicate?",
    options: ["Speed hack", "Teleport hack", "No-clip", "Lag switch"],
    correct: 1,
    explanation: "Teleport hacks set the player's coordinates server- or client-side to an arbitrary position instantly.",
  },
  {
    id: 38,
    category: "detection",
    question: "What does a 'no recoil' cheat do?",
    options: ["Increases weapon damage", "Eliminates weapon spread and recoil via mouse compensation or memory editing", "Gives unlimited ammunition", "Makes the weapon silent"],
    correct: 1,
    explanation: "No recoil cheats either compensate mouse movement to counter recoil or patch the recoil values in memory.",
  },
  {
    id: 39,
    category: "detection",
    question: "What is a 'lag switch' cheat?",
    options: ["A hardware switch that boosts internet speed", "Intentionally throttling or dropping one's connection to gain an advantage", "A cheat that causes server lag for everyone", "A macro that auto-disconnects after dying"],
    correct: 1,
    explanation: "Lag switches artificially interrupt the player's connection, causing them to appear frozen to others while they still receive game state updates.",
  },
  {
    id: 40,
    category: "detection",
    question: "What does 'money drop' refer to in FiveM RP servers?",
    options: ["A legitimate in-game economy feature", "Spawning large sums of in-game money for players via cheat tools", "A server event giving rewards", "Dropping physical cash items as props"],
    correct: 1,
    explanation: "Money drop cheats use mod menus to spawn in-game currency for themselves or other players, breaking server economies.",
  },
  {
    id: 41,
    category: "detection",
    question: "What is 'no-clip' in FiveM?",
    options: ["A video editing shortcut", "Moving through walls and solid objects by disabling collision", "A cheat that removes HUD elements", "A low-latency network mode"],
    correct: 1,
    explanation: "No-clip disables physics collision, letting a player fly through walls, floors, and other objects.",
  },
  {
    id: 42,
    category: "detection",
    question: "A player's vehicle moves at twice the normal speed limit consistently. What is this called?",
    options: ["Turbo glitch", "Speed hack", "Physics exploit", "Desync bug"],
    correct: 1,
    explanation: "Speed hacks modify the game clock or entity velocity to move faster than the server intended.",
  },

  // ─── FILE ANALYSIS ──────────────────────────────────────────────────────────
  {
    id: 15,
    category: "file-analysis",
    question: "What does high entropy in a scanned EXE file typically indicate?",
    options: ["The file is very large", "The file has many imported functions", "The file is packed or encrypted — common with cheats", "The file was recently modified"],
    correct: 2,
    explanation: "High entropy means the data is compressed or encrypted, which cheat loaders commonly use to hide their code.",
  },
  {
    id: 16,
    category: "file-analysis",
    question: "What does checking a file's SHA-256 hash help you determine?",
    options: ["The age of the file", "The file's exact byte size", "Whether the file matches known malicious signatures", "How fast the file runs"],
    correct: 2,
    explanation: "Hash databases (VirusTotal etc.) match hashes to known malware and cheat tools.",
  },
  {
    id: 17,
    category: "file-analysis",
    question: "What does PE header analysis of a suspicious file reveal?",
    options: ["The file's encoding format", "Its author and creation date", "Imported DLLs and API calls that indicate behavior", "The file's network destination"],
    correct: 2,
    explanation: "PE imports show which Windows APIs a file calls, revealing capabilities like memory injection or network access.",
  },
  {
    id: 18,
    category: "file-analysis",
    question: "Which imported Windows API in a DLL is a strong sign of code injection capability?",
    options: ["CreateFile", "MessageBox", "WriteProcessMemory / VirtualAllocEx", "GetSystemTime"],
    correct: 2,
    explanation: "WriteProcessMemory and VirtualAllocEx are used to inject code into other processes — a core technique of cheat loaders.",
  },
  {
    id: 19,
    category: "file-analysis",
    question: "A DLL file has no visible strings and very high entropy. What does this suggest?",
    options: ["It is a compressed audio file", "It is a standard Windows library", "It is likely obfuscated or packed cheat code", "It is a font file"],
    correct: 2,
    explanation: "Legitimate DLLs have readable strings and normal entropy. Obfuscated/packed DLLs are a strong indicator of malicious intent.",
  },
  {
    id: 43,
    category: "file-analysis",
    question: "Which free tool is best for static analysis of a suspicious Windows EXE?",
    options: ["VLC Media Player", "PE-bear or CFF Explorer", "Windows Defender only", "Task Manager"],
    correct: 1,
    explanation: "PE-bear and CFF Explorer are dedicated PE analysis tools that show headers, sections, imports and anomalies without executing the file.",
  },
  {
    id: 44,
    category: "file-analysis",
    question: "What does 'string analysis' of a binary reveal?",
    options: ["File compression level", "Readable text embedded in the binary such as URLs, API names, and error messages", "The file's compile date only", "Whether the file is 32-bit or 64-bit"],
    correct: 1,
    explanation: "Strings extracted from a binary often expose C2 server URLs, mutex names, registry keys, and other indicators of intent.",
  },
  {
    id: 45,
    category: "file-analysis",
    question: "What does checking a file's digital signature tell you?",
    options: ["How large the file is", "Whether it was published by a verified and trusted entity", "The file's runtime performance", "Whether the file is encrypted"],
    correct: 1,
    explanation: "A valid digital signature proves the file came from the stated publisher and wasn't tampered with. Unsigned or self-signed files are suspicious.",
  },
  {
    id: 46,
    category: "file-analysis",
    question: "Which Windows API import strongly suggests a file can capture keystrokes?",
    options: ["CreateFile", "SetWindowsHookEx", "RegQueryValueEx", "GetSystemMetrics"],
    correct: 1,
    explanation: "SetWindowsHookEx installs a system-wide hook, commonly used by keyloggers and cheat overlays to intercept input events.",
  },
  {
    id: 47,
    category: "file-analysis",
    question: "What tool is used to submit a suspicious file and see 70+ antivirus results simultaneously?",
    options: ["Windows Defender", "VirusTotal", "Process Hacker", "Autoruns"],
    correct: 1,
    explanation: "VirusTotal scans files against dozens of AV engines and threat intelligence databases, giving a broad detection verdict.",
  },
  {
    id: 48,
    category: "file-analysis",
    question: "A PE file's .text section has entropy above 7.5. What does this likely mean?",
    options: ["The code is highly optimized", "The section is compressed or encrypted — typical of packed malware", "The file is very large", "Normal for all Windows programs"],
    correct: 1,
    explanation: "Natural code has entropy around 5–6.5. Values above 7 indicate packing or encryption used to hide code from static analysis.",
  },

  // ─── SYSTEM & PROCESSES ─────────────────────────────────────────────────────
  {
    id: 20,
    category: "system",
    question: "Which folder is most commonly used to hide cheat injection DLLs?",
    options: ["C:\\Windows\\System32", "C:\\Program Files\\Steam", "C:\\Users\\[User]\\AppData\\Local\\Temp", "C:\\Windows\\Fonts"],
    correct: 2,
    explanation: "The Temp folder is frequently used because files there are less likely to be reviewed.",
  },
  {
    id: 21,
    category: "system",
    question: "Which registry key is commonly abused for cheat autostart persistence?",
    options: ["HKLM\\SYSTEM\\CurrentControlSet\\Services", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run", "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion", "HKEY_CLASSES_ROOT"],
    correct: 1,
    explanation: "The Run key under HKCU launches programs at login and is a classic persistence location.",
  },
  {
    id: 22,
    category: "system",
    question: "Which tool is best for viewing active processes and their loaded DLLs?",
    options: ["Notepad", "Process Hacker / Process Monitor", "Paint", "Device Manager"],
    correct: 1,
    explanation: "Process Hacker shows all running processes, their threads, handles, and loaded DLLs — essential for PC checks.",
  },
  {
    id: 23,
    category: "system",
    question: "What process name is a red flag during a PC check alongside FiveM?",
    options: ["chrome.exe", "steam.exe", "injector.exe or any unsigned loader process", "discord.exe"],
    correct: 2,
    explanation: "Processes named 'injector', 'loader', or unsigned executables running alongside FiveM are strong red flags.",
  },
  {
    id: 24,
    category: "system",
    question: "A cheat driver loaded as a Windows kernel service would appear where?",
    options: ["Task Manager > Apps", "HKCU\\Software", "HKLM\\SYSTEM\\CurrentControlSet\\Services", "C:\\Users\\Public"],
    correct: 2,
    explanation: "Kernel-level cheat drivers register as Windows services under the SYSTEM\\Services registry hive.",
  },
  {
    id: 49,
    category: "system",
    question: "Why does standard Task Manager sometimes miss hidden cheat processes?",
    options: ["Task Manager only shows apps from the Microsoft Store", "Rootkit-level cheats hook the Windows API to hide from standard enumeration", "Task Manager requires admin rights to show all processes", "Hidden processes only appear after a reboot"],
    correct: 1,
    explanation: "Kernel-mode cheats can hook NtQuerySystemInformation to filter themselves out of standard process lists, but tools like Process Hacker bypass this.",
  },
  {
    id: 50,
    category: "system",
    question: "What command shows all active network connections and listening ports on Windows?",
    options: ["ipconfig /all", "netstat -ano", "ping localhost", "tracert 8.8.8.8"],
    correct: 1,
    explanation: "netstat -ano lists all TCP/UDP connections with associated process IDs, useful for spotting cheat C2 connections.",
  },
  {
    id: 51,
    category: "system",
    question: "What is DLL hijacking in the context of cheat injection?",
    options: ["Renaming a cheat DLL to look like a system file loaded by the game", "Downloading DLLs from the internet", "Deleting game DLLs to force a crash", "Updating DirectX libraries"],
    correct: 0,
    explanation: "DLL hijacking places a malicious DLL in a directory the game searches before the real system path, causing the game to load the cheat instead.",
  },
  {
    id: 52,
    category: "system",
    question: "Which Sysinternals tool shows every program configured to run automatically at startup?",
    options: ["Process Hacker", "Autoruns", "TCPView", "Wireshark"],
    correct: 1,
    explanation: "Autoruns scans all autorun locations (registry Run keys, scheduled tasks, services, browser extensions) in one view.",
  },
  {
    id: 53,
    category: "system",
    question: "What does a cheat process running with SYSTEM-level privileges indicate?",
    options: ["It is a standard Windows service", "It has loaded a kernel-mode driver to gain maximum system access", "It was installed from the Microsoft Store", "It is running in a sandbox"],
    correct: 1,
    explanation: "SYSTEM-level privileges typically indicate a kernel driver is involved, giving the cheat full access to bypass user-mode protections.",
  },

  // ─── PC CHECK BASICS ────────────────────────────────────────────────────────
  {
    id: 25,
    category: "basics",
    question: "What should you look for in %AppData% during a PC check?",
    options: ["Browser history files", "Only Discord logs", "Unknown folders with random names or known cheat signatures", "Windows Update cache"],
    correct: 2,
    explanation: "Cheats often write configuration files or logs to AppData in named or randomly-named folders.",
  },
  {
    id: 26,
    category: "basics",
    question: "Why is asking a player to share their screen useful during a PC check?",
    options: ["To check their graphics settings", "To see running processes, files, and open windows in real time", "To test their internet speed", "To check their Discord profile"],
    correct: 1,
    explanation: "Screen sharing lets you directly inspect their running processes, open applications, and suspicious files live.",
  },
  {
    id: 27,
    category: "basics",
    question: "A player refuses to share their screen during a PC check. What is the correct response?",
    options: ["Assume they are innocent", "Give them more time", "Treat refusal as a red flag and consider it a failed check", "Only check their Discord"],
    correct: 2,
    explanation: "Refusing a screen share during a check is itself a major red flag and is typically treated as a fail.",
  },
  {
    id: 28,
    category: "basics",
    question: "What does 'exposing' a player mean in the 7x0 context?",
    options: ["Posting their real name online", "Flagging them as a confirmed cheat user based on evidence", "Banning them from FiveM", "Reporting them to Rockstar"],
    correct: 1,
    explanation: "Exposing a player means flagging them as a confirmed cheat user in the 7x0 system based on gathered evidence.",
  },
  {
    id: 54,
    category: "basics",
    question: "What does checking the Windows Prefetch folder reveal?",
    options: ["Cached browser images", "A list of recently executed programs including cheat loaders", "Temporary internet files", "Windows Update history"],
    correct: 1,
    explanation: "Prefetch files are created when a program runs. Cheat executables that were deleted often still leave prefetch entries behind.",
  },
  {
    id: 55,
    category: "basics",
    question: "Why should you check the Downloads folder during a PC check?",
    options: ["To verify their internet speed", "Cheat installers and loaders are often downloaded and left there", "To check for pirated games only", "Downloads are a FiveM cache location"],
    correct: 1,
    explanation: "Players often forget to clean their Downloads folder after installing cheats, leaving behind installers, zips, or loader executables.",
  },
  {
    id: 56,
    category: "basics",
    question: "What can checking a player's Discord server memberships reveal?",
    options: ["Their ping to FiveM servers", "Membership in known cheat distribution or sales servers", "Their FiveM whitelist status", "Their in-game graphics settings"],
    correct: 1,
    explanation: "Many cheat tools are sold and distributed through Discord servers. Being a member of known cheat servers is a strong behavioral indicator.",
  },
  {
    id: 57,
    category: "basics",
    question: "What does shell:recent (Recent Files) show during a PC check?",
    options: ["Recently visited websites", "Files and folders the user accessed recently", "Recently installed Windows updates", "Deleted files in the recycle bin"],
    correct: 1,
    explanation: "shell:recent lists recently opened files and folders, which may reveal cheat config files, logs, or executables the player accessed.",
  },
  {
    id: 58,
    category: "basics",
    question: "A player quickly closes windows or minimizes applications when screen sharing begins. What does this suggest?",
    options: ["They have a slow PC", "They are trying to hide something — a strong red flag", "They are adjusting stream settings", "Normal behavior before a check"],
    correct: 1,
    explanation: "Quickly closing or hiding windows at the start of a check is a strong indicator the player is trying to conceal cheat software.",
  },
  {
    id: 59,
    category: "basics",
    question: "What is the purpose of checking a player's installed programs list during a PC check?",
    options: ["To verify their game version", "To spot known cheat tools, injectors or HWID spoofers listed as installed software", "To check if they have Discord installed", "To verify GPU drivers"],
    correct: 1,
    explanation: "Some cheat loaders install themselves as regular programs. The installed programs list can reveal these tools if the player forgot to uninstall them.",
  },
];

export const XP_PER_CORRECT = 10;
export const QUESTIONS_PER_SESSION = 6;

export type QuizCategoryMeta = {
  id: QuizCategory;
  label: string;
  description: string;
  color: string;
  border: string;
  bg: string;
  iconBg: string;
  iconColor: string;
  barColor: string;
};

export const CATEGORIES: QuizCategoryMeta[] = [
  {
    id: "cheat-tools",
    label: "Cheat Tools",
    description: "Identify known FiveM cheat software: HX, Susano, KaZo, Ambani and more.",
    color: "text-red-400",
    border: "border-red-500/20",
    bg: "bg-red-500/[0.04]",
    iconBg: "bg-red-500/10",
    iconColor: "text-red-400",
    barColor: "bg-red-400",
  },
  {
    id: "detection",
    label: "Detection Methods",
    description: "Spot aimbots, color bots, ESP and other in-game cheat behavior.",
    color: "text-blue-400",
    border: "border-blue-500/20",
    bg: "bg-blue-500/[0.04]",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-400",
    barColor: "bg-blue-400",
  },
  {
    id: "file-analysis",
    label: "File Analysis",
    description: "Understand PE headers, entropy, hashes and DLL injection indicators.",
    color: "text-purple-400",
    border: "border-purple-500/20",
    bg: "bg-purple-500/[0.04]",
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-400",
    barColor: "bg-purple-400",
  },
  {
    id: "system",
    label: "System & Registry",
    description: "Find suspicious processes, registry persistence and kernel drivers.",
    color: "text-yellow-400",
    border: "border-yellow-500/20",
    bg: "bg-yellow-500/[0.04]",
    iconBg: "bg-yellow-500/10",
    iconColor: "text-yellow-400",
    barColor: "bg-yellow-400",
  },
  {
    id: "basics",
    label: "PC Check Basics",
    description: "Core knowledge for running a proper PC check and flagging players.",
    color: "text-green-400",
    border: "border-green-500/20",
    bg: "bg-green-500/[0.04]",
    iconBg: "bg-green-500/10",
    iconColor: "text-green-400",
    barColor: "bg-green-400",
  },
];

// Seeded PRNG — same seed always produces the same sequence
function seededRng(seed: number) {
  let s = seed | 0;
  return () => {
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s ^= s >>> 16;
    return (s >>> 0) / 0xffffffff;
  };
}

// Changes every Monday — ISO week number + year
function weekSeed(category: QuizCategory): number {
  const now = new Date();
  const thursday = new Date(now);
  thursday.setUTCDate(now.getUTCDate() + 4 - (now.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const yearWeek = thursday.getUTCFullYear() * 100 + week;
  // Mix in category so each category gets a different rotation
  const catHash = category.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 0);
  return yearWeek ^ catHash;
}

export function getQuestionsForCategory(category: QuizCategory): QuizQuestion[] {
  const pool = QUESTIONS.filter((q) => q.category === category);
  const rng = seededRng(weekSeed(category));
  const shuffled = [...pool].sort(() => rng() - 0.5);
  return shuffled.slice(0, QUESTIONS_PER_SESSION);
}

export function getRandomQuestions(): QuizQuestion[] {
  const rng = seededRng(weekSeed("basics"));
  const shuffled = [...QUESTIONS].sort(() => rng() - 0.5);
  return shuffled.slice(0, QUESTIONS_PER_SESSION);
}
