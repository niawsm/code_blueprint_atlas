/* Fill-ins: auth, UI, architecture and testing snippets. */
ATLAS.fill = ATLAS.fill || {};
Object.assign(ATLAS.fill, {
"authn-authz": {
  cpp: `enum class Role { User, Admin };
struct Principal { int id; std::set<Role> roles; };
void requireRole(const Principal& p, Role r) { if (!p.roles.count(r)) throw std::runtime_error("forbidden"); }
Invoice getInvoice(const Principal& p, int id) {
    auto inv = repo.find(id);
    if (inv.ownerId != p.id) throw std::runtime_error("not yours");   // object-level check
    return inv;
}`,
  rust: `// axum extractor-style guard
fn require_role(user: &User, role: Role) -> Result<(), StatusCode> {
    if user.roles.contains(&role) { Ok(()) } else { Err(StatusCode::FORBIDDEN) }
}
async fn get_invoice(user: User, Path(id): Path<i64>) -> Result<Json<Invoice>, StatusCode> {
    let inv = repo::find(id).await.ok_or(StatusCode::NOT_FOUND)?;
    if inv.owner_id != user.id { return Err(StatusCode::FORBIDDEN); }
    Ok(Json(inv))
}`
},
"sessions-cookies": {
  java: `// Servlet API
HttpSession s = req.getSession(true);      // container issues a random JSESSIONID
req.changeSessionId();                     // rotate after login
s.setAttribute("userId", user.id());
s.setMaxInactiveInterval(3600);
// web.xml / Spring: cookie http-only, secure, same-site=lax`,
  cpp: `// cpp-httplib: set a hardened cookie
std::string sid = randomToken(32);   // from a CSPRNG (e.g. libsodium randombytes_buf)
sessions[sid] = Session{userId, now() + std::chrono::hours(1)};
res.set_header("Set-Cookie", "sid=" + sid + "; HttpOnly; Secure; SameSite=Lax; Max-Age=3600; Path=/");`,
  rust: `// tower-sessions
async fn login(session: Session, Form(f): Form<Login>) -> impl IntoResponse {
    let user = verify(&f).await?;
    session.cycle_id().await?;               // rotate id
    session.insert("user_id", user.id).await?;
    Redirect::to("/")
}`
},
oauth: {
  java: `// Spring Security: application.yml
// spring.security.oauth2.client.registration.github.client-id: \${GITHUB_ID}
// spring.security.oauth2.client.registration.github.client-secret: \${GITHUB_SECRET}
@Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).oauth2Login(Customizer.withDefaults()).build();
}`,
  cpp: `// The flow, by hand: 1) redirect user to the provider
std::string url = authUrl + "?response_type=code&client_id=" + clientId
    + "&redirect_uri=" + urlEncode(redirect) + "&state=" + state + "&code_challenge=" + challenge
    + "&code_challenge_method=S256";
// 2) on callback: check state, then POST code + code_verifier to the token endpoint (libcurl)`,
  go: `conf := &oauth2.Config{ClientID: id, ClientSecret: secret, Endpoint: github.Endpoint,
    RedirectURL: "https://myapp.com/callback", Scopes: []string{"read:user"}}
verifier := oauth2.GenerateVerifier()
http.Redirect(w, r, conf.AuthCodeURL(state, oauth2.S256ChallengeOption(verifier)), http.StatusFound)
// callback: tok, err := conf.Exchange(ctx, code, oauth2.VerifierOption(verifier))`,
  rust: `// oauth2 crate
let (challenge, verifier) = PkceCodeChallenge::new_random_sha256();
let (auth_url, csrf) = client.authorize_url(CsrfToken::new_random)
    .add_scope(Scope::new("read:user".into())).set_pkce_challenge(challenge).url();
// callback: client.exchange_code(code).set_pkce_verifier(verifier).request_async(&http).await?`
},
csrf: {
  js: `// Double-submit token (or use SameSite=Lax cookies + token)
app.use((req, res, next) => {
  if (!req.cookies.csrf) res.cookie("csrf", crypto.randomBytes(32).toString("hex"), { sameSite: "strict", secure: true });
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && req.get("X-CSRF-Token") !== req.cookies.csrf)
    return res.sendStatus(403);
  next();
});`,
  cpp: `// Compare the form token with the one stored in the session, in constant time
bool csrfOk(const Session& s, const std::string& token) {
    return token.size() == s.csrf.size() && CRYPTO_memcmp(token.data(), s.csrf.data(), token.size()) == 0;
}`,
  go: `// gorilla/csrf
CSRF := csrf.Protect(authKey, csrf.Secure(true))
http.ListenAndServe(":8000", CSRF(router))
// in templates: {{ .csrfField }}`,
  rust: `// axum: check an X-CSRF-Token header against the session value
let expected: String = session.get("csrf").await?.unwrap_or_default();
let sent = headers.get("x-csrf-token").and_then(|v| v.to_str().ok()).unwrap_or("");
if !constant_time_eq::constant_time_eq(expected.as_bytes(), sent.as_bytes()) { return Err(StatusCode::FORBIDDEN); }`
},
"mfa-totp": {
  java: `// TOTP (RFC 6238) by hand
static int totp(byte[] secret, long t) throws Exception {
    Mac mac = Mac.getInstance("HmacSHA1"); mac.init(new SecretKeySpec(secret, "HmacSHA1"));
    byte[] h = mac.doFinal(ByteBuffer.allocate(8).putLong(t / 30).array());
    int o = h[h.length - 1] & 0xf;
    int bin = ((h[o] & 0x7f) << 24) | ((h[o + 1] & 0xff) << 16) | ((h[o + 2] & 0xff) << 8) | (h[o + 3] & 0xff);
    return bin % 1_000_000;
}`,
  cs: `// Otp.NET
var totp = new Totp(secretBytes);
bool ok = totp.VerifyTotp(code, out _, new VerificationWindow(1, 1));`,
  cpp: `// liboath
char otp[7];
oath_totp_generate(secret, secretLen, time(nullptr), 30, 0, 6, otp);
bool ok = std::string(otp) == userCode;   // also accept +/- one window`,
  rust: `// totp-rs
let totp = TOTP::new(Algorithm::SHA1, 6, 1, 30, secret_bytes)?;
let ok = totp.check_current(&code)?;`
},
"insecure-deserialization": {
  js: `// Only plain JSON from users; validate shape, ignore __proto__
const data = JSON.parse(body, (k, v) => (k === "__proto__" ? undefined : v));
const order = OrderSchema.parse(data);   // zod: throws on unexpected shape
// Never eval() or new Function() on input`,
  cpp: `// Treat input as bytes; parse into fixed structs with bounds checks
nlohmann::json j = nlohmann::json::parse(body, nullptr, /*allow_exceptions*/ false);
if (j.is_discarded() || !j.contains("qty") || !j["qty"].is_number_integer()) return badRequest();`,
  go: `dec := json.NewDecoder(io.LimitReader(r.Body, 1<<20))
dec.DisallowUnknownFields()
var o Order
if err := dec.Decode(&o); err != nil { http.Error(w, "bad input", 400); return }
// encoding/gob on untrusted input can exhaust memory: avoid`,
  rust: `#[derive(serde::Deserialize)]
#[serde(deny_unknown_fields)]
struct Order { qty: u32, sku: String }
let o: Order = serde_json::from_slice(&body)?;   // only builds this exact type`
},
"audit-logging": {
  java: `// SLF4J + structured fields (logstash encoder)
log.info("audit", kv("event", "login"), kv("user", user), kv("ok", false), kv("ip", req.getRemoteAddr()));`,
  cs: `logger.LogInformation("Audit {Event} by {User} ok={Ok} from {Ip}", "login", user, false, ip);   // Serilog/structured`,
  cpp: `// spdlog to a dedicated audit file
auto audit = spdlog::basic_logger_mt("audit", "audit.log");
audit->info(R"({{"event":"login","user":"{}","ok":{},"ip":"{}"}})", user, ok, ip);`,
  go: `audit := slog.New(slog.NewJSONHandler(auditFile, nil))
audit.Info("login", "user", user, "ok", false, "ip", r.RemoteAddr)`,
  rust: `tracing::info!(target: "audit", event = "login", user = %user, ok = false, ip = %addr);`
},
"heuristics-yara": {
  js: `// Shannon entropy of a buffer: values near 8 suggest packed or encrypted data
function entropy(buf) {
  const counts = new Array(256).fill(0);
  for (const b of buf) counts[b]++;
  return counts.reduce((h, c) => c ? h - (c / buf.length) * Math.log2(c / buf.length) : h, 0);
}
const disguised = /\\.(jpg|pdf)$/i.test(name) && buf[0] === 0x4d && buf[1] === 0x5a;   // "MZ"`,
  java: `static double entropy(byte[] d) {
    int[] c = new int[256]; for (byte b : d) c[b & 0xff]++;
    double h = 0; for (int n : c) if (n > 0) { double p = (double) n / d.length; h -= p * Math.log(p) / Math.log(2); }
    return h;
}`,
  cs: `// dnYara wraps libyara; entropy by hand
static double Entropy(byte[] d) {
    var c = new int[256]; foreach (var b in d) c[b]++;
    return -c.Where(n => n > 0).Sum(n => (double)n / d.Length * Math.Log2((double)n / d.Length));
}`,
  cpp: `// libyara
yr_initialize();
YR_COMPILER* comp; yr_compiler_create(&comp);
yr_compiler_add_string(comp, "rule S { strings: $a = \\"FromBase64String\\" condition: $a }", nullptr);
YR_RULES* rules; yr_compiler_get_rules(comp, &rules);
yr_rules_scan_file(rules, path, 0, onMatch, nullptr, 10);`,
  go: `func entropy(d []byte) (h float64) {
    var c [256]int
    for _, b := range d { c[b]++ }
    for _, n := range c { if n > 0 { p := float64(n) / float64(len(d)); h -= p * math.Log2(p) } }
    return
}`,
  rust: `fn entropy(d: &[u8]) -> f64 {
    let mut c = [0usize; 256];
    for &b in d { c[b as usize] += 1; }
    c.iter().filter(|&&n| n > 0).map(|&n| { let p = n as f64 / d.len() as f64; -p * p.log2() }).sum()
}`
},
forms: {
  java: `// Swing form with validation
JTextField email = new JTextField(20);
JButton ok = new JButton("Create account");
ok.addActionListener(e -> {
    if (!email.getText().matches("^[^@\\\\s]+@[^@\\\\s]+$")) { JOptionPane.showMessageDialog(frame, "Enter a valid email"); return; }
    submit(email.getText());
});`,
  cpp: `// Qt
auto* email = new QLineEdit; email->setPlaceholderText("you@example.com");
auto* form = new QFormLayout; form->addRow("Email", email);
QObject::connect(button, &QPushButton::clicked, [=] {
    if (!email->text().contains('@')) { QMessageBox::warning(nullptr, "Form", "Enter a valid email"); return; }
    submit(email->text());
});`,
  go: `// fyne
email := widget.NewEntry()
email.Validator = validation.NewRegexp(\`^[^@\\s]+@[^@\\s]+$\`, "not a valid email")
form := &widget.Form{Items: []*widget.FormItem{{Text: "Email", Widget: email}},
    OnSubmit: func() { submit(email.Text) }}`,
  rust: `// egui
ui.label("Email");
ui.text_edit_singleline(&mut self.email);
if ui.button("Create account").clicked() {
    if self.email.contains('@') { submit(&self.email) } else { self.error = Some("Enter a valid email".into()) }
}`
},
animation: {
  java: `// Swing: a Timer drives frames
Timer t = new Timer(16, e -> { x += speed; panel.repaint(); });
t.start();
// JavaFX: new TranslateTransition(Duration.millis(300), node) { setToX(200); }.play();`,
  cs: `// WPF
var anim = new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(250)) { EasingFunction = new QuadraticEase() };
panel.BeginAnimation(UIElement.OpacityProperty, anim);`,
  cpp: `// Qt property animation
auto* a = new QPropertyAnimation(widget, "pos");
a->setDuration(300); a->setEndValue(QPoint(200, 0)); a->setEasingCurve(QEasingCurve::OutCubic);
a->start(QAbstractAnimation::DeleteWhenStopped);`,
  go: `// fyne
anim := canvas.NewPositionAnimation(fyne.NewPos(0, 0), fyne.NewPos(200, 0), 300*time.Millisecond,
    func(p fyne.Position) { obj.Move(p); obj.Refresh() })
anim.Curve = fyne.AnimationEaseOut; anim.Start()`,
  rust: `// egui: animate a value toward a target each frame
let x = ctx.animate_value_with_time(egui::Id::new("panel_x"), target_x, 0.3);
ui.painter().circle_filled(egui::pos2(x, 50.0), 10.0, egui::Color32::RED);`
},
charts: {
  java: `// XChart
XYChart chart = QuickChart.getChart("Temperature", "Day", "°C", "temp", days, temps);
new SwingWrapper<>(chart).displayChart();
BitmapEncoder.saveBitmap(chart, "chart", BitmapFormat.PNG);`,
  cs: `// ScottPlot
var plt = new ScottPlot.Plot();
plt.Add.Scatter(days, temps);
plt.SavePng("chart.png", 600, 400);`,
  cpp: `// matplotplusplus
#include <matplot/matplot.h>
matplot::plot(days, temps);
matplot::xlabel("Day"); matplot::ylabel("°C");
matplot::save("chart.png");`,
  go: `// gonum/plot
p := plot.New(); p.Title.Text = "Temperature"
line, _ := plotter.NewLine(points)   // plotter.XYs
p.Add(line)
p.Save(6*vg.Inch, 4*vg.Inch, "chart.png")`,
  rust: `// plotters
let root = BitMapBackend::new("chart.png", (640, 480)).into_drawing_area();
root.fill(&WHITE)?;
let mut c = ChartBuilder::on(&root).caption("Temperature", ("sans-serif", 24)).build_cartesian_2d(0..7, 0f64..40f64)?;
c.draw_series(LineSeries::new(temps.iter().enumerate().map(|(i, t)| (i as i32, *t)), &RED))?;`
},
media: {
  java: `BufferedImage img = ImageIO.read(new File("photo.png"));
Image small = img.getScaledInstance(200, -1, Image.SCALE_SMOOTH);
BufferedImage out = new BufferedImage(200, small.getHeight(null), BufferedImage.TYPE_INT_RGB);
out.getGraphics().drawImage(small, 0, 0, null);
ImageIO.write(out, "jpg", new File("thumb.jpg"));`,
  cpp: `// stb_image + stb_image_resize + stb_image_write (single headers)
int w, h, n; unsigned char* px = stbi_load("photo.png", &w, &h, &n, 3);
std::vector<unsigned char> out(200 * (h * 200 / w) * 3);
stbir_resize_uint8_linear(px, w, h, 0, out.data(), 200, h * 200 / w, 0, STBIR_RGB);
stbi_write_jpg("thumb.jpg", 200, h * 200 / w, 3, out.data(), 85);`,
  go: `src, _ := imaging.Open("photo.png")
thumb := imaging.Resize(src, 200, 0, imaging.Lanczos)
imaging.Save(thumb, "thumb.jpg", imaging.JPEGQuality(85))`
},
"keyboard-input": {
  java: `// Swing key binding for Ctrl+S
panel.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(KeyStroke.getKeyStroke("control S"), "save");
panel.getActionMap().put("save", new AbstractAction() { public void actionPerformed(ActionEvent e) { save(); } });`,
  cpp: `// Qt
auto* sc = new QShortcut(QKeySequence::Save, window);
QObject::connect(sc, &QShortcut::activated, [] { save(); });
// SDL game input: if (e.type == SDL_KEYDOWN && e.key.keysym.sym == SDLK_LEFT) x -= 5;`,
  go: `// fyne
w.Canvas().AddShortcut(&desktop.CustomShortcut{KeyName: fyne.KeyS, Modifier: fyne.KeyModifierControl},
    func(fyne.Shortcut) { save() })
w.Canvas().SetOnTypedKey(func(k *fyne.KeyEvent) { if k.Name == fyne.KeyLeft { x -= 5 } })`,
  rust: `// egui
if ctx.input(|i| i.modifiers.command && i.key_pressed(egui::Key::S)) { save(); }
if ctx.input(|i| i.key_down(egui::Key::ArrowLeft)) { self.x -= 5.0; }`
},
dialogs: {
  cpp: `// Qt
if (QMessageBox::question(window, "Delete", "Delete this note?") == QMessageBox::Yes) remove();
QString path = QFileDialog::getOpenFileName(window, "Open", {}, "Text (*.txt)");`,
  go: `// fyne
dialog.ShowConfirm("Delete", "Delete this note?", func(ok bool) { if ok { remove() } }, w)
dialog.ShowFileOpen(func(r fyne.URIReadCloser, err error) { if r != nil { load(r) } }, w)`,
  rust: `// rfd (native dialogs)
if rfd::MessageDialog::new().set_title("Delete").set_description("Delete this note?")
    .set_buttons(rfd::MessageButtons::YesNo).show() == rfd::MessageDialogResult::Yes { remove(); }
let path = rfd::FileDialog::new().add_filter("Text", &["txt"]).pick_file();`
},
"undo-redo": {
  java: `Deque<State> past = new ArrayDeque<>(), future = new ArrayDeque<>();
void commit(State next) { past.push(state); future.clear(); state = next; }
void undo() { if (!past.isEmpty()) { future.push(state); state = past.pop(); } }
void redo() { if (!future.isEmpty()) { past.push(state); state = future.pop(); } }
// Swing text: javax.swing.undo.UndoManager`,
  cpp: `std::vector<Doc> past, future;
void commit(Doc next) { past.push_back(doc); future.clear(); doc = std::move(next); }
void undo() { if (!past.empty()) { future.push_back(doc); doc = past.back(); past.pop_back(); } }
void redo() { if (!future.empty()) { past.push_back(doc); doc = future.back(); future.pop_back(); } }
// Qt: QUndoStack + QUndoCommand`,
  go: `type History struct{ past, future []Doc; cur Doc }
func (h *History) Commit(d Doc) { h.past = append(h.past, h.cur); h.future = nil; h.cur = d }
func (h *History) Undo() { if n := len(h.past); n > 0 { h.future = append(h.future, h.cur); h.cur = h.past[n-1]; h.past = h.past[:n-1] } }`,
  rust: `struct History<T: Clone> { past: Vec<T>, future: Vec<T>, cur: T }
impl<T: Clone> History<T> {
    fn commit(&mut self, next: T) { self.past.push(std::mem::replace(&mut self.cur, next)); self.future.clear(); }
    fn undo(&mut self) { if let Some(p) = self.past.pop() { self.future.push(std::mem::replace(&mut self.cur, p)); } }
}`
},
i18n: {
  cpp: `// Qt: tr() + .ts files compiled to .qm
QTranslator t; t.load(":/i18n/app_es.qm"); app.installTranslator(&t);
label->setText(QObject::tr("Welcome"));
QLocale(QLocale::French).toCurrencyString(1234.5);   // 1 234,50 €`,
  go: `// golang.org/x/text
p := message.NewPrinter(language.German)
p.Printf("%d files\\n", 1234)   // 1.234 files
// go-i18n for translation bundles with plural rules`,
  rust: `// fluent
// en.ftl: files = { $n -> [one] 1 file *[other] { $n } files }
let mut args = FluentArgs::new(); args.set("n", 3);
let msg = bundle.format_pattern(bundle.get_message("files").unwrap().value().unwrap(), Some(&args), &mut vec![]);`
},
theming: {
  py: `# ttk themes in Tkinter
from tkinter import ttk
style = ttk.Style(); style.theme_use("clam")
style.configure("TButton", background="#121212", foreground="#eeeeee")
# Or: pip install sv-ttk ; sv_ttk.set_theme("dark")`,
  java: `// FlatLaf
FlatDarkLaf.setup();          // before creating Swing components
// switch later: FlatLightLaf.setup(); SwingUtilities.updateComponentTreeUI(frame);`,
  cpp: `// Qt 6.5+: follow or force the OS scheme, plus a stylesheet
QGuiApplication::styleHints()->setColorScheme(Qt::ColorScheme::Dark);
app.setStyleSheet("QPushButton { background: #222; color: #eee; border-radius: 6px; }");`,
  go: `// fyne follows the OS; force with a custom theme
a.Settings().SetTheme(theme.DarkTheme())   // deprecated helper; implement fyne.Theme for custom colors`,
  rust: `// egui
ctx.set_visuals(if dark { egui::Visuals::dark() } else { egui::Visuals::light() });`
},
"drag-drop": {
  java: `// Swing: accept dropped files
panel.setTransferHandler(new TransferHandler() {
    public boolean canImport(TransferSupport s) { return s.isDataFlavorSupported(DataFlavor.javaFileListFlavor); }
    public boolean importData(TransferSupport s) {
        try { List<File> files = (List<File>) s.getTransferable().getTransferData(DataFlavor.javaFileListFlavor); open(files); return true; }
        catch (Exception e) { return false; } } });
Toolkit.getDefaultToolkit().getSystemClipboard().setContents(new StringSelection("copied!"), null);`,
  cpp: `// Qt
class Drop : public QWidget {
    void dragEnterEvent(QDragEnterEvent* e) override { if (e->mimeData()->hasUrls()) e->acceptProposedAction(); }
    void dropEvent(QDropEvent* e) override { for (auto& u : e->mimeData()->urls()) open(u.toLocalFile()); }
};
QGuiApplication::clipboard()->setText("copied!");`,
  go: `// fyne
w.SetOnDropped(func(_ fyne.Position, uris []fyne.URI) { for _, u := range uris { open(u.Path()) } })
w.Clipboard().SetContent("copied!")`,
  rust: `// egui: dropped files arrive in input state
ctx.input(|i| for f in &i.raw.dropped_files { if let Some(p) = &f.path { open(p); } });
ctx.copy_text("copied!".into());`
},
"message-queues": {
  java: `// Kafka
try (var producer = new KafkaProducer<String, String>(props)) {
    producer.send(new ProducerRecord<>("orders", orderId, json));
}
consumer.subscribe(List.of("orders"));
for (var rec : consumer.poll(Duration.ofSeconds(1))) ship(rec.value());`,
  cpp: `// cppzmq push/pull
zmq::context_t ctx;
zmq::socket_t push(ctx, zmq::socket_type::push); push.bind("tcp://*:5557");
push.send(zmq::buffer(json), zmq::send_flags::none);
zmq::socket_t pull(ctx, zmq::socket_type::pull); pull.connect("tcp://localhost:5557");
zmq::message_t msg; pull.recv(msg);`,
  rust: `// lapin (RabbitMQ)
channel.basic_publish("", "emails", BasicPublishOptions::default(), payload, BasicProperties::default()).await?;
let mut consumer = channel.basic_consume("emails", "worker", BasicConsumeOptions::default(), FieldTable::default()).await?;
while let Some(Ok(d)) = consumer.next().await { send(&d.data).await; d.ack(BasicAckOptions::default()).await?; }`
},
plugins: {
  cpp: `// Load a shared library and look up a factory function
#include <dlfcn.h>      // Windows: LoadLibrary / GetProcAddress
void* lib = dlopen("./plugins/csv.so", RTLD_NOW);
using Make = Plugin* (*)();
auto make = reinterpret_cast<Make>(dlsym(lib, "make_plugin"));
std::unique_ptr<Plugin> p(make());
p->run();`,
  rust: `// Safest: compile-time registry with a trait; dynamic: libloading
trait Plugin { fn name(&self) -> &str; fn run(&self, input: &str) -> String; }
let plugins: Vec<Box<dyn Plugin>> = vec![Box::new(CsvExport), Box::new(JsonExport)];
// Or WebAssembly plugins with wasmtime for sandboxing`
},
"repository-pattern": {
  js: `class OrderRepo {
  constructor(db) { this.db = db; }
  get(id) { return this.db.query("SELECT * FROM orders WHERE id = $1", [id]).then(r => r.rows[0]); }
  save(o) { return this.db.query("UPDATE orders SET status = $1 WHERE id = $2", [o.status, o.id]); }
}
class MemoryOrderRepo { m = new Map(); async get(id) { return this.m.get(id); } async save(o) { this.m.set(o.id, o); } }`,
  cpp: `class OrderRepo { public:
    virtual std::optional<Order> get(int id) = 0;
    virtual void save(const Order&) = 0;
    virtual ~OrderRepo() = default; };
class MemoryRepo : public OrderRepo { std::map<int, Order> m; public:
    std::optional<Order> get(int id) override { auto it = m.find(id); return it == m.end() ? std::nullopt : std::optional(it->second); }
    void save(const Order& o) override { m[o.id] = o; } };`,
  rust: `trait OrderRepo { fn get(&self, id: i64) -> Option<Order>; fn save(&mut self, o: Order); }
#[derive(Default)] struct MemoryRepo { m: std::collections::HashMap<i64, Order> }
impl OrderRepo for MemoryRepo {
    fn get(&self, id: i64) -> Option<Order> { self.m.get(&id).cloned() }
    fn save(&mut self, o: Order) { self.m.insert(o.id, o); }
}`
},
middleware: {
  java: `// Servlet filter
@WebFilter("/*") public class Timing implements Filter {
  public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws IOException, ServletException {
    long t = System.nanoTime(); chain.doFilter(req, res);
    log.info("{} {} ms", ((HttpServletRequest) req).getRequestURI(), (System.nanoTime() - t) / 1_000_000);
  } }`,
  cpp: `// cpp-httplib pre/post hooks
svr.set_pre_routing_handler([](const auto& req, auto& res) {
    if (req.path.rfind("/admin", 0) == 0 && !authorized(req)) { res.status = 403; return httplib::Server::HandlerResponse::Handled; }
    return httplib::Server::HandlerResponse::Unhandled; });
svr.set_logger([](const auto& req, const auto& res) { std::cout << req.method << " " << req.path << " " << res.status << "\\n"; });`,
  rust: `// axum/tower
let app = Router::new().route("/", get(handler))
    .layer(tower_http::trace::TraceLayer::new_for_http())
    .layer(axum::middleware::from_fn(require_auth));
async fn require_auth(req: Request, next: Next) -> Result<Response, StatusCode> {
    if req.headers().contains_key("authorization") { Ok(next.run(req).await) } else { Err(StatusCode::UNAUTHORIZED) }
}`
},
config: {
  java: `// Spring Boot: application.yml + env overrides + validation
@ConfigurationProperties("app") @Validated
record AppConfig(@NotBlank String databaseUrl, @Min(1) int port, boolean debug) {}
// APP_DATABASE_URL=... overrides app.database-url`,
  cpp: `// Defaults, then file, then environment
struct Config { int port = 8080; std::string dbUrl; };
Config load() {
    Config c;
    auto j = nlohmann::json::parse(std::ifstream("config.json"));
    c.port = j.value("port", c.port);
    if (const char* e = std::getenv("DATABASE_URL")) c.dbUrl = e;
    if (c.dbUrl.empty()) throw std::runtime_error("DATABASE_URL missing");
    return c;
}`
},
mocking: { cpp: `// GoogleMock
class MockWeather : public WeatherClient {
public: MOCK_METHOD(int, temp, (const std::string& city), (override));
};
TEST(Weather, UsesClient) {
    MockWeather m;
    EXPECT_CALL(m, temp("Paris")).WillOnce(::testing::Return(21));
    EXPECT_EQ(currentTemp(m, "Paris"), 21);
}` },
"integration-tests": {
  cs: `// WebApplicationFactory spins up the real app in memory
public class OrdersTests(WebApplicationFactory<Program> f) : IClassFixture<WebApplicationFactory<Program>> {
    [Fact] public async Task Create() {
        var res = await f.CreateClient().PostAsJsonAsync("/v1/orders", new { items = new[] { "tea" } });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
    } }`,
  cpp: `// Start the server on a test port, then call it
TEST(Api, Health) {
    httplib::Server svr; registerRoutes(svr);
    std::thread t([&] { svr.listen("127.0.0.1", 18080); }); svr.wait_until_ready();
    auto res = httplib::Client("127.0.0.1", 18080).Get("/health");
    EXPECT_EQ(res->status, 200); svr.stop(); t.join();
}`,
  go: `func TestCreateOrder(t *testing.T) {
    srv := httptest.NewServer(newRouter(testDB(t)))
    defer srv.Close()
    res, err := http.Post(srv.URL+"/v1/orders", "application/json", strings.NewReader(\`{"items":["tea"]}\`))
    if err != nil || res.StatusCode != 201 { t.Fatalf("got %v %v", res.StatusCode, err) }
}`,
  rust: `#[tokio::test]
async fn create_order() {
    let app = build_app(test_pool().await);
    let res = app.oneshot(Request::post("/v1/orders").header("content-type", "application/json")
        .body(Body::from(r#"{"items":["tea"]}"#)).unwrap()).await.unwrap();
    assert_eq!(res.status(), StatusCode::CREATED);
}`
},
tdd: {
  java: `@Test void adds() { assertEquals(5, Calc.eval("2 + 3")); }        // 1. red
class Calc { static int eval(String s) { var p = s.split(" "); return Integer.parseInt(p[0]) + Integer.parseInt(p[2]); } } // 2. green`,
  cs: `[Fact] public void Adds() => Assert.Equal(5, Calc.Eval("2 + 3"));
static class Calc { public static int Eval(string s) { var p = s.Split(' '); return int.Parse(p[0]) + int.Parse(p[2]); } }`,
  cpp: `TEST(Calc, Adds) { EXPECT_EQ(eval("2 + 3"), 5); }
int eval(const std::string& s) { std::istringstream in(s); int a, b; char op; in >> a >> op >> b; return a + b; }`,
  go: `func TestAdds(t *testing.T) { if got := Eval("2 + 3"); got != 5 { t.Fatalf("got %d", got) } }
func Eval(s string) int { var a, b int; var op string; fmt.Sscan(s, &a, &op, &b); return a + b }`,
  rust: `#[test] fn adds() { assert_eq!(eval("2 + 3"), 5); }
fn eval(s: &str) -> i32 { let p: Vec<&str> = s.split(' ').collect(); p[0].parse::<i32>().unwrap() + p[2].parse::<i32>().unwrap() }`
},
documentation: { cpp: `/**
 * @brief Move money between accounts atomically.
 * @param src  account to debit
 * @param dst  account to credit
 * @param cents positive amount in cents
 * @throws InsufficientFunds if src has less than cents
 */
void transfer(Account& src, Account& dst, long cents);   // doxygen generates HTML docs` },
monitoring: {
  java: `// Micrometer (Spring Boot Actuator exposes /actuator/prometheus)
Counter orders = Counter.builder("orders_total").register(registry);
Timer.Sample s = Timer.start(registry);
handle(); orders.increment(); s.stop(registry.timer("request_seconds"));`,
  cs: `// OpenTelemetry metrics
var meter = new Meter("MyApp");
var orders = meter.CreateCounter<long>("orders_total");
orders.Add(1, new KeyValuePair<string, object?>("route", "/orders"));
builder.Services.AddHealthChecks(); app.MapHealthChecks("/health");`,
  cpp: `// prometheus-cpp
prometheus::Exposer exposer{"127.0.0.1:9100"};
auto registry = std::make_shared<prometheus::Registry>();
auto& fam = prometheus::BuildCounter().Name("orders_total").Register(*registry);
auto& orders = fam.Add({{"route", "/orders"}});
exposer.RegisterCollectable(registry);
orders.Increment();`,
  rust: `// metrics + metrics-exporter-prometheus
metrics_exporter_prometheus::PrometheusBuilder::new().install()?;
metrics::counter!("orders_total", "route" => "/orders").increment(1);
metrics::histogram!("request_seconds").record(elapsed.as_secs_f64());`
}
});
