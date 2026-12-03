/* More concepts: concurrency, system, networking, storage. */
ATLAS.concepts.push(
/* ---------- CONCURRENCY ---------- */
{ id: "locks", cat: "async", name: "Locks, mutexes & atomics", lvl: 2, g: "lock",
  par: { t: "A single bathroom key", d: "Only the person holding the key may use the room. Everyone else waits in line. An atomic is a turnstile counter that can never miscount, even with a crowd pushing through." },
  what: "A mutex makes a critical section run one thread at a time. Read-write locks allow many readers or one writer. Atomics update single values without locks. Lock in a consistent order to avoid deadlock.",
  tasks: ["protect shared data between threads", "thread-safe counter", "avoid deadlock", "many readers one writer"],
  code: {
    py: `import threading
lock = threading.Lock()
count = 0
def work():
    global count
    for _ in range(100_000):
        with lock: count += 1`,
    js: `// Single-threaded, but Workers share memory with Atomics
const shared = new Int32Array(new SharedArrayBuffer(4));
Atomics.add(shared, 0, 1);`,
    java: `private final ReentrantLock lock = new ReentrantLock();
lock.lock(); try { count++; } finally { lock.unlock(); }
AtomicInteger hits = new AtomicInteger(); hits.incrementAndGet();
synchronized (this) { balance -= amt; }`,
    cs: `private readonly object _gate = new();
lock (_gate) { _count++; }
Interlocked.Increment(ref _hits);`,
    cpp: `std::mutex mu; int count = 0;
{ std::scoped_lock lk(mu); count++; }
std::atomic<int> hits{0}; hits++;`,
    go: `var mu sync.Mutex
mu.Lock(); count++; mu.Unlock()
var hits atomic.Int64; hits.Add(1)`,
    rust: `use std::sync::{Arc, Mutex, atomic::{AtomicU64, Ordering}};
let count = Arc::new(Mutex::new(0));
*count.lock().unwrap() += 1;
static HITS: AtomicU64 = AtomicU64::new(0);
HITS.fetch_add(1, Ordering::Relaxed);`
  },
  pit: ["Two locks taken in opposite orders by two threads deadlock.", "Never do slow I/O while holding a lock."],
  rel: ["race-conditions", "threads", "channels", "transactions"] },

{ id: "thread-pools", cat: "async", name: "Thread pools, workers & parallelism", lvl: 2, g: "team",
  par: { t: "A staffing agency", d: "Hiring and firing a worker for each tiny job is wasteful. A pool keeps a fixed crew busy: jobs go in a queue, the next free worker takes one." },
  what: "Pools reuse a fixed set of threads or processes. Use them for CPU-heavy work across cores (parallelism) or many blocking I/O calls. Size CPU pools near the core count; I/O pools can be bigger.",
  tasks: ["use all CPU cores", "process many files in parallel", "run blocking work off the UI thread", "limit how many tasks run at once"],
  code: {
    py: `from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
with ProcessPoolExecutor() as pool:            # CPU-bound: sidesteps the GIL
    hashes = list(pool.map(hash_file, paths))
with ThreadPoolExecutor(max_workers=16) as pool:  # I/O-bound
    pages = list(pool.map(fetch, urls))`,
    js: `// worker.js: onmessage = e => postMessage(heavy(e.data));
const w = new Worker("worker.js");
w.onmessage = e => show(e.data);
w.postMessage(bigInput);`,
    java: `ExecutorService pool = Executors.newFixedThreadPool(Runtime.getRuntime().availableProcessors());
List<Future<String>> fs = pool.invokeAll(tasks);
pool.shutdown();`,
    cs: `Parallel.ForEach(files, f => Hash(f));
var results = await Task.WhenAll(urls.Select(FetchAsync));`,
    cpp: `#include <execution>
std::for_each(std::execution::par, v.begin(), v.end(), work);
auto f = std::async(std::launch::async, heavy, x);`,
    go: `jobs := make(chan string)
for w := 0; w < runtime.NumCPU(); w++ { go func() { for p := range jobs { hash(p) } }() }`,
    rust: `use rayon::prelude::*;
let hashes: Vec<_> = paths.par_iter().map(hash_file).collect();`
  },
  pit: ["Python threads do not speed up CPU-bound code (GIL): use processes.", "Unbounded parallelism can overwhelm a server or the disk."],
  rel: ["threads", "async-await", "go-goroutines", "locks"] },

{ id: "promises-futures", cat: "async", name: "Promises, futures & tasks", lvl: 2, g: "pager",
  par: { t: "A restaurant buzzer", d: "Order food and you get a buzzer, not the meal. You can do other things; the buzzer goes off when your order is ready, or tells you the kitchen messed up." },
  what: "A promise/future/task is a placeholder for a result that arrives later. You can wait for it, chain steps, combine many (all, race, any) and handle failure. async/await is nicer syntax over the same thing.",
  tasks: ["wait for several requests at once", "take whichever finishes first", "chain async steps", "convert a callback API to a promise"],
  code: {
    py: `import asyncio
async def main():
    a, b = await asyncio.gather(fetch("a"), fetch("b"))
    done = await asyncio.wait_for(fetch("slow"), timeout=3)`,
    js: `const [a, b] = await Promise.all([fetch("/a"), fetch("/b")]);
const first = await Promise.race([fetch("/x"), timeout(3000)]);
const results = await Promise.allSettled(jobs);
const wait = (ms) => new Promise(res => setTimeout(res, ms));`,
    java: `CompletableFuture<String> f = CompletableFuture.supplyAsync(() -> fetch("a"))
    .thenApply(String::toUpperCase).exceptionally(e -> "fallback");
CompletableFuture.allOf(f1, f2).join();`,
    cs: `var tasks = new[] { FetchAsync("a"), FetchAsync("b") };
var all = await Task.WhenAll(tasks);
var first = await Task.WhenAny(tasks);`,
    cpp: `std::future<int> f = std::async(std::launch::async, compute);
int v = f.get();`,
    go: `// Go uses goroutines + channels instead
ch := make(chan string, 1); go func() { ch <- fetch("a") }(); v := <-ch`,
    rust: `let (a, b) = tokio::join!(fetch("a"), fetch("b"));
tokio::select! { r = fetch("x") => {}, _ = sleep(Duration::from_secs(3)) => {} }`
  },
  pit: ["An unawaited promise swallows its error.", "Promise.all fails fast: use allSettled to get every outcome."],
  rel: ["async-await", "event-loop", "cancellation", "retries"] },

{ id: "cancellation", cat: "async", name: "Cancellation & timeouts", lvl: 3, g: "clock",
  par: { t: "Calling off the search party", d: "When the lost hiker turns up, you radio every search team to come home. A cancellation token is that radio: every task listens and stops cleanly when told." },
  what: "Long tasks should be stoppable: user pressed Cancel, a request timed out, the server is shutting down. Pass a token/context/signal down the call chain and check it, so work and resources are released.",
  tasks: ["cancel a download", "stop work when the user leaves the page", "timeout a slow operation", "shut down a server gracefully"],
  code: {
    py: `task = asyncio.create_task(download())
task.cancel()
try: await task
except asyncio.CancelledError: print("stopped")`,
    js: `const ctrl = new AbortController();
fetch(url, { signal: ctrl.signal }).catch(e => e.name === "AbortError" && console.log("cancelled"));
cancelBtn.onclick = () => ctrl.abort();`,
    java: `Future<?> f = pool.submit(task);
f.cancel(true);   // interrupts; task must check Thread.interrupted()`,
    cs: `using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(10));
await DownloadAsync(url, cts.Token);
// inside: token.ThrowIfCancellationRequested();`,
    cpp: `std::jthread t([](std::stop_token st) { while (!st.stop_requested()) work(); });
t.request_stop();`,
    go: `ctx, cancel := context.WithCancel(r.Context())
defer cancel()
select { case <-ctx.Done(): return ctx.Err(); case v := <-results: use(v) }`,
    rust: `let handle = tokio::spawn(download());
handle.abort();`
  },
  pit: ["Cancellation is cooperative: code must check the token.", "Clean up partial files on cancel."],
  rel: ["promises-futures", "go-goroutines", "retries", "resource-cleanup"] },

/* ---------- FILES & SYSTEM ---------- */
{ id: "streams-buffers", cat: "io", name: "Streams & buffers", lvl: 2, g: "pipe",
  par: { t: "A garden hose", d: "You do not need the whole lake in a bucket to water the garden. A stream is a hose: data flows through a little at a time, and a buffer is the small tank that smooths out the flow." },
  what: "Streams read or write data in chunks so you can handle files bigger than memory, start sending before you finish reading, and pipe one step into the next (read, gunzip, parse, upload). Buffering batches small writes.",
  tasks: ["copy a large file", "process a file bigger than RAM", "pipe data between steps", "upload while reading"],
  code: {
    py: `with open("big.bin", "rb") as src, open("copy.bin", "wb") as dst:
    while chunk := src.read(1024 * 1024):
        dst.write(chunk)
import shutil; shutil.copyfileobj(src, dst)`,
    js: `import { pipeline } from "node:stream/promises";
import { createReadStream, createWriteStream } from "node:fs";
import { createGzip } from "node:zlib";
await pipeline(createReadStream("big.log"), createGzip(), createWriteStream("big.log.gz"));`,
    java: `try (var in = new BufferedInputStream(Files.newInputStream(src));
     var out = Files.newOutputStream(dst)) { in.transferTo(out); }`,
    cs: `await using var src = File.OpenRead("big.bin");
await using var dst = File.Create("copy.bin");
await src.CopyToAsync(dst);`,
    cpp: `std::ifstream in("big.bin", std::ios::binary);
std::ofstream out("copy.bin", std::ios::binary);
out << in.rdbuf();`,
    go: `src, _ := os.Open("big.bin"); dst, _ := os.Create("copy.bin")
io.Copy(dst, src)   // Readers and Writers compose: gzip.NewWriter(dst)`,
    rust: `let mut src = BufReader::new(File::open("big.bin")?);
let mut dst = BufWriter::new(File::create("copy.bin")?);
std::io::copy(&mut src, &mut dst)?;`
  },
  pit: ["Forgetting to flush a buffered writer loses the tail of the data.", "Text mode on Windows changes line endings: use binary for non-text."],
  rel: ["files", "iterators-generators", "compression", "binary-data"] },

{ id: "binary-data", cat: "io", name: "Binary data, bytes & file formats", lvl: 3, g: "chip",
  par: { t: "Reading a barcode", d: "A binary file is a barcode: meaningless stripes unless you know the format. Headers say what kind of file it is (magic numbers), and fixed positions hold sizes and offsets." },
  what: "Read and write raw bytes, pack numbers with a known size and endianness, recognize file types by magic numbers, and parse headers. Essential for file scanners, image tools, network protocols and encryption.",
  tasks: ["read the first bytes of a file", "detect a file's real type", "pack integers into bytes", "convert bytes to hex"],
  code: {
    py: `import struct
with open("app.exe", "rb") as f: head = f.read(4)
if head[:2] == b"MZ": print("Windows executable")
if head == b"%PDF": print("PDF")
packed = struct.pack("<IH", 1024, 7)        # little-endian u32, u16
size, kind = struct.unpack("<IH", packed)
print(head.hex(" "))`,
    js: `const buf = await fs.readFile("img.png");
const isPng = buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
const view = new DataView(new ArrayBuffer(6));
view.setUint32(0, 1024, true);`,
    java: `ByteBuffer bb = ByteBuffer.allocate(6).order(ByteOrder.LITTLE_ENDIAN);
bb.putInt(1024).putShort((short) 7);`,
    cs: `using var br = new BinaryReader(File.OpenRead(path));
var magic = br.ReadBytes(2);
Convert.ToHexString(magic);`,
    cpp: `std::ifstream f(path, std::ios::binary);
char magic[2]; f.read(magic, 2);
uint32_t n; f.read(reinterpret_cast<char*>(&n), sizeof n);`,
    go: `var hdr struct{ Size uint32; Kind uint16 }
binary.Read(r, binary.LittleEndian, &hdr)
hex.EncodeToString(b)`,
    rust: `let bytes = std::fs::read(path)?;
let size = u32::from_le_bytes(bytes[0..4].try_into()?);`
  },
  pit: ["Never trust sizes read from a file: check them against the real length.", "File extensions lie: check magic bytes."],
  rel: ["files", "bitwise", "encoding-vs-encryption", "signature-scanning"] },

{ id: "compression", cat: "io", name: "Compression & archives", lvl: 2, g: "box",
  par: { t: "Vacuum-packing clothes", d: "Compression squeezes the air (repetition) out of data so it takes less room, and unpacking puffs it back exactly as it was." },
  what: "gzip/deflate, zstd and brotli shrink data for storage and transfer; zip and tar bundle files. Compress before you encrypt (encrypted data does not compress). Beware zip bombs and path traversal when extracting.",
  tasks: ["zip a folder", "gzip a file", "extract an archive safely", "compress an HTTP response"],
  code: {
    py: `import gzip, shutil, zipfile
with open("a.log", "rb") as s, gzip.open("a.log.gz", "wb") as d: shutil.copyfileobj(s, d)
shutil.make_archive("backup", "zip", "my_folder")
with zipfile.ZipFile("x.zip") as z:
    for m in z.namelist():
        if m.startswith("/") or ".." in m: raise ValueError("unsafe path")
    z.extractall("out")`,
    js: `import { gzipSync, gunzipSync } from "node:zlib";
const small = gzipSync(Buffer.from(text));
// browser: new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"))`,
    java: `try (var out = new GZIPOutputStream(Files.newOutputStream(Path.of("a.gz")))) { out.write(data); }`,
    cs: `ZipFile.CreateFromDirectory("my_folder", "backup.zip");
using var gz = new GZipStream(File.Create("a.gz"), CompressionLevel.Optimal);`,
    go: `zw := gzip.NewWriter(f); zw.Write(data); zw.Close()`,
    rust: `use flate2::{write::GzEncoder, Compression};
let mut e = GzEncoder::new(File::create("a.gz")?, Compression::default());
e.write_all(&data)?;`,
    bash: `tar -czf backup.tgz my_folder && tar -xzf backup.tgz -C out`
  },
  pit: ["Zip slip: entries named ../../etc/passwd escape the target folder.", "Limit total extracted size to stop zip bombs."],
  rel: ["streams-buffers", "path-traversal", "files"] },

{ id: "scheduling", cat: "io", name: "Scheduled & background jobs", lvl: 2, g: "clock",
  par: { t: "An alarm clock and a night shift", d: "Some work runs when the alarm rings (every day at 2am); some runs on the night shift while the shop is closed (queued background jobs)." },
  what: "Run tasks on a schedule (cron, Task Scheduler, timers) or hand slow work to a background worker via a queue so requests return fast. Make jobs idempotent and observable.",
  tasks: ["run a script every night", "send emails in the background", "run a task every 5 minutes", "retry failed jobs"],
  code: {
    bash: `# crontab -e : minute hour day month weekday
0 2 * * * /usr/bin/python3 /opt/app/backup.py >> /var/log/backup.log 2>&1
*/5 * * * * curl -fsS https://example.com/health
# Windows: schtasks /create /sc daily /st 02:00 /tn Backup /tr "python backup.py"`,
    py: `import schedule, time
schedule.every(5).minutes.do(check_prices)
while True: schedule.run_pending(); time.sleep(1)
# queues: Celery / RQ  ->  send_email.delay(user_id)`,
    js: `import cron from "node-cron";
cron.schedule("0 2 * * *", backup);
// queues: BullMQ  ->  await queue.add("email", { userId })`,
    java: `@Scheduled(cron = "0 0 2 * * *") public void backup() {}   // Spring`,
    cs: `public class Worker : BackgroundService {
  protected override async Task ExecuteAsync(CancellationToken ct) {
    while (!ct.IsCancellationRequested) { await Work(); await Task.Delay(TimeSpan.FromMinutes(5), ct); } } }`,
    go: `t := time.NewTicker(5 * time.Minute)
for range t.C { checkPrices() }`,
    rust: `let mut iv = tokio::time::interval(Duration::from_secs(300));
loop { iv.tick().await; check_prices().await; }`
  },
  pit: ["Two overlapping runs of the same job can corrupt data: lock or skip.", "Cron uses the server's time zone."],
  rel: ["timers", "message-queues", "processes", "retries"] },

{ id: "os-info", cat: "io", name: "OS, platform & permissions", lvl: 2, g: "terminal",
  par: { t: "Knowing which country you are in", d: "Driving on the left or right, plug shapes, opening hours: a program must adapt to the OS it lands on, and respect who owns which doors (permissions)." },
  what: "Detect the OS and architecture, find standard folders (home, temp, app data), handle path separators and line endings, check file permissions and whether the program runs as admin. Run with the least privilege needed.",
  tasks: ["detect Windows vs Mac vs Linux", "find the user's home folder", "store app settings in the right place", "check file permissions"],
  code: {
    py: `import platform, os, pathlib, tempfile
platform.system()          # 'Windows', 'Darwin', 'Linux'
home = pathlib.Path.home()
tmp = tempfile.gettempdir()
os.access("data.db", os.W_OK)
os.chmod("secret.key", 0o600)     # owner read/write only (POSIX)`,
    js: `import os from "node:os";
os.platform(); os.homedir(); os.tmpdir(); os.EOL;
await fs.chmod("secret.key", 0o600);`,
    java: `System.getProperty("os.name"); System.getProperty("user.home");`,
    cs: `OperatingSystem.IsWindows();
Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);`,
    cpp: `#ifdef _WIN32
  // Windows-only code
#endif
std::filesystem::temp_directory_path();`,
    go: `runtime.GOOS; os.UserHomeDir(); os.UserConfigDir()`,
    rust: `std::env::consts::OS; dirs::config_dir();
#[cfg(windows)] fn only_windows() {}`
  },
  pit: ["Hard-coded C:\\ or /home paths break elsewhere.", "Never require admin unless the task truly needs it."],
  rel: ["paths", "env-vars", "least-privilege", "processes"] },

/* ---------- NETWORKING ---------- */
{ id: "urls-dns", cat: "net", name: "URLs, DNS & ports", lvl: 1, g: "map",
  par: { t: "A postal address", d: "A URL is a full postal address: the protocol is the delivery service, the domain is the city and street (looked up in the DNS phone book to get the real number), the port is the apartment, the path is the room." },
  what: "Parse and build URLs safely (scheme, host, port, path, query, fragment), percent-encode values, resolve hostnames with DNS, and know common ports (80 HTTP, 443 HTTPS, 22 SSH, 53 DNS, 5432 Postgres).",
  tasks: ["parse a URL", "add query parameters safely", "look up an IP address", "encode special characters in a URL"],
  code: {
    py: `from urllib.parse import urlparse, urlencode, quote
u = urlparse("https://api.example.com:8443/v1/items?q=cat#top")
u.hostname, u.port, u.path
url = "https://api.example.com/search?" + urlencode({"q": "rock & roll"})
import socket; socket.gethostbyname("example.com")`,
    js: `const u = new URL("https://api.example.com/v1/items");
u.searchParams.set("q", "rock & roll");
u.toString();   // ...items?q=rock+%26+roll
encodeURIComponent("a/b c");`,
    java: `URI u = URI.create("https://example.com/a?b=c");
InetAddress.getByName("example.com");
URLEncoder.encode("rock & roll", StandardCharsets.UTF_8);`,
    cs: `var u = new Uri("https://example.com/a?b=c");
Uri.EscapeDataString("rock & roll");
await Dns.GetHostAddressesAsync("example.com");`,
    go: `u, _ := url.Parse("https://example.com/a")
q := u.Query(); q.Set("q", "rock & roll"); u.RawQuery = q.Encode()
net.LookupHost("example.com")`,
    rust: `let mut u = url::Url::parse("https://example.com/a")?;
u.query_pairs_mut().append_pair("q", "rock & roll");`,
    bash: `nslookup example.com
dig +short example.com`
  },
  pit: ["Concatenating user text into URLs without encoding breaks or injects parameters.", "Validate hosts before fetching user-supplied URLs (SSRF)."],
  rel: ["net-basics", "http-client", "injection"] },

{ id: "http-server", cat: "net", name: "Building an HTTP server", lvl: 2, g: "house",
  par: { t: "A shop counter", d: "A server stands at a counter waiting for customers. Each request names what it wants (method + path); the router sends it to the right clerk (handler), who hands back a response with a status and goods." },
  what: "Listen on a port, route method+path to handlers, read query/body/headers, return status codes and JSON or HTML. Add middleware for logging, auth, CORS and errors. Frameworks: FastAPI/Flask, Express, Spring, ASP.NET, net/http, axum.",
  tasks: ["make a web server", "return JSON from an endpoint", "serve static files", "read a POST body", "add middleware"],
  code: {
    py: `from fastapi import FastAPI, HTTPException
app = FastAPI()
items = {}
@app.get("/items/{id}")
def get_item(id: int):
    if id not in items: raise HTTPException(404, "not found")
    return items[id]
# uvicorn main:app --reload`,
    js: `import express from "express";
const app = express();
app.use(express.json());
app.get("/items/:id", (req, res) => res.json({ id: req.params.id }));
app.post("/items", (req, res) => res.status(201).json(req.body));
app.listen(3000);`,
    java: `@RestController class Items {
  @GetMapping("/items/{id}") Item get(@PathVariable long id) { return repo.findById(id).orElseThrow(); } }`,
    cs: `var app = WebApplication.Create();
app.MapGet("/items/{id:int}", (int id) => Results.Ok(new { id }));
app.Run();`,
    cpp: `// cpp-httplib
httplib::Server s;
s.Get("/hi", [](auto&, auto& res) { res.set_content("hi", "text/plain"); });
s.listen("0.0.0.0", 8080);`,
    go: `mux := http.NewServeMux()
mux.HandleFunc("GET /items/{id}", func(w http.ResponseWriter, r *http.Request) {
    json.NewEncoder(w).Encode(map[string]string{"id": r.PathValue("id")})
})
http.ListenAndServe(":8080", mux)`,
    rust: `let app = axum::Router::new().route("/items/:id", get(|Path(id): Path<u32>| async move { Json(id) }));
axum::serve(tokio::net::TcpListener::bind("0.0.0.0:8080").await?, app).await?;`
  },
  pit: ["Binding to 0.0.0.0 exposes the server to the network; 127.0.0.1 keeps it local.", "Never return stack traces to clients."],
  rel: ["rest-api", "client-server", "middleware", "cors"] },

{ id: "cors", cat: "net", name: "CORS & the same-origin policy", lvl: 2, g: "shield",
  par: { t: "A building's visitor policy", d: "By default a web page may only talk to its own building. CORS headers are the server's guest list saying which other buildings' visitors are allowed in." },
  what: "Browsers block scripts on one origin (scheme+host+port) from reading responses from another unless the server sends Access-Control-Allow-Origin. Preflight OPTIONS requests check permission for non-simple requests. CORS is enforced by browsers, not servers.",
  tasks: ["fix 'blocked by CORS policy'", "let my frontend call my API", "allow cookies cross-origin"],
  code: {
    js: `// Express
import cors from "cors";
app.use(cors({ origin: ["https://myapp.com"], credentials: true }));`,
    py: `from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=["https://myapp.com"],
                   allow_methods=["*"], allow_headers=["*"], allow_credentials=True)`,
    cs: `builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("https://myapp.com").AllowAnyHeader()));
app.UseCors();`,
    go: `w.Header().Set("Access-Control-Allow-Origin", "https://myapp.com")`,
    java: `@CrossOrigin(origins = "https://myapp.com")`
  },
  pit: ["Allow-Origin * cannot be combined with credentials.", "CORS is not authentication: non-browser clients ignore it."],
  rel: ["http-server", "xss", "csrf"] },

{ id: "webhooks", cat: "net", name: "Webhooks & callbacks over HTTP", lvl: 2, g: "bell",
  par: { t: "'Call me when it ships'", d: "Instead of phoning the store every hour (polling), you leave your number and they call you when the parcel ships. A webhook is that phone number." },
  what: "A webhook is an HTTP endpoint you expose that another service POSTs to when an event happens (payment succeeded, push to repo). Verify the signature, respond fast, process in the background, and handle duplicates.",
  tasks: ["receive payment notifications", "react to GitHub pushes", "verify a webhook signature"],
  code: {
    py: `import hmac, hashlib
@app.post("/webhook")
async def hook(req: Request):
    body = await req.body()
    sig = req.headers.get("X-Signature", "")
    good = hmac.new(SECRET, body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, good): raise HTTPException(401)
    queue.enqueue(handle_event, body)      # process later
    return {"ok": True}`,
    js: `app.post("/webhook", express.raw({ type: "*/*" }), (req, res) => {
  const good = crypto.createHmac("sha256", SECRET).update(req.body).digest("hex");
  const sig = req.get("X-Signature") || "";
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return res.sendStatus(401);
  res.sendStatus(200); queue.add(JSON.parse(req.body));
});`,
    go: `mac := hmac.New(sha256.New, secret); mac.Write(body)
if !hmac.Equal([]byte(sig), []byte(hex.EncodeToString(mac.Sum(nil)))) { http.Error(w, "bad", 401) }`
  },
  pit: ["Senders retry: use the event id to ignore duplicates.", "Compare signatures in constant time."],
  rel: ["http-server", "digital-signatures", "message-queues", "hashing"] },

{ id: "pagination", cat: "net", name: "Pagination, filtering & sorting APIs", lvl: 2, g: "book",
  par: { t: "A book with page numbers", d: "Nobody reads 10,000 records at once. The API hands over one page and a bookmark; you ask for the next page using the bookmark." },
  what: "List endpoints return a page plus a way to get the next: offset/limit (simple) or cursor/keyset (stable and fast). Support filter and sort parameters and cap the page size.",
  tasks: ["return results in pages", "load the next page", "infinite scroll from an API", "sort and filter API results"],
  code: {
    sql: `-- offset (slow on deep pages)
SELECT * FROM posts ORDER BY id LIMIT 20 OFFSET 40;
-- keyset / cursor (fast)
SELECT * FROM posts WHERE id > :last_id ORDER BY id LIMIT 20;`,
    py: `@app.get("/posts")
def posts(after: int = 0, limit: int = Query(20, le=100)):
    rows = db.execute("SELECT * FROM posts WHERE id > ? ORDER BY id LIMIT ?", (after, limit)).fetchall()
    return {"items": rows, "next": rows[-1]["id"] if rows else None}`,
    js: `let cursor = 0, all = [];
do {
  const r = await (await fetch(\`/posts?after=\${cursor}\`)).json();
  all.push(...r.items); cursor = r.next;
} while (cursor);`
  },
  pit: ["Never let clients request unlimited page sizes.", "Offset pages shift when rows are inserted: items get skipped or repeated."],
  rel: ["rest-api", "databases", "lazy-evaluation"] },

{ id: "rpc-graphql", cat: "net", name: "GraphQL, gRPC & RPC", lvl: 3, g: "phone",
  par: { t: "Ordering à la carte vs set menu", d: "REST serves set menus at fixed URLs. GraphQL lets you write exactly which dishes you want on one order slip. gRPC is a direct phone line to the kitchen with a strict menu contract." },
  what: "GraphQL: one endpoint, clients query exactly the fields they need, typed schema. gRPC: binary Protocol Buffers over HTTP/2, generated clients, streaming, great between services. Choose REST by default unless these benefits matter.",
  tasks: ["fetch exactly the fields I need", "fast service-to-service calls", "define an API schema"],
  code: {
    js: `// GraphQL query from a client
const res = await fetch("/graphql", { method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ query: "{ user(id: 7) { name posts(last: 3) { title } } }" }) });`,
    go: `// greeter.proto
// service Greeter { rpc SayHello (HelloRequest) returns (HelloReply); }
// protoc --go_out=. --go-grpc_out=. greeter.proto
resp, err := client.SayHello(ctx, &pb.HelloRequest{Name: "Ada"})`,
    py: `import grpc, greeter_pb2, greeter_pb2_grpc
stub = greeter_pb2_grpc.GreeterStub(grpc.insecure_channel("localhost:50051"))
print(stub.SayHello(greeter_pb2.HelloRequest(name="Ada")).message)`
  },
  pit: ["GraphQL needs query depth/cost limits or one query can overload the server.", "gRPC is awkward from browsers without a proxy."],
  rel: ["rest-api", "serialization-formats", "client-server"] },

{ id: "email", cat: "net", name: "Sending email & notifications", lvl: 2, g: "mail",
  par: { t: "The post office", d: "Your app writes the letter, but a post office (SMTP server or email API) delivers it. Stamps and seals (SPF, DKIM) prove the letter really came from you." },
  what: "Send email via SMTP or a provider API (SES, SendGrid, Mailgun). Use TLS, keep credentials in secrets, send from a background job, and set up SPF/DKIM/DMARC so mail is not marked as spam. Push notifications use platform services (APNs, FCM, Web Push).",
  tasks: ["send an email from code", "send a password reset email", "push notification to phones"],
  code: {
    py: `import smtplib, ssl, os
from email.message import EmailMessage
msg = EmailMessage()
msg["From"], msg["To"], msg["Subject"] = "app@example.com", to, "Reset your password"
msg.set_content(f"Use this link within 30 minutes: {link}")
with smtplib.SMTP("smtp.example.com", 587) as s:
    s.starttls(context=ssl.create_default_context())
    s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASS"])
    s.send_message(msg)`,
    js: `import nodemailer from "nodemailer";
const t = nodemailer.createTransport({ host: "smtp.example.com", port: 587, auth: { user, pass } });
await t.sendMail({ from: "app@example.com", to, subject: "Hi", text: "Hello" });`,
    cs: `using var c = new SmtpClient("smtp.example.com", 587) { EnableSsl = true, Credentials = new NetworkCredential(u, p) };
await c.SendMailAsync("app@example.com", to, "Hi", "Hello");`,
    go: `smtp.SendMail("smtp.example.com:587", smtp.PlainAuth("", user, pass, "smtp.example.com"), from, []string{to}, msg)`
  },
  pit: ["Never put user input into headers unchecked (header injection).", "Reset links must be single-use and expire."],
  rel: ["secrets", "scheduling", "auth-tokens"] },

/* ---------- DATA HANDLING & STORAGE ---------- */
{ id: "serialization-formats", cat: "store", name: "XML, YAML, TOML & binary formats", lvl: 2, g: "file",
  par: { t: "Packing styles for shipping", d: "The same furniture can ship flat-packed (binary: small, fast, needs instructions), in labelled boxes (JSON), or with a full inventory sheet on every box (XML). Pick the packing the receiver expects." },
  what: "Serialization turns objects into bytes or text and back. JSON for APIs, YAML/TOML for config, XML for documents and older systems, Protocol Buffers / MessagePack / CBOR for compact binary. Never deserialize untrusted data with formats that can create arbitrary objects.",
  tasks: ["read a YAML config", "parse XML", "save objects compactly", "read a TOML file"],
  code: {
    py: `import tomllib, yaml, xml.etree.ElementTree as ET
cfg = tomllib.load(open("pyproject.toml", "rb"))
data = yaml.safe_load(open("config.yaml"))      # never yaml.load on untrusted input
root = ET.fromstring("<users><user id='1'>Ada</user></users>")
for u in root.iter("user"): print(u.get("id"), u.text)`,
    js: `import YAML from "yaml";
const cfg = YAML.parse(await fs.readFile("config.yaml", "utf8"));
const doc = new DOMParser().parseFromString(xml, "application/xml");`,
    java: `var mapper = new ObjectMapper(new YAMLFactory());
Config c = mapper.readValue(new File("config.yaml"), Config.class);`,
    cs: `var doc = XDocument.Load("users.xml");
foreach (var u in doc.Descendants("user")) Console.WriteLine(u.Attribute("id")?.Value);`,
    go: `var c Config
yaml.Unmarshal(data, &c)
xml.Unmarshal(data, &users)`,
    rust: `#[derive(serde::Deserialize)] struct Config { port: u16 }
let c: Config = toml::from_str(&text)?;
let y: Config = serde_yaml::from_str(&text)?;`
  },
  pit: ["Python pickle, Java serialization and yaml.load can execute code from untrusted input.", "Disable external entities in XML parsers (XXE)."],
  rel: ["json", "csv", "insecure-deserialization", "config"] },

{ id: "sql-queries", cat: "store", name: "SQL queries: joins, grouping & indexes", lvl: 2, g: "database",
  par: { t: "Cross-referencing filing cabinets", d: "Customers are in one cabinet, orders in another. A JOIN lays matching folders side by side; GROUP BY stacks them into piles and counts each pile; an index is the cabinet's alphabetical tab." },
  what: "SELECT with WHERE, JOIN (inner, left), GROUP BY with aggregates (COUNT, SUM, AVG), HAVING, ORDER BY, LIMIT, subqueries and CTEs. Indexes make lookups fast; EXPLAIN shows the plan.",
  tasks: ["combine two tables", "count rows per category", "top 10 customers by spend", "speed up a slow query", "find rows with no match"],
  code: {
    sql: `SELECT c.name, COUNT(o.id) AS orders, SUM(o.total) AS spent
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE c.created_at >= '2026-01-01'
GROUP BY c.id, c.name
HAVING SUM(o.total) > 100
ORDER BY spent DESC
LIMIT 10;

CREATE INDEX idx_orders_customer ON orders(customer_id);
EXPLAIN SELECT * FROM orders WHERE customer_id = 7;

WITH recent AS (SELECT * FROM orders WHERE created_at > now() - interval '7 days')
SELECT customer_id, COUNT(*) FROM recent GROUP BY customer_id;`,
    py: `rows = conn.execute("""SELECT c.name, COUNT(o.id) FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id""").fetchall()`
  },
  pit: ["SELECT * in production code breaks when columns change.", "Every index speeds reads but slows writes.", "Always use parameters, never string concatenation."],
  rel: ["databases", "injection", "orm", "transactions"] },

{ id: "nosql", cat: "store", name: "NoSQL: documents, key-value & caches", lvl: 2, g: "drawers",
  par: { t: "Folders vs labelled jars", d: "A document store keeps each customer's whole folder together. A key-value store is a wall of labelled jars: hand it a label, get the jar, instantly." },
  what: "Document DBs (MongoDB, Firestore) store JSON-like records with flexible fields. Key-value stores (Redis) are blazing fast for caches, sessions, counters and queues. Wide-column and graph DBs serve special workloads. Pick by access pattern.",
  tasks: ["store flexible JSON records", "cache results in Redis", "store user sessions", "count page views fast"],
  code: {
    py: `import redis
r = redis.Redis()
r.set("session:abc", user_id, ex=3600)
r.incr("views:home")
from pymongo import MongoClient
db = MongoClient()["shop"]
db.orders.insert_one({"user": 7, "items": ["tea"], "total": 4.5})
list(db.orders.find({"user": 7}).sort("total", -1))`,
    js: `await redis.set("session:abc", userId, { EX: 3600 });
await db.collection("orders").find({ user: 7 }).toArray();`,
    cs: `var db = ConnectionMultiplexer.Connect("localhost").GetDatabase();
await db.StringSetAsync("k", "v", TimeSpan.FromHours(1));`,
    go: `rdb.Set(ctx, "session:abc", uid, time.Hour)`
  },
  pit: ["Never expose Redis or MongoDB to the internet without auth.", "Without a schema you must validate in code."],
  rel: ["databases", "caching", "json"] },

{ id: "migrations", cat: "store", name: "Schema migrations", lvl: 2, g: "branch",
  par: { t: "Renovation plans", d: "You cannot rebuild a shop while customers are inside. Migrations are numbered renovation plans applied in order, so every copy of the database (yours, staging, production) ends up laid out the same." },
  what: "Version your database schema with migration files (create table, add column, add index) applied in order by a tool (Alembic, Prisma, Flyway, EF Core, golang-migrate, sqlx). Prefer additive, backward-compatible changes.",
  tasks: ["add a column to a live database", "keep dev and prod databases in sync", "roll back a schema change"],
  code: {
    sql: `-- 0003_add_email_verified.sql
ALTER TABLE users ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE;
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);`,
    bash: `alembic revision -m "add email_verified" && alembic upgrade head
npx prisma migrate dev --name add_email_verified
dotnet ef migrations add AddEmailVerified && dotnet ef database update`,
    py: `def upgrade():
    op.add_column("users", sa.Column("email_verified", sa.Boolean(), server_default="false"))`
  },
  pit: ["Renaming or dropping a column breaks the old app version still running during deploy.", "Back up before running migrations in production."],
  rel: ["databases", "orm", "deploy", "git"] },

{ id: "data-cleaning", cat: "store", name: "Data wrangling & cleaning", lvl: 2, g: "sieve",
  par: { t: "Washing vegetables before cooking", d: "Real data arrives muddy: blanks, typos, duplicates, numbers stored as text. Clean it before analysis or the dish is ruined." },
  what: "Load tabular data, fix types, trim and normalize text, handle missing values, remove duplicates, group and aggregate, and join datasets. pandas/polars (Python), LINQ, Java streams, or SQL do most of it.",
  tasks: ["remove duplicate rows", "fill missing values", "group and summarize a spreadsheet", "merge two datasets"],
  code: {
    py: `import pandas as pd
df = pd.read_csv("sales.csv")
df["email"] = df["email"].str.strip().str.lower()
df = df.drop_duplicates(subset="email").dropna(subset=["amount"])
df["date"] = pd.to_datetime(df["date"], errors="coerce")
summary = df.groupby("region")["amount"].agg(["count", "sum", "mean"])
merged = df.merge(regions, on="region", how="left")`,
    js: `const clean = rows
  .map(r => ({ ...r, email: r.email.trim().toLowerCase(), amount: Number(r.amount) }))
  .filter((r, i, a) => !Number.isNaN(r.amount) && a.findIndex(x => x.email === r.email) === i);
const byRegion = Object.groupBy(clean, r => r.region);`,
    sql: `SELECT region, COUNT(*), SUM(amount) FROM sales WHERE amount IS NOT NULL GROUP BY region;`
  },
  pit: ["Spreadsheet tools silently turn IDs into numbers (dropping leading zeros).", "Keep the raw data; clean into a copy."],
  rel: ["csv", "functional", "sql-queries", "validation"] }
);
