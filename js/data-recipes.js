/* App recipes: "I want to build X" -> components, build order, stacks, security, stretch goals */
ATLAS.recipes = [
{ id: "calculator", name: "Calculator", g: "calc", lvl: 1, sample: "calculator",
  blurb: "A desktop or web calculator with buttons, a display, keyboard input and history.",
  par: { t: "A cash register", d: "Buttons on the front (UI), a little screen (display state), a calculating engine inside (logic), and a paper roll of past sums (history)." },
  parts: [
    { n: "Window & button grid", g: "window", r: "The face the user touches: digits, operators, equals, clear.", c: ["gui", "layout"] },
    { n: "Display state", g: "box", r: "The current expression and result shown on screen.", c: ["variables", "ui-state"] },
    { n: "Button handlers", g: "bell", r: "Each press runs a small callback that updates the expression.", c: ["events", "closures"] },
    { n: "Evaluator engine", g: "machine", r: "Turns '12+3*4' into 24 safely, respecting precedence.", c: ["functions", "stacks-queues", "switch"] },
    { n: "Error guard", g: "net", r: "Catches divide-by-zero and malformed input without crashing.", c: ["exceptions", "validation"] },
    { n: "History log", g: "shelf", r: "A list of past calculations, optionally saved to a file.", c: ["arrays", "files", "json"] }
  ],
  steps: [
    { t: "Build the engine first, with no UI", d: "Write evaluate(expression) and test it from the console. Use a tokenizer + shunting-yard or a tiny recursive-descent parser. Never use eval() on raw input.", c: ["functions", "stacks-queues", "unit-tests"] },
    { t: "Lay out the window", d: "Create the display and a grid of buttons (4 columns). Keep layout code separate from logic.", c: ["gui", "layout"] },
    { t: "Wire button events", d: "Each button appends its symbol to the expression; '=' calls the engine; 'C' clears.", c: ["events", "closures"] },
    { t: "Handle errors gracefully", d: "Show 'Error' on bad input or division by zero and let the user keep going.", c: ["exceptions"] },
    { t: "Add keyboard support and history", d: "Bind number keys and Enter; push each result into a history list and show it.", c: ["events", "arrays"] },
    { t: "Package it", d: "Ship as a desktop executable or a static web page.", c: ["deploy", "compile-run"] }
  ],
  stacks: { py: "tkinter or PySide6", js: "HTML/CSS + vanilla JS, or React", java: "JavaFX", cs: "WinForms / WPF / MAUI", cpp: "Qt Widgets", go: "Fyne", rust: "egui or Slint" },
  sec: ["Never pass user input to eval/exec: write or use a real expression parser.", "Use decimal types if it is a money calculator."],
  stretch: ["Scientific functions (sin, log, power)", "Unit and currency conversion via an API", "Graphing mode on a canvas", "Theme switcher and accessibility labels"] },

{ id: "todo", name: "To-do list app", g: "recipe", lvl: 1, sample: "todo-api",
  blurb: "Add, complete, filter and persist tasks. A classic first full-stack project.",
  par: { t: "A notebook with a filing clerk", d: "The page you write on (UI), the rules for ticking items off (state), and a clerk who files every page so nothing is lost when you close the notebook (storage or server)." },
  parts: [
    { n: "Task list UI", g: "window", r: "Input box, list of tasks with checkboxes, filter tabs.", c: ["dom", "gui", "layout"] },
    { n: "State store", g: "gear", r: "Single source of truth: array of {id, title, done}.", c: ["ui-state", "arrays", "structs"] },
    { n: "Persistence", g: "database", r: "localStorage/file for a local app, or a database behind an API.", c: ["json", "databases", "files"] },
    { n: "REST API (optional)", g: "counter", r: "GET/POST/PATCH/DELETE /todos so multiple devices share tasks.", c: ["rest-api", "http-client"] },
    { n: "Accounts (optional)", g: "key", r: "Login so each user sees only their own tasks.", c: ["auth-tokens", "password-hashing"] }
  ],
  steps: [
    { t: "Model a task", d: "Decide the fields: id, title, done, created_at. Write add/toggle/delete functions over a list.", c: ["structs", "functions"] },
    { t: "Render the list from state", d: "Every change updates state, then re-renders. Never edit the DOM and the data separately.", c: ["ui-state", "dom"] },
    { t: "Persist locally", d: "Save to JSON on every change; load on startup.", c: ["json", "files"] },
    { t: "Move storage behind an API", d: "Build CRUD endpoints with validation, backed by SQLite/Postgres.", c: ["rest-api", "databases", "validation"] },
    { t: "Add users", d: "Hash passwords, issue sessions, and check ownership on every request.", c: ["auth-tokens", "password-hashing"] },
    { t: "Test and deploy", d: "Unit-test the task functions; deploy the API in a container.", c: ["unit-tests", "deploy"] }
  ],
  stacks: { py: "FastAPI + SQLite, or Django", js: "React + Express + SQLite", java: "Spring Boot + JPA", cs: "ASP.NET Core + EF Core + Blazor", cpp: "Qt + SQLite (desktop)", go: "net/http + database/sql", rust: "axum + sqlx, or Tauri desktop" },
  sec: ["Authorize every read/update by owner, not just authentication.", "Escape task titles when rendering (XSS).", "Parameterize SQL."],
  stretch: ["Due dates and reminders", "Drag-and-drop ordering", "Offline sync", "Sharing lists with others"] },

{ id: "messaging", name: "Messaging / chat app", g: "chat", lvl: 3, sample: "chat-server",
  blurb: "Real-time one-to-one and group chat with accounts, history and optional end-to-end encryption.",
  par: { t: "A post office with telephone lines", d: "Accounts are P.O. boxes, the server is the sorting office, WebSockets are open phone lines for instant delivery, the database is the archive of letters, and end-to-end encryption seals letters so even the post office cannot read them." },
  parts: [
    { n: "Chat UI", g: "window", r: "Conversation list, message thread, compose box, typing indicators.", c: ["gui", "dom", "ui-state"] },
    { n: "Accounts & login", g: "key", r: "Sign-up, password hashing, sessions or tokens.", c: ["auth-tokens", "password-hashing", "rate-limiting"] },
    { n: "Real-time channel", g: "phone", r: "WebSocket connection per client for instant delivery.", c: ["websockets", "async-await"] },
    { n: "Message router", g: "mail", r: "Server logic that delivers each message to the right room/users.", c: ["channels", "observer", "hash-maps"] },
    { n: "Message store", g: "database", r: "Persist messages and rooms; paginate history.", c: ["databases", "orm", "dates"] },
    { n: "Encryption", g: "lock", r: "TLS in transit; optionally E2E so the server stores only ciphertext.", c: ["tls", "e2e-encryption", "asymmetric-encryption"] },
    { n: "Notifications", g: "bell", r: "Push or email when the user is offline.", c: ["channels", "http-client"] }
  ],
  steps: [
    { t: "Echo server", d: "A WebSocket server that broadcasts every message to all clients. Prove the pipe works.", c: ["websockets", "sockets"] },
    { t: "Message format", d: "Define JSON events: {type: 'message' | 'join' | 'typing', room, body, sentAt}. Validate every incoming event.", c: ["json", "validation"] },
    { t: "Rooms and routing", d: "Map room → set of connections; deliver only to members.", c: ["hash-maps", "sets", "channels"] },
    { t: "Accounts", d: "Register/login over HTTPS, then authenticate the WebSocket with a token.", c: ["auth-tokens", "password-hashing"] },
    { t: "Persistence and history", d: "Store messages; load the last 50 on join; paginate older ones.", c: ["databases", "transactions"] },
    { t: "Client UI", d: "Render messages from state, auto-scroll, show delivery status, reconnect on drop.", c: ["ui-state", "events", "timers"] },
    { t: "End-to-end encryption", d: "Use libsignal or libsodium boxes; the server relays ciphertext only.", c: ["e2e-encryption"] },
    { t: "Scale out", d: "Multiple servers share messages through Redis pub/sub or a broker.", c: ["channels", "deploy"] }
  ],
  stacks: { py: "FastAPI WebSockets + PostgreSQL", js: "Node + ws/Socket.IO + React", java: "Spring WebSocket/STOMP", cs: "ASP.NET Core SignalR + MAUI", cpp: "Boost.Beast + Qt", go: "gorilla/websocket + Postgres", rust: "axum WebSockets + tokio" },
  sec: ["Authenticate sockets, not just HTTP routes.", "Rate-limit messages and logins.", "Escape message text in the UI (XSS).", "Never invent your own crypto protocol."],
  stretch: ["File and image sharing with size/type checks", "Read receipts and presence", "Voice/video via WebRTC", "Message search"] },

{ id: "password-manager", name: "Password manager", g: "lock", lvl: 3, sample: "password-vault",
  blurb: "A local encrypted vault that stores credentials behind one master password.",
  par: { t: "A bank safe-deposit box", d: "The master password opens the vault door (key derivation), each credential sits in a sealed envelope inside (authenticated encryption), and the vault auto-locks when you walk away." },
  parts: [
    { n: "Master key derivation", g: "key", r: "Turn the master password + random salt into a 256-bit key with Argon2id.", c: ["password-hashing", "randomness"] },
    { n: "Vault encryption", g: "lock", r: "AES-GCM / XChaCha20-Poly1305 over the vault data.", c: ["symmetric-encryption"] },
    { n: "Vault file", g: "file", r: "Salt + nonce + ciphertext saved atomically.", c: ["files", "json"] },
    { n: "Entry model", g: "drawers", r: "Site, username, password, notes, updated date.", c: ["structs", "hash-maps"] },
    { n: "Password generator", g: "dice", r: "Strong random passwords from a CSPRNG.", c: ["randomness"] },
    { n: "UI with auto-lock", g: "window", r: "Unlock screen, search, copy-to-clipboard with timeout.", c: ["gui", "timers", "events"] }
  ],
  steps: [
    { t: "Derive a key", d: "Argon2id(master, salt) → 32-byte key. Store the salt and parameters, never the key.", c: ["password-hashing"] },
    { t: "Encrypt and save the vault", d: "Serialize entries to JSON, encrypt with a fresh nonce, write to a temp file and rename.", c: ["symmetric-encryption", "json", "files"] },
    { t: "Unlock and decrypt", d: "Wrong password → authentication tag fails → show a generic error.", c: ["exceptions"] },
    { t: "Generator", d: "Build passwords with secrets/CSPRNG from a chosen alphabet and length.", c: ["randomness"] },
    { t: "UI and auto-lock", d: "Clear decrypted data from memory and lock after inactivity; clear clipboard after 30s.", c: ["gui", "timers"] },
    { t: "Test the crypto paths", d: "Round-trip, tamper detection, and wrong-password tests.", c: ["unit-tests"] }
  ],
  stacks: { py: "cryptography + argon2-cffi + PySide6", js: "Electron/Tauri + libsodium", java: "JavaFX + Bouncy Castle", cs: "WPF/MAUI + System.Security.Cryptography", cpp: "Qt + libsodium", go: "Fyne + x/crypto", rust: "Tauri + RustCrypto (argon2, aes-gcm)" },
  sec: ["Use vetted libraries; never invent a cipher.", "Unique nonce for every save.", "Don't log or crash-dump secrets.", "Consider a breached-password check (k-anonymity API)."],
  stretch: ["Browser extension autofill", "Encrypted sync to the cloud", "TOTP 2FA codes", "Hardware key unlock"] },

{ id: "antivirus", name: "Antivirus / malware scanner", g: "shield", lvl: 3, sample: "file-scanner",
  blurb: "Scan folders for known-bad files, flag suspicious ones, quarantine, and watch for new files.",
  par: { t: "Airport security", d: "A banned-items list (hash signatures), an X-ray that flags odd shapes (heuristics, YARA), guards watching behaviour (file watchers), and a side room for suspicious bags (quarantine)." },
  parts: [
    { n: "File walker", g: "map", r: "Recursively enumerate files, skipping system/locked paths safely.", c: ["paths", "files"] },
    { n: "Hash signature engine", g: "print", r: "SHA-256 each file and look it up in a set of known-bad hashes.", c: ["hashing", "sets"] },
    { n: "Heuristic engine", g: "sieve", r: "YARA rules, entropy checks, suspicious strings and file-type mismatches.", c: ["signature-scanning", "regex"] },
    { n: "Worker pool", g: "team", r: "Scan many files in parallel without freezing the UI.", c: ["threads", "channels"] },
    { n: "Quarantine vault", g: "lock", r: "Move flagged files to a locked folder, renamed and non-executable, with a restore log.", c: ["files", "symmetric-encryption", "logging"] },
    { n: "Real-time watcher", g: "bell", r: "Scan new files as they appear.", c: ["file-watching", "events"] },
    { n: "Signature updates", g: "cloud", r: "Download signed signature databases and verify them before use.", c: ["http-client", "digital-signatures"] },
    { n: "Dashboard", g: "window", r: "Scan progress, results table, quarantine actions.", c: ["gui", "ui-state"] }
  ],
  steps: [
    { t: "Walk and hash", d: "Walk a folder, stream-hash each file with SHA-256, print path + hash.", c: ["paths", "hashing"] },
    { t: "Signature match", d: "Load known-bad hashes into a set; flag matches. Test with the harmless EICAR test file.", c: ["sets", "signature-scanning"] },
    { t: "Quarantine", d: "Move hits to a quarantine folder with a JSON record so the user can restore false positives.", c: ["files", "json", "logging"] },
    { t: "Heuristics", d: "Add YARA rules and an entropy score; report 'suspicious' separately from 'known bad'.", c: ["signature-scanning", "regex"] },
    { t: "Parallel scanning", d: "Use a worker pool with a results queue; show progress.", c: ["threads", "channels"] },
    { t: "Real-time protection", d: "Watch Downloads/Desktop and scan new files once they finish writing.", c: ["file-watching"] },
    { t: "Signed updates", d: "Fetch signature packs over HTTPS and verify an Ed25519 signature before loading.", c: ["digital-signatures", "tls"] }
  ],
  stacks: { py: "hashlib + yara-python + watchdog", js: "Node crypto + chokidar (Electron UI)", java: "MessageDigest + WatchService", cs: ".NET + FileSystemWatcher + AMSI", cpp: "OpenSSL/libyara (how real engines are built)", go: "crypto/sha256 + fsnotify", rust: "sha2 + yara-x + notify" },
  sec: ["Use only the EICAR test file or curated samples in an isolated VM for testing.", "Your scanner parses hostile files: sandbox parsing and run with least privilege.", "Quarantine instead of delete to recover from false positives."],
  stretch: ["Scheduled scans", "Cloud reputation lookups", "Archive (zip) scanning with bomb limits", "Behavioural monitoring of processes"] },

{ id: "security-tool", name: "Network security monitor", g: "radar", lvl: 3, sample: "port-monitor",
  blurb: "Audit your own machines: open ports, unexpected services, TLS certificate expiry, and alerts.",
  par: { t: "A night watchman's rounds", d: "Every hour the watchman walks the building, rattles each door (port check), checks the locks' expiry dates (certificates), and writes anything unusual in the logbook and calls you (alerts)." },
  parts: [
    { n: "Target inventory", g: "file", r: "Hosts and expected open ports from a config file.", c: ["env-vars", "json"] },
    { n: "Port checker", g: "radar", r: "TCP connect checks with timeouts, run concurrently.", c: ["port-scanning", "sockets", "threads"] },
    { n: "TLS inspector", g: "lock", r: "Read certificate expiry and protocol version.", c: ["tls"] },
    { n: "Diff engine", g: "sieve", r: "Compare current state with the baseline; report new or missing services.", c: ["sets", "hash-maps"] },
    { n: "Scheduler", g: "clock", r: "Run checks every N minutes.", c: ["timers"] },
    { n: "Alerts & logs", g: "bell", r: "Structured logs plus email/webhook alerts.", c: ["logging", "http-client"] }
  ],
  steps: [
    { t: "Inventory", d: "Write hosts and allowed ports in YAML/JSON. Scan only what you own or are authorized to test.", c: ["json"] },
    { t: "Concurrent port checks", d: "TCP connect with 0.5s timeout per port using a pool.", c: ["port-scanning", "threads"] },
    { t: "Baseline diff", d: "Set difference: open - allowed = unexpected.", c: ["sets"] },
    { t: "Certificate checks", d: "Warn when a certificate expires within 21 days.", c: ["tls", "dates"] },
    { t: "Schedule and alert", d: "Run on an interval; send alerts to a webhook; log everything as JSON.", c: ["timers", "logging", "http-client"] }
  ],
  stacks: { py: "socket + ssl + concurrent.futures", js: "Node net/tls", java: "java.net + virtual threads", cs: "System.Net.Sockets + SslStream", cpp: "Boost.Asio", go: "net + crypto/tls (great fit)", rust: "tokio + rustls" },
  sec: ["Authorization: only scan systems you own or have written permission to test.", "Throttle concurrency to avoid disrupting devices.", "Protect alert webhooks and credentials as secrets."],
  stretch: ["Banner grabbing for service versions", "Web dashboard with history charts", "CVE lookups for detected versions"] },

{ id: "weather", name: "Weather dashboard (API client)", g: "cloud", lvl: 1, sample: "weather",
  blurb: "Search a city, call a public weather API, and show current conditions and a forecast chart.",
  par: { t: "Ordering from a menu by phone", d: "You read the menu (API docs), call in a precise order (HTTP request with parameters), wait (async), and plate what arrives (render JSON into the UI)." },
  parts: [
    { n: "Search form", g: "window", r: "City input with validation and debounced suggestions.", c: ["dom", "events", "timers"] },
    { n: "API client", g: "waiter", r: "Builds URLs, sends requests with timeouts, parses JSON.", c: ["http-client", "json", "async-await"] },
    { n: "Loading & error states", g: "net", r: "Spinner, retry button, friendly messages.", c: ["exceptions", "ui-state"] },
    { n: "Forecast chart", g: "paint", r: "Draw temperature over the next days.", c: ["canvas"] },
    { n: "Cache", g: "drawers", r: "Remember recent results for a few minutes.", c: ["caching", "hash-maps"] }
  ],
  steps: [
    { t: "Read the API docs", d: "Find the endpoint, parameters, units and rate limits (e.g., Open-Meteo needs no key).", c: ["http-client"] },
    { t: "Fetch and log", d: "Call the API with fixed coordinates and print the JSON.", c: ["async-await", "json"] },
    { t: "Render", d: "Map JSON to UI elements; show units clearly.", c: ["dom"] },
    { t: "States", d: "Loading, empty, error and success states; timeout after 10s.", c: ["ui-state", "exceptions"] },
    { t: "Chart and cache", d: "Draw the forecast; cache responses by city for 10 minutes.", c: ["canvas", "caching"] }
  ],
  stacks: { py: "requests + Streamlit or tkinter", js: "fetch + HTML canvas or Chart.js", java: "HttpClient + JavaFX charts", cs: "HttpClient + MAUI", cpp: "cpr + Qt Charts", go: "net/http + html/template", rust: "reqwest + egui_plot" },
  sec: ["APIs needing keys: call them from your server, not the browser.", "Escape API text before inserting into HTML."],
  stretch: ["Geolocation", "Favourite cities", "Severe weather alerts", "Offline mode"] },

{ id: "scraper", name: "Web scraper & data pipeline", g: "spider", lvl: 2, sample: null,
  blurb: "Fetch pages politely, extract structured data, clean it and save to CSV or a database.",
  par: { t: "A researcher with a photocopier", d: "The researcher visits library shelves (pages), photocopies the relevant paragraphs (parsing), types them into a neat spreadsheet (cleaning), and follows the library's rules about hours and quiet (robots.txt, rate limits)." },
  parts: [
    { n: "Fetcher", g: "waiter", r: "HTTP client with timeouts, retries, user agent and rate limiting.", c: ["http-client", "rate-limiting"] },
    { n: "Parser", g: "sieve", r: "CSS selectors or XPath over HTML; regex only for small text bits.", c: ["dom", "regex"] },
    { n: "Cleaner", g: "pipe", r: "Normalize text, numbers, dates; drop duplicates.", c: ["strings", "dates", "sets"] },
    { n: "Storage", g: "database", r: "CSV, JSON or SQLite with upserts.", c: ["csv", "databases"] },
    { n: "Scheduler", g: "clock", r: "Run daily and alert on changes.", c: ["timers"] }
  ],
  steps: [
    { t: "Check the rules", d: "Read the site's terms and robots.txt; prefer an official API if one exists.", c: ["http-client"] },
    { t: "Fetch one page", d: "Download with a timeout and a descriptive user agent.", c: ["http-client"] },
    { t: "Extract", d: "Use BeautifulSoup/cheerio/jsoup/HtmlAgilityPack/goquery/scraper selectors.", c: ["dom"] },
    { t: "Clean and store", d: "Convert types, de-duplicate, write CSV or SQLite.", c: ["csv", "databases"] },
    { t: "Scale politely", d: "Concurrency with a low limit and delays; cache pages while developing.", c: ["async-await", "rate-limiting", "caching"] }
  ],
  stacks: { py: "httpx + BeautifulSoup/selectolax", js: "fetch + cheerio, Playwright for JS pages", java: "jsoup", cs: "HttpClient + AngleSharp", cpp: "cpr + gumbo", go: "net/http + goquery / colly", rust: "reqwest + scraper" },
  sec: ["Respect terms of service, robots.txt and rate limits.", "Never scrape personal data you have no right to process."],
  stretch: ["Headless browser for JS-heavy pages", "Change detection alerts", "Dashboard of collected data"] },

{ id: "rest-backend", name: "REST API backend", g: "counter", lvl: 2, sample: "todo-api",
  blurb: "A production-shaped API with routing, validation, database, auth, tests and deployment.",
  par: { t: "A restaurant kitchen", d: "Menu (routes), order slips (requests), the door policy (auth middleware), cooks following recipes (services), the pantry (database), and a health inspector (tests and monitoring)." },
  parts: [
    { n: "Router & handlers", g: "counter", r: "Map method + path to handler functions.", c: ["rest-api"] },
    { n: "Validation layer", g: "shield", r: "Schemas for request bodies and query params.", c: ["validation"] },
    { n: "Services", g: "machine", r: "Business rules, independent of HTTP.", c: ["arch-layers", "functions"] },
    { n: "Repository", g: "database", r: "Database access with parameterized queries or an ORM.", c: ["databases", "orm", "transactions"] },
    { n: "Auth middleware", g: "key", r: "Verify tokens/sessions; check permissions.", c: ["auth-tokens", "rate-limiting"] },
    { n: "Observability", g: "book", r: "Structured logs, metrics, health endpoint.", c: ["logging"] },
    { n: "Tests & CI", g: "flask", r: "Unit tests for services, integration tests for endpoints.", c: ["unit-tests", "ci-cd"] }
  ],
  steps: [
    { t: "Design the resources", d: "List entities and endpoints; write an OpenAPI sketch.", c: ["rest-api", "json"] },
    { t: "Handlers with in-memory data", d: "Get routes working end to end with a map as storage.", c: ["rest-api", "hash-maps"] },
    { t: "Validation and errors", d: "Consistent 400/404/409/500 error JSON.", c: ["validation", "exceptions"] },
    { t: "Database", d: "Swap the map for a repository over SQLite/Postgres with migrations.", c: ["databases", "orm"] },
    { t: "Auth", d: "Login, tokens, per-resource authorization.", c: ["auth-tokens", "password-hashing"] },
    { t: "Tests, CI and deploy", d: "Automate tests and ship a container.", c: ["unit-tests", "ci-cd", "deploy"] }
  ],
  stacks: { py: "FastAPI + SQLAlchemy", js: "Express/Fastify + Prisma", java: "Spring Boot + JPA", cs: "ASP.NET Core + EF Core", cpp: "Drogon / Crow", go: "net/http + sqlc", rust: "axum + sqlx" },
  sec: ["OWASP API Top 10: broken object-level authorization is #1.", "Rate-limit auth endpoints.", "Never return stack traces."],
  stretch: ["Pagination and filtering", "Background jobs via a queue", "Webhooks", "GraphQL endpoint"] },

{ id: "game", name: "2D arcade game", g: "gamepad", lvl: 2, sample: "game",
  blurb: "A small action game: player movement, enemies, collisions, score and game states.",
  par: { t: "A flip-book with a referee", d: "Each frame is a page: read the controller, move everyone, let the referee check collisions and scores, draw the page, and flip to the next one 60 times a second." },
  parts: [
    { n: "Game loop", g: "loop", r: "Input → update(dt) → render, every frame.", c: ["game-loop", "timers"] },
    { n: "Entities", g: "blueprint", r: "Player, enemies, bullets as objects with position and velocity.", c: ["classes", "structs"] },
    { n: "Input handler", g: "gamepad", r: "Keyboard/gamepad state tracked each frame.", c: ["events"] },
    { n: "Collision system", g: "sieve", r: "Rectangle/circle overlap checks.", c: ["game-loop", "big-o"] },
    { n: "Renderer", g: "paint", r: "Draw sprites, text and effects.", c: ["canvas"] },
    { n: "Game states", g: "fork", r: "Menu, playing, paused, game over.", c: ["state-machines", "enums"] },
    { n: "Save data", g: "file", r: "High scores in a file or localStorage.", c: ["files", "json"] }
  ],
  steps: [
    { t: "Window and loop", d: "Open a canvas/window and clear it every frame.", c: ["game-loop", "canvas"] },
    { t: "Move the player", d: "Track keys; move by speed * dt.", c: ["events", "game-loop"] },
    { t: "Spawn enemies", d: "Timer-based spawns; entities in a list; remove off-screen ones.", c: ["arrays", "timers"] },
    { t: "Collisions and score", d: "Check overlaps; update score and lives.", c: ["conditionals"] },
    { t: "States", d: "Menu → playing → game over → menu, as a state machine.", c: ["state-machines"] },
    { t: "Polish", d: "Sound, particles, difficulty curve, saved high scores.", c: ["randomness", "files"] }
  ],
  stacks: { py: "pygame / arcade", js: "HTML canvas, Phaser", java: "LibGDX", cs: "Unity / MonoGame / Godot C#", cpp: "raylib / SDL / SFML", go: "Ebitengine", rust: "macroquad / Bevy" },
  sec: ["Online leaderboards: validate scores on the server; clients can be modified."],
  stretch: ["Tile maps and levels", "Pathfinding enemies (A*)", "Local multiplayer", "Gamepad support"] },

{ id: "file-encryptor", name: "File encryption tool", g: "key", lvl: 2, sample: null,
  blurb: "A command-line tool that encrypts and decrypts files with a password.",
  par: { t: "A sealing machine at the post office", d: "Feed in a parcel and a passphrase; out comes a tamper-evident sealed box with a label recording how it was sealed (salt, nonce, version) so the recipient's machine can unseal it." },
  parts: [
    { n: "CLI interface", g: "terminal", r: "encrypt/decrypt subcommands, input and output paths.", c: ["cli-args"] },
    { n: "Key derivation", g: "key", r: "Argon2id/scrypt from password + random salt.", c: ["password-hashing", "randomness"] },
    { n: "Authenticated cipher", g: "lock", r: "AES-256-GCM or XChaCha20-Poly1305, streamed in chunks for big files.", c: ["symmetric-encryption"] },
    { n: "File format header", g: "file", r: "Magic bytes, version, KDF params, salt, nonce.", c: ["files", "structs"] },
    { n: "Error handling", g: "net", r: "Wrong password / corrupted file messages without leaking details.", c: ["exceptions"] }
  ],
  steps: [
    { t: "Parse arguments", d: "encrypt <in> <out>, decrypt <in> <out>; prompt for password without echo.", c: ["cli-args", "input-output"] },
    { t: "Derive the key", d: "Generate a salt, run Argon2id, keep parameters in the header.", c: ["password-hashing"] },
    { t: "Encrypt", d: "Write header + ciphertext; use a library's streaming API for large files.", c: ["symmetric-encryption", "files"] },
    { t: "Decrypt and verify", d: "Read header, derive key, decrypt; fail cleanly if the tag does not verify.", c: ["exceptions"] },
    { t: "Test", d: "Round-trip, wrong password, flipped byte, empty file and large file tests.", c: ["unit-tests"] }
  ],
  stacks: { py: "cryptography + argon2-cffi + argparse", js: "Node crypto (scrypt + aes-256-gcm)", java: "javax.crypto + Bouncy Castle Argon2", cs: "AesGcm + Konscious Argon2", cpp: "libsodium secretstream", go: "x/crypto/argon2 + chacha20poly1305", rust: "age crate (or RustCrypto)" },
  sec: ["Prefer an existing format like age when possible.", "Never reuse nonces; never store the password or key."],
  stretch: ["Public-key recipients", "Folder encryption", "Drag-and-drop GUI"] }
];
