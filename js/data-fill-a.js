/* Fill-ins: extra language snippets merged into existing concepts, so every
   programming concept has code in all seven languages. Applied in data-fill-apply.js. */
ATLAS.fill = ATLAS.fill || {};
Object.assign(ATLAS.fill, {
ownership: {
  py: `# Python: reference counting + GC. Ownership is a convention:
# whoever opens a resource closes it.
data = [1, 2, 3]
alias = data          # two names, one list: no ownership transfer
del data              # list lives on while alias refers to it`,
  js: `// JS: garbage collected. Think 'who is allowed to mutate?'
const config = Object.freeze({ port: 80 });   // shared, read-only
function takeOwnership(arr) { const mine = [...arr]; return mine; } // copy to own`,
  java: `// Java: GC frees memory; ownership matters for resources and mutability
List<String> shared = Collections.unmodifiableList(names); // hand out read-only views
try (var conn = ds.getConnection()) { /* this block owns conn */ }`,
  cs: `// C#: GC + IDisposable. The creator (or 'using') owns disposal
using var stream = File.OpenRead(path);   // this scope owns it
IReadOnlyList<string> view = names;       // share without giving mutation rights`,
  go: `// Go: GC. Convention: the function that opens closes (defer)
f, err := os.Open(path)
if err != nil { return err }
defer f.Close()          // this function owns f
// Sending a pointer on a channel = handing over ownership by agreement`
},
orm: { cpp: `// C++: sqlite_orm (header-only)
struct User { int id; std::string name; };
auto storage = make_storage("app.db",
    make_table("users", make_column("id", &User::id, primary_key()),
                        make_column("name", &User::name)));
storage.sync_schema();
storage.insert(User{0, "Ada"});
auto adas = storage.get_all<User>(where(c(&User::name) == "Ada"));` },
transactions: {
  js: `// node-postgres
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query("UPDATE accounts SET balance = balance - $1 WHERE id = $2", [amt, from]);
  await client.query("UPDATE accounts SET balance = balance + $1 WHERE id = $2", [amt, to]);
  await client.query("COMMIT");
} catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }`,
  cpp: `// SQLite C API
sqlite3_exec(db, "BEGIN", nullptr, nullptr, nullptr);
bool ok = run(db, "UPDATE accounts SET balance = balance - 10 WHERE id = 1")
       && run(db, "UPDATE accounts SET balance = balance + 10 WHERE id = 2");
sqlite3_exec(db, ok ? "COMMIT" : "ROLLBACK", nullptr, nullptr, nullptr);`,
  rust: `// sqlx
let mut tx = pool.begin().await?;
sqlx::query("UPDATE accounts SET balance = balance - $1 WHERE id = $2").bind(amt).bind(from).execute(&mut *tx).await?;
sqlx::query("UPDATE accounts SET balance = balance + $1 WHERE id = $2").bind(amt).bind(to).execute(&mut *tx).await?;
tx.commit().await?;   // dropped without commit = rollback`
},
unicode: { cpp: `// C++: std::string holds UTF-8 bytes; size() counts bytes, not characters
std::string s = "caf\\u00e9";        // 5 bytes, 4 characters
std::u32string wide = U"caf\\u00e9"; // one char32_t per code point: size() == 4
// For real text work (case folding, grapheme clusters) use ICU` },
"graph-search": {
  cs: `var dist = new Dictionary<string, int> { [start] = 0 };
var q = new Queue<string>(); q.Enqueue(start);
while (q.Count > 0) {
    var node = q.Dequeue();
    foreach (var next in graph[node])
        if (dist.TryAdd(next, dist[node] + 1)) q.Enqueue(next);
}`,
  cpp: `std::unordered_map<std::string, int> dist{{start, 0}};
std::queue<std::string> q; q.push(start);
while (!q.empty()) {
    auto node = q.front(); q.pop();
    for (auto& next : graph[node])
        if (!dist.count(next)) { dist[next] = dist[node] + 1; q.push(next); }
}`
},
"dynamic-programming": {
  cs: `// Fewest coins for an amount (bottom-up DP)
int MinCoins(int[] coins, int amount) {
    var dp = Enumerable.Repeat(int.MaxValue, amount + 1).ToArray(); dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        foreach (var c in coins)
            if (c <= a && dp[a - c] != int.MaxValue) dp[a] = Math.Min(dp[a], dp[a - c] + 1);
    return dp[amount] == int.MaxValue ? -1 : dp[amount];
}`,
  cpp: `int minCoins(const std::vector<int>& coins, int amount) {
    std::vector<int> dp(amount + 1, INT_MAX); dp[0] = 0;
    for (int a = 1; a <= amount; ++a)
        for (int c : coins)
            if (c <= a && dp[a - c] != INT_MAX) dp[a] = std::min(dp[a], dp[a - c] + 1);
    return dp[amount] == INT_MAX ? -1 : dp[amount];
}`
},
"event-loop": {
  java: `// Java: a single-threaded executor is an event loop
ScheduledExecutorService loop = Executors.newSingleThreadScheduledExecutor();
loop.submit(() -> System.out.println("task 1"));
loop.schedule(() -> System.out.println("later"), 1, TimeUnit.SECONDS);
// Swing: SwingUtilities.invokeLater(() -> label.setText("hi")); // UI event loop`,
  cpp: `// Minimal event loop: a queue of callbacks processed in order
std::queue<std::function<void()>> events;
events.push([] { std::cout << "clicked\\n"; });
while (!events.empty()) { auto f = std::move(events.front()); events.pop(); f(); }
// Real ones: Boost.Asio io_context, libuv, Qt's QEventLoop`,
  go: `// Go's runtime schedules goroutines for you; a select loop is the idiom
for {
    select {
    case msg := <-incoming: handle(msg)
    case <-ticker.C: tick()
    case <-ctx.Done(): return
    }
}`,
  rust: `// tokio runtime = event loop that polls futures
#[tokio::main]
async fn main() {
    tokio::spawn(async { println!("task 1"); });
    tokio::time::sleep(std::time::Duration::from_secs(1)).await;
}`
},
channels: { cpp: `// C++ has no built-in channel: a mutex + condition_variable queue
template <class T> class Channel {
    std::queue<T> q; std::mutex m; std::condition_variable cv;
public:
    void send(T v) { { std::lock_guard l(m); q.push(std::move(v)); } cv.notify_one(); }
    T recv() { std::unique_lock l(m); cv.wait(l, [&] { return !q.empty(); });
               T v = std::move(q.front()); q.pop(); return v; }
};` },
processes: { cpp: `// POSIX: run a command and read its output
#include <cstdio>
FILE* p = popen("ls -l", "r");
char buf[256];
while (fgets(buf, sizeof buf, p)) std::cout << buf;
int status = pclose(p);
// Cross-platform: Boost.Process  bp::child c("ls", bp::std_out > out);` },
"net-basics": {
  java: `InetAddress ip = InetAddress.getByName("example.com");
try (var s = new Socket()) {
    s.connect(new InetSocketAddress(ip, 443), 3000);   // TCP connect with timeout
    System.out.println("reachable: " + s.isConnected());
}`,
  cs: `var ips = await Dns.GetHostAddressesAsync("example.com");
using var tcp = new TcpClient();
await tcp.ConnectAsync(ips[0], 443);
Console.WriteLine($"connected to {tcp.Client.RemoteEndPoint}");`,
  cpp: `// POSIX: resolve a name
addrinfo hints{}, *res;
hints.ai_family = AF_UNSPEC; hints.ai_socktype = SOCK_STREAM;
if (getaddrinfo("example.com", "443", &hints, &res) == 0) {
    char host[NI_MAXHOST];
    getnameinfo(res->ai_addr, res->ai_addrlen, host, sizeof host, nullptr, 0, NI_NUMERICHOST);
    std::cout << host << "\\n"; freeaddrinfo(res);
}`,
  rust: `use std::net::{TcpStream, ToSocketAddrs};
let addr = "example.com:443".to_socket_addrs()?.next().unwrap();
let s = TcpStream::connect_timeout(&addr, std::time::Duration::from_secs(3))?;
println!("connected to {}", s.peer_addr()?);`
},
websockets: { cpp: `// Boost.Beast (sketch)
websocket::stream<tcp::socket> ws{ioc};
net::connect(ws.next_layer(), resolver.resolve("localhost", "8080"));
ws.handshake("localhost", "/chat");
ws.write(net::buffer(std::string("hello")));
beast::flat_buffer buf; ws.read(buf);
std::cout << beast::make_printable(buf.data());` },
"auth-tokens": { cpp: `// jwt-cpp
auto token = jwt::create().set_issuer("myapp").set_subject("user-7")
    .set_expires_at(std::chrono::system_clock::now() + std::chrono::minutes(15))
    .sign(jwt::algorithm::hs256{secret});
auto decoded = jwt::decode(token);
jwt::verify().allow_algorithm(jwt::algorithm::hs256{secret}).with_issuer("myapp").verify(decoded);` },
layout: {
  js: `// Layout from JS: toggle classes, let CSS do the work
document.querySelector(".sidebar").classList.toggle("collapsed");
const { width } = el.getBoundingClientRect();   // measure after layout
new ResizeObserver(([e]) => adapt(e.contentRect.width)).observe(el);`,
  java: `// Swing layout managers
JPanel p = new JPanel(new BorderLayout());
p.add(new JLabel("Title"), BorderLayout.NORTH);
JPanel row = new JPanel(new FlowLayout(FlowLayout.RIGHT));
row.add(new JButton("Cancel")); row.add(new JButton("OK"));
p.add(row, BorderLayout.SOUTH);`,
  cpp: `// Qt layouts
auto* col = new QVBoxLayout;
col->addWidget(new QLabel("Title"));
auto* row = new QHBoxLayout; row->addStretch();
row->addWidget(new QPushButton("Cancel")); row->addWidget(new QPushButton("OK"));
col->addLayout(row); window->setLayout(col);`,
  go: `// fyne containers
content := container.NewBorder(widget.NewLabel("Title"), // top
    container.NewHBox(layout.NewSpacer(), widget.NewButton("Cancel", nil), widget.NewButton("OK", nil)), // bottom
    nil, nil, widget.NewMultiLineEntry())  // center fills the rest
w.SetContent(content)`,
  rust: `// egui immediate-mode layout
ui.vertical(|ui| {
    ui.heading("Title");
    ui.horizontal(|ui| {
        if ui.button("Cancel").clicked() {}
        if ui.button("OK").clicked() {}
    });
});`
},
"ui-state": {
  java: `// Observable state in JavaFX: the label follows the property
IntegerProperty count = new SimpleIntegerProperty(0);
label.textProperty().bind(count.asString("Clicked %d times"));
button.setOnAction(e -> count.set(count.get() + 1));`,
  cpp: `// Qt: state in a member, signal when it changes
class Counter : public QObject { Q_OBJECT
    int n = 0;
public slots: void inc() { emit changed(++n); }
signals: void changed(int);
};
QObject::connect(&c, &Counter::changed, label, [=](int n) { label->setNum(n); });`,
  go: `// fyne data binding
count := binding.NewInt()
label := widget.NewLabelWithData(binding.IntToStringWithFormat(count, "Clicked %d times"))
btn := widget.NewButton("+", func() { v, _ := count.Get(); count.Set(v + 1) })`,
  rust: `// egui: state lives in your struct, UI is redrawn from it every frame
struct App { count: u32 }
impl eframe::App for App {
    fn update(&mut self, ctx: &egui::Context, _: &mut eframe::Frame) {
        egui::CentralPanel::default().show(ctx, |ui| {
            if ui.button(format!("Clicked {} times", self.count)).clicked() { self.count += 1; }
        });
    }
}`
},
"game-loop": { java: `long last = System.nanoTime();
while (running) {
    long now = System.nanoTime();
    double dt = (now - last) / 1e9; last = now;
    update(dt);        // move by speed * dt
    render();          // draw the frame
    Thread.sleep(Math.max(0, 16 - (System.nanoTime() - now) / 1_000_000)); // ~60 fps
}` },
dom: {
  py: `# Python in the browser (PyScript / Pyodide) or parsing HTML server-side
from bs4 import BeautifulSoup
soup = BeautifulSoup(html, "html.parser")
for a in soup.select("a.download"): print(a["href"], a.get_text(strip=True))`,
  java: `// jsoup: parse and query HTML like the DOM
Document doc = Jsoup.parse(html);
for (Element a : doc.select("a.download")) System.out.println(a.attr("href"));`,
  cs: `// AngleSharp: DOM API for .NET
var doc = await BrowsingContext.New().OpenAsync(req => req.Content(html));
foreach (var a in doc.QuerySelectorAll("a.download")) Console.WriteLine(a.GetAttribute("href"));`,
  cpp: `// C++ to the DOM: compile to WebAssembly with Emscripten
#include <emscripten/val.h>
using emscripten::val;
val doc = val::global("document");
val el = doc.call<val>("getElementById", std::string("out"));
el.set("textContent", "Hello from C++");`,
  go: `// Go compiled to WebAssembly (GOOS=js GOARCH=wasm)
doc := js.Global().Get("document")
el := doc.Call("getElementById", "out")
el.Set("textContent", "Hello from Go")`,
  rust: `// web-sys + wasm-bindgen
let doc = web_sys::window().unwrap().document().unwrap();
let el = doc.get_element_by_id("out").unwrap();
el.set_text_content(Some("Hello from Rust"));`
},
"client-server": {
  py: `# Server
import socket
srv = socket.create_server(("127.0.0.1", 5000))
conn, _ = srv.accept(); conn.sendall(b"hello " + conn.recv(1024))
# Client
c = socket.create_connection(("127.0.0.1", 5000)); c.sendall(b"ada"); print(c.recv(1024))`,
  js: `// Server (Node)
import http from "node:http";
http.createServer((req, res) => res.end("hello")).listen(5000);
// Client (browser or Node)
const text = await (await fetch("http://127.0.0.1:5000")).text();`,
  java: `// Client
var res = HttpClient.newHttpClient().send(
    HttpRequest.newBuilder(URI.create("http://127.0.0.1:5000")).build(),
    HttpResponse.BodyHandlers.ofString());
// Server: com.sun.net.httpserver.HttpServer or Spring Boot`,
  cs: `// Server (minimal API)
var app = WebApplication.Create(); app.MapGet("/", () => "hello"); app.Run("http://127.0.0.1:5000");
// Client
var text = await new HttpClient().GetStringAsync("http://127.0.0.1:5000");`,
  cpp: `// cpp-httplib: both halves
httplib::Server srv; srv.Get("/", [](auto&, auto& res) { res.set_content("hello", "text/plain"); });
std::thread([&] { srv.listen("127.0.0.1", 5000); }).detach();
httplib::Client cli("http://127.0.0.1:5000");
auto res = cli.Get("/"); std::cout << res->body;`,
  go: `go http.ListenAndServe("127.0.0.1:5000", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, "hello") }))
resp, _ := http.Get("http://127.0.0.1:5000")
body, _ := io.ReadAll(resp.Body)`,
  rust: `// client with reqwest; server with axum (see HTTP server concept)
let text = reqwest::get("http://127.0.0.1:5000").await?.text().await?;`
},
"arch-layers": {
  js: `// routes -> services -> repositories
app.post("/orders", async (req, res) => res.status(201).json(await orderService.place(req.body)));
const orderService = { async place(dto) { validate(dto); return orderRepo.insert(dto); } };
const orderRepo = { insert: (o) => db.query("INSERT INTO orders ...", [o.item]) };`,
  java: `@RestController class OrderController { private final OrderService svc;
  @PostMapping("/orders") Order place(@RequestBody OrderDto d) { return svc.place(d); } }
@Service class OrderService { private final OrderRepository repo;
  Order place(OrderDto d) { /* rules */ return repo.save(new Order(d)); } }
interface OrderRepository extends JpaRepository<Order, Long> {}`,
  cs: `app.MapPost("/orders", (OrderDto d, OrderService svc) => svc.Place(d));
public class OrderService(IOrderRepo repo) { public Order Place(OrderDto d) { /* rules */ return repo.Add(new Order(d)); } }`,
  cpp: `// presentation -> domain -> data, each a separate library/target
class OrderRepo { public: virtual void save(const Order&) = 0; virtual ~OrderRepo() = default; };
class OrderService { OrderRepo& repo; public: explicit OrderService(OrderRepo& r) : repo(r) {}
  void place(const Order& o) { if (o.qty <= 0) throw std::invalid_argument("qty"); repo.save(o); } };`,
  go: `// handler -> service -> store packages
func (h *Handler) Place(w http.ResponseWriter, r *http.Request) { o := decode(r); h.svc.Place(r.Context(), o) }
func (s *Service) Place(ctx context.Context, o Order) error { if o.Qty <= 0 { return ErrQty }; return s.store.Save(ctx, o) }`,
  rust: `// mod api; mod service; mod store;
pub struct OrderService<S: Store> { store: S }
impl<S: Store> OrderService<S> {
    pub fn place(&self, o: Order) -> Result<(), Error> { if o.qty == 0 { return Err(Error::Qty) } self.store.save(o) }
}`
},
mvc: {
  java: `// Model
class Counter { private int n; int get() { return n; } void inc() { n++; } }
// View: a JLabel. Controller: wires input to model and refreshes the view
button.addActionListener(e -> { model.inc(); label.setText("" + model.get()); });`,
  cs: `// ASP.NET MVC
public class TodosController(ITodoRepo repo) : Controller {
    public IActionResult Index() => View(repo.All());          // Model -> View
    [HttpPost] public IActionResult Add(string title) { repo.Add(title); return RedirectToAction("Index"); }
}`,
  cpp: `struct Model { int n = 0; };
struct View { void show(const Model& m) { std::cout << "Count: " << m.n << "\\n"; } };
struct Controller { Model& m; View& v; void onClick() { m.n++; v.show(m); } };`,
  go: `type Model struct{ Todos []string }
var tmpl = template.Must(template.New("v").Parse("{{range .Todos}}<li>{{.}}</li>{{end}}"))  // View
func index(w http.ResponseWriter, r *http.Request) { tmpl.Execute(w, model) }           // Controller`,
  rust: `struct Model { n: u32 }
fn view(m: &Model) -> String { format!("Count: {}", m.n) }
fn update(m: &mut Model, msg: Msg) { match msg { Msg::Inc => m.n += 1 } }   // Elm-style MVU`
},
observer: { cpp: `class Subject {
    std::vector<std::function<void(const std::string&)>> subs;
public:
    void subscribe(std::function<void(const std::string&)> f) { subs.push_back(std::move(f)); }
    void notify(const std::string& e) { for (auto& f : subs) f(e); }
};
Subject s; s.subscribe([](auto& e) { std::cout << "got " << e << "\\n"; }); s.notify("saved");` },
"state-machines": {
  java: `enum Door { OPEN, CLOSED, LOCKED;
  Door on(String ev) {
    return switch (this) {
      case OPEN -> ev.equals("close") ? CLOSED : this;
      case CLOSED -> switch (ev) { case "open" -> OPEN; case "lock" -> LOCKED; default -> this; };
      case LOCKED -> ev.equals("unlock") ? CLOSED : this;
    };
  } }`,
  cs: `enum Door { Open, Closed, Locked }
Door Next(Door s, string ev) => (s, ev) switch {
    (Door.Open, "close") => Door.Closed,
    (Door.Closed, "open") => Door.Open,
    (Door.Closed, "lock") => Door.Locked,
    (Door.Locked, "unlock") => Door.Closed,
    _ => s };`,
  cpp: `enum class Door { Open, Closed, Locked };
Door next(Door s, std::string_view ev) {
    switch (s) {
        case Door::Open:   return ev == "close" ? Door::Closed : s;
        case Door::Closed: return ev == "open" ? Door::Open : ev == "lock" ? Door::Locked : s;
        case Door::Locked: return ev == "unlock" ? Door::Closed : s;
    }
    return s;
}`,
  go: `type Door int
const ( Open Door = iota; Closed; Locked )
var transitions = map[Door]map[string]Door{
    Open: {"close": Closed}, Closed: {"open": Open, "lock": Locked}, Locked: {"unlock": Closed},
}
func next(s Door, ev string) Door { if n, ok := transitions[s][ev]; ok { return n }; return s }`
},
"dependency-injection": {
  js: `// Constructor injection: pass dependencies in, do not import singletons
class OrderService { constructor({ repo, mailer }) { this.repo = repo; this.mailer = mailer; } }
const svc = new OrderService({ repo: new SqlRepo(db), mailer: new SmtpMailer() });
const testSvc = new OrderService({ repo: new MemoryRepo(), mailer: { send() {} } });`,
  cpp: `class OrderService {
    Repo& repo; Mailer& mailer;
public:
    OrderService(Repo& r, Mailer& m) : repo(r), mailer(m) {}
};
SqlRepo repo(db); SmtpMailer mail; OrderService svc(repo, mail);   // tests pass fakes`,
  rust: `struct OrderService<R: Repo, M: Mailer> { repo: R, mailer: M }
impl<R: Repo, M: Mailer> OrderService<R, M> { fn new(repo: R, mailer: M) -> Self { Self { repo, mailer } } }
let svc = OrderService::new(SqlRepo::new(pool), SmtpMailer::default());`
},
"design-patterns": {
  cpp: `// Strategy: swap algorithms behind one interface
struct Compressor { virtual std::string run(const std::string&) = 0; virtual ~Compressor() = default; };
struct Gzip : Compressor { std::string run(const std::string& s) override { return s; } };
// Factory
std::unique_ptr<Compressor> make(std::string_view kind) { if (kind == "gzip") return std::make_unique<Gzip>(); return nullptr; }`,
  go: `// Strategy via a function type; functional options pattern
type Compressor func([]byte) []byte
type Server struct{ port int }
type Option func(*Server)
func WithPort(p int) Option { return func(s *Server) { s.port = p } }
func New(opts ...Option) *Server { s := &Server{port: 80}; for _, o := range opts { o(s) }; return s }`,
  rust: `// Builder pattern
#[derive(Default)] struct Request { url: String, timeout: u64 }
impl Request {
    fn url(mut self, u: &str) -> Self { self.url = u.into(); self }
    fn timeout(mut self, t: u64) -> Self { self.timeout = t; self }
}
let r = Request::default().url("https://x").timeout(5);`
}
});
