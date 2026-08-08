import type { QuizCategory } from "./quiz-questions";

type QuestionDE = {
  question: string;
  options: [string, string, string, string];
  explanation: string;
};

export const QUESTIONS_DE: Record<number, QuestionDE> = {
  // ─── CHEAT TOOLS ────────────────────────────────────────────────────────────
  1: {
    question: "Was bezeichnet 'KaZo' in FiveM?",
    options: [
      "Eine legitime FiveM-Mod",
      "Ein Anti-Cheat-Framework",
      "Eine bekannte FiveM-Cheat-Software",
      "Ein serverseitiges FiveM-Framework",
    ],
    explanation: "KaZo ist ein bekanntes Cheat-Tool im FiveM-Ökosystem, das von 7x0 erkannt wird.",
  },
  2: {
    question: "Was ist 'HX' im Kontext der 7x0-Plattform?",
    options: [
      "Ein FiveM-Server-Framework",
      "Eine bekannte Cheat-Software, die von 7x0 erkannt wird",
      "Ein offizielles FiveM-Anti-Cheat-Plugin",
      "Ein Bildschirmaufnahme-Tool",
    ],
    explanation: "HX ist eines der bekannten Cheat-Tools, die die 7x0-Erkennungsplattform überwacht.",
  },
  3: {
    question: "Was ist 'Susano' im FiveM-Cheat-Ökosystem?",
    options: [
      "Ein FiveM-Server-Plugin",
      "Ein bekanntes Mod-Menü / Cheat-Tool",
      "Eine FiveM-Anti-Cheat-Lösung",
      "Ein Fahrzeug-Anpassungspaket",
    ],
    explanation: "Susano ist ein bekanntes FiveM-Mod-Menü / Cheat-Tool.",
  },
  4: {
    question: "Was bezeichnet 'Ambani' bei der FiveM-Cheat-Erkennung?",
    options: [
      "Ein legitimes FiveM-Ressourcenpaket",
      "Eine bekannte Cheat-Software",
      "Ein Open-Source-Anti-Cheat",
      "Ein serverseitiger Exploit",
    ],
    explanation: "Ambani ist ein bekanntes FiveM-Cheat-Tool im Ökosystem, das 7x0 verfolgt.",
  },
  5: {
    question: "Was ist 'Keyser' im FiveM-Cheat-Ökosystem?",
    options: [
      "Ein Server-Sicherheits-Plugin",
      "Ein bekanntes Cheat- / Bypass-Tool",
      "FiveMs offizieller Launcher",
      "Eine Sprachchat-Mod",
    ],
    explanation: "Keyser ist ein bekanntes Tool im FiveM-Cheat-Ökosystem, das 7x0 verfolgt.",
  },
  6: {
    question: "Was ist 'TZX' im Kontext der 7x0-Erkennung?",
    options: [
      "Ein FiveM-Server-Schutzframework",
      "Eine bekannte Cheat-Tool-Variante",
      "Ein Datei-Verschlüsselungs-Utility",
      "Eine FiveM-Grafik-Mod",
    ],
    explanation: "TZX ist eine bekannte FiveM-Cheat-Variante, die die 7x0-Plattform erkennen soll.",
  },
  7: {
    question: "Was ist 'Seryx' im FiveM-Cheat-Ökosystem?",
    options: [
      "Ein Anti-Cheat-Dienst",
      "Eine FiveM-Roleplay-Mod",
      "Ein bekanntes Cheat-Tool, das 7x0 erkennt",
      "Ein serverseitiges Plugin",
    ],
    explanation: "Seryx ist ein weiterer bekannter Cheat im Ökosystem, den die 7x0-Plattform aktiv erkennt.",
  },
  8: {
    question: "Was ist ein 'Bypass' in der FiveM-Cheat-Terminologie?",
    options: [
      "Eine Tastenkombination in FiveM",
      "Eine Methode, Ladebildschirme zu überspringen",
      "Eine Technik zur Umgehung von Anti-Cheat-Software",
      "Eine Methode zur FPS-Steigerung",
    ],
    explanation: "Ein Bypass ist Code oder eine Technik, die speziell dazu entwickelt wurde, Anti-Cheat-Scans zu umgehen.",
  },
  29: {
    question: "Was ist 'Eulen' in der FiveM-Cheat-Welt?",
    options: [
      "Ein FiveM-Server-Schutz-Tool",
      "Eine bekannte Mod-Menü / Cheat-Software",
      "Ein offizieller FiveM-Ressourcen-Manager",
      "Ein Discord-Bot für Server",
    ],
    explanation: "Eulen ist ein bekanntes FiveM-Mod-Menü, das Gottmodus, ESP, Teleport und andere Cheats bietet.",
  },
  30: {
    question: "Was macht ein 'Loader' in Cheat-Software?",
    options: [
      "Beschleunigt FiveM-Ladebildschirme",
      "Injiziert die eigentliche Cheat-DLL in den Spielprozess",
      "Lädt benutzerdefinierte Fahrzeug-Mods",
      "Verwaltet FiveM-Server-Ressourcen",
    ],
    explanation: "Ein Loader ist eine separate ausführbare Datei, die die Cheat-DLL zur Laufzeit in den Ziel-Spielprozess injiziert.",
  },
  31: {
    question: "Wofür wird 'HWID-Spoofing' im Cheat-Ökosystem verwendet?",
    options: [
      "FPS-Steigerung",
      "Fälschen von Hardware-Kennungen zur Umgehung von Hardware-Bans",
      "Ändern des Charakteraussehens im Spiel",
      "Modifizieren serverseitiger Daten",
    ],
    explanation: "HWID-Spoofing fälscht CPU-, Festplatten-, GPU- und andere Hardware-IDs, sodass ein gebannter Spieler wie ein neues Gerät erscheint.",
  },
  32: {
    question: "Was ist 'Lynx' im Kontext des FiveM-Cheatens?",
    options: [
      "Ein FiveM-Performance-Tool",
      "Ein bekanntes kostenpflichtiges Cheat- / Mod-Menü",
      "Ein offizielles FiveM-Debugging-Utility",
      "Ein Sprachchat-Plugin",
    ],
    explanation: "Lynx ist ein bekanntes kostenpflichtiges Cheat-Menü, das in der FiveM-Cheat-Community kursiert.",
  },
  33: {
    question: "Was bedeutet 'interner Cheat' im Vergleich zu einem 'externen Cheat'?",
    options: [
      "Er läuft auf einem zweiten PC",
      "Er wird in den Spielprozess-Speicher injiziert",
      "Er modifiziert Server-Dateien direkt",
      "Er läuft als Browser-Erweiterung",
    ],
    explanation: "Ein interner Cheat wird in den Spielprozess injiziert und läuft darin, was direkten Speicherzugriff ermöglicht. Externe Cheats laufen als separate Prozesse.",
  },
  34: {
    question: "Was ist 'RedEngine' in der FiveM-Cheat-Terminologie?",
    options: [
      "Rockstars Spiel-Engine",
      "Ein bekanntes FiveM-Cheat-Tool / Injektor",
      "Ein serverseitiges Anti-Cheat-System",
      "Ein FiveM-Karten-Editor",
    ],
    explanation: "RedEngine ist ein bekannter FiveM-Cheat-Injektor, der in der Cheat-Community verfolgt wird.",
  },
  35: {
    question: "Warum verwenden Cheat-Verkäufer ein 'Lizenzschlüssel'-System?",
    options: [
      "Um Software-Vorschriften zu erfüllen",
      "Um den Zugang zu kontrollieren, Weitergabe zu verhindern und die Nutzung an zahlende Kunden zu binden",
      "Um die Cheat-Leistung zu verbessern",
      "Um Spielerdaten für Anti-Cheat-Zwecke zu protokollieren",
    ],
    explanation: "Lizenzschlüsselsysteme ermöglichen es Cheat-Entwicklern, die Verteilung zu kontrollieren, den Zugang zu widerrufen und die kostenlose Weitergabe ihrer Tools zu verhindern.",
  },

  // ─── DETECTION METHODS ──────────────────────────────────────────────────────
  9: {
    question: "Was ist ein 'Trigger-Bot' beim FiveM-Cheaten?",
    options: [
      "Ein Bot, der Chat-Nachrichten spammt",
      "Software, die automatisch schießt, wenn das Fadenkreuz auf einem Feind ist",
      "Ein Makro für schnelleres Nachladen",
      "Ein Auto-Run-Skript",
    ],
    explanation: "Ein Trigger-Bot erkennt, wenn das Fadenkreuz über ein Ziel zeigt, und schießt automatisch.",
  },
  10: {
    question: "Was verwendet ein Color-Bot, um auf Ziele zu zielen?",
    options: [
      "Paket-Sniffing",
      "Speicherlesen",
      "Pixelfarberkennng auf dem Bildschirm",
      "Klanganalyse",
    ],
    explanation: "Color-Bots scannen Bildschirmpixel nach bestimmten Farben (wie Spieler-Namensschilder) und bewegen die Maus auf sie zu.",
  },
  11: {
    question: "Ein Spieler hat in jedem Schusswechsel ungewöhnlich perfekte Kopfschuss-Genauigkeit. Was ist die wahrscheinlichste Erklärung?",
    options: [
      "Sie haben hochwertige Hardware",
      "Sie verwenden einen Aimbot",
      "Sie haben niedrigen Ping",
      "Sie spielen mit hoher Sensitivität",
    ],
    explanation: "Konsistente perfekte Genauigkeit über viele Schusswechsel hinweg ist der klassische Indikator für Aimbot-Nutzung.",
  },
  12: {
    question: "Eine ungewöhnliche Anzahl ausgehender Netzwerkverbindungen von FiveM.exe könnte auf was hinweisen?",
    options: [
      "Eine schnelle Internetverbindung",
      "Ein Software-Update",
      "Mögliche C2-Kommunikation durch Cheat-Software",
      "Normales Spiel-Netzwerk",
    ],
    explanation: "Cheat-Tools verbinden sich oft mit Remote-Servern (C2) zur Lizenzvalidierung oder für Aimbot-Updates.",
  },
  13: {
    question: "Was ist ein 'Mod-Menü' in FiveM?",
    options: [
      "Ein offizielles FiveM-Einstellungsfeld",
      "Eine In-Game-Cheat-Oberfläche mit Optionen wie Gottmodus, Teleport und Waffen",
      "Ein Server-Admin-Panel",
      "Ein Grafik-Einstellungs-Tool",
    ],
    explanation: "Mod-Menüs sind In-Game-Cheat-GUIs, die Spielern unbefugte Fähigkeiten wie Gottmodus, Teleport oder ESP geben.",
  },
  14: {
    question: "Welches Verhalten könnte darauf hinweisen, dass ein Spieler ESP (Wallhack) verwendet?",
    options: [
      "Sie haben sehr niedrige FPS",
      "Sie kennen konsequent feindliche Positionen ohne Sichtlinie",
      "Sie bringen den Server oft zum Absturz",
      "Sie tippen schneller als normal",
    ],
    explanation: "ESP gibt Spielern Informationsüberlagerungen, die feindliche Positionen durch Wände zeigen, was zu verdächtig genauem Vor-Zielen führt.",
  },
  36: {
    question: "Was ist 'Gottmodus' beim FiveM-Cheaten?",
    options: [
      "Ein kreativer Modus zum Bauen",
      "Den Spieler gegen jeden Schaden unverwundbar machen",
      "Eine Hochleistungs-Grafikeinstellung",
      "Admin-Privileg auf dem Server",
    ],
    explanation: "Der Gottmodus setzt die Gesundheit des Spielers kontinuierlich auf Maximum, wodurch er gegen allen Schaden immun ist.",
  },
  37: {
    question: "Ein Spieler teleportiert sich während einer Verfolgung sofort über die Karte. Welchen Cheat zeigt das an?",
    options: [
      "Speed-Hack",
      "Teleport-Hack",
      "No-Clip",
      "Lag-Switch",
    ],
    explanation: "Teleport-Hacks setzen die Koordinaten des Spielers server- oder clientseitig sofort auf eine beliebige Position.",
  },
  38: {
    question: "Was macht ein 'No-Recoil'-Cheat?",
    options: [
      "Erhöht den Waffenschaden",
      "Eliminiert Waffenstreuung und Rückstoß durch Mauskompensation oder Speicherbearbeitung",
      "Gibt unbegrenzte Munition",
      "Macht die Waffe lautlos",
    ],
    explanation: "No-Recoil-Cheats kompensieren entweder die Mausbewegung gegen den Rückstoß oder patchen die Rückstoßwerte im Speicher.",
  },
  39: {
    question: "Was ist ein 'Lag-Switch'-Cheat?",
    options: [
      "Ein Hardware-Schalter, der die Internetgeschwindigkeit steigert",
      "Absichtliches Drosseln oder Unterbrechen der eigenen Verbindung zum Vorteil",
      "Ein Cheat, der für alle Server-Lag verursacht",
      "Ein Makro, das nach dem Tod automatisch trennt",
    ],
    explanation: "Lag-Switches unterbrechen künstlich die Verbindung des Spielers, sodass er für andere eingefroren erscheint, während er weiterhin Spielzustand-Updates erhält.",
  },
  40: {
    question: "Was bezeichnet 'Money Drop' auf FiveM-RP-Servern?",
    options: [
      "Eine legitime In-Game-Wirtschaftsfunktion",
      "Spawnen großer Mengen In-Game-Geld für Spieler über Cheat-Tools",
      "Ein Server-Event mit Belohnungen",
      "Ablegen physischer Bargeld-Objekte als Requisiten",
    ],
    explanation: "Money-Drop-Cheats nutzen Mod-Menüs, um In-Game-Währung für sich selbst oder andere Spieler zu spawnen und damit die Serverwirtschaft zu zerstören.",
  },
  41: {
    question: "Was ist 'No-Clip' in FiveM?",
    options: [
      "Eine Video-Bearbeitungsverknüpfung",
      "Durch Wände und feste Objekte bewegen, indem die Kollision deaktiviert wird",
      "Ein Cheat, der HUD-Elemente entfernt",
      "Ein Niedriglatenz-Netzwerkmodus",
    ],
    explanation: "No-Clip deaktiviert die Physikkollision und lässt einen Spieler durch Wände, Böden und andere Objekte fliegen.",
  },
  42: {
    question: "Das Fahrzeug eines Spielers bewegt sich konsequent mit doppelter Normalgeschwindigkeit. Wie nennt man das?",
    options: [
      "Turbo-Glitch",
      "Speed-Hack",
      "Physik-Exploit",
      "Desync-Bug",
    ],
    explanation: "Speed-Hacks modifizieren die Spieluhr oder Entitätsgeschwindigkeit, um sich schneller als vom Server vorgesehen zu bewegen.",
  },

  // ─── FILE ANALYSIS ──────────────────────────────────────────────────────────
  15: {
    question: "Was deutet eine hohe Entropie in einer gescannten EXE-Datei typischerweise an?",
    options: [
      "Die Datei ist sehr groß",
      "Die Datei hat viele importierte Funktionen",
      "Die Datei ist gepackt oder verschlüsselt — häufig bei Cheats",
      "Die Datei wurde kürzlich geändert",
    ],
    explanation: "Hohe Entropie bedeutet, dass die Daten komprimiert oder verschlüsselt sind, was Cheat-Loader häufig verwenden, um ihren Code zu verbergen.",
  },
  16: {
    question: "Was hilft die Überprüfung des SHA-256-Hashes einer Datei festzustellen?",
    options: [
      "Das Alter der Datei",
      "Die genaue Byte-Größe der Datei",
      "Ob die Datei bekannten bösartigen Signaturen entspricht",
      "Wie schnell die Datei läuft",
    ],
    explanation: "Hash-Datenbanken (VirusTotal usw.) vergleichen Hashes mit bekannter Malware und Cheat-Tools.",
  },
  17: {
    question: "Was enthüllt die PE-Header-Analyse einer verdächtigen Datei?",
    options: [
      "Das Kodierungsformat der Datei",
      "Autor und Erstellungsdatum",
      "Importierte DLLs und API-Aufrufe, die auf das Verhalten hinweisen",
      "Das Netzwerkziel der Datei",
    ],
    explanation: "PE-Importe zeigen, welche Windows-APIs eine Datei aufruft, und enthüllen Fähigkeiten wie Speicherinjektion oder Netzwerkzugriff.",
  },
  18: {
    question: "Welche importierte Windows-API in einer DLL ist ein starkes Zeichen für Code-Injektionsfähigkeit?",
    options: [
      "CreateFile",
      "MessageBox",
      "WriteProcessMemory / VirtualAllocEx",
      "GetSystemTime",
    ],
    explanation: "WriteProcessMemory und VirtualAllocEx werden verwendet, um Code in andere Prozesse zu injizieren — eine Kerntechnik von Cheat-Loadern.",
  },
  19: {
    question: "Eine DLL-Datei hat keine sichtbaren Zeichenketten und sehr hohe Entropie. Was lässt das vermuten?",
    options: [
      "Es ist eine komprimierte Audiodatei",
      "Es ist eine Standard-Windows-Bibliothek",
      "Es ist wahrscheinlich obfuskierter oder gepackter Cheat-Code",
      "Es ist eine Schriftartdatei",
    ],
    explanation: "Legitime DLLs haben lesbare Zeichenketten und normale Entropie. Obfuskierte/gepackte DLLs sind ein starker Hinweis auf böswillige Absicht.",
  },
  43: {
    question: "Welches kostenlose Tool eignet sich am besten für die statische Analyse einer verdächtigen Windows-EXE?",
    options: [
      "VLC Media Player",
      "PE-bear oder CFF Explorer",
      "Nur Windows Defender",
      "Task-Manager",
    ],
    explanation: "PE-bear und CFF Explorer sind dedizierte PE-Analysetools, die Header, Abschnitte, Importe und Anomalien anzeigen, ohne die Datei auszuführen.",
  },
  44: {
    question: "Was enthüllt die 'Zeichenkettenanalyse' eines Binärcodes?",
    options: [
      "Datei-Komprimierungsstufe",
      "Lesbarer Text im Binärcode wie URLs, API-Namen und Fehlermeldungen",
      "Nur das Kompilierungsdatum der Datei",
      "Ob die Datei 32-Bit oder 64-Bit ist",
    ],
    explanation: "Aus einem Binärcode extrahierte Zeichenketten enthüllen oft C2-Server-URLs, Mutex-Namen, Registry-Schlüssel und andere Indikatoren für Absicht.",
  },
  45: {
    question: "Was sagt dir die Überprüfung der digitalen Signatur einer Datei?",
    options: [
      "Wie groß die Datei ist",
      "Ob sie von einer verifizierten und vertrauenswürdigen Entität veröffentlicht wurde",
      "Die Laufzeitleistung der Datei",
      "Ob die Datei verschlüsselt ist",
    ],
    explanation: "Eine gültige digitale Signatur beweist, dass die Datei vom angegebenen Herausgeber stammt und nicht manipuliert wurde. Unsignierte oder selbstsignierte Dateien sind verdächtig.",
  },
  46: {
    question: "Welcher Windows-API-Import legt stark nahe, dass eine Datei Tastenanschläge erfassen kann?",
    options: [
      "CreateFile",
      "SetWindowsHookEx",
      "RegQueryValueEx",
      "GetSystemMetrics",
    ],
    explanation: "SetWindowsHookEx installiert einen systemweiten Hook, der häufig von Keyloggern und Cheat-Overlays verwendet wird, um Eingabeereignisse abzufangen.",
  },
  47: {
    question: "Welches Tool wird verwendet, um eine verdächtige Datei einzureichen und gleichzeitig 70+ Antivirus-Ergebnisse zu sehen?",
    options: [
      "Windows Defender",
      "VirusTotal",
      "Process Hacker",
      "Autoruns",
    ],
    explanation: "VirusTotal scannt Dateien mit Dutzenden von AV-Engines und Bedrohungsintelligenz-Datenbanken und gibt ein breites Erkennungsurteil.",
  },
  48: {
    question: "Der .text-Abschnitt einer PE-Datei hat eine Entropie über 7,5. Was bedeutet das wahrscheinlich?",
    options: [
      "Der Code ist hochoptimiert",
      "Der Abschnitt ist komprimiert oder verschlüsselt — typisch für gepackte Malware",
      "Die Datei ist sehr groß",
      "Normal für alle Windows-Programme",
    ],
    explanation: "Natürlicher Code hat eine Entropie von etwa 5–6,5. Werte über 7 deuten auf Packing oder Verschlüsselung hin, die verwendet wird, um Code vor statischer Analyse zu verbergen.",
  },

  // ─── SYSTEM & PROCESSES ─────────────────────────────────────────────────────
  20: {
    question: "Welcher Ordner wird am häufigsten verwendet, um Cheat-Injektions-DLLs zu verstecken?",
    options: [
      "C:\\Windows\\System32",
      "C:\\Program Files\\Steam",
      "C:\\Users\\[Benutzer]\\AppData\\Local\\Temp",
      "C:\\Windows\\Fonts",
    ],
    explanation: "Der Temp-Ordner wird häufig verwendet, weil Dateien dort weniger wahrscheinlich überprüft werden.",
  },
  21: {
    question: "Welcher Registry-Schlüssel wird häufig für Cheat-Autostart-Persistenz missbraucht?",
    options: [
      "HKLM\\SYSTEM\\CurrentControlSet\\Services",
      "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
      "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion",
      "HKEY_CLASSES_ROOT",
    ],
    explanation: "Der Run-Schlüssel unter HKCU startet Programme beim Login und ist ein klassischer Persistenz-Ort.",
  },
  22: {
    question: "Welches Tool eignet sich am besten zum Anzeigen aktiver Prozesse und ihrer geladenen DLLs?",
    options: [
      "Notepad",
      "Process Hacker / Process Monitor",
      "Paint",
      "Geräte-Manager",
    ],
    explanation: "Process Hacker zeigt alle laufenden Prozesse, ihre Threads, Handles und geladenen DLLs — unverzichtbar für PC-Checks.",
  },
  23: {
    question: "Welcher Prozessname ist bei einem PC-Check neben FiveM ein Warnsignal?",
    options: [
      "chrome.exe",
      "steam.exe",
      "injector.exe oder ein unsignierter Loader-Prozess",
      "discord.exe",
    ],
    explanation: "Prozesse namens 'injector', 'loader' oder unsignierte ausführbare Dateien, die neben FiveM laufen, sind starke Warnsignale.",
  },
  24: {
    question: "Wo würde ein als Windows-Kernel-Dienst geladener Cheat-Treiber erscheinen?",
    options: [
      "Task-Manager > Apps",
      "HKCU\\Software",
      "HKLM\\SYSTEM\\CurrentControlSet\\Services",
      "C:\\Users\\Public",
    ],
    explanation: "Kernel-Level-Cheat-Treiber registrieren sich als Windows-Dienste unter dem SYSTEM\\Services-Registry-Hive.",
  },
  49: {
    question: "Warum übersieht der Standard-Task-Manager manchmal versteckte Cheat-Prozesse?",
    options: [
      "Der Task-Manager zeigt nur Apps aus dem Microsoft Store",
      "Rootkit-Level-Cheats hooken die Windows-API, um sich vor Standard-Aufzählung zu verstecken",
      "Der Task-Manager benötigt Admin-Rechte, um alle Prozesse anzuzeigen",
      "Versteckte Prozesse erscheinen nur nach einem Neustart",
    ],
    explanation: "Kernel-Mode-Cheats können NtQuerySystemInformation hooken, um sich aus Standard-Prozesslisten herauszufiltern, aber Tools wie Process Hacker umgehen das.",
  },
  50: {
    question: "Welcher Befehl zeigt alle aktiven Netzwerkverbindungen und lauschende Ports unter Windows?",
    options: [
      "ipconfig /all",
      "netstat -ano",
      "ping localhost",
      "tracert 8.8.8.8",
    ],
    explanation: "netstat -ano listet alle TCP/UDP-Verbindungen mit zugehörigen Prozess-IDs auf, was nützlich ist, um Cheat-C2-Verbindungen zu erkennen.",
  },
  51: {
    question: "Was ist DLL-Hijacking im Kontext der Cheat-Injektion?",
    options: [
      "Umbenennen einer Cheat-DLL, um wie eine vom Spiel geladene Systemdatei auszusehen",
      "DLLs aus dem Internet herunterladen",
      "Spiel-DLLs löschen, um einen Absturz zu erzwingen",
      "DirectX-Bibliotheken aktualisieren",
    ],
    explanation: "DLL-Hijacking platziert eine bösartige DLL in einem Verzeichnis, das das Spiel vor dem echten Systempfad durchsucht, sodass das Spiel den Cheat lädt.",
  },
  52: {
    question: "Welches Sysinternals-Tool zeigt jedes Programm, das automatisch beim Start ausgeführt werden soll?",
    options: [
      "Process Hacker",
      "Autoruns",
      "TCPView",
      "Wireshark",
    ],
    explanation: "Autoruns scannt alle Autorun-Orte (Registry-Run-Schlüssel, geplante Aufgaben, Dienste, Browser-Erweiterungen) in einer Ansicht.",
  },
  53: {
    question: "Was deutet ein Cheat-Prozess mit SYSTEM-Level-Privilegien an?",
    options: [
      "Es ist ein Standard-Windows-Dienst",
      "Es hat einen Kernel-Mode-Treiber geladen, um maximalen Systemzugriff zu erhalten",
      "Es wurde aus dem Microsoft Store installiert",
      "Es läuft in einer Sandbox",
    ],
    explanation: "SYSTEM-Level-Privilegien deuten typischerweise auf einen Kernel-Treiber hin, der dem Cheat vollen Zugriff zum Umgehen von User-Mode-Schutz gibt.",
  },

  // ─── PC CHECK BASICS ────────────────────────────────────────────────────────
  25: {
    question: "Was solltest du bei einem PC-Check in %AppData% suchen?",
    options: [
      "Browser-Verlaufsdateien",
      "Nur Discord-Protokolle",
      "Unbekannte Ordner mit zufälligen Namen oder bekannten Cheat-Signaturen",
      "Windows-Update-Cache",
    ],
    explanation: "Cheats schreiben oft Konfigurationsdateien oder Protokolle in AppData in benannte oder zufällig benannte Ordner.",
  },
  26: {
    question: "Warum ist es bei einem PC-Check nützlich, einen Spieler um Bildschirmfreigabe zu bitten?",
    options: [
      "Um ihre Grafikeinstellungen zu überprüfen",
      "Um laufende Prozesse, Dateien und geöffnete Fenster in Echtzeit zu sehen",
      "Um ihre Internetgeschwindigkeit zu testen",
      "Um ihr Discord-Profil zu überprüfen",
    ],
    explanation: "Bildschirmfreigabe ermöglicht es dir, laufende Prozesse, geöffnete Anwendungen und verdächtige Dateien direkt live zu inspizieren.",
  },
  27: {
    question: "Ein Spieler weigert sich, bei einem PC-Check seinen Bildschirm zu teilen. Was ist die richtige Reaktion?",
    options: [
      "Annehmen, dass sie unschuldig sind",
      "Ihnen mehr Zeit geben",
      "Verweigerung als Warnsignal behandeln und als fehlgeschlagenen Check betrachten",
      "Nur ihren Discord überprüfen",
    ],
    explanation: "Die Verweigerung einer Bildschirmfreigabe während eines Checks ist selbst ein großes Warnsignal und wird typischerweise als Misserfolg behandelt.",
  },
  28: {
    question: "Was bedeutet 'Entlarven' eines Spielers im 7x0-Kontext?",
    options: [
      "Ihren echten Namen online posten",
      "Sie als bestätigten Cheat-Nutzer auf Basis von Beweisen markieren",
      "Sie von FiveM bannen",
      "Sie bei Rockstar melden",
    ],
    explanation: "Einen Spieler zu entlarven bedeutet, ihn im 7x0-System als bestätigten Cheat-Nutzer auf Basis gesammelter Beweise zu markieren.",
  },
  54: {
    question: "Was enthüllt die Überprüfung des Windows-Prefetch-Ordners?",
    options: [
      "Gecachte Browser-Bilder",
      "Eine Liste kürzlich ausgeführter Programme einschließlich Cheat-Loader",
      "Temporäre Internetdateien",
      "Windows-Update-Verlauf",
    ],
    explanation: "Prefetch-Dateien werden erstellt, wenn ein Programm ausgeführt wird. Cheat-Executables, die gelöscht wurden, hinterlassen oft noch Prefetch-Einträge.",
  },
  55: {
    question: "Warum solltest du bei einem PC-Check den Download-Ordner überprüfen?",
    options: [
      "Um ihre Internetgeschwindigkeit zu überprüfen",
      "Cheat-Installer und Loader werden oft heruntergeladen und dort hinterlassen",
      "Nur um auf Raubkopien zu prüfen",
      "Downloads sind ein FiveM-Cache-Ort",
    ],
    explanation: "Spieler vergessen oft, ihren Download-Ordner nach der Installation von Cheats zu bereinigen, und hinterlassen Installer, Zips oder Loader-Executables.",
  },
  56: {
    question: "Was kann die Überprüfung der Discord-Server-Mitgliedschaften eines Spielers enthüllen?",
    options: [
      "Ihren Ping zu FiveM-Servern",
      "Mitgliedschaft in bekannten Cheat-Distributions- oder Verkaufsservern",
      "Ihren FiveM-Whitelist-Status",
      "Ihre In-Game-Grafikeinstellungen",
    ],
    explanation: "Viele Cheat-Tools werden über Discord-Server verkauft und verteilt. Mitglied in bekannten Cheat-Servern zu sein ist ein starker Verhaltensindikator.",
  },
  57: {
    question: "Was zeigt shell:recent (Zuletzt verwendet) bei einem PC-Check?",
    options: [
      "Kürzlich besuchte Websites",
      "Dateien und Ordner, auf die der Benutzer kürzlich zugegriffen hat",
      "Kürzlich installierte Windows-Updates",
      "Gelöschte Dateien im Papierkorb",
    ],
    explanation: "shell:recent listet kürzlich geöffnete Dateien und Ordner auf, was Cheat-Konfigurationsdateien, Protokolle oder Executables enthüllen kann, auf die der Spieler zugegriffen hat.",
  },
  58: {
    question: "Ein Spieler schließt schnell Fenster oder minimiert Anwendungen, wenn die Bildschirmfreigabe beginnt. Was lässt das vermuten?",
    options: [
      "Sie haben einen langsamen PC",
      "Sie versuchen etwas zu verbergen — ein starkes Warnsignal",
      "Sie passen Stream-Einstellungen an",
      "Normales Verhalten vor einem Check",
    ],
    explanation: "Das schnelle Schließen oder Verbergen von Fenstern zu Beginn eines Checks ist ein starker Indikator dafür, dass der Spieler versucht, Cheat-Software zu verstecken.",
  },
  59: {
    question: "Was ist der Zweck der Überprüfung der installierten Programme eines Spielers bei einem PC-Check?",
    options: [
      "Um ihre Spielversion zu überprüfen",
      "Um bekannte Cheat-Tools, Injektoren oder HWID-Spoofer als installierte Software zu erkennen",
      "Um zu überprüfen, ob sie Discord installiert haben",
      "Um GPU-Treiber zu überprüfen",
    ],
    explanation: "Einige Cheat-Loader installieren sich als reguläre Programme. Die Liste der installierten Programme kann diese Tools enthüllen, wenn der Spieler vergessen hat, sie zu deinstallieren.",
  },
};

export const CATEGORIES_DE: Record<QuizCategory, { label: string; description: string }> = {
  "cheat-tools": {
    label: "Cheat-Tools",
    description: "Erkenne bekannte FiveM-Cheat-Software: HX, Susano, KaZo, Ambani und mehr.",
  },
  detection: {
    label: "Erkennungsmethoden",
    description: "Erkenne Aimbots, Color-Bots, ESP und anderes In-Game-Cheat-Verhalten.",
  },
  "file-analysis": {
    label: "Dateianalyse",
    description: "Verstehe PE-Header, Entropie, Hashes und DLL-Injektionsindikatoren.",
  },
  system: {
    label: "System & Registry",
    description: "Finde verdächtige Prozesse, Registry-Persistenz und Kernel-Treiber.",
  },
  basics: {
    label: "PC-Check-Grundlagen",
    description: "Grundwissen für die Durchführung eines ordnungsgemäßen PC-Checks und das Markieren von Spielern.",
  },
};
