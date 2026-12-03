ATLAS.concepts.push(
/* ---------------- CONCURRENCY & ASYNC ---------------- */
{ id: "async-await", cat: "async", name: "Async / await", lvl: 2, g: "pager",
  par: { t: "A restaurant pager", d: "You order food, get a buzzing pager, and sit down instead of standing at the counter. While you wait you can chat or read. When the pager buzzes (the promise resolves), you collect your meal. await means: pause here until my pager buzzes, but let others use the counter meanwhile." },
  what: "Asynchronous code starts slow I/O (network, disk, timers) without blocking. A Promise / Future / Task represents a result that will arrive later. async functions return one; await pauses that function (not the whole program) until it settles. Run independent tasks concurrently with gather/all/WhenAll.",
  tasks: ["async function", "wait for api response", "promise", "await", "run requests in parallel", "non blocking", "future"],
  code: {
    py: `import asyncio, httpx
async def fetch(client, url):
    r = await client.get(url)
    return r.status_code
async def main():
    async with httpx.AsyncClient() as client:
        codes = await asyncio.gather(*(fetch(client, u) for u in ["https://example.com"] * 3))
        print(codes)
asyncio.run(main())`,
    js: `async function fetchStatus(url) {
  const res = await fetch(url);
  return res.status;
}
const codes = await Promise.all(["https://example.com", "https://example.org"].map(fetchStatus));
console.log(codes);`,
    java: `HttpClient client = HttpClient.newHttpClient();
CompletableFuture<Integer> f = client
    .sendAsync(HttpRequest.newBuilder(URI.create("https://example.com")).build(), BodyHandlers.discarding())
    .thenApply(HttpResponse::statusCode);
System.out.println(f.join());`,
    cs: `async Task<int> FetchStatus(HttpClient http, string url) {
    var res = await http.GetAsync(url);
    return (int)res.StatusCode;
}
using var http = new HttpClient();
int[] codes = await Task.WhenAll(new[] { "https://example.com", "https://example.org" }.Select(u => FetchStatus(http, u)));`,
    cpp: `auto future = std::async(std::launch::async, [] { return slowCompute(); });
// ... do other work ...
int result = future.get();   // waits here`,
    go: `// Go uses goroutines + channels instead of async/await
results := make(chan int)
for _, u := range urls {
    go func(u string) {
        resp, err := http.Get(u)
        if err != nil { results <- 0; return }
        resp.Body.Close(); results <- resp.StatusCode
    }(u)
}
for range urls { fmt.Println(<-results) }`,
    rust: `// tokio + reqwest
#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let (a, b) = tokio::join!(reqwest::get("https://example.com"), reqwest::get("https://example.org"));
    println!("{} {}", a?.status(), b?.status());
    Ok(())
}`
  },
  pit: ["Forgetting await: you get a pending Promise/coroutine instead of the value.", "Calling blocking code (time.sleep, heavy loops) inside async code freezes everything."],
  rel: ["event-loop", "threads", "http-client"] },

{ id: "event-loop", cat: "async", name: "The event loop", lvl: 3, g: "loop",
  par: { t: "A single waiter serving many tables", d: "One waiter takes an order, hands it to the kitchen, and serves another table instead of standing still. When the kitchen rings the bell, they deliver the dish. One person, many tables, as long as nobody makes the waiter cook." },
  what: "JavaScript (browser and Node), Python asyncio and many GUI toolkits run one loop that picks the next ready task (callback, resolved promise, UI event) and runs it to completion. Long CPU work blocks the loop, freezing the UI or server; move it to a worker/thread.",
  tasks: ["page freezes", "ui not responding", "event loop", "setTimeout order", "web worker", "blocking the main thread"],
  code: {
    js: `console.log("1 sync");
setTimeout(() => console.log("4 timer (macrotask)"), 0);
Promise.resolve().then(() => console.log("3 promise (microtask)"));
console.log("2 sync");
// Heavy work: move it off the main thread
const worker = new Worker(new URL("./crunch.js", import.meta.url));
worker.postMessage(bigArray);
worker.onmessage = (e) => console.log("result", e.data);`,
    py: `import asyncio
async def tick(name, delay):
    await asyncio.sleep(delay)          # yields to the loop
    print(name)
async def main():
    await asyncio.gather(tick("slow", 1), tick("fast", 0.1))
asyncio.run(main())
# CPU-heavy: await asyncio.to_thread(crunch, data)`,
    cs: `// UI apps (WPF/WinForms) have a UI thread with a message loop.
// Keep it responsive:
await Task.Run(() => Crunch(data));   // runs on the thread pool`
  },
  pit: ["A while(true) or a huge loop on the main thread freezes the browser tab."],
  rel: ["async-await", "events", "threads"] },

{ id: "threads", cat: "async", name: "Threads & parallelism", lvl: 3, g: "team",
  par: { t: "Hiring more cooks", d: "Concurrency is one cook juggling several dishes; parallelism is hiring more cooks who work at the same moment. More cooks finish faster, but they must share the stove and fridge without colliding." },
  what: "Threads run code simultaneously on multiple CPU cores. Use thread pools rather than spawning endlessly. Python's GIL limits CPU parallelism in threads (use multiprocessing or free-threaded builds); Go's goroutines and Rust's threads + Rayon make parallelism cheap.",
  tasks: ["run in background", "multithreading", "use all cpu cores", "parallel processing", "thread pool", "goroutine"],
  code: {
    py: `from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
with ThreadPoolExecutor(max_workers=8) as pool:      # I/O-bound
    pages = list(pool.map(download, urls))
with ProcessPoolExecutor() as pool:                  # CPU-bound
    hashes = list(pool.map(hash_file, paths))`,
    js: `// Node: worker_threads for CPU work
import { Worker } from "node:worker_threads";
const w = new Worker("./hash-worker.js", { workerData: { path: "big.iso" } });
w.on("message", (digest) => console.log(digest));`,
    java: `try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {   // Java 21
    List<Future<String>> results = urls.stream().map(u -> pool.submit(() -> download(u))).toList();
}`,
    cs: `Parallel.ForEach(paths, path => Console.WriteLine(HashFile(path)));
var results = await Task.WhenAll(urls.Select(u => Task.Run(() => Download(u))));`,
    cpp: `std::vector<std::jthread> workers;
for (int i = 0; i < 4; ++i)
    workers.emplace_back([i] { process(i); });
// jthreads join automatically when destroyed`,
    go: `var wg sync.WaitGroup
for _, p := range paths {
    wg.Add(1)
    go func(p string) { defer wg.Done(); fmt.Println(hashFile(p)) }(p)
}
wg.Wait()`,
    rust: `use rayon::prelude::*;
let digests: Vec<String> = paths.par_iter().map(|p| hash_file(p)).collect();
std::thread::spawn(|| println!("background"));`
  },
  pit: ["Shared mutable state without locks (data races).", "Spawning thousands of OS threads instead of using a pool."],
  rel: ["race-conditions", "async-await", "channels"] },

{ id: "race-conditions", cat: "async", name: "Race conditions, locks & deadlocks", lvl: 3, g: "lock",
  par: { t: "Two people editing one whiteboard", d: "Two people read the number 5, both add 1, both write 6. One update vanished. A lock is a single marker pen: whoever holds it writes, the other waits. A deadlock is two people each holding one pen and waiting forever for the other's." },
  what: "When threads share mutable data, results depend on timing. Protect critical sections with mutexes, use atomics for counters, prefer message passing or immutable data, and always acquire multiple locks in the same order.",
  tasks: ["mutex", "lock", "thread safe", "race condition", "deadlock", "atomic counter", "synchronize"],
  code: {
    py: `import threading
counter = 0
lock = threading.Lock()
def work():
    global counter
    for _ in range(100_000):
        with lock:
            counter += 1`,
    js: `// Shared memory between workers needs Atomics
const shared = new Int32Array(new SharedArrayBuffer(4));
Atomics.add(shared, 0, 1);`,
    java: `private final AtomicInteger counter = new AtomicInteger();
counter.incrementAndGet();
private final ReentrantLock lock = new ReentrantLock();
lock.lock(); try { balance += amt; } finally { lock.unlock(); }`,
    cs: `private readonly object _gate = new();
lock (_gate) { _balance += amount; }
Interlocked.Increment(ref _counter);`,
    cpp: `std::mutex m;
int counter = 0;
void work() { std::lock_guard<std::mutex> guard(m); ++counter; }
std::atomic<int> fast{0}; fast.fetch_add(1);`,
    go: `var mu sync.Mutex
var counter int
func work() { mu.Lock(); defer mu.Unlock(); counter++ }
// go run -race . detects data races`,
    rust: `use std::sync::{Arc, Mutex};
let counter = Arc::new(Mutex::new(0));
let c = Arc::clone(&counter);
std::thread::spawn(move || { *c.lock().unwrap() += 1; });
// the compiler refuses to share non-thread-safe data across threads`
  },
  pit: ["Holding a lock while doing slow I/O.", "Check-then-act races: if file doesn't exist then create it."],
  rel: ["threads", "transactions", "channels"] },

{ id: "channels", cat: "async", name: "Channels, queues & pub/sub", lvl: 3, g: "mail",
  par: { t: "Pneumatic tubes in an office", d: "Instead of walking into each other's offices, workers send capsules through tubes. The sender drops a message in, the receiver picks it up when ready. Nobody shares a desk, so nobody collides." },
  what: "Message passing decouples producers from consumers. In-process: Go channels, Rust mpsc, Python queue, C# Channel<T>. Between services: message brokers (RabbitMQ, Kafka, Redis Streams, SQS) and publish/subscribe topics.",
  tasks: ["producer consumer", "message queue", "send messages between threads", "pub sub", "kafka", "background jobs"],
  code: {
    py: `import queue, threading
q = queue.Queue()
def worker():
    while (job := q.get()) is not None:
        print("processing", job); q.task_done()
threading.Thread(target=worker, daemon=True).start()
for j in range(3): q.put(j)
q.join()`,
    js: `// Node EventEmitter as in-process pub/sub
import { EventEmitter } from "node:events";
const bus = new EventEmitter();
bus.on("order:placed", (o) => console.log("email receipt for", o.id));
bus.emit("order:placed", { id: 42 });`,
    java: `BlockingQueue<String> q = new LinkedBlockingQueue<>();
new Thread(() -> { try { while (true) System.out.println(q.take()); } catch (InterruptedException e) {} }).start();
q.put("job1");`,
    cs: `var channel = Channel.CreateUnbounded<string>();
_ = Task.Run(async () => { await foreach (var job in channel.Reader.ReadAllAsync()) Console.WriteLine(job); });
await channel.Writer.WriteAsync("job1");`,
    go: `jobs := make(chan string, 10)
done := make(chan bool)
go func() { for j := range jobs { fmt.Println("processing", j) }; done <- true }()
jobs <- "job1"; jobs <- "job2"
close(jobs); <-done`,
    rust: `use std::sync::mpsc;
let (tx, rx) = mpsc::channel();
std::thread::spawn(move || { tx.send("job1").unwrap(); });
for job in rx { println!("processing {job}"); }`
  },
  pit: ["Unbounded queues can grow until memory runs out; add back-pressure."],
  rel: ["threads", "observer", "websockets"] },

{ id: "timers", cat: "async", name: "Timers & scheduling", lvl: 1, g: "clock",
  par: { t: "An alarm clock and a wall calendar", d: "A timer is an alarm clock: ring once after 5 minutes. An interval is a metronome: tick every second. A scheduler (cron) is a wall calendar: do this every Monday at 9." },
  what: "Delay work (sleep, setTimeout), repeat work (setInterval, tickers), and schedule jobs (cron, Task Scheduler, APScheduler, Quartz). Debounce and throttle limit how often handlers run, e.g. search-as-you-type.",
  tasks: ["run every 5 seconds", "delay", "sleep", "set timeout", "cron job", "debounce", "countdown timer"],
  code: {
    py: `import time, threading
time.sleep(1.5)
def tick():
    print("tick"); threading.Timer(5, tick).start()
# cron-style: APScheduler / schedule library
import schedule; schedule.every().monday.at("09:00").do(report)`,
    js: `const id = setInterval(() => console.log("tick"), 1000);
setTimeout(() => clearInterval(id), 5000);
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
input.addEventListener("input", debounce(search, 300));`,
    java: `ScheduledExecutorService s = Executors.newSingleThreadScheduledExecutor();
s.scheduleAtFixedRate(() -> System.out.println("tick"), 0, 1, TimeUnit.SECONDS);
Thread.sleep(1500);`,
    cs: `using var timer = new PeriodicTimer(TimeSpan.FromSeconds(1));
while (await timer.WaitForNextTickAsync()) Console.WriteLine("tick");
await Task.Delay(1500);`,
    cpp: `std::this_thread::sleep_for(std::chrono::milliseconds(1500));`,
    go: `ticker := time.NewTicker(time.Second)
defer ticker.Stop()
for t := range ticker.C { fmt.Println("tick", t) }
time.Sleep(1500 * time.Millisecond)`,
    rust: `let mut interval = tokio::time::interval(std::time::Duration::from_secs(1));
loop { interval.tick().await; println!("tick"); }`,
    bash: `# crontab -e : minute hour day month weekday command
0 9 * * 1 /usr/bin/python3 /opt/report.py`
  },
  pit: ["Timers drift; compute the next run from the clock, not by adding delays.", "Forgetting to clear intervals when a component closes."],
  rel: ["event-loop", "game-loop", "async-await"] },

/* ---------------- FILES & SYSTEM ---------------- */
{ id: "files", cat: "io", name: "Reading & writing files", lvl: 1, g: "file",
  par: { t: "A filing cabinet", d: "Open the drawer (open the file), read or write the papers, and close the drawer so others can use it. Append adds a page to the back; write mode shreds what was there first." },
  what: "Open a file in a mode (read, write, append, binary), read/write text or bytes, and always close it (with/using/defer/RAII). Stream large files line by line instead of loading them whole. Write to a temp file and rename for crash-safe saves.",
  tasks: ["read a file", "write to file", "append to file", "read file line by line", "save text", "load file contents", "binary file"],
  code: {
    py: `from pathlib import Path
text = Path("notes.txt").read_text(encoding="utf-8")
Path("out.txt").write_text("hello\\n", encoding="utf-8")
with open("big.log", encoding="utf-8") as f:
    for line in f:              # streams, low memory
        if "ERROR" in line: print(line.strip())
with open("notes.txt", "a") as f: f.write("more\\n")`,
    js: `import { readFile, writeFile, appendFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
const text = await readFile("notes.txt", "utf8");
await writeFile("out.txt", "hello\\n");
await appendFile("notes.txt", "more\\n");
for await (const line of readline.createInterface({ input: createReadStream("big.log") }))
  if (line.includes("ERROR")) console.log(line);`,
    java: `String text = Files.readString(Path.of("notes.txt"));
Files.writeString(Path.of("out.txt"), "hello\\n");
Files.writeString(Path.of("notes.txt"), "more\\n", StandardOpenOption.APPEND);
try (Stream<String> lines = Files.lines(Path.of("big.log"))) {
    lines.filter(l -> l.contains("ERROR")).forEach(System.out::println);
}`,
    cs: `string text = await File.ReadAllTextAsync("notes.txt");
await File.WriteAllTextAsync("out.txt", "hello\\n");
await File.AppendAllTextAsync("notes.txt", "more\\n");
foreach (var line in File.ReadLines("big.log"))
    if (line.Contains("ERROR")) Console.WriteLine(line);`,
    cpp: `std::ifstream in("big.log");
std::string line;
while (std::getline(in, line))
    if (line.find("ERROR") != std::string::npos) std::cout << line << "\\n";
std::ofstream out("out.txt", std::ios::app);
out << "more\\n";`,
    go: `data, err := os.ReadFile("notes.txt")
err = os.WriteFile("out.txt", []byte("hello\\n"), 0o644)
f, _ := os.Open("big.log")
defer f.Close()
sc := bufio.NewScanner(f)
for sc.Scan() { if strings.Contains(sc.Text(), "ERROR") { fmt.Println(sc.Text()) } }`,
    rust: `let text = std::fs::read_to_string("notes.txt")?;
std::fs::write("out.txt", "hello\\n")?;
use std::io::{BufRead, BufReader};
for line in BufReader::new(std::fs::File::open("big.log")?).lines() {
    let line = line?; if line.contains("ERROR") { println!("{line}"); }
}`
  },
  pit: ["Opening with 'w' when you meant 'a' wipes the file.", "Building paths from user input enables path traversal (../../etc/passwd)."],
  rel: ["paths", "json", "csv", "unicode"] },

{ id: "paths", cat: "io", name: "Paths, folders & file systems", lvl: 1, g: "map",
  par: { t: "Street addresses", d: "A path is an address: country/city/street/house. Absolute paths are full addresses; relative ones are directions from where you stand ('two doors down'). Windows writes addresses with \\ and Unix with /, so let the library write them." },
  what: "Use path libraries to join, normalize and inspect paths portably. List and walk directories, check existence, create folders, get sizes and timestamps. Resolve and check user-supplied paths stay inside an allowed folder.",
  tasks: ["list files in folder", "walk directory recursively", "create folder", "check if file exists", "file size", "file extension", "delete file"],
  code: {
    py: `from pathlib import Path
root = Path.home() / "Documents"
for p in root.rglob("*.pdf"):
    print(p.name, p.stat().st_size)
Path("backup/2026").mkdir(parents=True, exist_ok=True)
print(Path("report.final.pdf").suffix)   # .pdf`,
    js: `import { readdir, mkdir, stat } from "node:fs/promises";
import path from "node:path";
const files = await readdir("docs", { recursive: true });
await mkdir("backup/2026", { recursive: true });
console.log(path.join("docs", "a.txt"), path.extname("a.pdf"));`,
    java: `try (Stream<Path> s = Files.walk(Path.of("docs"))) {
    s.filter(p -> p.toString().endsWith(".pdf")).forEach(System.out::println);
}
Files.createDirectories(Path.of("backup/2026"));`,
    cs: `foreach (var f in Directory.EnumerateFiles("docs", "*.pdf", SearchOption.AllDirectories))
    Console.WriteLine($"{Path.GetFileName(f)} {new FileInfo(f).Length}");
Directory.CreateDirectory(Path.Combine("backup", "2026"));`,
    cpp: `namespace fs = std::filesystem;
for (const auto& e : fs::recursive_directory_iterator("docs"))
    if (e.path().extension() == ".pdf") std::cout << e.path() << " " << e.file_size() << "\\n";
fs::create_directories("backup/2026");`,
    go: `filepath.WalkDir("docs", func(p string, d fs.DirEntry, err error) error {
    if filepath.Ext(p) == ".pdf" { fmt.Println(p) }
    return nil
})
os.MkdirAll("backup/2026", 0o755)`,
    rust: `// walkdir crate
for entry in walkdir::WalkDir::new("docs") {
    let e = entry?;
    if e.path().extension().map_or(false, |x| x == "pdf") { println!("{}", e.path().display()); }
}
std::fs::create_dir_all("backup/2026")?;`
  },
  pit: ["Hard-coding / or \\ separators.", "Following symlinks into loops when walking."],
  rel: ["files", "path-traversal"] },

{ id: "cli-args", cat: "io", name: "Command-line arguments", lvl: 1, g: "terminal",
  par: { t: "Instructions on an order slip", d: "When you hand a job to a print shop you attach a slip: 50 copies, double-sided, colour. Command-line arguments are that slip, attached when the program is started." },
  what: "Programs receive arguments as a list of strings. Argument-parsing libraries add flags, defaults, types, help text and validation (argparse, commander/yargs, picocli, System.CommandLine, CLI11, cobra/flag, clap). Exit codes report success (0) or failure (non-zero).",
  tasks: ["command line arguments", "build a cli tool", "parse flags", "help text", "exit code"],
  code: {
    py: `import argparse
ap = argparse.ArgumentParser(description="Scan a folder")
ap.add_argument("path")
ap.add_argument("--ext", default=".exe")
ap.add_argument("-v", "--verbose", action="store_true")
args = ap.parse_args()
print(args.path, args.ext, args.verbose)`,
    js: `import { parseArgs } from "node:util";
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { ext: { type: "string", default: ".exe" }, verbose: { type: "boolean", short: "v" } },
});
console.log(positionals[0], values.ext);
process.exitCode = 0;`,
    java: `public static void main(String[] args) {
    if (args.length < 1) { System.err.println("usage: scan <path>"); System.exit(2); }
    String path = args[0];
}`,
    cs: `if (args.Length < 1) { Console.Error.WriteLine("usage: scan <path>"); return 2; }
var path = args[0];
return 0;`,
    cpp: `int main(int argc, char* argv[]) {
    if (argc < 2) { std::cerr << "usage: scan <path>\\n"; return 2; }
    std::string path = argv[1];
}`,
    go: `ext := flag.String("ext", ".exe", "extension to scan")
verbose := flag.Bool("v", false, "verbose")
flag.Parse()
path := flag.Arg(0)`,
    rust: `use clap::Parser;
#[derive(Parser)]
struct Args { path: String, #[arg(long, default_value = ".exe")] ext: String, #[arg(short)] verbose: bool }
let args = Args::parse();`
  },
  pit: ["Passing secrets as arguments: other users can see them in the process list."],
  rel: ["input-output", "env-vars", "processes"] },

{ id: "env-vars", cat: "io", name: "Environment variables & config", lvl: 1, g: "gear",
  par: { t: "The settings panel on an appliance", d: "The same washing machine runs differently depending on its dial settings. Config lets the same program behave differently in development, testing and production without changing the code." },
  what: "Read configuration from environment variables, config files (TOML, YAML, JSON, .env) and command-line flags, in a clear priority order. Keep secrets out of source control.",
  tasks: ["environment variable", "config file", ".env file", "settings", "different config for production"],
  code: {
    py: `import os
db_url = os.environ.get("DATABASE_URL", "sqlite:///dev.db")
debug = os.getenv("DEBUG", "false").lower() == "true"
# python-dotenv: from dotenv import load_dotenv; load_dotenv()`,
    js: `const dbUrl = process.env.DATABASE_URL ?? "sqlite://dev.db";
// node --env-file=.env app.js   (Node 20+)`,
    java: `String dbUrl = Optional.ofNullable(System.getenv("DATABASE_URL")).orElse("jdbc:sqlite:dev.db");`,
    cs: `var builder = WebApplication.CreateBuilder(args);
string? dbUrl = builder.Configuration["DATABASE_URL"];   // env, appsettings.json, secrets`,
    cpp: `const char* v = std::getenv("DATABASE_URL");
std::string dbUrl = v ? v : "dev.db";`,
    go: `dbURL, ok := os.LookupEnv("DATABASE_URL")
if !ok { dbURL = "dev.db" }`,
    rust: `let db_url = std::env::var("DATABASE_URL").unwrap_or_else(|_| "dev.db".into());`
  },
  pit: ["Committing .env files with real secrets.", "Crashing late because a required variable is missing: validate config at startup."],
  rel: ["secrets", "cli-args", "deploy"] },

{ id: "processes", cat: "io", name: "Running other programs (processes)", lvl: 2, g: "truck",
  par: { t: "Hiring a contractor", d: "Your program can hire another program to do a job (zip a folder, run git), hand it instructions, wait for it to finish and read its report. Never let a stranger write the contractor's instructions unchecked." },
  what: "Spawn child processes, pass arguments as a list (not a shell string), capture stdout/stderr, check exit codes, and set timeouts. Avoid shell=True with user input to prevent command injection.",
  tasks: ["run shell command", "execute program", "subprocess", "capture command output", "call git from code"],
  code: {
    py: `import subprocess
r = subprocess.run(["git", "log", "-1", "--oneline"], capture_output=True, text=True, timeout=10, check=True)
print(r.stdout)`,
    js: `import { execFile } from "node:child_process";
import { promisify } from "node:util";
const { stdout } = await promisify(execFile)("git", ["log", "-1", "--oneline"]);`,
    java: `Process p = new ProcessBuilder("git", "log", "-1", "--oneline").redirectErrorStream(true).start();
String out = new String(p.getInputStream().readAllBytes());
int code = p.waitFor();`,
    cs: `var psi = new ProcessStartInfo("git") { RedirectStandardOutput = true };
psi.ArgumentList.Add("log"); psi.ArgumentList.Add("-1");
using var p = Process.Start(psi)!;
string output = await p.StandardOutput.ReadToEndAsync();
await p.WaitForExitAsync();`,
    go: `out, err := exec.Command("git", "log", "-1", "--oneline").Output()`,
    rust: `let out = std::process::Command::new("git").args(["log", "-1", "--oneline"]).output()?;
println!("{}", String::from_utf8_lossy(&out.stdout));`
  },
  pit: ["os.system / shell=True / exec with concatenated user input: command injection."],
  rel: ["injection", "cli-args"] },

/* ---------------- NETWORKING & APIs ---------------- */
{ id: "net-basics", cat: "net", name: "How networks work (IP, ports, DNS, HTTP)", lvl: 1, g: "globe",
  par: { t: "The postal system", d: "An IP address is a building's street address, a port is the apartment number (80 for the web, 443 for secure web, 22 for SSH). DNS is the phone book that turns 'example.com' into an address. HTTP is the letter format everyone agrees on; TLS seals the envelope." },
  what: "Layers: IP routes packets between machines; TCP gives reliable ordered streams; UDP is fast fire-and-forget (games, video, DNS); HTTP is the request/response language of the web on top of TCP; TLS encrypts it (HTTPS). Clients connect to servers listening on ports.",
  tasks: ["what is an ip address", "what is a port", "dns lookup", "tcp vs udp", "how does the internet work", "localhost"],
  code: {
    bash: `nslookup example.com            # DNS: name -> IP
ping -c 3 example.com            # is it reachable?
curl -v https://example.com      # see the HTTP request/response and TLS handshake
netstat -an | grep LISTEN        # which ports are listening here (ss -lntp on Linux)`,
    py: `import socket
print(socket.gethostbyname("example.com"))`,
    js: `import dns from "node:dns/promises";
console.log(await dns.lookup("example.com"));`,
    go: `ips, err := net.LookupIP("example.com")`
  },
  pit: ["Binding a dev server to 0.0.0.0 exposes it to your whole network; use 127.0.0.1 locally."],
  rel: ["http-client", "sockets", "tls"] },

{ id: "http-client", cat: "net", name: "Calling a web API (HTTP client)", lvl: 1, g: "waiter",
  par: { t: "A waiter taking your order to the kitchen", d: "You (the client) don't walk into the kitchen. You give the waiter (the API) an order from the menu (the documented endpoints): 'GET me the weather for Paris'. The waiter brings back a plate (the response) with a status: 200 'here you go', 404 'not on the menu', 500 'the kitchen is on fire'." },
  what: "HTTP requests have a method (GET read, POST create, PUT/PATCH update, DELETE remove), a URL, headers (auth, content type) and an optional body (usually JSON). Responses have a status code, headers and a body. Always set timeouts, check the status and handle failures with retries and backoff.",
  tasks: ["call an api", "http get request", "post json", "fetch data from url", "download web page", "api key header", "rest client"],
  code: {
    py: `import requests
r = requests.get("https://api.open-meteo.com/v1/forecast",
                 params={"latitude": 48.85, "longitude": 2.35, "current_weather": True},
                 timeout=10)
r.raise_for_status()
print(r.json()["current_weather"]["temperature"])
requests.post(url, json={"title": "hi"}, headers={"Authorization": f"Bearer {token}"}, timeout=10)`,
    js: `const url = new URL("https://api.open-meteo.com/v1/forecast");
url.search = new URLSearchParams({ latitude: 48.85, longitude: 2.35, current_weather: true });
const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const data = await res.json();
await fetch("/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "hi" }) });`,
    java: `HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.example.com/items"))
    .header("Authorization", "Bearer " + token).GET().build();
HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
if (res.statusCode() != 200) throw new IOException("HTTP " + res.statusCode());`,
    cs: `using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };
http.DefaultRequestHeaders.Authorization = new("Bearer", token);
var items = await http.GetFromJsonAsync<List<Item>>("https://api.example.com/items");
var res = await http.PostAsJsonAsync("https://api.example.com/items", new { Title = "hi" });
res.EnsureSuccessStatusCode();`,
    cpp: `// cpr (libcurl wrapper)
cpr::Response r = cpr::Get(cpr::Url{"https://api.example.com/items"},
                           cpr::Bearer{token}, cpr::Timeout{10000});
if (r.status_code == 200) auto j = nlohmann::json::parse(r.text);`,
    go: `client := &http.Client{Timeout: 10 * time.Second}
req, _ := http.NewRequest("GET", "https://api.example.com/items", nil)
req.Header.Set("Authorization", "Bearer "+token)
resp, err := client.Do(req)
if err != nil { return err }
defer resp.Body.Close()
var items []Item
json.NewDecoder(resp.Body).Decode(&items)`,
    rust: `let client = reqwest::Client::builder().timeout(std::time::Duration::from_secs(10)).build()?;
let items: Vec<Item> = client.get("https://api.example.com/items")
    .bearer_auth(&token).send().await?.error_for_status()?.json().await?;`
  },
  pit: ["No timeout: one slow server hangs your whole app.", "Hard-coding API keys in front-end code where anyone can read them.", "Ignoring rate limits (HTTP 429)."],
  rel: ["json", "async-await", "rest-api", "auth-tokens"] },

{ id: "rest-api", cat: "net", name: "Building a web server / REST API", lvl: 2, g: "counter",
  par: { t: "A restaurant kitchen with a service window", d: "Your server is the kitchen. Each route is a dish on the menu (GET /menu, POST /orders). The service window (port) receives order slips, the cooks (handlers) prepare the response, and the door policy (middleware) checks reservations (auth) before anyone gets in." },
  what: "A server listens on a port, routes each request by method + path to a handler, and returns a response. REST maps resources to URLs (/users/42) and verbs to actions. Middleware handles cross-cutting work: logging, auth, CORS, rate limiting, error handling.",
  tasks: ["build an api", "web server", "create endpoint", "rest api", "backend", "route handler", "express", "flask", "fastapi"],
  code: {
    py: `# FastAPI  ->  uvicorn main:app --reload
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
app = FastAPI()
todos: dict[int, str] = {}
class Todo(BaseModel): title: str
@app.get("/todos")
def list_todos(): return todos
@app.post("/todos", status_code=201)
def create(t: Todo):
    tid = len(todos) + 1; todos[tid] = t.title; return {"id": tid}
@app.get("/todos/{tid}")
def get(tid: int):
    if tid not in todos: raise HTTPException(404)
    return {"id": tid, "title": todos[tid]}`,
    js: `// Express  ->  node server.js
import express from "express";
const app = express();
app.use(express.json());
const todos = new Map();
app.get("/todos", (req, res) => res.json([...todos]));
app.post("/todos", (req, res) => {
  const id = todos.size + 1; todos.set(id, req.body.title);
  res.status(201).json({ id });
});
app.listen(3000, "127.0.0.1", () => console.log("http://localhost:3000"));`,
    java: `// Spring Boot
@RestController @RequestMapping("/todos")
class TodoController {
    private final Map<Integer, String> todos = new ConcurrentHashMap<>();
    @GetMapping Map<Integer, String> list() { return todos; }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    Map<String, Integer> create(@RequestBody Map<String, String> body) {
        int id = todos.size() + 1; todos.put(id, body.get("title")); return Map.of("id", id);
    }
}`,
    cs: `// ASP.NET Core minimal API
var app = WebApplication.Create(args);
var todos = new ConcurrentDictionary<int, string>();
app.MapGet("/todos", () => todos);
app.MapPost("/todos", (TodoIn t) => {
    var id = todos.Count + 1; todos[id] = t.Title;
    return Results.Created($"/todos/{id}", new { id });
});
app.Run();
record TodoIn(string Title);`,
    cpp: `// Crow
crow::SimpleApp app;
CROW_ROUTE(app, "/todos").methods("GET"_method)([] { return crow::json::wvalue{{"count", 0}}; });
app.port(3000).run();`,
    go: `mux := http.NewServeMux()
mux.HandleFunc("GET /todos", func(w http.ResponseWriter, r *http.Request) {
    json.NewEncoder(w).Encode(todos)
})
mux.HandleFunc("POST /todos", func(w http.ResponseWriter, r *http.Request) {
    var t struct{ Title string }
    if err := json.NewDecoder(r.Body).Decode(&t); err != nil { http.Error(w, "bad json", 400); return }
    w.WriteHeader(http.StatusCreated)
})
log.Fatal(http.ListenAndServe("127.0.0.1:3000", mux))`,
    rust: `// axum
let app = Router::new()
    .route("/todos", get(list_todos).post(create_todo));
let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
axum::serve(listener, app).await?;`
  },
  pit: ["Trusting request bodies without validation.", "Returning stack traces to clients.", "Wide-open CORS (*) with credentials."],
  rel: ["http-client", "validation", "auth-tokens", "databases", "mvc"] },

{ id: "websockets", cat: "net", name: "WebSockets & real-time", lvl: 2, g: "phone",
  par: { t: "A phone call vs sending letters", d: "Plain HTTP is letters: ask, wait for reply, done. A WebSocket is a phone call that stays open, so either side can speak at any moment. Chat apps, live dashboards and multiplayer games need the phone line." },
  what: "WebSockets upgrade an HTTP connection to a persistent two-way channel. Servers keep a set of connected clients and broadcast messages. Alternatives: Server-Sent Events (server→client only), long polling, WebRTC (peer-to-peer media).",
  tasks: ["real time updates", "chat server", "websocket", "push notifications to browser", "live data", "broadcast message"],
  code: {
    js: `// Browser client
const ws = new WebSocket("wss://chat.example.com/ws");
ws.onopen = () => ws.send(JSON.stringify({ type: "join", room: "general" }));
ws.onmessage = (e) => console.log("got", JSON.parse(e.data));

// Node server (ws package)
import { WebSocketServer } from "ws";
const wss = new WebSocketServer({ port: 8080 });
wss.on("connection", (sock) => {
  sock.on("message", (msg) => {
    for (const client of wss.clients) if (client.readyState === 1) client.send(String(msg));
  });
});`,
    py: `# websockets library
import asyncio, websockets
clients = set()
async def handler(ws):
    clients.add(ws)
    try:
        async for msg in ws:
            websockets.broadcast(clients, msg)
    finally:
        clients.remove(ws)
async def main():
    async with websockets.serve(handler, "127.0.0.1", 8080): await asyncio.Future()
asyncio.run(main())`,
    java: `@ServerEndpoint("/ws")
public class ChatEndpoint {
    static Set<Session> sessions = ConcurrentHashMap.newKeySet();
    @OnOpen public void open(Session s) { sessions.add(s); }
    @OnMessage public void msg(String m) { sessions.forEach(s -> s.getAsyncRemote().sendText(m)); }
    @OnClose public void close(Session s) { sessions.remove(s); }
}`,
    cs: `// ASP.NET Core SignalR hub
public class ChatHub : Hub {
    public Task Send(string user, string msg) => Clients.All.SendAsync("message", user, msg);
}`,
    go: `// gorilla/websocket or nhooyr.io/websocket
conn, err := upgrader.Upgrade(w, r, nil)
for {
    _, msg, err := conn.ReadMessage()
    if err != nil { break }
    hub.broadcast <- msg
}`,
    rust: `// axum WebSocketUpgrade
async fn ws(ws: WebSocketUpgrade) -> impl IntoResponse {
    ws.on_upgrade(|mut socket| async move {
        while let Some(Ok(msg)) = socket.recv().await { socket.send(msg).await.ok(); }
    })
}`
  },
  pit: ["Not authenticating the socket connection.", "Trusting message contents without validation.", "Not handling reconnects on flaky networks."],
  rel: ["channels", "observer", "sockets", "e2e-encryption"] },

{ id: "sockets", cat: "net", name: "TCP/UDP sockets", lvl: 3, g: "pipe",
  par: { t: "A private pipe between two buildings", d: "A TCP socket is a sealed pipe: what goes in one end comes out the other in order, nothing lost. UDP is throwing paper planes: fast, but some may never arrive and order is not guaranteed." },
  what: "Sockets are the low-level building block under HTTP, databases and chat protocols. A server binds, listens and accepts connections; a client connects. You design the message framing (length-prefix or delimiter) yourself.",
  tasks: ["tcp server", "socket programming", "udp", "custom protocol", "port listener", "echo server"],
  code: {
    py: `import socket
with socket.create_server(("127.0.0.1", 9000)) as srv:
    conn, addr = srv.accept()
    with conn:
        while data := conn.recv(1024):
            conn.sendall(data)          # echo back`,
    js: `import net from "node:net";
net.createServer((sock) => sock.pipe(sock)).listen(9000, "127.0.0.1");`,
    java: `try (ServerSocket server = new ServerSocket(9000, 50, InetAddress.getLoopbackAddress());
     Socket s = server.accept()) {
    s.getInputStream().transferTo(s.getOutputStream());
}`,
    cs: `var listener = new TcpListener(IPAddress.Loopback, 9000);
listener.Start();
using var client = await listener.AcceptTcpClientAsync();
var stream = client.GetStream();
await stream.CopyToAsync(stream);`,
    cpp: `// POSIX sockets (Boost.Asio is the portable choice)
int fd = socket(AF_INET, SOCK_STREAM, 0);
sockaddr_in addr{}; addr.sin_family = AF_INET; addr.sin_port = htons(9000);
inet_pton(AF_INET, "127.0.0.1", &addr.sin_addr);
bind(fd, (sockaddr*)&addr, sizeof addr); listen(fd, 16);
int c = accept(fd, nullptr, nullptr);`,
    go: `ln, _ := net.Listen("tcp", "127.0.0.1:9000")
for {
    conn, err := ln.Accept()
    if err != nil { continue }
    go func(c net.Conn) { defer c.Close(); io.Copy(c, c) }(conn)
}`,
    rust: `let listener = std::net::TcpListener::bind("127.0.0.1:9000")?;
for stream in listener.incoming() {
    let mut s = stream?;
    let mut r = s.try_clone()?;
    std::thread::spawn(move || { std::io::copy(&mut r, &mut s).ok(); });
}`
  },
  pit: ["Assuming one recv() returns one whole message (TCP is a stream).", "Not setting timeouts, leaving dead connections open."],
  rel: ["net-basics", "websockets", "tls", "port-scanning"] },

{ id: "auth-tokens", cat: "net", name: "Authentication & sessions", lvl: 2, g: "key",
  par: { t: "A wristband at a festival", d: "You show ID once at the gate (log in with a password), and get a wristband (session cookie or token). Staff check the wristband at each stage instead of your passport. Wristbands expire and can be cut off (revoked)." },
  what: "Authentication proves who you are; authorization decides what you may do. Web apps use server sessions (cookie with a random ID) or signed tokens (JWT). Use HttpOnly, Secure, SameSite cookies; short token lifetimes; and prefer proven providers (OAuth 2.0 / OpenID Connect) over home-grown login.",
  tasks: ["login system", "user authentication", "jwt", "session cookie", "oauth", "sign in with google", "protect route", "authorization roles"],
  code: {
    py: `# FastAPI dependency that requires a valid JWT (PyJWT)
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
bearer = HTTPBearer()
def current_user(creds = Depends(bearer)):
    try:
        claims = jwt.decode(creds.credentials, SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(401, "invalid token")
    return claims["sub"]
@app.get("/me")
def me(user = Depends(current_user)): return {"user": user}`,
    js: `// Express + jose
import { jwtVerify } from "jose";
async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  try {
    const { payload } = await jwtVerify(token, secretKey, { algorithms: ["HS256"] });
    req.user = payload.sub; next();
  } catch { res.sendStatus(401); }
}
app.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));`,
    java: `// Spring Security
@Bean SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.requestMatchers("/admin/**").hasRole("ADMIN").anyRequest().authenticated())
               .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults())).build();
}`,
    cs: `builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
app.MapGet("/me", (ClaimsPrincipal user) => user.Identity!.Name).RequireAuthorization();`,
    go: `func requireAuth(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        tok := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
        claims, err := verifyJWT(tok)          // golang-jwt/jwt
        if err != nil { http.Error(w, "unauthorized", 401); return }
        next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), userKey, claims.Subject)))
    })
}`,
    rust: `// axum extractor using jsonwebtoken crate
let data = jsonwebtoken::decode::<Claims>(&token, &DecodingKey::from_secret(SECRET), &Validation::default())
    .map_err(|_| StatusCode::UNAUTHORIZED)?;`
  },
  pit: ["Storing tokens in localStorage exposes them to XSS; prefer HttpOnly cookies.", "Accepting JWTs with alg 'none' or not checking expiry.", "Checking authentication but forgetting authorization (user A reads user B's data)."],
  rel: ["password-hashing", "rest-api", "secrets", "tls"] },

/* ---------------- GUI, GRAPHICS & EVENTS ---------------- */
{ id: "gui", cat: "ui", name: "Windows, widgets & GUI toolkits", lvl: 1, g: "window",
  par: { t: "A shop front", d: "The GUI is the shop front: windows, buttons, labels and text boxes are the doors, signs and counters customers interact with. Behind it is the stockroom (your logic). Keep the shop front thin and the stockroom organized." },
  what: "GUI toolkits provide widgets (buttons, text inputs, lists), layout managers and an event loop. Choices: web (HTML/CSS/JS, Electron, Tauri), Python (tkinter, PySide/Qt), Java (JavaFX, Swing), C# (WPF, WinForms, MAUI, Avalonia), C++ (Qt, wxWidgets, Dear ImGui), Go (Fyne), Rust (egui, Slint, Tauri).",
  tasks: ["make a window", "create a button", "desktop app", "gui", "text box", "label", "user interface"],
  code: {
    py: `import tkinter as tk
root = tk.Tk(); root.title("Greeter")
entry = tk.Entry(root); entry.pack(padx=10, pady=5)
label = tk.Label(root, text="")
def greet(): label.config(text=f"Hello, {entry.get()}!")
tk.Button(root, text="Greet", command=greet).pack()
label.pack(pady=5)
root.mainloop()`,
    html: `<label for="name">Name</label>
<input id="name">
<button id="go">Greet</button>
<p id="out"></p>
<script>
  document.getElementById("go").addEventListener("click", () => {
    document.getElementById("out").textContent = "Hello, " + document.getElementById("name").value + "!";
  });
</script>`,
    js: `// React component
function Greeter() {
  const [name, setName] = useState("");
  return (<>
    <input value={name} onChange={e => setName(e.target.value)} />
    <p>Hello, {name || "stranger"}!</p>
  </>);
}`,
    java: `// JavaFX
TextField name = new TextField();
Label out = new Label();
Button go = new Button("Greet");
go.setOnAction(e -> out.setText("Hello, " + name.getText() + "!"));
stage.setScene(new Scene(new VBox(10, name, go, out), 300, 150));
stage.show();`,
    cs: `// WinForms
var form = new Form { Text = "Greeter" };
var name = new TextBox { Dock = DockStyle.Top };
var label = new Label { Dock = DockStyle.Bottom };
var btn = new Button { Text = "Greet", Dock = DockStyle.Top };
btn.Click += (_, _) => label.Text = $"Hello, {name.Text}!";
form.Controls.AddRange(new Control[] { label, btn, name });
Application.Run(form);`,
    cpp: `// Qt Widgets
auto* edit = new QLineEdit; auto* label = new QLabel; auto* btn = new QPushButton("Greet");
QObject::connect(btn, &QPushButton::clicked, [=] { label->setText("Hello, " + edit->text() + "!"); });
auto* layout = new QVBoxLayout(window); layout->addWidget(edit); layout->addWidget(btn); layout->addWidget(label);
window->show();`,
    go: `// Fyne
a := app.New(); w := a.NewWindow("Greeter")
entry := widget.NewEntry(); label := widget.NewLabel("")
btn := widget.NewButton("Greet", func() { label.SetText("Hello, " + entry.Text + "!") })
w.SetContent(container.NewVBox(entry, btn, label))
w.ShowAndRun()`,
    rust: `// egui (eframe)
fn update(&mut self, ctx: &egui::Context, _: &mut eframe::Frame) {
    egui::CentralPanel::default().show(ctx, |ui| {
        ui.text_edit_singleline(&mut self.name);
        if ui.button("Greet").clicked() { self.msg = format!("Hello, {}!", self.name); }
        ui.label(&self.msg);
    });
}`
  },
  pit: ["Doing slow work in a click handler freezes the window.", "Mixing UI code with business logic makes both hard to change."],
  rel: ["events", "layout", "ui-state", "mvc"] },

{ id: "events", cat: "ui", name: "Events & callbacks", lvl: 1, g: "bell",
  par: { t: "A doorbell", d: "You don't stand at the door all day. You install a doorbell (register a listener) and get on with life. When someone presses it (the event fires), the bell calls you (the callback) and you answer." },
  what: "Event-driven programs register handlers for clicks, key presses, messages, timers and network data. The event loop dispatches each event to its handlers. Events carry details (which key, mouse position). Remove listeners you no longer need.",
  tasks: ["on click", "event listener", "keyboard input", "callback", "handle button press", "mouse events", "on change"],
  code: {
    js: `const btn = document.querySelector("#save");
btn.addEventListener("click", (e) => { e.preventDefault(); save(); });
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "s") { e.preventDefault(); save(); }
});
// event delegation: one listener for many items
list.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) toggle(li.dataset.id); });`,
    py: `# tkinter
button.bind("<Button-1>", lambda e: print("clicked at", e.x, e.y))
root.bind("<Control-s>", lambda e: save())`,
    java: `button.setOnAction(e -> save());
scene.setOnKeyPressed(e -> { if (e.isControlDown() && e.getCode() == KeyCode.S) save(); });`,
    cs: `button.Click += (sender, e) => Save();
public event EventHandler<OrderEventArgs>? OrderPlaced;     // declaring your own event
OrderPlaced?.Invoke(this, new OrderEventArgs(order));`,
    cpp: `QObject::connect(button, &QPushButton::clicked, this, &MainWindow::save);
// signals & slots: emit orderPlaced(order);`,
    go: `btn := widget.NewButton("Save", func() { save() })   // Fyne callback`,
    rust: `if ui.button("Save").clicked() { self.save(); }   // immediate-mode GUIs poll each frame`
  },
  pit: ["Adding the same listener repeatedly (handler fires many times).", "Forgetting this-binding in JS class methods used as callbacks."],
  rel: ["gui", "event-loop", "observer", "closures"] },

{ id: "dom", cat: "ui", name: "The DOM: changing a web page", lvl: 1, g: "tree",
  par: { t: "A puppet theatre", d: "The HTML page is the stage set and the DOM is the set of strings attached to every prop. JavaScript is the puppeteer: pull a string and a heading changes text, a box appears, a button hides, live, while the audience watches." },
  what: "The Document Object Model is the browser's tree of elements. JavaScript selects nodes (querySelector), reads and changes text, attributes, classes and styles, and creates or removes elements. Use textContent (not innerHTML) for user data to avoid XSS.",
  tasks: ["change text on page", "add element to page", "hide element", "toggle class", "get input value", "manipulate html with javascript"],
  code: {
    html: `<ul id="todos"></ul>
<input id="new" placeholder="Add a task">
<button id="add">Add</button>`,
    js: `const list = document.querySelector("#todos");
document.querySelector("#add").addEventListener("click", () => {
  const input = document.querySelector("#new");
  const li = document.createElement("li");
  li.textContent = input.value;           // safe: no HTML parsing
  li.addEventListener("click", () => li.classList.toggle("done"));
  list.append(li);
  input.value = "";
});`,
    css: `li.done { text-decoration: line-through; opacity: .6; }`
  },
  pit: ["innerHTML with user text enables cross-site scripting (XSS).", "Querying the DOM inside tight loops is slow; cache references."],
  rel: ["events", "xss", "layout", "ui-state"] },

{ id: "layout", cat: "ui", name: "Layout & styling", lvl: 1, g: "ruler",
  par: { t: "Arranging furniture in a room", d: "Layout decides where each piece of furniture goes and how it rearranges when the room is bigger or smaller. Flexbox lines things up in a row or column; grid is a floor plan of rows and columns; styling is the paint and fabric." },
  what: "Web: CSS box model (margin, border, padding), Flexbox for one-dimensional rows/columns, Grid for two-dimensional layouts, media queries for responsive design. Desktop toolkits use layout managers (VBox/HBox, Grid, Dock, StackPanel).",
  tasks: ["center a div", "responsive layout", "css grid", "flexbox", "dark mode", "style a button", "mobile layout"],
  code: {
    css: `.page { display: grid; grid-template-columns: 240px 1fr; gap: 16px; }
.toolbar { display: flex; gap: 8px; align-items: center; justify-content: space-between; }
.center { display: grid; place-items: center; min-height: 100vh; }
@media (max-width: 600px) { .page { grid-template-columns: 1fr; } }
@media (prefers-color-scheme: dark) { body { background: #111; color: #eee; } }`,
    html: `<div class="page">
  <aside>Menu</aside>
  <main><div class="toolbar"><h1>Inbox</h1><button>New</button></div></main>
</div>`,
    py: `# tkinter grid layout
tk.Label(root, text="Name").grid(row=0, column=0, sticky="w")
tk.Entry(root).grid(row=0, column=1, sticky="ew")
root.columnconfigure(1, weight=1)`,
    cs: `<!-- WPF XAML -->
<Grid>
  <Grid.ColumnDefinitions><ColumnDefinition Width="200"/><ColumnDefinition Width="*"/></Grid.ColumnDefinitions>
  <ListBox Grid.Column="0"/><TextBox Grid.Column="1"/>
</Grid>`
  },
  pit: ["Fixed pixel widths that break on phones.", "Low colour contrast that some users cannot read."],
  rel: ["gui", "dom", "accessibility"] },

{ id: "ui-state", cat: "ui", name: "UI state management", lvl: 2, g: "gear",
  par: { t: "A scoreboard operator", d: "The scoreboard (the UI) only ever shows what the operator's sheet (the state) says. Change the sheet and the board updates. Never paint the scoreboard directly, or the sheet and board will disagree." },
  what: "Keep one source of truth for data, derive the UI from it, and change it only through clear actions. Frameworks: React useState/useReducer, Vue reactivity, Redux/Zustand, MVVM bindings in WPF/MAUI, SwiftUI/Compose state. Undo/redo falls out naturally when state changes are recorded.",
  tasks: ["state management", "update ui when data changes", "react state", "redux", "undo redo", "data binding"],
  code: {
    js: `// Minimal store: state -> render
let state = { todos: [], filter: "all" };
const listeners = new Set();
function dispatch(action) {
  state = reducer(state, action);
  listeners.forEach(fn => fn(state));
}
function reducer(s, a) {
  switch (a.type) {
    case "add": return { ...s, todos: [...s.todos, { id: Date.now(), text: a.text, done: false }] };
    case "toggle": return { ...s, todos: s.todos.map(t => t.id === a.id ? { ...t, done: !t.done } : t) };
    default: return s;
  }
}
listeners.add(render);`,
    py: `class Store:
    def __init__(self): self.state, self.history, self.subs = {"count": 0}, [], []
    def dispatch(self, fn):
        self.history.append(self.state); self.state = fn(self.state)
        for s in self.subs: s(self.state)
    def undo(self): self.state = self.history.pop()`,
    cs: `// MVVM with CommunityToolkit.Mvvm
public partial class CounterViewModel : ObservableObject {
    [ObservableProperty] private int count;
    [RelayCommand] private void Increment() => Count++;
}
// XAML: <TextBlock Text="{Binding Count}"/> <Button Command="{Binding IncrementCommand}"/>`
  },
  pit: ["Duplicated state in two places that drift apart.", "Mutating state in place so the framework doesn't notice."],
  rel: ["gui", "mvc", "observer", "stacks-queues"] },

{ id: "canvas", cat: "ui", name: "Drawing & 2D graphics", lvl: 2, g: "paint",
  par: { t: "A painter's canvas with coordinates", d: "The screen is a canvas with a grid: x across, y down from the top-left corner. You tell the painter: fill a red rectangle at (10, 20), 100 wide. To animate, you repaint the canvas many times per second." },
  what: "Immediate-mode drawing APIs (HTML canvas, Pygame, SDL, SkiaSharp, Java Graphics2D, raylib) draw shapes, text and images each frame. Retained-mode (SVG, scene graphs) keep objects you move around. Coordinates usually start top-left with y increasing downward.",
  tasks: ["draw shapes", "canvas", "draw a chart", "draw image", "pixel graphics", "svg"],
  code: {
    js: `const c = document.querySelector("canvas");
const g = c.getContext("2d");
g.fillStyle = "#1446d9";
g.fillRect(10, 20, 100, 50);
g.beginPath(); g.arc(200, 45, 25, 0, Math.PI * 2); g.fillStyle = "#ff4a1c"; g.fill();
g.font = "16px sans-serif"; g.fillText("Hello", 10, 100);`,
    py: `import pygame
pygame.init(); screen = pygame.display.set_mode((400, 300))
screen.fill("white")
pygame.draw.rect(screen, "blue", (10, 20, 100, 50))
pygame.draw.circle(screen, "orangered", (200, 45), 25)
pygame.display.flip()`,
    java: `@Override protected void paintComponent(Graphics g0) {
    var g = (Graphics2D) g0;
    g.setColor(Color.BLUE); g.fillRect(10, 20, 100, 50);
    g.setColor(Color.RED); g.fillOval(175, 20, 50, 50);
}`,
    cs: `// WinForms Paint event
protected override void OnPaint(PaintEventArgs e) {
    e.Graphics.FillRectangle(Brushes.Blue, 10, 20, 100, 50);
    e.Graphics.FillEllipse(Brushes.OrangeRed, 175, 20, 50, 50);
}`,
    cpp: `// raylib
BeginDrawing();
ClearBackground(RAYWHITE);
DrawRectangle(10, 20, 100, 50, BLUE);
DrawCircle(200, 45, 25, ORANGE);
EndDrawing();`,
    go: `// ebiten
func (g *Game) Draw(screen *ebiten.Image) {
    vector.DrawFilledRect(screen, 10, 20, 100, 50, color.RGBA{20, 70, 217, 255}, false)
}`,
    rust: `// macroquad
clear_background(WHITE);
draw_rectangle(10.0, 20.0, 100.0, 50.0, BLUE);
draw_circle(200.0, 45.0, 25.0, ORANGE);`
  },
  pit: ["Blurry canvas on high-DPI screens: scale by devicePixelRatio."],
  rel: ["game-loop", "gui", "layout"] },

{ id: "game-loop", cat: "ui", name: "Game loop & animation", lvl: 2, g: "gamepad",
  par: { t: "A flip-book", d: "Animation is a flip-book: each page (frame) you read input, nudge every character a little (update), and draw the page (render). Flip 60 pages a second and it looks like smooth motion." },
  what: "Loop: process input → update state by elapsed time (delta time) → render → repeat. Using delta time keeps speed consistent on fast and slow machines. Collision detection, physics and entity systems build on this.",
  tasks: ["make a game", "game loop", "animation", "move character", "collision detection", "frame rate", "delta time"],
  code: {
    js: `let last = performance.now();
const player = { x: 50, y: 50, speed: 200 };   // pixels per second
const keys = new Set();
addEventListener("keydown", e => keys.add(e.key));
addEventListener("keyup", e => keys.delete(e.key));
function frame(now) {
  const dt = (now - last) / 1000; last = now;
  if (keys.has("ArrowRight")) player.x += player.speed * dt;
  if (keys.has("ArrowLeft")) player.x -= player.speed * dt;
  g.clearRect(0, 0, c.width, c.height);
  g.fillRect(player.x, player.y, 20, 20);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);`,
    py: `clock = pygame.time.Clock(); x = 50; running = True
while running:
    dt = clock.tick(60) / 1000                      # cap at 60 FPS
    for e in pygame.event.get():
        if e.type == pygame.QUIT: running = False
    keys = pygame.key.get_pressed()
    x += (keys[pygame.K_RIGHT] - keys[pygame.K_LEFT]) * 200 * dt
    screen.fill("black"); pygame.draw.rect(screen, "white", (x, 50, 20, 20))
    pygame.display.flip()`,
    cs: `// Unity MonoBehaviour
void Update() {
    float h = Input.GetAxis("Horizontal");
    transform.Translate(h * speed * Time.deltaTime, 0, 0);
}
void OnCollisionEnter2D(Collision2D other) { if (other.gameObject.CompareTag("Enemy")) Die(); }`,
    cpp: `while (!WindowShouldClose()) {
    float dt = GetFrameTime();
    if (IsKeyDown(KEY_RIGHT)) x += 200 * dt;
    BeginDrawing(); ClearBackground(BLACK); DrawRectangle((int)x, 50, 20, 20, WHITE); EndDrawing();
}`,
    go: `func (g *Game) Update() error {
    if ebiten.IsKeyPressed(ebiten.KeyArrowRight) { g.x += 200.0 / 60 }
    return nil
}`,
    rust: `loop {
    let dt = get_frame_time();
    if is_key_down(KeyCode::Right) { x += 200.0 * dt; }
    clear_background(BLACK); draw_rectangle(x, 50.0, 20.0, 20.0, WHITE);
    next_frame().await
}`
  },
  pit: ["Moving a fixed amount per frame makes the game run faster on faster PCs."],
  rel: ["canvas", "events", "timers", "state-machines"] },

{ id: "accessibility", cat: "ui", name: "Accessibility (a11y)", lvl: 2, g: "door",
  par: { t: "Ramps, lifts and braille signs", d: "A building isn't finished if only some people can enter. Accessible software adds the ramps: labels for screen readers, keyboard navigation, readable contrast and captions." },
  what: "Use semantic elements (button, label, nav), give every input a label, ensure keyboard access and visible focus, keep 4.5:1 text contrast, don't rely on colour alone, support zoom and reduced motion, and add alt text to images.",
  tasks: ["screen reader", "keyboard navigation", "alt text", "aria label", "accessible form", "contrast"],
  code: {
    html: `<label for="email">Email</label>
<input id="email" type="email" autocomplete="email" required>
<button type="submit">Subscribe</button>
<img src="chart.png" alt="Sales rose 40% from January to March">
<button aria-label="Close dialog">×</button>`,
    css: `:focus-visible { outline: 3px solid #ff4a1c; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }`
  },
  pit: ["Clickable divs that keyboards and screen readers cannot use.", "Placeholder text used instead of labels."],
  rel: ["layout", "dom", "gui"] },

/* ---------------- ARCHITECTURE & PATTERNS ---------------- */
{ id: "client-server", cat: "arch", name: "Client–server architecture", lvl: 1, g: "counter",
  par: { t: "Customers and a bank", d: "Customers (clients: browsers, phone apps) visit the bank (server) to deposit or check balances. The vault (database) is behind the counter and never handed to customers. Many customers, one trusted bank." },
  what: "Clients render UI and send requests; servers own data, rules and secrets. Never trust the client: re-check permissions and validation on the server. Variants: monolith, microservices, serverless functions, peer-to-peer.",
  tasks: ["frontend vs backend", "client server", "architecture of a web app", "where should logic live", "microservices"],
  code: {
    bash: `# Typical web app shape
[Browser / mobile app]  --HTTPS JSON-->  [API server]  --SQL-->  [Database]
        UI + state                    auth, rules, validation      durable data
                                          |
                                          +--> [Cache]  [Queue -> Workers]  [Third-party APIs]`
  },
  pit: ["Putting secrets or pricing logic in the client.", "Starting with microservices before you need them."],
  rel: ["rest-api", "http-client", "arch-layers"] },

{ id: "arch-layers", cat: "arch", name: "Layered architecture & separation of concerns", lvl: 2, g: "layers",
  par: { t: "A restaurant: front of house, kitchen, pantry", d: "Waiters (presentation) talk to guests, chefs (business logic) cook by the recipe, the pantry (data access) stores ingredients. A waiter never cooks and a chef never seats guests, so you can replace one without retraining the others." },
  what: "Split code into layers: presentation (UI / HTTP handlers), domain/business logic (rules, pure functions), data access (repositories), infrastructure (email, files, external APIs). Dependencies point inward toward the domain. This makes testing and changing technologies easier.",
  tasks: ["project structure", "organize code", "separation of concerns", "clean architecture", "repository pattern", "folder structure"],
  code: {
    bash: `my_app/
  ui/            # screens, HTTP routes, CLI commands (thin)
  domain/        # entities + business rules (no frameworks, easy to test)
  services/      # use cases: "place order", "send message"
  storage/       # repositories: SQL, files, caches
  adapters/      # email, payment, third-party API clients
  tests/`,
    py: `class OrderRepo:                       # storage layer
    def save(self, order): ...
class PlaceOrder:                      # service / use case
    def __init__(self, repo, payments): self.repo, self.payments = repo, payments
    def __call__(self, cart):
        order = Order.from_cart(cart)  # domain rule
        self.payments.charge(order.total)
        self.repo.save(order)
        return order`
  },
  pit: ["Business rules scattered inside UI callbacks.", "Layers that only pass calls through, adding ceremony without value."],
  rel: ["mvc", "dependency-injection", "client-server"] },

{ id: "mvc", cat: "arch", name: "MVC / MVVM", lvl: 2, g: "layers",
  par: { t: "A theatre: script, stage and director", d: "The Model is the script (data and rules), the View is the stage the audience sees, and the Controller (or ViewModel) is the director translating audience reactions into script changes and telling the stage what to show." },
  what: "MVC separates data (Model), presentation (View) and input handling (Controller). MVVM (WPF, MAUI, SwiftUI, Vue) uses a ViewModel with bindable properties. Web frameworks (Django, Rails, ASP.NET MVC, Spring MVC) follow MVC.",
  tasks: ["mvc", "mvvm", "model view controller", "separate ui and logic"],
  code: {
    py: `class CounterModel:
    def __init__(self): self.value = 0
class CounterView:
    def render(self, value): print(f"Count: {value}")
class CounterController:
    def __init__(self, model, view): self.model, self.view = model, view
    def increment(self):
        self.model.value += 1
        self.view.render(self.model.value)`,
    js: `const model = { count: 0 };
const view = { render: (c) => (document.querySelector("#count").textContent = c) };
const controller = { increment() { model.count++; view.render(model.count); } };
document.querySelector("#inc").addEventListener("click", controller.increment);`
  },
  pit: ["'Massive view controllers' that swallow all logic."],
  rel: ["arch-layers", "ui-state", "observer"] },

{ id: "observer", cat: "arch", name: "Observer / publish–subscribe", lvl: 2, g: "bell",
  par: { t: "A newspaper subscription", d: "Readers subscribe once; whenever a new edition is printed, it is delivered to every subscriber. The printer doesn't need to know who they are, just the mailing list." },
  what: "A subject keeps a list of observers and notifies them on change. It decouples producers from consumers. Seen in UI events, reactive streams (RxJS), C# events, Node EventEmitter and message brokers.",
  tasks: ["observer pattern", "notify when changed", "event bus", "subscribe to updates"],
  code: {
    py: `class Subject:
    def __init__(self): self._subs = []
    def subscribe(self, fn): self._subs.append(fn); return lambda: self._subs.remove(fn)
    def publish(self, data):
        for fn in list(self._subs): fn(data)
prices = Subject()
unsubscribe = prices.subscribe(lambda p: print("new price", p))
prices.publish(9.99)`,
    js: `class Subject {
  #subs = new Set();
  subscribe(fn) { this.#subs.add(fn); return () => this.#subs.delete(fn); }
  publish(data) { this.#subs.forEach(fn => fn(data)); }
}`,
    java: `PropertyChangeSupport pcs = new PropertyChangeSupport(this);
pcs.addPropertyChangeListener(evt -> System.out.println(evt.getNewValue()));
pcs.firePropertyChange("price", old, newPrice);`,
    cs: `public event Action<decimal>? PriceChanged;
PriceChanged += p => Console.WriteLine($"new price {p}");
PriceChanged?.Invoke(9.99m);`,
    go: `type Subject struct{ subs []func(float64) }
func (s *Subject) Subscribe(f func(float64)) { s.subs = append(s.subs, f) }
func (s *Subject) Publish(p float64) { for _, f := range s.subs { f(p) } }`,
    rust: `struct Subject { subs: Vec<Box<dyn Fn(f64)>> }
impl Subject {
    fn subscribe(&mut self, f: impl Fn(f64) + 'static) { self.subs.push(Box::new(f)); }
    fn publish(&self, p: f64) { for f in &self.subs { f(p); } }
}`
  },
  pit: ["Forgetting to unsubscribe (memory leaks, ghost updates)."],
  rel: ["events", "channels", "mvc"] },

{ id: "state-machines", cat: "arch", name: "State machines", lvl: 2, g: "fork",
  par: { t: "A vending machine's moods", d: "A vending machine is always in exactly one state: idle, has-coins, dispensing, out-of-order. Each button press moves it along a fixed arrow, and impossible moves (dispense without coins) are simply not on the map." },
  what: "Model behaviour as states and allowed transitions triggered by events. It prevents impossible combinations of flags and makes complex flows (checkout, connection handling, game AI, protocol parsers) explicit and testable.",
  tasks: ["state machine", "workflow states", "order status flow", "game ai states", "finite automaton"],
  code: {
    py: `TRANSITIONS = {
    ("idle", "coin"): "ready",
    ("ready", "select"): "dispensing",
    ("dispensing", "done"): "idle",
}
def step(state, event):
    nxt = TRANSITIONS.get((state, event))
    if nxt is None: raise ValueError(f"{event} not allowed in {state}")
    return nxt`,
    js: `const machine = {
  idle: { coin: "ready" },
  ready: { select: "dispensing", refund: "idle" },
  dispensing: { done: "idle" },
};
const step = (s, e) => machine[s]?.[e] ?? (() => { throw new Error(\`\${e} in \${s}\`); })();`,
    rust: `enum State { Idle, Ready, Dispensing }
enum Event { Coin, Select, Done }
fn step(s: State, e: Event) -> Option<State> {
    match (s, e) {
        (State::Idle, Event::Coin) => Some(State::Ready),
        (State::Ready, Event::Select) => Some(State::Dispensing),
        (State::Dispensing, Event::Done) => Some(State::Idle),
        _ => None,
    }
}`
  },
  pit: ["Tracking state with many booleans (isLoading && !isError && hasData...)."],
  rel: ["enums", "switch", "game-loop"] },

{ id: "dependency-injection", cat: "arch", name: "Dependency injection", lvl: 3, g: "pipe",
  par: { t: "A camera with interchangeable lenses", d: "The camera body doesn't weld on one lens; you attach whichever lens the shot needs. Code that receives its tools (database, mailer) from outside can be handed real ones in production and fake ones in tests." },
  what: "Pass dependencies in (constructor or parameters) instead of creating them inside. Depend on interfaces. Frameworks (Spring, ASP.NET Core, NestJS, FastAPI Depends) can wire them automatically, but plain constructor injection is enough for most apps.",
  tasks: ["dependency injection", "make code testable", "mock database", "inversion of control"],
  code: {
    py: `class Notifier:
    def __init__(self, sender):          # injected
        self.sender = sender
    def welcome(self, user): self.sender.send(user.email, "Welcome!")
# production: Notifier(SmtpSender(...))   tests: Notifier(FakeSender())`,
    cs: `builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
public class Notifier(IEmailSender sender) {
    public Task Welcome(User u) => sender.SendAsync(u.Email, "Welcome!");
}`,
    java: `@Service class Notifier {
    private final EmailSender sender;
    Notifier(EmailSender sender) { this.sender = sender; }   // Spring injects
}`,
    go: `type Sender interface{ Send(to, body string) error }
type Notifier struct{ sender Sender }
func NewNotifier(s Sender) *Notifier { return &Notifier{sender: s} }`
  },
  pit: ["Service locators and global singletons hide dependencies again."],
  rel: ["interfaces", "unit-tests", "arch-layers"] },

{ id: "design-patterns", cat: "arch", name: "Common design patterns", lvl: 3, g: "blueprint",
  par: { t: "Standard building plans", d: "Builders don't reinvent the staircase. Design patterns are named, proven floor plans for recurring problems: a Factory is a workshop that builds the right part to order, an Adapter is a travel plug, a Strategy is a set of swappable drill bits." },
  what: "Creational: Factory, Builder, Singleton (use sparingly). Structural: Adapter, Decorator, Facade, Proxy. Behavioural: Strategy, Observer, Command (undo), Iterator, State. Use them to communicate intent, not as goals in themselves.",
  tasks: ["design patterns", "factory pattern", "strategy pattern", "adapter", "decorator", "singleton", "command pattern undo"],
  code: {
    py: `# Strategy: swap algorithms at runtime
def by_price(p): return p["price"]
def by_rating(p): return -p["rating"]
def sort_products(products, strategy): return sorted(products, key=strategy)

# Decorator: wrap behaviour
import functools, time
def timed(fn):
    @functools.wraps(fn)
    def wrapper(*a, **kw):
        t = time.perf_counter(); r = fn(*a, **kw)
        print(fn.__name__, time.perf_counter() - t); return r
    return wrapper`,
    js: `// Command pattern with undo
const history = [];
function run(cmd) { cmd.do(); history.push(cmd); }
function undo() { history.pop()?.undo(); }
run({ do: () => doc.insert("hi"), undo: () => doc.delete(2) });`,
    java: `// Factory
interface Exporter { void export(Report r); }
static Exporter forFormat(String f) {
    return switch (f) { case "pdf" -> new PdfExporter(); case "csv" -> new CsvExporter(); default -> throw new IllegalArgumentException(f); };
}`,
    cs: `// Adapter: make a legacy class fit a new interface
public class LegacyPrinterAdapter(LegacyPrinter old) : IPrinter {
    public void Print(string text) => old.PrintLine(text.ToUpperInvariant());
}`
  },
  pit: ["Pattern-itis: AbstractFactoryFactory for a 200-line app."],
  rel: ["interfaces", "observer", "state-machines", "composition"] },

/* ---------------- TESTING & SHIPPING ---------------- */
{ id: "unit-tests", cat: "ship", name: "Unit & integration testing", lvl: 2, g: "flask",
  par: { t: "Crash-testing car parts", d: "Car makers test each part on a bench (unit tests: does the brake pad grip?) and then the assembled car on a track (integration tests). Automated tests are a crash-test lab you can rerun in seconds after every change." },
  what: "Unit tests check one function/class in isolation; integration tests check parts working together (database, HTTP); end-to-end tests drive the real UI. Arrange-Act-Assert structure, fakes/mocks for slow dependencies, and running tests in CI on every push.",
  tasks: ["write a test", "unit test", "pytest", "jest", "mock", "test driven development", "assert"],
  code: {
    py: `# test_calc.py  ->  pytest
import pytest
from calc import divide
def test_divide():
    assert divide(10, 2) == 5
def test_divide_by_zero():
    with pytest.raises(ZeroDivisionError):
        divide(1, 0)`,
    js: `// calc.test.js  ->  npx vitest
import { describe, it, expect } from "vitest";
import { divide } from "./calc.js";
describe("divide", () => {
  it("divides", () => expect(divide(10, 2)).toBe(5));
  it("rejects zero", () => expect(() => divide(1, 0)).toThrow());
});`,
    java: `class CalcTest {
    @Test void divides() { assertEquals(5, Calc.divide(10, 2)); }
    @Test void rejectsZero() { assertThrows(ArithmeticException.class, () -> Calc.divide(1, 0)); }
}`,
    cs: `public class CalcTests {
    [Fact] public void Divides() => Assert.Equal(5, Calc.Divide(10, 2));
    [Fact] public void RejectsZero() => Assert.Throws<DivideByZeroException>(() => Calc.Divide(1, 0));
}`,
    cpp: `// Catch2
TEST_CASE("divide") {
    REQUIRE(divide(10, 2) == 5);
    REQUIRE_THROWS(divide(1, 0));
}`,
    go: `// calc_test.go  ->  go test ./...
func TestDivide(t *testing.T) {
    cases := []struct{ a, b, want int }{{10, 2, 5}, {9, 3, 3}}
    for _, c := range cases {
        if got, _ := Divide(c.a, c.b); got != c.want { t.Errorf("Divide(%d,%d)=%d want %d", c.a, c.b, got, c.want) }
    }
}`,
    rust: `#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn divides() { assert_eq!(divide(10, 2), Some(5)); }
    #[test] fn rejects_zero() { assert_eq!(divide(1, 0), None); }
}`
  },
  pit: ["Tests that depend on each other or on the current time.", "Testing implementation details so every refactor breaks tests."],
  rel: ["debugging", "dependency-injection", "ci-cd"] },

{ id: "git", cat: "ship", name: "Version control with Git", lvl: 1, g: "branch",
  par: { t: "Save points in a video game", d: "Each commit is a save point you can return to. Branches are parallel playthroughs where you try a risky path without ruining your main save. Merging brings the good discoveries back together." },
  what: "Git tracks snapshots (commits) of your project. Work on branches, write clear commit messages, push to a remote (GitHub, GitLab), and review changes through pull requests. .gitignore keeps build output and secrets out.",
  tasks: ["git", "save versions of code", "undo changes", "branch", "merge", "pull request", "github"],
  code: {
    bash: `git init
git add . && git commit -m "Add calculator UI"
git switch -c feature/history        # new branch
git commit -am "Store calculation history"
git switch main && git merge feature/history
git log --oneline --graph
git restore file.py                   # discard uncommitted edits to a file
git revert <commit>                   # undo a commit safely with a new commit
echo ".env" >> .gitignore`
  },
  pit: ["Committing secrets (they stay in history even after deletion).", "Giant commits mixing unrelated changes."],
  rel: ["ci-cd", "secrets"] },

{ id: "ci-cd", cat: "ship", name: "CI/CD pipelines", lvl: 2, g: "gear",
  par: { t: "A factory quality line", d: "Every new part that arrives goes down the same automatic line: inspected, assembled, tested, stamped and shipped. No human forgets a step, and broken parts never reach the customer." },
  what: "Continuous Integration runs build, lint and tests on every push. Continuous Delivery/Deployment packages and releases automatically after checks pass. Tools: GitHub Actions, GitLab CI, Azure Pipelines, Jenkins.",
  tasks: ["github actions", "automate tests", "continuous integration", "deploy automatically", "pipeline"],
  code: {
    bash: `# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: pip install -r requirements.txt
      - run: pytest`
  },
  pit: ["Flaky tests that everyone learns to ignore.", "Secrets printed in CI logs."],
  rel: ["unit-tests", "git", "deploy"] },

{ id: "deploy", cat: "ship", name: "Packaging & deployment", lvl: 2, g: "truck",
  par: { t: "Shipping containers", d: "Instead of loading loose goods (and hoping the ship has the right shelves), you pack everything into a standard container. Docker images are that container: your app plus exactly what it needs, runnable on any host." },
  what: "Ship apps as installers/executables (desktop), app-store packages (mobile), static sites (web front-ends), or container images/serverless functions (back-ends). Use environment-specific config, health checks, logs/metrics and a rollback plan.",
  tasks: ["deploy app", "docker", "host website", "make installer", "publish app", "container"],
  code: {
    bash: `# Dockerfile for a Python API
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

# build and run
docker build -t my-api .
docker run -p 8000:8000 --env-file .env my-api`
  },
  pit: ["Running containers as root.", "Baking secrets into images.", "No way to roll back a bad release."],
  rel: ["ci-cd", "env-vars", "compile-run"] }
);
