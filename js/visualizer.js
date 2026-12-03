/* Blueprint visualizer: reads code (Python, JavaScript, Java, C#, C++, Go, Rust) with
   lightweight heuristics and turns it into components with real-world parallels. */
(function () {
"use strict";

/* ---------- Kinds: every component type and its real-world parallel ---------- */
const K = {
  import:   { z: "supply", g: "toolbox",  l: "Toolbox (import)", t: "Borrowing a toolbox", d: "Brings in ready-made tools someone else built, so you don't have to forge your own hammer.", c: "modules" },
  const:    { z: "supply", g: "lock",     l: "Sealed box (constant)", t: "A box sealed at the factory", d: "Everyone can read the label and contents, nobody can swap them. Settings and limits live here.", c: "constants" },
  global:   { z: "supply", g: "box",      l: "Hallway storage box (global variable)", t: "A box in the shared hallway", d: "Every room can reach it. Convenient, but anyone can rearrange it, so keep few of these.", c: "scope" },
  class:    { z: "work",   g: "blueprint",l: "Blueprint (class / struct)", t: "An architect's blueprint", d: "Describes what every object built from it will contain (fields) and what it can do (methods). Each object is its own house built from this plan.", c: "classes" },
  iface:    { z: "work",   g: "pipe",     l: "Socket standard (interface / trait)", t: "A standard wall socket", d: "A contract: any part with the right plug shape works here, whatever it is inside.", c: "interfaces" },
  enum:     { z: "work",   g: "drawers",  l: "Fixed menu of options (enum)", t: "A traffic light's colours", d: "Lists every allowed state so nothing unexpected can sneak in.", c: "enums" },
  function: { z: "work",   g: "machine",  l: "Machine (function)", t: "A machine on the factory floor", d: "Raw materials go into its input chute (parameters), it does one job, and a product comes out (return value).", c: "functions" },
  method:   { z: "work",   g: "gear",     l: "Built-in tool (method)", t: "A tool bolted into each house", d: "A machine that belongs to the blueprint and works on that object's own drawers (fields).", c: "classes" },
  ctor:     { z: "work",   g: "house",    l: "Assembly crew (constructor)", t: "The crew that builds a new house", d: "Runs once when a new object is created and puts its starting furniture in place.", c: "classes" },
  handler:  { z: "work",   g: "bell",     l: "Doorbell responder (event handler)", t: "Someone waiting for the doorbell", d: "Sits idle until its event rings (a click, a message, a connection), then springs into action.", c: "events" },
  main:     { z: "work",   g: "counter",  l: "Front desk (main program)", t: "The front desk that opens the shop", d: "Where the day starts: it sets things up and calls the machines in order.", c: "program" },
  /* parts that live inside machines */
  var:      { p: 1, g: "box",     l: "Storage box (variable)", t: "A labelled box on the workbench", d: "Holds a value this machine needs while it works. It disappears when the machine finishes.", c: "variables" },
  field:    { p: 1, g: "drawers", l: "Object drawer (field)", t: "A drawer in every house", d: "Each object built from the blueprint gets its own drawer with its own contents.", c: "classes" },
  loop:     { p: 1, g: "loop",    l: "Conveyor belt (loop)", t: "A conveyor belt", d: "Brings items to the worker one at a time, or keeps running until a stop signal.", c: "loops" },
  cond:     { p: 1, g: "fork",    l: "Fork in the road (decision)", t: "A signposted fork in the road", d: "Checks a condition and sends the work down exactly one path.", c: "conditionals" },
  try:      { p: 1, g: "net",     l: "Safety net (try / catch)", t: "A circus safety net", d: "If the risky move fails, the net catches the error so the whole show doesn't stop.", c: "exceptions" },
  errcheck: { p: 1, g: "shield",  l: "Inspection checkpoint (error check)", t: "A quality inspector on the line", d: "Checks every result for a problem and stops bad items from moving on.", c: "exceptions" },
  throw:    { p: 1, g: "bug",     l: "Alarm (raise / throw)", t: "Pulling the alarm", d: "Stops normal work and signals that something went wrong, for the nearest safety net to handle.", c: "exceptions" },
  ret:      { p: 1, g: "mail",    l: "Output chute (return)", t: "The machine's output chute", d: "Hands the finished product back to whoever started the machine.", c: "functions" },
  recurse:  { p: 1, g: "layers",  l: "Nesting doll (recursion)", t: "Russian nesting dolls", d: "The machine starts a smaller copy of itself to solve a smaller piece of the problem.", c: "recursion" },
  await:    { p: 1, g: "pager",   l: "Waiting on a pager (await)", t: "A restaurant pager", d: "Pauses this machine until slow work finishes, while the rest of the program keeps serving others.", c: "async-await" },
  /* outside-world stations */
  http:     { z: "world", g: "waiter",   l: "Waiter to another kitchen (HTTP request)", t: "A waiter taking your order to another kitchen", d: "Sends a request to another computer's API and brings back the response.", c: "http-client" },
  server:   { z: "world", g: "counter",  l: "Service window (web server / routes)", t: "A restaurant's service window", d: "Listens on a port and hands each incoming order to the right cook (route handler).", c: "rest-api" },
  ws:       { z: "world", g: "phone",    l: "Open phone line (WebSocket)", t: "A phone call that stays open", d: "Either side can speak at any moment: perfect for chat and live updates.", c: "websockets" },
  socket:   { z: "world", g: "pipe",     l: "Private pipe (TCP socket)", t: "A sealed pipe between two buildings", d: "A raw byte stream between two programs over the network.", c: "sockets" },
  db:       { z: "world", g: "database", l: "Warehouse and clerk (database)", t: "A warehouse with a clerk", d: "Stores records durably; you hand the clerk precise request slips (queries).", c: "databases" },
  file:     { z: "world", g: "file",     l: "Filing cabinet (files and folders)", t: "A filing cabinet", d: "Open a drawer, read or write pages, close it. Data survives after the program ends.", c: "files" },
  hash:     { z: "world", g: "print",    l: "Fingerprint scanner (hashing)", t: "A fingerprint scanner", d: "Produces a unique fingerprint of data to check integrity or match known items.", c: "hashing" },
  crypt:    { z: "world", g: "lock",     l: "Lockbox (encryption)", t: "A lockbox with a key", d: "Locks data so only someone with the key can read it, and shows if anyone tampered with it.", c: "symmetric-encryption" },
  kdf:      { z: "world", g: "key",      l: "Key-cutting machine (password hashing / KDF)", t: "A slow key-cutting machine", d: "Turns a password plus salt into a strong key or a safe stored hash, deliberately slowly.", c: "password-hashing" },
  auth:     { z: "world", g: "shield",   l: "Security desk (authentication)", t: "A security desk checking badges", d: "Checks who someone is (tokens, sessions) before letting them in.", c: "auth-tokens" },
  ui:       { z: "world", g: "window",   l: "Shop front (user interface)", t: "A shop front", d: "Windows, buttons and text the user sees and touches.", c: "gui" },
  gfx:      { z: "world", g: "paint",    l: "Canvas and paint (graphics)", t: "A painter's canvas", d: "Draws shapes, text and images at x/y coordinates, often many times per second.", c: "canvas" },
  events:   { z: "world", g: "bell",     l: "Doorbell panel (event system)", t: "A panel of doorbells", d: "Where handlers register to be called when clicks, keys or messages arrive.", c: "events" },
  out:      { z: "world", g: "speaker",  l: "Loudspeaker (console output)", t: "A loudspeaker", d: "Announces text to whoever is watching the console.", c: "input-output" },
  in:       { z: "world", g: "door",     l: "Intake slot (user input)", t: "An intake slot in the door", d: "Waits for the user to type something in.", c: "input-output" },
  cli:      { z: "world", g: "terminal", l: "Order slip (command-line arguments)", t: "Instructions stapled to the job", d: "Options given when the program is started.", c: "cli-args" },
  env:      { z: "world", g: "gear",     l: "Settings dial (config / environment)", t: "The dials on an appliance", d: "Configuration and secrets supplied from outside the code.", c: "env-vars" },
  log:      { z: "world", g: "book",     l: "Logbook (logging)", t: "A ship's logbook", d: "Records what happened and when, for later investigation.", c: "logging" },
  time:     { z: "world", g: "clock",    l: "Clock and timer (time)", t: "A clock and an alarm", d: "Reads the time, waits, or schedules work for later.", c: "timers" },
  random:   { z: "world", g: "dice",     l: "Dice / shuffler (randomness)", t: "Dice or a casino shuffler", d: "Produces unpredictable values: games use dice, security needs the sealed shuffler.", c: "randomness" },
  json:     { z: "world", g: "mail",     l: "Flat-pack box (JSON / serialization)", t: "Flat-pack furniture", d: "Packs objects into labelled text for shipping or storage, and unpacks them again.", c: "json" },
  threads:  { z: "world", g: "team",     l: "Extra workers (threads / parallelism)", t: "Hiring more workers", d: "Runs several jobs at the same time on different CPU cores.", c: "threads" },
  regex:    { z: "world", g: "sieve",    l: "Stencil (regular expression)", t: "A stencil or sieve", d: "Finds text that matches a pattern.", c: "regex" },
  proc:     { z: "world", g: "truck",    l: "Contractor (running another program)", t: "Hiring a contractor", d: "Starts another program, gives it instructions and reads its report.", c: "processes" },
  tls:      { z: "world", g: "shield",   l: "Armoured courier (TLS)", t: "An armoured courier with ID", d: "Verifies the other side's identity and encrypts everything in transit.", c: "tls" }
};

/* Station detectors: kind -> regex, tested on each code line */
const STATIONS = [
  ["server", /\b(app|router)\.(get|post|put|delete|patch|route|use|listen)\s*\(|@app\.(get|post|put|delete|route)|HandleFunc|ListenAndServe|Map(Get|Post|Put|Delete)\b|@(Get|Post|Put|Delete|Request)Mapping|createServer\(|Router::new|axum::serve|http\.Handle\b/],
  ["ws", /WebSocket|websockets\.|SignalR|\.Upgrade\(|ws:\/\//],
  ["http", /\bfetch\s*\(|requests\.(get|post|put|patch|delete)\b|httpx\.|axios|\bHttpClient\b|http\.(Get|Post)\(|reqwest::|urllib\.request|cpr::|GetFromJsonAsync|PostAsJsonAsync|\.sendAsync\(|client\.Do\(/],
  ["socket", /\bsocket\.(socket|create_connection|create_server)\b|\bsocket\.socket\b|net\.(Dial|Listen|DialTimeout)\(|TcpListener|TcpStream|ServerSocket|connect_ex|net\.createServer|\bwith socket\.socket\(/],
  ["db", /sqlite|\bsql\.Open\b|\bdb\.(prepare|query|exec|Query|Exec|QueryRow)\b|\bSELECT\b|\bINSERT\s+INTO\b|\bUPDATE\s+\w+\s+SET\b|CREATE TABLE|\bcursor\(|DriverManager|DbContext|prisma\.|mongo|rusqlite|sqlx::/],
  ["file", /readFile|writeFile|createReadStream|\bfs\.\w|fs::(read|write|create)|File\.(Read|Write|Exists|Open|Create|Append)|os\.(Open|Create|ReadFile|WriteFile|walk|makedirs|replace|remove|listdir|MkdirAll|OpenRoot)\b|os\.path\.|shutil\.|\bFiles\.|ifstream|ofstream|std::filesystem|pathlib|Path\(|filepath\.|ReadAllText|WriteAllText/],
  ["hash", /hashlib|\bsha256\b|sha2::|Sha256|SHA256|MessageDigest|createHash|\bmd5\b|\bhmac\b|blake[23]/i],
  ["kdf", /argon2|bcrypt|\bscrypt\b|pbkdf2|hash_password|PasswordHasher|derive_key|hash_secret/i],
  ["crypt", /AESGCM|Aes256Gcm|AesGcm|\bCipher\b|cipher\.(encrypt|decrypt|Seal|Open)|Fernet|crypto_box|nacl\.|subtle\.(encrypt|decrypt)|\.encrypt\(|\.decrypt\(/],
  ["auth", /\bjwt\b|jose|jwtVerify|Bearer|authenticate\(|\blogin\b|OAuth|RequireAuthorization/i],
  ["tls", /\bssl\.|\btls\.(Dial|Config|connect)|SslStream|rustls|create_default_context|getpeercert/],
  ["ui", /\btk\.(Tk|Button|Label|Entry|Frame|StringVar|Canvas)|tkinter|document\.|querySelector|getElementById|innerHTML|\.textContent|\bMessageBox\b|\bForm\b|\bListBox\b|\bTextBox\b|\bButton\b\s*(\(|\{)|JFrame|JavaFX|QPushButton|QWidget|widget\.New|egui::|useState|Controls\.(Add|AddRange)|\.Text\s*=/],
  ["gfx", /getContext|fillRect|fillText|pygame|draw_rectangle|Graphics2D|DrawRectangle|requestAnimationFrame|clearRect|strokeRect|drawImage/],
  ["events", /addEventListener|\.on\(\s*["']|\.bind\(\s*["']<|\.Click\s*\+=|\+=\s*On[A-Z]\w*|setOnAction|QObject::connect|\bonclick\b|\.onmessage\b|command\s*=\s*lambda/],
  ["out", /\bprint\s*\(|console\.(log|error|warn|info)|System\.out\.|Console\.Write|fmt\.Print|println!|eprintln!|std::cout|std::cerr|\bprintf\(/],
  ["in", /\binput\s*\(|readline|new Scanner\(|Console\.ReadLine|os\.Stdin|\bstdin\b|prompt_password|getpass/],
  ["cli", /argparse|sys\.argv|process\.argv|parseArgs|clap::|Parser::parse|Cli::parse|flag\.(String|Bool|Int|Parse)\b|std::env::args|\bargs\[\d\]/],
  ["env", /os\.environ|getenv|process\.env|Environment\.GetEnvironmentVariable|std::env::var|dotenv|Configuration\[/],
  ["log", /\blogging\.|\blogger\.|\blog\.(Println|Printf|Fatal|Print|info|error|warn)\b|\bslog\.|tracing::|spdlog|ILogger/],
  ["time", /time\.sleep|setTimeout|setInterval|sleep_for|Thread\.sleep|time\.Sleep|Task\.Delay|\bdatetime\b|Date\.now|new Date\(|performance\.now|Instant::now|time\.time\(\)|time\.monotonic|time\.Now/],
  ["random", /\brandom\.|Math\.random|\bsecrets\.|randint|OsRng|rand::|RandomNumberGenerator|SecureRandom|getRandomValues|os\.urandom|fill_bytes|crypto\.randomUUID/],
  ["json", /\bjson\.|JSON\.(parse|stringify)|JsonSerializer|serde_json|ObjectMapper|json\.(Marshal|Unmarshal|NewDecoder|NewEncoder)|\.json\(\)/],
  ["threads", /ThreadPoolExecutor|ProcessPoolExecutor|\bthreading\.|\bgo func\b|std::thread|thread::spawn|Parallel\.|Executors\.|sync\.WaitGroup|rayon|new Worker\(|\bsynchronized\b|Task\.Run/],
  ["regex", /\bre\.(compile|match|search|findall|sub|fullmatch)\b|new RegExp|regexp\.|\bRegex\b|std::regex|\.test\(/],
  ["proc", /subprocess\.|child_process|execFile|ProcessBuilder|Process\.Start|exec\.Command|process::Command/]
];

const KEYWORDS = new Set("if for while switch catch return new using lock foreach sizeof else base this super nameof typeof do try finally throw await async match when yield case default in of is as var let const function def class struct fn func impl and or not elif except with lambda print".split(" "));

/* ---------- Language detection ---------- */
const LANG_HINTS = {
  py: [/^\s*def \w+\(/m, /^\s*(from [\w.]+ )?import \w+/m, /^\s*(if|for|while|elif|else|try|except|class)\b.*:\s*$/m, /\bself\b/, /print\(/, /__name__/],
  js: [/\b(const|let)\s+\w+\s*=/, /=>/, /\bfunction\b/, /console\.log/, /document\./, /\bimport .* from ["']/, /===/],
  java: [/public\s+(static\s+)?(class|void)/, /System\.out/, /import java\./, /\bString\[\] args/, /@Override/, /\bextends\b/],
  cs: [/^\s*using System/m, /Console\.Write/, /\bnamespace\s/, /\bpublic\s+(record|partial)\b/, /\bvar\s+\w+\s*=\s*new\b/, /\{ get;/, /\$"/],
  cpp: [/#include/, /std::/, /int main\(/, /->\w+\(/, /::\w+\(/, /template\s*</],
  go: [/^package \w+/m, /\bfunc \w*\(?/, /:=/, /\bfmt\./, /\bnil\b/, /^\s*import \(/m],
  rust: [/\bfn \w+/, /\blet mut\b/, /println!/, /^\s*use \w+::/m, /\bimpl\b/, /->\s*Result</, /&mut\b/]
};
function detectLang(code) {
  let best = "py", top = -1;
  for (const [id, hints] of Object.entries(LANG_HINTS)) {
    const s = hints.reduce((n, re) => n + (re.test(code) ? 1 : 0), 0);
    if (s > top) { top = s; best = id; }
  }
  return best;
}

/* ---------- Helpers ---------- */
function stripStrings(line) {
  return line.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g, '""');
}
function stripComment(line, lang) {
  const i = lang === "py" ? line.indexOf("#") : line.indexOf("//");
  return i >= 0 ? line.slice(0, i) : line;
}
function isCommentLine(raw, lang) {
  const t = raw.trim();
  if (!t) return true;
  if (lang === "py") return t.startsWith("#");
  return t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") || t.startsWith("#[") || t.startsWith("[") && t.endsWith("]") && lang === "cs";
}
const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const params = (p) => (p || "").replace(/\s+/g, " ").trim();

/* ---------- Parser ---------- */
function parse(code, langIn) {
  const lang = langIn && langIn !== "auto" ? langIn : detectLang(code);
  const lines = code.replace(/\r\n?/g, "\n").split("\n");
  const comps = [], edges = [];
  const byName = new Map();        // callable name -> comp
  const classByName = new Map();
  let nid = 0;
  const add = (kind, name, line, parent, extra) => {
    const c = Object.assign({ id: "c" + (nid++), kind, name, line, end: line, parent: parent ? parent.id : null }, extra || {});
    comps.push(c);
    return c;
  };
  const partSeen = new Map();       // dedupe certain parts per parent
  const addPart = (kind, name, line, parent, detail) => {
    const key = parent.id + "|" + kind + "|" + (kind === "var" || kind === "field" ? name : (kind === "ret" || kind === "errcheck" || kind === "await" || kind === "recurse" ? "" : line));
    if (partSeen.has(key)) { const p = partSeen.get(key); p.count = (p.count || 1) + 1; return p; }
    const p = add(kind, name, line, parent, { detail });
    partSeen.set(key, p);
    return p;
  };
  const stationOf = new Map();
  const edgeSeen = new Set();
  const addEdge = (from, to, line, type) => {
    if (!from || !to || from.id === to.id) return;
    const key = from.id + ">" + to.id;
    if (edgeSeen.has(key)) return;
    edgeSeen.add(key);
    edges.push({ from: from.id, to: to.id, line, type });
  };
  let main = null;
  const getMain = (line) => { if (!main) main = add("main", "main program", line, null); return main; };

  /* scope stacks */
  const stack = [];                 // {comp, depth|indent, kind}
  let depth = 0, pending = null, inImportBlock = false;
  const innermost = () => (stack.length ? stack[stack.length - 1].comp : null);
  const workOwner = () => {
    for (let i = stack.length - 1; i >= 0; i--) {
      const k = stack[i].comp.kind;
      if (k === "function" || k === "method" || k === "ctor" || k === "handler") return stack[i].comp;
    }
    return null;
  };
  const classOwner = () => {
    for (let i = stack.length - 1; i >= 0; i--) if (["class", "iface", "enum"].includes(stack[i].comp.kind)) return stack[i].comp;
    return null;
  };
  const defined = new Set();         // line numbers that are definitions

  const pushPy = (comp, indent) => stack.push({ comp, indent });

  let pyCont = 0, inDoc = false;
  for (let i = 0; i < lines.length; i++) {
    const ln = i + 1;
    const raw = lines[i];
    if (lang === "py") {
      const q = (raw.match(/"""|'''/g) || []).length;
      if (inDoc) { if (q % 2) inDoc = false; continue; }
      if (q % 2) { inDoc = true; continue; }
    }
    if (isCommentLine(raw, lang)) continue;
    const clean = stripComment(stripStrings(raw), lang);
    const t = clean.trim();
    if (!t) continue;
    const cont = lang === "py" && pyCont > 0;
    let justDefined = null;
    if (lang === "py") pyCont = Math.max(0, pyCont + (clean.match(/[(\[{]/g) || []).length - (clean.match(/[)\]}]/g) || []).length);

    /* python indentation scopes */
    if (lang === "py" && !cont) {
      const indent = raw.match(/^\s*/)[0].replace(/\t/g, "    ").length;
      while (stack.length && indent <= stack[stack.length - 1].indent) {
        const s = stack.pop(); s.comp.end = Math.max(s.comp.end, prevCodeLine(lines, i));
      }
      let m;
      if ((m = raw.match(/^(\s*)class\s+(\w+)/))) {
        const c = add("class", m[2], ln, innermost());
        classByName.set(m[2], c); defined.add(ln); pushPy(c, indent); justDefined = c;
      }
      if ((m = raw.match(/^(\s*)(async\s+)?def\s+(\w+)\s*\(([^)]*)\)?/))) {
        const owner = innermost();
        const isMethod = owner && owner.kind === "class";
        const kind = isMethod ? (m[3] === "__init__" ? "ctor" : "method") : "function";
        const c = add(kind, m[3], ln, owner, { sig: params(m[4]).replace(/^self,?\s*/, ""), async: !!m[2] });
        if (!byName.has(m[3])) byName.set(m[3], c);
        defined.add(ln); pushPy(c, indent); justDefined = c;
      }
    }

    /* imports */
    const imp = matchImport(raw, lang, inImportBlock);
    if (imp) {
      if (imp === "BLOCK_START") { inImportBlock = true; continue; }
      if (imp === "BLOCK_END") { inImportBlock = false; continue; }
      for (const name of imp) add("import", name, ln, null);
      continue;
    }
    if (inImportBlock && /^\s*\)/.test(raw)) { inImportBlock = false; continue; }

    /* brace-language definitions */
    if (lang !== "py") {
      const def = matchDef(raw, clean, lang, innermost(), classByName);
      if (def) {
        let comp = def.reuse || null;
        if (!comp) {
          comp = add(def.kind, def.name, ln, def.parent, { sig: def.sig, async: def.async });
          if (def.kind === "class" || def.kind === "iface" || def.kind === "enum") classByName.set(def.name, comp);
          else if (!byName.has(def.name) && def.kind !== "handler") byName.set(def.name, comp);
        }
        defined.add(ln);
        pending = comp;
        justDefined = comp;
        if (def.kind === "handler" && !def.parent) addEdge(getMain(ln), comp, ln, "registers");
      }
    }

    /* contents: constants, variables, parts */
    const owner = workOwner();
    const cls = classOwner();
    const inner = innermost();
    const directClass = inner && ["class", "iface", "enum"].includes(inner.kind) ? inner : null;

    if (directClass && !owner && !defined.has(ln)) {
      let fm = null;
      if (lang === "go") fm = clean.match(/^\s*([A-Za-z_]\w*)\s+[\w*\[\].]/);
      else if (lang === "rust" && directClass.kind === "enum") fm = clean.match(/^\s*([A-Z]\w*)\b/);
      else if (lang === "rust") fm = clean.match(/^\s*(?:pub\s+)?([a-z_]\w*)\s*:/);
      else if (directClass.kind === "enum") fm = clean.match(/^\s*([A-Z]\w*)\s*[,(;{=]?/);
      else if (lang === "cs") fm = clean.match(/^\s*(?:(?:public|private|protected|internal|static|virtual|override|required)\s+)*[\w<>\[\]?,. ]+\s+([A-Z]\w*)\s*\{\s*(get|set|init)/);
      if (fm && !KEYWORDS.has(fm[1])) { addPart("field", fm[1], ln, directClass, t); defined.add(ln); }
    }

    if (!defined.has(ln) && !cont) {
      // constants
      const cst = matchConst(raw, clean, lang);
      if (cst && !owner) {
        if (directClass) addPart("field", cst, ln, directClass, t);
        else add("const", cst, ln, null, { detail: t });
      } else {
        // fields via self./this.
        const fms = [...clean.matchAll(/(?:^|[;\s{])(?:self|this)\.(#?\w+)\s*=(?!=)/g)];
        if (fms.length && cls) fms.forEach(f => addPart("field", f[1], ln, cls, t));
        else {
          const vars = matchVars(raw, clean, lang);
          if (vars.length) {
            for (const v of vars) {
              if (byName.has(v) && byName.get(v).line === ln) continue;
              if (owner) addPart("var", v, ln, owner, t);
              else if (directClass) addPart("field", v, ln, directClass, t);
              else if (!stack.length) add("global", v, ln, null, { detail: t });
            }
          }
        }
      }
    }

    /* control-flow parts */
    const flowTarget = owner || (!stack.length ? "main" : null);
    const flow = matchFlow(raw, clean, lang);
    if (flow.length && flowTarget && !defined.has(ln)) {
      const h = flowTarget === "main" ? getMain(ln) : flowTarget;
      for (const f of flow) addPart(f.kind, f.name, ln, h, t);
    }

    /* outside-world stations */
    if (!/^\s*(import|from|using|#include|use|package)\b/.test(raw)) {
      for (const [kind, re] of STATIONS) {
        if (re.test(raw) || (kind === "file" && lang === "py" && /\bopen\s*\(/.test(raw))) {
          let st = stationOf.get(kind);
          if (!st) { st = add(kind, K[kind].l.split(" (")[0], ln, null, { uses: [] }); stationOf.set(kind, st); }
          st.uses.push(ln);
          const from = justDefined || owner || (stack.length && cls ? cls : getMain(ln));
          addEdge(from, st, ln, "uses");
        }
      }
    }

    /* braces */
    if (lang !== "py") {
      let opened = false;
      for (const ch of clean) {
        if (ch === "{") {
          depth++;
          if (pending && !opened) { stack.push({ comp: pending, depth }); pending = null; opened = true; }
        } else if (ch === "}") {
          if (stack.length && stack[stack.length - 1].depth === depth) {
            const s = stack.pop(); s.comp.end = ln;
          }
          depth = Math.max(0, depth - 1);
        }
      }
      if (pending && /;\s*$/.test(t)) { pending.end = ln; pending = null; }
    }
  }
  while (stack.length) { const s = stack.pop(); s.comp.end = Math.max(s.comp.end, lines.length); }

  /* second pass: calls and object construction */
  const callables = comps.filter(c => ["function", "method"].includes(c.kind) && c.name.length > 1);
  const classes = comps.filter(c => c.kind === "class");
  const scopeAt = (ln) => {
    let best = null;
    for (const c of comps) {
      if (!["function", "method", "ctor", "handler"].includes(c.kind)) continue;
      if (c.line <= ln && c.end >= ln && (!best || c.line >= best.line)) best = c;
    }
    return best;
  };
  const classAt = (ln) => {
    let best = null;
    for (const c of classes) if (c.line <= ln && c.end >= ln && (!best || c.line >= best.line)) best = c;
    return best;
  };
  for (let i = 0; i < lines.length; i++) {
    const ln = i + 1;
    if (defined.has(ln) || isCommentLine(lines[i], lang) || /^\s*package\b/.test(lines[i])) continue;
    const clean = stripComment(stripStrings(lines[i]), lang);
    for (const f of callables) {
      if (f.line === ln || (f.name === "main" && lang !== "py")) continue;
      const re = new RegExp((f.kind === "function" ? "(^|[^\\w$#.])" : "(^|[^\\w$#])") + escapeRe(f.name) + "\\b(?!\\s*[=:](?!=))");
      if (!re.test(clean)) continue;
      if (lang === "py" && new RegExp("def\\s+" + escapeRe(f.name) + "\\b").test(clean)) continue;
      const from = scopeAt(ln) || (classAt(ln) && !scopeAt(ln) ? classAt(ln) : null) || getMain(ln);
      if (from.id === f.id) {
        if (/requestAnimationFrame|setTimeout|setInterval|\.after\(/.test(clean)) addPart("loop", "schedules the next frame", ln, f, clean.trim());
        else addPart("recurse", f.name, ln, f, clean.trim());
        continue;
      }
      if (isAncestor(comps, f, from)) continue;
      addEdge(from, f, ln, "calls");
    }
    for (const c of classes) {
      if (c.line === ln) continue;
      const re = new RegExp("(\\bnew\\s+" + escapeRe(c.name) + "\\s*[(<{]|(^|[^\\w.])" + escapeRe(c.name) + "\\s*[({](?!\\s*\\}?\\s*$)|&" + escapeRe(c.name) + "\\{|" + escapeRe(c.name) + "::new\\b)");
      if (!re.test(clean)) continue;
      const from = scopeAt(ln) || getMain(ln);
      if (isAncestor(comps, c, from)) continue;
      addEdge(from, c, ln, "builds");
    }
  }

  return { lang, lines, comps, edges, main };
}

function prevCodeLine(lines, i) {
  for (let j = i - 1; j >= 0; j--) if (lines[j].trim()) return j + 1;
  return i;
}
function isAncestor(comps, anc, node) {
  let cur = node;
  const map = new Map(comps.map(c => [c.id, c]));
  while (cur && cur.parent) { if (cur.parent === anc.id) return true; cur = map.get(cur.parent); }
  return false;
}
function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function matchImport(raw, lang, inBlock) {
  let m;
  switch (lang) {
    case "py":
      if ((m = raw.match(/^\s*import\s+([\w., ]+)/))) return m[1].split(",").map(s => s.trim().split(" ")[0]).filter(Boolean);
      if ((m = raw.match(/^\s*from\s+([\w.]+)\s+import\s+/))) return [m[1]];
      return null;
    case "js":
      if ((m = raw.match(/^\s*import\s+.*?from\s+["']([^"']+)["']/)) || (m = raw.match(/^\s*import\s+["']([^"']+)["']/))) return [m[1]];
      if ((m = raw.match(/^\s*(?:const|let|var)\s+.+?=\s*require\(\s*["']([^"']+)["']\s*\)/))) return [m[1]];
      return null;
    case "java":
      if ((m = raw.match(/^\s*import\s+(?:static\s+)?([\w.]+(?:\.\*)?)\s*;/))) return [m[1]];
      return null;
    case "cs":
      if ((m = raw.match(/^\s*using\s+(?:static\s+)?([\w.]+)\s*;/))) return [m[1]];
      return null;
    case "cpp":
      if ((m = raw.match(/^\s*#\s*include\s*[<"]([^>"]+)[>"]/))) return [m[1]];
      return null;
    case "go":
      if (/^\s*import\s*\(\s*$/.test(raw)) return "BLOCK_START";
      if (inBlock && /^\s*\)\s*$/.test(raw)) return "BLOCK_END";
      if (inBlock && (m = raw.match(/^\s*(?:[\w.]+\s+)?"([^"]+)"/))) return [m[1]];
      if ((m = raw.match(/^\s*import\s+(?:\w+\s+)?"([^"]+)"/))) return [m[1]];
      return null;
    case "rust":
      if ((m = raw.match(/^\s*(?:pub\s+)?use\s+([\w:]+)/))) return [m[1].replace(/::$/, "")];
      if ((m = raw.match(/^\s*extern\s+crate\s+(\w+)/))) return [m[1]];
      return null;
  }
  return null;
}

function matchDef(raw, clean, lang, inner, classByName) {
  let m;
  const parentKind = inner ? inner.kind : null;
  const inClass = parentKind === "class" || parentKind === "iface" || parentKind === "enum";
  if (lang === "js") {
    if ((m = clean.match(/^\s*(?:export\s+)?(?:default\s+)?class\s+(\w+)/))) return { kind: "class", name: m[1], parent: inner };
    if ((m = clean.match(/^\s*(?:export\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(([^)]*)\)?/))) return { kind: "function", name: m[1], sig: params(m[2]), parent: inner, async: /async/.test(clean) };
    if ((m = clean.match(/^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(async\s+)?(?:function\b[^(]*\(([^)]*)\)|\(([^)]*)\)\s*=>|([A-Za-z_$][\w$]*)\s*=>)/))) return { kind: "function", name: m[1], sig: params(m[3] || m[4] || m[5]), parent: inner, async: !!m[2] };
    if (inClass && (m = clean.match(/^\s*(?:static\s+)?(?:async\s+)?(?:get\s+|set\s+)?(#?[A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/)) && !KEYWORDS.has(m[1])) return { kind: m[1] === "constructor" ? "ctor" : "method", name: m[1], sig: params(m[2]), parent: inner, async: /async/.test(clean) };
    if ((m = raw.match(/(?:([\w$.]+)\.)?(on|once|addEventListener)\(\s*["'`]([\w:-]+)["'`]\s*,\s*(?:async\s*)?(?:\(([^)]*)\)|([\w$]+)|function\s*\w*\s*\(([^)]*)\))\s*(?:=>)?\s*\{/)) && (m[1] || m[2] === "addEventListener")) {
      return { kind: "handler", name: (m[1] ? m[1].split(".").pop() + " " : "") + "on “" + m[3] + "”", sig: params(m[4] || m[5] || m[6]), parent: inner, parentComp: inner };
    }
    return null;
  }
  if (lang === "go") {
    if ((m = clean.match(/^\s*type\s+(\w+)\s+(struct|interface)\b/))) return { kind: m[2] === "interface" ? "iface" : "class", name: m[1], parent: null };
    if ((m = clean.match(/^\s*func\s+(?:\(\s*\w*\s*\*?(\w+)(?:\[[^\]]*\])?\s*\)\s*)?([A-Za-z_]\w*)\s*(?:\[[^\]]*\])?\s*\(([^)]*)\)?/))) {
      const recv = m[1] ? classByName.get(m[1]) : null;
      return { kind: recv ? "method" : "function", name: m[2], sig: params(m[3]), parent: recv || null };
    }
    return null;
  }
  if (lang === "rust") {
    if ((m = clean.match(/^\s*(?:pub(?:\([^)]*\))?\s+)?(struct|enum|trait)\s+(\w+)/))) return { kind: m[1] === "trait" ? "iface" : m[1] === "enum" ? "enum" : "class", name: m[2], parent: null };
    if ((m = clean.match(/^\s*impl(?:\s*<[^>]*>)?\s+(?:([\w:]+)(?:<[^>]*>)?\s+for\s+)?(\w+)/))) {
      const existing = classByName.get(m[2]);
      if (existing) return { reuse: existing, kind: "class", name: m[2] };
      return { kind: "class", name: m[2], parent: null };
    }
    if ((m = clean.match(/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?(?:const\s+)?(?:unsafe\s+)?fn\s+(\w+)\s*(?:<[^>]*>)?\s*\(([^)]*)\)?/))) return { kind: inClass ? "method" : "function", name: m[1], sig: params(m[2]).replace(/&?(mut\s+)?self,?\s*/, ""), parent: inner, async: /async/.test(clean) };
    return null;
  }
  /* java, cs, cpp */
  if ((m = clean.match(/^\s*(?:(?:public|private|protected|internal|static|final|abstract|sealed|partial|readonly|export)\s+)*(class|struct|interface|record|enum)\s+(\w+)/))) {
    const kind = m[1] === "interface" ? "iface" : m[1] === "enum" ? "enum" : "class";
    return { kind, name: m[2], parent: inClass ? inner : null };
  }
  if (/;\s*$/.test(clean) && !/=>/.test(clean)) return null;
  if ((m = clean.match(/^\s*(?:(?:public|private|protected|internal|static|final|abstract|virtual|override|async|synchronized|inline|explicit|constexpr|sealed|partial|unsafe|extern|default)\s+)*(?:([\w<>\[\],.?:*&]+(?:\s*<[^()]*>)?)\s+)?([A-Za-z_~]\w*)\s*\(([^;]*?)\)\s*(?:const\s*)?(?:noexcept\s*)?(?:throws\s+[\w.,\s]+)?\s*(\{.*|=>.*|:.*)?$/))) {
    const name = m[2], retType = m[1];
    if (KEYWORDS.has(name) || (retType && KEYWORDS.has(retType)) || /^(else|return|new|throw|await)$/.test(retType || "")) return null;
    const isCtor = !!(inClass && inner && name === inner.name);
    if (!retType && !isCtor && lang !== "cpp") return null;
    if (/^\s*[\w.]+\s*\(/.test(clean) && !retType && !isCtor) return null;
    return { kind: isCtor ? "ctor" : inClass ? "method" : "function", name, sig: params(m[3]), parent: inClass ? inner : (inner || null), async: /\basync\b/.test(clean) };
  }
  return null;
}

function matchConst(raw, clean, lang) {
  let m;
  switch (lang) {
    case "py": return (m = raw.match(/^\s*([A-Z][A-Z0-9_]+)\s*(?::\s*[\w\[\]]+)?\s*=(?!=)/)) ? m[1] : null;
    case "js": return (m = clean.match(/^\s*(?:export\s+)?const\s+([A-Z][A-Z0-9_]+)\s*=/)) ? m[1] : null;
    case "java": case "cs": return (m = clean.match(/\b(?:static\s+final|final\s+static|const)\b[^=;(]*?\b([A-Za-z_]\w*)\s*=/)) ? m[1] : null;
    case "cpp": return (m = clean.match(/\b(?:constexpr|const)\b[^=;(]*?\b([A-Za-z_]\w*)\s*=/)) && /^\s*(?:static\s+)?(?:constexpr|const)\b/.test(clean) ? m[1] : null;
    case "go": return (m = clean.match(/^\s*const\s+(\w+)/)) ? m[1] : null;
    case "rust": return (m = clean.match(/^\s*(?:pub\s+)?(?:const|static)\s+(\w+)\s*:/)) ? m[1] : null;
  }
  return null;
}

function idents(s) { return (s.match(/[A-Za-z_$][\w$]*/g) || []).filter(n => !KEYWORDS.has(n) && n !== "_" && n !== "mut"); }

function matchVars(raw, clean, lang) {
  let m;
  switch (lang) {
    case "py":
      if (/^\s*(for|while|if|elif|with|return|def|class|lambda|assert|print)\b/.test(raw)) return [];
      if ((m = clean.match(/^\s*([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*(?::\s*[^=]+)?\s*(?:[+\-*/%]|\/\/)?=(?!=)/))) return idents(m[1]);
      return [];
    case "js":
      if ((m = clean.match(/\b(?:const|let|var)\s+([^=;]+?)\s*(?:=|;|$)/))) {
        const s = m[1].trim();
        if (/^[\[{]/.test(s)) return idents(s);
        return s.split(",").map(x => (x.trim().match(/^[A-Za-z_$][\w$]*/) || [""])[0]).filter(Boolean);
      }
      return [];
    case "go":
      if ((m = clean.match(/^\s*([\w, ]+?)\s*:=/))) return idents(m[1]);
      if ((m = clean.match(/^\s*var\s+(\w+)/))) return [m[1]];
      return [];
    case "rust":
      if (/\b(if|while)\s+let\b/.test(clean)) return [];
      if ((m = clean.match(/\blet\s+(?:mut\s+)?(\([^)]*\)|\w+)/))) return idents(m[1]);
      return [];
    default:
      if ((m = clean.match(/^\s*(?:(?:final|const|static|readonly|private|public|protected|internal|volatile)\s+)*(?:[A-Z]\w*(?:<[^=;()]*>)?(?:\[\])?\??|int|long|double|float|bool|boolean|char|byte|short|string|var|auto|decimal|unsigned\s+\w+|std::[\w:]+(?:<[^=;()]*>)?)\s*[*&]?\s+([a-z_]\w*)\s*(=|;)/))) {
        if (KEYWORDS.has(m[1])) return [];
        return [m[1]];
      }
      if ((m = clean.match(/^\s*(?:(?:private|public|protected|internal|static|readonly)\s+)+[\w<>\[\]?,. ]+\s+(_\w+)\s*(=|;)/))) return [m[1]];
      return [];
  }
}

function matchFlow(raw, clean, lang) {
  const out = [];
  const t = clean.trim();
  const snippet = short(raw.trim().replace(/\s*[{:]\s*$/, ""), 34);
  if (/^(for|while|foreach|loop)\b/.test(t) || /^\}?\s*while\s*\(/.test(t) && !/;\s*$/.test(t) ||
      /\.(forEach|map|filter|reduce|flatMap|Select|Where|iter\(\)\.\w+)\s*\(/.test(t) || (lang === "py" && /[\[(].*\bfor\b\s+\w.*\bin\b/.test(t)))
    out.push({ kind: "loop", name: snippet });
  if (/^(if|elif|switch|match)\b/.test(t) || /^\}?\s*else\s+if\b/.test(t)) {
    if (lang === "go" && /err\s*!=\s*nil/.test(t)) out.push({ kind: "errcheck", name: "if err != nil" });
    else out.push({ kind: "cond", name: snippet });
  }
  if (/^try\b/.test(t)) out.push({ kind: "try", name: "try" });
  if (lang === "rust" && (/\?\s*[;)]/.test(t) || /map_err|\.expect\(|\.unwrap\(\)/.test(t))) out.push({ kind: "errcheck", name: "Result check" });
  if (/^(raise|throw)\b/.test(t) || /\bthrow\s+new\b/.test(t) || /\braise\s+\w/.test(t)) out.push({ kind: "throw", name: snippet });
  if (/^return\b/.test(t)) out.push({ kind: "ret", name: "return" });
  if (/\bawait\b|\.await\b/.test(t)) out.push({ kind: "await", name: "await" });
  return out;
}

/* ---------- Build timeline ---------- */
function timeline(model) {
  const map = new Map(model.comps.map(c => [c.id, c]));
  const ev = [];
  for (const c of model.comps) ev.push({ line: c.line, comp: c });
  for (const e of model.edges) ev.push({ line: e.line, edge: e, from: map.get(e.from), to: map.get(e.to) });
  ev.sort((a, b) => a.line - b.line || (a.comp ? 0 : 1) - (b.comp ? 0 : 1));
  return ev;
}

function narrate(ev) {
  if (ev.comp) {
    const c = ev.comp, k = K[c.kind];
    const nm = c.kind === "main" ? "main program" : c.name + (c.sig !== undefined && ["function", "method", "ctor", "handler"].includes(c.kind) ? "(" + short(c.sig || "", 26) + ")" : "");
    const verb = k.z === "supply" ? "Stock the supplies" : k.z === "world" ? "Connect to the outside world" : k.p ? "Fit a part into the machine" : "Build a new section";
    return { head: k.l.split(" (")[0] + ": " + nm, text: verb + ". " + k.t + ". " + k.d };
  }
  const f = ev.from, to = ev.to;
  if (!f || !to) return { head: "Connection", text: "" };
  if (ev.edge.type === "calls") return { head: f.name + " → " + to.name, text: "The " + (f.kind === "main" ? "front desk" : "“" + f.name + "” " + K[f.kind].l.split(" (")[0].toLowerCase()) + " switches on the “" + to.name + "” machine and waits for its output." };
  if (ev.edge.type === "builds") return { head: f.name + " builds a " + to.name, text: "A new object is constructed from the “" + to.name + "” blueprint, like building a house from a plan." };
  if (ev.edge.type === "registers") return { head: "Doorbell installed: " + to.name, text: "A responder is registered. It does nothing until that event rings." };
  return { head: f.name + " uses " + to.name, text: "“" + f.name + "” reaches the " + K[to.kind].t.toLowerCase() + ": " + K[to.kind].d };
}

window.Viz = { K, parse, detectLang, timeline, narrate };
})();
