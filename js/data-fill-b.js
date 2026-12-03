/* Fill-ins: security, networking and data snippets. */
ATLAS.fill = ATLAS.fill || {};
Object.assign(ATLAS.fill, {
"encoding-vs-encryption": { cpp: `// Base64 (encoding, anyone can reverse) with OpenSSL
#include <openssl/evp.h>
std::string in = "hello";
std::string out(4 * ((in.size() + 2) / 3), '\\0');
EVP_EncodeBlock(reinterpret_cast<unsigned char*>(out.data()),
                reinterpret_cast<const unsigned char*>(in.data()), in.size());   // "aGVsbG8="
// Encryption needs a key: see Symmetric encryption (AES-GCM)` },
"digital-signatures": { cpp: `// libsodium Ed25519
unsigned char pk[crypto_sign_PUBLICKEYBYTES], sk[crypto_sign_SECRETKEYBYTES];
crypto_sign_keypair(pk, sk);
unsigned char sig[crypto_sign_BYTES];
crypto_sign_detached(sig, nullptr, msg, msg_len, sk);
bool valid = crypto_sign_verify_detached(sig, msg, msg_len, pk) == 0;` },
tls: {
  java: `// HttpClient verifies certificates by default
var client = HttpClient.newBuilder().sslContext(SSLContext.getDefault()).build();
var res = client.send(HttpRequest.newBuilder(URI.create("https://example.com")).build(),
                      HttpResponse.BodyHandlers.ofString());
// Never install a 'trust all' TrustManager`,
  cs: `using var http = new HttpClient();               // validates certs by default
var html = await http.GetStringAsync("https://example.com");
// Server: Kestrel with UseHttps(); never set ServerCertificateCustomValidationCallback => true`,
  cpp: `// cpp-httplib with OpenSSL (define CPPHTTPLIB_OPENSSL_SUPPORT)
httplib::SSLClient cli("example.com", 443);
cli.enable_server_certificate_verification(true);
auto res = cli.Get("/");`,
  rust: `// reqwest uses rustls/native-tls and verifies certificates
let body = reqwest::get("https://example.com").await?.text().await?;
// Server: axum-server with RustlsConfig::from_pem_file("cert.pem", "key.pem")`
},
"e2e-encryption": {
  java: `// Key agreement with X25519, then AES-GCM with the shared secret (via HKDF)
KeyPairGenerator kpg = KeyPairGenerator.getInstance("X25519");
KeyPair alice = kpg.generateKeyPair(), bob = kpg.generateKeyPair();
KeyAgreement ka = KeyAgreement.getInstance("X25519");
ka.init(alice.getPrivate()); ka.doPhase(bob.getPublic(), true);
byte[] shared = ka.generateSecret();   // same value Bob computes; server never sees it`,
  cs: `using var alice = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
using var bob = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
byte[] key = alice.DeriveKeyFromHash(bob.PublicKey, HashAlgorithmName.SHA256);
using var aes = new AesGcm(key, 16);   // encrypt messages with a fresh nonce each time`,
  cpp: `// libsodium sealed box-style: crypto_box (X25519 + XSalsa20-Poly1305)
unsigned char apk[crypto_box_PUBLICKEYBYTES], ask[crypto_box_SECRETKEYBYTES];
unsigned char bpk[crypto_box_PUBLICKEYBYTES], bsk[crypto_box_SECRETKEYBYTES];
crypto_box_keypair(apk, ask); crypto_box_keypair(bpk, bsk);
unsigned char nonce[crypto_box_NONCEBYTES]; randombytes_buf(nonce, sizeof nonce);
std::vector<unsigned char> ct(len + crypto_box_MACBYTES);
crypto_box_easy(ct.data(), msg, len, nonce, bpk, ask);   // Alice -> Bob`,
  go: `// golang.org/x/crypto/nacl/box
bobPub, bobPriv, _ := box.GenerateKey(rand.Reader)
alicePub, alicePriv, _ := box.GenerateKey(rand.Reader)
var nonce [24]byte; rand.Read(nonce[:])
sealed := box.Seal(nonce[:], []byte("hi Bob"), &nonce, bobPub, alicePriv)
opened, ok := box.Open(nil, sealed[24:], &nonce, alicePub, bobPriv)`,
  rust: `// crypto_box crate
use crypto_box::{aead::{Aead, AeadCore, OsRng}, SalsaBox, SecretKey};
let alice = SecretKey::generate(&mut OsRng); let bob = SecretKey::generate(&mut OsRng);
let nonce = SalsaBox::generate_nonce(&mut OsRng);
let ct = SalsaBox::new(&bob.public_key(), &alice).encrypt(&nonce, b"hi Bob".as_ref())?;
let pt = SalsaBox::new(&alice.public_key(), &bob).decrypt(&nonce, ct.as_ref())?;`
},
injection: { cpp: `// SQLite: bind parameters, never concatenate
sqlite3_stmt* st;
sqlite3_prepare_v2(db, "SELECT id FROM users WHERE email = ?", -1, &st, nullptr);
sqlite3_bind_text(st, 1, email.c_str(), -1, SQLITE_TRANSIENT);
while (sqlite3_step(st) == SQLITE_ROW) use(sqlite3_column_int(st, 0));
sqlite3_finalize(st);
// Commands: use execv with an argument array, never system("cmd " + input)` },
xss: {
  java: `// Thymeleaf th:text escapes; for manual output use OWASP Encoder
String safe = Encode.forHtml(userComment);
// Never: out.println("<p>" + userComment + "</p>");`,
  cpp: `std::string escapeHtml(std::string_view s) {
    std::string out;
    for (char c : s) switch (c) {
        case '&': out += "&amp;"; break;  case '<': out += "&lt;"; break;
        case '>': out += "&gt;"; break;   case '"': out += "&quot;"; break;
        case '\\'': out += "&#39;"; break; default: out += c;
    }
    return out;
}`,
  go: `// html/template escapes automatically by context
t := template.Must(template.New("c").Parse("<p>{{.}}</p>"))
t.Execute(w, userComment)   // <script> becomes &lt;script&gt;`,
  rust: `// askama/maud/tera escape by default; manual:
let safe = html_escape::encode_text(&user_comment);`
},
"path-traversal": { cpp: `namespace fs = std::filesystem;
bool insideBase(const fs::path& base, const std::string& userName) {
    auto target = fs::weakly_canonical(base / userName);
    auto root = fs::weakly_canonical(base);
    auto [b, t] = std::mismatch(root.begin(), root.end(), target.begin(), target.end());
    return b == root.end();   // every part of base is a prefix of target
}` },
secrets: {
  java: `String key = System.getenv("API_KEY");
if (key == null) throw new IllegalStateException("API_KEY not set");
// Spring: @Value("\${api.key}") backed by a vault or env, never committed`,
  cpp: `const char* key = std::getenv("API_KEY");
if (!key) { std::cerr << "API_KEY not set\\n"; return 1; }
// Wipe secrets from memory when done: OPENSSL_cleanse / sodium_memzero`,
  go: `key, ok := os.LookupEnv("API_KEY")
if !ok { log.Fatal("API_KEY not set") }`,
  rust: `let key = std::env::var("API_KEY").expect("API_KEY not set");
// secrecy crate: Secret<String> avoids accidental logging`
},
"rate-limiting": {
  java: `// Token bucket
class Bucket { double tokens; final double cap, rate; long last = System.nanoTime();
  Bucket(double cap, double perSec) { this.cap = tokens = cap; rate = perSec; }
  synchronized boolean take() {
    long now = System.nanoTime(); tokens = Math.min(cap, tokens + (now - last) / 1e9 * rate); last = now;
    if (tokens < 1) return false; tokens--; return true; } }`,
  cpp: `class Bucket {
    double tokens, cap, rate; std::chrono::steady_clock::time_point last = std::chrono::steady_clock::now();
public:
    Bucket(double c, double r) : tokens(c), cap(c), rate(r) {}
    bool take() {
        auto now = std::chrono::steady_clock::now();
        tokens = std::min(cap, tokens + std::chrono::duration<double>(now - last).count() * rate); last = now;
        if (tokens < 1) return false; tokens -= 1; return true;
    }
};`,
  rust: `// governor crate
let limiter = governor::RateLimiter::direct(governor::Quota::per_second(nonzero!(5u32)));
if limiter.check().is_err() { return StatusCode::TOO_MANY_REQUESTS; }`
},
"signature-scanning": {
  js: `import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
const BAD = new Set(["275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f"]); // EICAR test file
async function sha256(path) {
  const h = createHash("sha256");
  for await (const chunk of createReadStream(path)) h.update(chunk);
  return h.digest("hex");
}
if (BAD.has(await sha256(file))) console.log("match:", file);`,
  java: `MessageDigest md = MessageDigest.getInstance("SHA-256");
try (var in = new DigestInputStream(Files.newInputStream(p), md)) { in.transferTo(OutputStream.nullOutputStream()); }
String hex = HexFormat.of().formatHex(md.digest());
if (BAD.contains(hex)) System.out.println("match: " + p);`,
  cpp: `// OpenSSL EVP streaming hash
EVP_MD_CTX* ctx = EVP_MD_CTX_new(); EVP_DigestInit_ex(ctx, EVP_sha256(), nullptr);
std::ifstream f(path, std::ios::binary); char buf[65536];
while (f.read(buf, sizeof buf) || f.gcount()) EVP_DigestUpdate(ctx, buf, f.gcount());
unsigned char md[32]; unsigned int n; EVP_DigestFinal_ex(ctx, md, &n); EVP_MD_CTX_free(ctx);`,
  rust: `use sha2::{Digest, Sha256};
let mut h = Sha256::new();
std::io::copy(&mut std::fs::File::open(path)?, &mut h)?;
let hex = format!("{:x}", h.finalize());
if bad.contains(hex.as_str()) { println!("match: {path}"); }`
},
"file-watching": { cpp: `// efsw (cross-platform) listener sketch
class Listener : public efsw::FileWatchListener {
    void handleFileAction(efsw::WatchID, const std::string& dir, const std::string& file,
                          efsw::Action action, std::string) override {
        if (action == efsw::Actions::Add) scan(dir + "/" + file);
    }
};
efsw::FileWatcher fw; Listener l; fw.addWatch("/home/me/Downloads", &l, true); fw.watch();` },
"port-scanning": {
  js: `// Only scan hosts you own or are authorized to test
import net from "node:net";
const check = (host, port) => new Promise((res) => {
  const s = net.connect({ host, port, timeout: 500 }, () => { s.destroy(); res(true); });
  s.on("error", () => res(false)).on("timeout", () => { s.destroy(); res(false); });
});
for (const p of [22, 80, 443]) console.log(p, await check("127.0.0.1", p));`,
  java: `// Authorized hosts only
boolean open(String host, int port) {
    try (var s = new Socket()) { s.connect(new InetSocketAddress(host, port), 500); return true; }
    catch (IOException e) { return false; }
}`,
  cs: `// Authorized hosts only
async Task<bool> Open(string host, int port) {
    using var c = new TcpClient();
    var t = c.ConnectAsync(host, port);
    return await Task.WhenAny(t, Task.Delay(500)) == t && c.Connected;
}`,
  cpp: `// POSIX, authorized hosts only (blocking connect; add a timeout in real code)
bool open(const char* ip, int port) {
    int fd = socket(AF_INET, SOCK_STREAM, 0);
    sockaddr_in a{}; a.sin_family = AF_INET; a.sin_port = htons(port); inet_pton(AF_INET, ip, &a.sin_addr);
    bool ok = connect(fd, (sockaddr*)&a, sizeof a) == 0; close(fd); return ok;
}`,
  rust: `// Authorized hosts only
fn open(host: &str, port: u16) -> bool {
    let addr = format!("{host}:{port}").parse().unwrap();
    std::net::TcpStream::connect_timeout(&addr, std::time::Duration::from_millis(500)).is_ok()
}`
},
tries: {
  java: `class Trie { Map<Character, Trie> kids = new HashMap<>(); boolean end;
  void add(String w) { Trie n = this; for (char c : w.toCharArray()) n = n.kids.computeIfAbsent(c, k -> new Trie()); n.end = true; }
  boolean has(String w) { Trie n = this; for (char c : w.toCharArray()) if ((n = n.kids.get(c)) == null) return false; return n.end; } }`,
  cs: `class Trie { public Dictionary<char, Trie> Kids = new(); public bool End;
  public void Add(string w) { var n = this; foreach (var c in w) { if (!n.Kids.TryGetValue(c, out var k)) n.Kids[c] = k = new Trie(); n = k; } n.End = true; } }`,
  cpp: `struct Trie { std::unordered_map<char, std::unique_ptr<Trie>> kids; bool end = false;
  void add(std::string_view w) { Trie* n = this; for (char c : w) { auto& k = n->kids[c]; if (!k) k = std::make_unique<Trie>(); n = k.get(); } n->end = true; } };`,
  go: `type Trie struct { kids map[rune]*Trie; end bool }
func (t *Trie) Add(w string) { n := t; for _, c := range w { if n.kids == nil { n.kids = map[rune]*Trie{} }; if n.kids[c] == nil { n.kids[c] = &Trie{} }; n = n.kids[c] }; n.end = true }`,
  rust: `#[derive(Default)] struct Trie { kids: std::collections::HashMap<char, Trie>, end: bool }
impl Trie { fn add(&mut self, w: &str) { let mut n = self; for c in w.chars() { n = n.kids.entry(c).or_default(); } n.end = true; } }`
},
bitsets: {
  js: `// 32 flags in one number, or a Uint8Array for big bitsets
const bits = new Uint8Array(1024 / 8);
const set = (i) => (bits[i >> 3] |= 1 << (i & 7));
const has = (i) => (bits[i >> 3] & (1 << (i & 7))) !== 0;
set(42); has(42);   // true`,
  cs: `var seen = new BitArray(1024);
seen[42] = true;
bool has = seen[42];`,
  go: `bits := make([]uint64, 1024/64)
set := func(i int) { bits[i/64] |= 1 << (i % 64) }
has := func(i int) bool { return bits[i/64]&(1<<(i%64)) != 0 }`,
  rust: `// bitvec crate, or manual
let mut bits = vec![0u64; 1024 / 64];
bits[42 / 64] |= 1 << (42 % 64);
let has = bits[42 / 64] & (1 << (42 % 64)) != 0;`
},
"annotations-reflection": { cpp: `// C++ has no runtime reflection yet (C++26 adds static reflection).
// Common substitutes: macros and type traits at compile time
#define FIELDS(X) X(int, id) X(std::string, name)
struct User {
#define DECL(t, n) t n;
    FIELDS(DECL)
};
template <class T> constexpr bool is_number = std::is_arithmetic_v<T>;` },
retries: { cpp: `template <class F>
auto retry(F f, int tries = 5) {
    for (int i = 0;; ++i) {
        try { return f(); }
        catch (const std::exception&) {
            if (i + 1 == tries) throw;
            std::this_thread::sleep_for(std::chrono::milliseconds(100 << i));   // backoff
        }
    }
}` },
"two-pointers": { cs: `int i = 0, j = a.Length - 1;
while (i < j) {
    int s = a[i] + a[j];
    if (s == target) return (i, j);
    if (s < target) i++; else j--;
}` },
"greedy-divide": {
  java: `// Divide and conquer: merge sort
static int[] sort(int[] a) {
    if (a.length < 2) return a;
    int[] l = sort(Arrays.copyOfRange(a, 0, a.length / 2)), r = sort(Arrays.copyOfRange(a, a.length / 2, a.length));
    int[] out = new int[a.length]; int i = 0, j = 0, k = 0;
    while (i < l.length && j < r.length) out[k++] = l[i] <= r[j] ? l[i++] : r[j++];
    while (i < l.length) out[k++] = l[i++]; while (j < r.length) out[k++] = r[j++];
    return out;
}`,
  cs: `// Greedy: fewest coins (works for 25/10/5/1)
List<int> Change(int amount, int[] coins) {
    var used = new List<int>();
    foreach (var c in coins) while (amount >= c) { amount -= c; used.Add(c); }
    return used;
}`,
  go: `// Backtracking: all subsets
func subsets(xs []int) (out [][]int) {
    var cur []int
    var walk func(i int)
    walk = func(i int) {
        if i == len(xs) { out = append(out, append([]int(nil), cur...)); return }
        walk(i + 1); cur = append(cur, xs[i]); walk(i + 1); cur = cur[:len(cur)-1]
    }
    walk(0); return
}`
},
compression: { cpp: `// zlib one-shot
#include <zlib.h>
uLongf outLen = compressBound(src.size());
std::vector<Bytef> out(outLen);
compress2(out.data(), &outLen, reinterpret_cast<const Bytef*>(src.data()), src.size(), Z_BEST_COMPRESSION);
out.resize(outLen);` },
scheduling: { cpp: `// Simple repeating job on a thread
std::jthread job([](std::stop_token st) {
    while (!st.stop_requested()) {
        checkPrices();
        std::this_thread::sleep_for(std::chrono::minutes(5));
    }
});` },
"urls-dns": { cpp: `// libcurl URL API
CURLU* u = curl_url();
curl_url_set(u, CURLUPART_URL, "https://api.example.com:8443/v1/items?q=cat", 0);
char* host; curl_url_get(u, CURLUPART_HOST, &host, 0);
std::cout << host << "\\n"; curl_free(host); curl_url_cleanup(u);
char* enc = curl_easy_escape(nullptr, "rock & roll", 0);   // rock%20%26%20roll` },
cors: {
  cpp: `// cpp-httplib
svr.set_default_headers({{"Access-Control-Allow-Origin", "https://myapp.com"}});
svr.Options(".*", [](auto&, auto& res) {
    res.set_header("Access-Control-Allow-Methods", "GET, POST");
    res.set_header("Access-Control-Allow-Headers", "Content-Type");
});`,
  rust: `// tower-http
let cors = tower_http::cors::CorsLayer::new()
    .allow_origin("https://myapp.com".parse::<HeaderValue>()?)
    .allow_methods([Method::GET, Method::POST]);
let app = Router::new().route("/api", get(handler)).layer(cors);`
},
webhooks: {
  java: `Mac mac = Mac.getInstance("HmacSHA256");
mac.init(new SecretKeySpec(secret, "HmacSHA256"));
byte[] expected = HexFormat.of().formatHex(mac.doFinal(body)).getBytes();
if (!MessageDigest.isEqual(expected, sigHeader.getBytes())) return ResponseEntity.status(401).build();`,
  cs: `using var h = new HMACSHA256(secret);
var expected = Convert.ToHexString(h.ComputeHash(body)).ToLowerInvariant();
if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(expected), Encoding.UTF8.GetBytes(sig)))
    return Results.Unauthorized();`,
  cpp: `// OpenSSL HMAC + constant-time compare
unsigned char mac[32]; unsigned int len;
HMAC(EVP_sha256(), secret.data(), secret.size(), body.data(), body.size(), mac, &len);
bool ok = sig.size() == 32 && CRYPTO_memcmp(mac, sig.data(), 32) == 0;`,
  rust: `use hmac::{Hmac, Mac}; use sha2::Sha256;
let mut m = Hmac::<Sha256>::new_from_slice(secret)?;
m.update(&body);
m.verify_slice(&hex::decode(sig_header)?)?;   // constant-time`
},
pagination: {
  java: `@GetMapping("/posts")
Page<Post> posts(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
    return repo.findAll(PageRequest.of(page, Math.min(size, 100), Sort.by("id")));
}`,
  cs: `app.MapGet("/posts", async (int after, int limit, AppDb db) =>
    await db.Posts.Where(p => p.Id > after).OrderBy(p => p.Id).Take(Math.Min(limit, 100)).ToListAsync());`,
  cpp: `sqlite3_prepare_v2(db, "SELECT id, title FROM posts WHERE id > ? ORDER BY id LIMIT ?", -1, &st, nullptr);
sqlite3_bind_int(st, 1, afterId);
sqlite3_bind_int(st, 2, std::min(limit, 100));`,
  go: `rows, err := db.QueryContext(ctx, "SELECT id, title FROM posts WHERE id > $1 ORDER BY id LIMIT $2", after, min(limit, 100))`,
  rust: `let posts = sqlx::query_as::<_, Post>("SELECT * FROM posts WHERE id > $1 ORDER BY id LIMIT $2")
    .bind(after).bind(limit.min(100)).fetch_all(&pool).await?;`
},
"rpc-graphql": {
  java: `// grpc-java generated stub
ManagedChannel ch = ManagedChannelBuilder.forAddress("localhost", 50051).usePlaintext().build();
var reply = GreeterGrpc.newBlockingStub(ch).sayHello(HelloRequest.newBuilder().setName("Ada").build());`,
  cs: `using var ch = GrpcChannel.ForAddress("https://localhost:5001");
var reply = await new Greeter.GreeterClient(ch).SayHelloAsync(new HelloRequest { Name = "Ada" });`,
  cpp: `auto ch = grpc::CreateChannel("localhost:50051", grpc::InsecureChannelCredentials());
auto stub = Greeter::NewStub(ch);
HelloRequest req; req.set_name("Ada"); HelloReply rep; grpc::ClientContext ctx;
grpc::Status s = stub->SayHello(&ctx, req, &rep);`,
  rust: `// tonic
let mut client = GreeterClient::connect("http://[::1]:50051").await?;
let reply = client.say_hello(HelloRequest { name: "Ada".into() }).await?;`
},
email: {
  java: `// Jakarta Mail
Session s = Session.getInstance(props, new Authenticator() {
    protected PasswordAuthentication getPasswordAuthentication() { return new PasswordAuthentication(user, pass); } });
Message m = new MimeMessage(s);
m.setFrom(new InternetAddress("app@example.com")); m.setRecipients(Message.RecipientType.TO, InternetAddress.parse(to));
m.setSubject("Hi"); m.setText("Hello"); Transport.send(m);`,
  cpp: `// libcurl SMTP (sketch)
curl_easy_setopt(c, CURLOPT_URL, "smtp://smtp.example.com:587");
curl_easy_setopt(c, CURLOPT_USE_SSL, (long)CURLUSESSL_ALL);
curl_easy_setopt(c, CURLOPT_USERNAME, user); curl_easy_setopt(c, CURLOPT_PASSWORD, pass);
curl_easy_setopt(c, CURLOPT_MAIL_FROM, "<app@example.com>");
curl_easy_setopt(c, CURLOPT_MAIL_RCPT, rcpts);   // curl_slist
curl_easy_setopt(c, CURLOPT_READFUNCTION, readBody); curl_easy_setopt(c, CURLOPT_UPLOAD, 1L);
curl_easy_perform(c);`,
  rust: `// lettre
let email = Message::builder().from("app@example.com".parse()?).to(to.parse()?).subject("Hi").body("Hello".to_string())?;
let mailer = SmtpTransport::starttls_relay("smtp.example.com")?.credentials(Credentials::new(user, pass)).build();
mailer.send(&email)?;`
},
"serialization-formats": { cpp: `// yaml-cpp and tinyxml2
YAML::Node cfg = YAML::LoadFile("config.yaml");
int port = cfg["port"].as<int>();
tinyxml2::XMLDocument doc; doc.LoadFile("users.xml");
for (auto* u = doc.FirstChildElement("users")->FirstChildElement("user"); u; u = u->NextSiblingElement("user"))
    std::cout << u->Attribute("id") << " " << u->GetText() << "\\n";` },
"sql-queries": {
  js: `const { rows } = await pool.query(
  "SELECT c.name, COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id HAVING COUNT(o.id) > $1",
  [5]);`,
  java: `try (var st = conn.prepareStatement("SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id")) {
    var rs = st.executeQuery();
    while (rs.next()) System.out.println(rs.getString(1) + " " + rs.getInt(2));
}`,
  cs: `// Dapper
var rows = await conn.QueryAsync<(string Name, int Orders)>(
    "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name");`,
  cpp: `sqlite3_prepare_v2(db,
    "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id",
    -1, &st, nullptr);
while (sqlite3_step(st) == SQLITE_ROW)
    std::cout << sqlite3_column_text(st, 0) << " " << sqlite3_column_int(st, 1) << "\\n";`,
  go: `rows, _ := db.Query("SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id")
for rows.Next() { var name string; var n int; rows.Scan(&name, &n) }`,
  rust: `let rows: Vec<(String, i64)> = sqlx::query_as(
    "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id")
    .fetch_all(&pool).await?;`
},
nosql: {
  java: `// Jedis (Redis) and MongoDB driver
try (var jedis = new Jedis("localhost")) { jedis.setex("session:abc", 3600, userId); jedis.incr("views:home"); }
var orders = MongoClients.create().getDatabase("shop").getCollection("orders");
orders.insertOne(new Document("user", 7).append("total", 4.5));`,
  cpp: `// hiredis
redisContext* c = redisConnect("127.0.0.1", 6379);
redisReply* r = (redisReply*)redisCommand(c, "SETEX session:%s 3600 %s", sid.c_str(), uid.c_str());
freeReplyObject(r);
r = (redisReply*)redisCommand(c, "INCR views:home"); freeReplyObject(r);`,
  rust: `// redis crate
let mut con = redis::Client::open("redis://127.0.0.1/")?.get_connection()?;
redis::cmd("SETEX").arg("session:abc").arg(3600).arg(user_id).query::<()>(&mut con)?;
let views: i64 = redis::cmd("INCR").arg("views:home").query(&mut con)?;`
},
"data-cleaning": {
  java: `var clean = rows.stream()
    .map(r -> new Sale(r.email().strip().toLowerCase(), r.region(), r.amount()))
    .filter(r -> r.amount() != null)
    .collect(Collectors.toMap(Sale::email, r -> r, (a, b) -> a))   // dedupe by email
    .values().stream()
    .collect(Collectors.groupingBy(Sale::region, Collectors.summingDouble(Sale::amount)));`,
  cs: `var byRegion = rows
    .Select(r => r with { Email = r.Email.Trim().ToLowerInvariant() })
    .Where(r => r.Amount is not null)
    .DistinctBy(r => r.Email)
    .GroupBy(r => r.Region)
    .Select(g => new { Region = g.Key, Total = g.Sum(r => r.Amount) });`,
  cpp: `std::unordered_set<std::string> seen;
std::map<std::string, double> byRegion;
for (auto r : rows) {
    std::transform(r.email.begin(), r.email.end(), r.email.begin(), ::tolower);
    if (!r.amount || !seen.insert(r.email).second) continue;   // missing or duplicate
    byRegion[r.region] += *r.amount;
}`,
  go: `seen := map[string]bool{}
byRegion := map[string]float64{}
for _, r := range rows {
    e := strings.ToLower(strings.TrimSpace(r.Email))
    if r.Amount == nil || seen[e] { continue }
    seen[e] = true; byRegion[r.Region] += *r.Amount
}`,
  rust: `// polars
let df = CsvReader::from_path("sales.csv")?.finish()?
    .lazy().drop_nulls(None).unique(Some(vec!["email".into()]), UniqueKeepStrategy::First)
    .group_by([col("region")]).agg([col("amount").sum()]).collect()?;`
}
});
