/* More concepts: security, UI, architecture, shipping. */
ATLAS.concepts.push(
/* ---------- SECURITY ---------- */
{ id: "authn-authz", cat: "sec", name: "Authentication vs authorization", lvl: 1, g: "key",
  par: { t: "ID check vs wristband", d: "At a festival, the gate checks your ID (authentication: who are you?). Your wristband colour decides which stages you may enter (authorization: what may you do?)." },
  what: "Authentication proves identity (password, passkey, SSO). Authorization checks permissions for every action, on the server, using roles (RBAC) or attributes (ABAC). Most breaches are authorization bugs: user A reading user B's data.",
  tasks: ["restrict a page to admins", "check a user owns a record", "role-based access control", "log users in"],
  code: {
    py: `def require_role(role):
    def deco(fn):
        @functools.wraps(fn)
        def inner(user, *a, **kw):
            if role not in user.roles: raise PermissionError("forbidden")
            return fn(user, *a, **kw)
        return inner
    return deco

def get_invoice(user, invoice_id):
    inv = db.get(invoice_id)
    if inv.owner_id != user.id: raise PermissionError("not yours")   # object-level check
    return inv`,
    js: `const requireRole = (role) => (req, res, next) =>
  req.user?.roles.includes(role) ? next() : res.sendStatus(403);
app.delete("/users/:id", authenticate, requireRole("admin"), deleteUser);`,
    java: `@PreAuthorize("hasRole('ADMIN')")
public void deleteUser(long id) { }`,
    cs: `[Authorize(Roles = "Admin")]
public IActionResult Delete(int id) => Ok();`,
    go: `func RequireRole(role string, next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if !userFrom(r).Has(role) { http.Error(w, "forbidden", 403); return }
        next.ServeHTTP(w, r)
    })
}`
  },
  pit: ["Hiding a button is not authorization: check on the server.", "401 = not logged in; 403 = logged in but not allowed."],
  rel: ["auth-tokens", "sessions-cookies", "oauth", "password-hashing"] },

{ id: "sessions-cookies", cat: "sec", name: "Sessions & cookies", lvl: 2, g: "tag",
  par: { t: "A coat-check ticket", d: "You hand over your coat (log in) and get a numbered ticket (session id in a cookie). The ticket itself is worthless to read; only the cloakroom (server) knows whose coat it is." },
  what: "After login, the server stores session data and sends a random session id in a cookie. Set HttpOnly (no JS access), Secure (HTTPS only), SameSite (CSRF defense), an expiry, and rotate the id on login.",
  tasks: ["keep a user logged in", "log a user out", "secure my cookies", "remember me"],
  code: {
    py: `import secrets
sid = secrets.token_urlsafe(32)
sessions[sid] = {"user_id": user.id, "expires": time.time() + 3600}
resp.set_cookie("sid", sid, httponly=True, secure=True, samesite="Lax", max_age=3600)
# logout: del sessions[sid]; resp.delete_cookie("sid")`,
    js: `res.cookie("sid", sid, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 3600_000 });
// express-session
app.use(session({ secret: process.env.SESSION_SECRET, cookie: { httpOnly: true, secure: true } }));`,
    cs: `builder.Services.AddAuthentication().AddCookie(o => { o.Cookie.HttpOnly = true; o.Cookie.SecurePolicy = CookieSecurePolicy.Always; });`,
    go: `http.SetCookie(w, &http.Cookie{Name: "sid", Value: sid, HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode, MaxAge: 3600})`
  },
  pit: ["Do not put secrets or roles in a readable cookie.", "Regenerate the session id after login (session fixation)."],
  rel: ["authn-authz", "auth-tokens", "csrf", "xss"] },

{ id: "oauth", cat: "sec", name: "OAuth 2.0 & 'Sign in with…'", lvl: 3, g: "key",
  par: { t: "A valet key", d: "You give the valet a key that can drive the car but not open the boot. OAuth gives an app a limited key (token with scopes) to your account, without ever handing over your password." },
  what: "OAuth 2.0 delegates access: the user approves scopes at the provider, your app receives a code and swaps it for tokens. Use the Authorization Code flow with PKCE, validate state, and use OpenID Connect for login identity.",
  tasks: ["add Google or GitHub login", "call an API on a user's behalf", "what is PKCE"],
  code: {
    py: `# Authlib with Flask
oauth.register("github", client_id=ID, client_secret=SECRET,
    authorize_url="https://github.com/login/oauth/authorize",
    access_token_url="https://github.com/login/oauth/access_token",
    client_kwargs={"scope": "read:user"})
@app.route("/login")
def login(): return oauth.github.authorize_redirect(url_for("callback", _external=True))
@app.route("/callback")
def callback():
    token = oauth.github.authorize_access_token()   # checks state
    return oauth.github.get("https://api.github.com/user").json()`,
    js: `// PKCE in the browser
const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
const challenge = base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
location.href = \`\${AUTH}?response_type=code&client_id=\${ID}&code_challenge=\${challenge}&code_challenge_method=S256&state=\${state}\`;`,
    cs: `builder.Services.AddAuthentication().AddGoogle(o => { o.ClientId = id; o.ClientSecret = secret; });`
  },
  pit: ["Never put the client secret in a browser or mobile app: use PKCE.", "Always verify the state parameter."],
  rel: ["auth-tokens", "authn-authz", "secrets"] },

{ id: "csrf", cat: "sec", name: "CSRF (cross-site request forgery)", lvl: 2, g: "shield",
  par: { t: "A forged signature on your behalf", d: "A sneaky site slips a form to your bank, and your browser helpfully attaches your bank cookie. CSRF defenses demand a secret only the real bank page knows." },
  what: "Because browsers send cookies automatically, another site can trigger actions as a logged-in user. Defend with SameSite cookies, anti-CSRF tokens on state-changing forms, and never changing state on GET.",
  tasks: ["protect forms from CSRF", "secure a cookie-based API"],
  code: {
    py: `# Flask-WTF adds a hidden csrf_token to forms automatically
from flask_wtf.csrf import CSRFProtect
CSRFProtect(app)`,
    html: `<form method="post" action="/transfer">
  <input type="hidden" name="csrf_token" value="{{ csrf_token }}">
  <button>Send</button>
</form>`,
    cs: `[ValidateAntiForgeryToken]
public IActionResult Transfer(TransferModel m) => Ok();`,
    java: `// Spring Security enables CSRF protection by default for forms`
  },
  pit: ["GET requests must never change data.", "Token-in-header APIs (Authorization: Bearer) are not CSRF-prone; cookie auth is."],
  rel: ["sessions-cookies", "xss", "cors"] },

{ id: "mfa-totp", cat: "sec", name: "Two-factor auth (TOTP) & passkeys", lvl: 3, g: "phone",
  par: { t: "A key plus a code from your keyring fob", d: "A thief who copies your key (password) still cannot get in without the ever-changing number on your fob (authenticator app), or your fingerprint on your own device (passkey)." },
  what: "TOTP derives a 6-digit code from a shared secret and the current 30-second window (RFC 6238). Passkeys (WebAuthn) use public-key crypto bound to the site, resisting phishing. Offer recovery codes.",
  tasks: ["add two-factor authentication", "generate a QR code for an authenticator app", "verify a 6-digit code", "add passkey login"],
  code: {
    py: `import pyotp
secret = pyotp.random_base32()           # store encrypted per user
uri = pyotp.TOTP(secret).provisioning_uri(name=email, issuer_name="MyApp")  # render as QR
ok = pyotp.TOTP(secret).verify(code, valid_window=1)`,
    js: `// Passkey registration (browser)
const cred = await navigator.credentials.create({ publicKey: optionsFromServer });
// send cred to server for verification (e.g. @simplewebauthn/server)`,
    go: `ok := totp.Validate(code, secret)   // github.com/pquerna/otp`
  },
  pit: ["Rate-limit code attempts.", "SMS codes can be hijacked by SIM swapping."],
  rel: ["authn-authz", "password-hashing", "rate-limiting", "asymmetric-encryption"] },

{ id: "least-privilege", cat: "sec", name: "Least privilege & sandboxing", lvl: 2, g: "lock",
  par: { t: "Giving the cleaner only the cleaning-cupboard key", d: "Every person and program gets only the keys it needs. If one key is stolen, the thief opens one cupboard, not the whole building." },
  what: "Run processes as unprivileged users, give database accounts only the tables they need, scope API tokens, drop permissions after startup, and isolate risky work (parsing uploads, running plugins) in containers, VMs or sandboxes.",
  tasks: ["run my app without admin", "limit what a database user can do", "isolate untrusted code", "scan suspicious files safely"],
  code: {
    sql: `CREATE ROLE app_rw LOGIN PASSWORD '...';
GRANT SELECT, INSERT, UPDATE ON orders, customers TO app_rw;  -- no DROP, no other tables`,
    bash: `# Run a container as a non-root user with no network and a read-only filesystem
docker run --rm --user 1000:1000 --network none --read-only -v "$PWD/sample:/in:ro" scanner:latest /in`,
    py: `# Analyze untrusted files in a subprocess with a timeout and no shell
import subprocess
subprocess.run(["parser", path], timeout=10, check=True, capture_output=True)`
  },
  pit: ["Never run a web server as root/Administrator.", "Long-lived all-powerful API keys are breach multipliers."],
  rel: ["security-mindset", "secrets", "containers", "processes"] },

{ id: "threat-modeling", cat: "sec", name: "Threat modeling", lvl: 2, g: "map",
  par: { t: "Casing your own house", d: "Before a burglar does, walk around your own house: which doors, windows and spare keys could be used, what is worth stealing, and which locks matter most." },
  what: "List what you protect (assets), who might attack (actors), how data flows across trust boundaries, and what could go wrong (STRIDE: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege). Then rank and fix.",
  tasks: ["find security risks in my design", "decide which security work matters most", "security review before launch"],
  code: {
    bash: `# A lightweight threat model, kept next to the code (THREATS.md)
# Asset: user messages | Boundary: browser -> API -> DB
# S: stolen session cookie     -> HttpOnly+Secure, short expiry
# T: message edited in transit -> TLS everywhere
# I: DB dump leaks messages    -> E2E encryption, encrypted backups
# D: login brute force         -> rate limiting, lockout
# E: user calls admin API      -> server-side role checks`
  },
  pit: ["Do it early: redesigning later is expensive.", "Revisit when the architecture changes."],
  rel: ["security-mindset", "authn-authz", "least-privilege"] },

{ id: "insecure-deserialization", cat: "sec", name: "Insecure deserialization & SSRF", lvl: 3, g: "bug",
  par: { t: "A self-assembling parcel", d: "Some packing formats include assembly instructions. Unpack a stranger's parcel and the instructions may build a crowbar inside your house. SSRF is tricking your server into fetching from a door only it can reach." },
  what: "Formats that reconstruct arbitrary objects (pickle, Java serialization, BinaryFormatter, yaml.load) can run code when loading attacker data. SSRF happens when a server fetches a user-supplied URL and reaches internal services or cloud metadata.",
  tasks: ["load data from users safely", "fetch user-provided URLs safely", "why is pickle dangerous"],
  code: {
    py: `# Unsafe: pickle.loads(untrusted)   yaml.load(untrusted)
data = json.loads(untrusted)              # safe: plain data only
cfg = yaml.safe_load(untrusted)
# SSRF guard
import ipaddress, socket
from urllib.parse import urlparse
def safe_url(u):
    p = urlparse(u)
    if p.scheme not in ("http", "https"): return False
    ip = ipaddress.ip_address(socket.gethostbyname(p.hostname))
    return not (ip.is_private or ip.is_loopback or ip.is_link_local)`,
    java: `// Avoid ObjectInputStream on untrusted data; if unavoidable use an allow-list filter
ois.setObjectInputFilter(ObjectInputFilter.Config.createFilter("com.myapp.dto.*;!*"));`,
    cs: `// BinaryFormatter is obsolete and unsafe: use System.Text.Json
var dto = JsonSerializer.Deserialize<OrderDto>(json);`
  },
  pit: ["Signing serialized data helps only if the key stays secret.", "DNS can change between check and fetch: pin the resolved IP."],
  rel: ["serialization-formats", "injection", "validation", "urls-dns"] },

{ id: "audit-logging", cat: "sec", name: "Audit logs & intrusion detection", lvl: 2, g: "book",
  par: { t: "A visitor log and CCTV", d: "Every entry and important action is written in a tamper-evident book. When something goes wrong you can replay who did what, and alarms ring when patterns look like a break-in." },
  what: "Record security-relevant events (logins, failed logins, permission changes, data exports) with who, what, when, where, and outcome. Ship logs off the host, protect them from editing, alert on anomalies, and never log secrets.",
  tasks: ["log failed logins", "detect brute force attempts", "record who changed what", "alert on suspicious activity"],
  code: {
    py: `import logging, json, time
audit = logging.getLogger("audit")
def record(event, user, ok, **extra):
    audit.info(json.dumps({"ts": time.time(), "event": event, "user": user, "ok": ok, **extra}))
record("login", "ada", False, ip=request.remote_addr)
# simple detection: >10 failures per IP in 5 minutes -> alert + block`,
    js: `logger.info({ event: "role_change", actor: admin.id, target: user.id, from: "user", to: "admin" });`,
    bash: `# Linux: watch auth failures
journalctl -u ssh --since "10 min ago" | grep "Failed password" | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn`
  },
  pit: ["Never log passwords, tokens or full card numbers.", "Logs on the compromised machine can be wiped: forward them."],
  rel: ["logging", "rate-limiting", "file-watching", "security-mindset"] },

{ id: "heuristics-yara", cat: "sec", name: "Heuristic & rule-based detection (YARA)", lvl: 3, g: "radar",
  par: { t: "A detective's profile", d: "Signature scanning recognises known criminals by fingerprint. Heuristics look for suspicious behaviour and traits: a file that claims to be a picture but is an executable, packed code, odd imports." },
  what: "Defensive malware analysis beyond hashes: YARA rules match byte patterns and strings, entropy flags packed or encrypted content, and static checks (type mismatch, suspicious API imports, macros) raise a score. Always analyze samples in an isolated environment.",
  tasks: ["write a detection rule", "flag files whose extension lies", "detect packed files by entropy", "score a file's risk"],
  code: {
    py: `import math, collections, yara
def entropy(data: bytes) -> float:
    if not data: return 0.0
    counts = collections.Counter(data)
    return -sum(c/len(data) * math.log2(c/len(data)) for c in counts.values())

rules = yara.compile(source='''
rule SuspiciousScript {
  strings: $a = "powershell -enc" nocase  $b = "FromBase64String"
  condition: any of them
}''')
def score(path):
    data = open(path, "rb").read()
    s = 0
    if entropy(data) > 7.2: s += 2                      # likely packed/encrypted
    if path.endswith((".jpg", ".pdf")) and data[:2] == b"MZ": s += 5   # disguised exe
    s += 3 * len(rules.match(data=data))
    return s`,
    bash: `yara -r rules.yar ./downloads`
  },
  pit: ["Heuristics cause false positives: quarantine, do not delete.", "Never execute samples outside an isolated VM."],
  rel: ["signature-scanning", "binary-data", "file-watching", "least-privilege"] },

/* ---------- GUI, GRAPHICS & EVENTS ---------- */
{ id: "forms", cat: "ui", name: "Forms & user input", lvl: 1, g: "window",
  par: { t: "A paper form at a counter", d: "Labels tell people what to write, boxes hold the answers, the clerk checks it before accepting, and points out exactly which box needs fixing." },
  what: "Build forms with labelled inputs, choose the right input types, validate on the client for speed and on the server for safety, show errors next to the field, and disable double submission.",
  tasks: ["make a login form", "validate an email field", "show error messages", "handle form submit"],
  code: {
    html: `<form id="signup" novalidate>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required autocomplete="email">
  <p class="err" id="email-err" aria-live="polite"></p>
  <label for="pw">Password</label>
  <input id="pw" name="pw" type="password" minlength="12" required autocomplete="new-password">
  <button>Create account</button>
</form>`,
    js: `form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!form.checkValidity()) { emailErr.textContent = email.validationMessage; return; }
  const btn = form.querySelector("button"); btn.disabled = true;
  try { await fetch("/signup", { method: "POST", body: new FormData(form) }); }
  finally { btn.disabled = false; }
});`,
    py: `# Tkinter
import tkinter as tk
root = tk.Tk(); v = tk.StringVar()
tk.Label(root, text="Name").pack(); tk.Entry(root, textvariable=v).pack()
tk.Button(root, text="OK", command=lambda: print(v.get())).pack(); root.mainloop()`,
    cs: `// WinForms
var box = new TextBox(); var ok = new Button { Text = "OK" };
ok.Click += (s, e) => MessageBox.Show(box.Text);`
  },
  pit: ["Client-side validation is for convenience only.", "Placeholders are not labels."],
  rel: ["validation", "events", "accessibility", "dom"] },

{ id: "animation", cat: "ui", name: "Animation & transitions", lvl: 2, g: "paint",
  par: { t: "A flip book", d: "Animation is a flip book: many slightly different pictures shown quickly. Easing makes motion speed up and slow down like real objects instead of sliding like a robot." },
  what: "Animate with CSS transitions/keyframes for simple UI, requestAnimationFrame or a game loop for custom drawing, and interpolate (lerp) with easing. Respect prefers-reduced-motion and animate transform/opacity for smoothness.",
  tasks: ["fade an element in", "move something smoothly", "animate on hover", "smooth game movement"],
  code: {
    css: `.card { transition: transform .2s ease, opacity .2s ease; }
.card:hover { transform: translateY(-4px); }
@keyframes pop { from { opacity: 0; transform: scale(.9); } to { opacity: 1; transform: none; } }
.toast { animation: pop .25s ease-out; }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }`,
    js: `const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
function animate(el, from, to, ms) {
  const start = performance.now();
  requestAnimationFrame(function step(now) {
    const t = Math.min(1, (now - start) / ms);
    el.style.transform = \`translateX(\${lerp(from, to, ease(t))}px)\`;
    if (t < 1) requestAnimationFrame(step);
  });
}`,
    py: `# pygame: move by speed * dt so speed is frame-rate independent
x += speed * dt`
  },
  pit: ["Animating width/top triggers layout each frame: prefer transform.", "Use elapsed time, not frame count."],
  rel: ["game-loop", "canvas", "accessibility", "css-layout"] },

{ id: "responsive", cat: "ui", name: "Responsive design & media queries", lvl: 1, g: "phone",
  par: { t: "Furniture that folds", d: "The same room layout must work in a mansion and a studio flat. Responsive design folds the sofa into a bed: columns stack, menus collapse, images shrink." },
  what: "Use the viewport meta tag, fluid units (%, rem, fr, clamp), flexbox and grid that wrap, and media/container queries to adapt layout to screen size. Design mobile-first, test at 360px wide.",
  tasks: ["make my site work on phones", "stack columns on small screens", "responsive images", "different layout for tablets"],
  code: {
    html: `<meta name="viewport" content="width=device-width, initial-scale=1">
<img src="photo-800.jpg" srcset="photo-400.jpg 400w, photo-800.jpg 800w" sizes="(max-width: 600px) 100vw, 50vw" alt="Team photo">`,
    css: `.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
h1 { font-size: clamp(1.8rem, 4vw, 3rem); }
@media (max-width: 600px) { nav ul { flex-direction: column; } }
@container (min-width: 400px) { .card { display: flex; } }`
  },
  pit: ["Fixed pixel widths cause horizontal scrolling on phones.", "Touch targets need about 44px."],
  rel: ["layout", "accessibility", "css-layout"] },

{ id: "css-layout", cat: "ui", name: "CSS styling essentials", lvl: 1, g: "paint",
  par: { t: "Interior decorating rules", d: "HTML is the rooms and furniture; CSS is the decorator's rulebook: 'all chairs in the kitchen are red', 'this lamp is special'. More specific rules beat general ones." },
  what: "Selectors, the cascade and specificity, the box model (margin, border, padding), units, colors, fonts, custom properties (variables), flexbox for rows, grid for 2D layout, and dark mode with prefers-color-scheme.",
  tasks: ["center something", "change colors for dark mode", "space items evenly", "reuse colors with variables"],
  code: {
    css: `:root { --accent: #ff4a1c; --bg: #fff; --ink: #111; }
@media (prefers-color-scheme: dark) { :root { --bg: #111; --ink: #eee; } }
* { box-sizing: border-box; }
body { background: var(--bg); color: var(--ink); font: 16px/1.5 system-ui, sans-serif; }
.center { display: grid; place-items: center; min-height: 100vh; }
.row { display: flex; gap: 12px; justify-content: space-between; align-items: center; flex-wrap: wrap; }
.btn:focus-visible { outline: 3px solid var(--accent); }`,
    html: `<link rel="stylesheet" href="style.css">
<div class="row"><button class="btn">Save</button></div>`
  },
  pit: ["!important wars make CSS unmaintainable.", "Never remove focus outlines without a replacement."],
  rel: ["layout", "responsive", "dom", "theming"] },

{ id: "charts", cat: "ui", name: "Charts & data visualization", lvl: 2, g: "ruler",
  par: { t: "Turning a ledger into a picture", d: "A table of numbers is a ledger; a chart is the same ledger drawn so the eye sees the trend in one glance. Pick the drawing that matches the question." },
  what: "Choose the chart for the question: line for change over time, bar for comparing categories, scatter for relationships, histogram for distributions. Use libraries (matplotlib, Chart.js, D3, Plotly, LiveCharts, OxyPlot) or draw on a canvas.",
  tasks: ["draw a line chart", "make a bar chart", "plot data from a CSV", "live updating chart"],
  code: {
    py: `import matplotlib.pyplot as plt
plt.plot(days, temps, label="Temp °C")
plt.bar(cities, sales)
plt.xlabel("Day"); plt.legend(); plt.tight_layout(); plt.savefig("chart.png")`,
    js: `// Chart.js
new Chart(document.getElementById("c"), {
  type: "line",
  data: { labels: days, datasets: [{ label: "Temp °C", data: temps }] }
});`,
    html: `<!-- simple HTML bar -->
<div class="bar" style="width:62%">Python 62%</div>`
  },
  pit: ["Bar charts must start at zero.", "Do not use colour alone to distinguish series."],
  rel: ["canvas", "data-cleaning", "accessibility"] },

{ id: "media", cat: "ui", name: "Images, audio & video", lvl: 2, g: "speaker",
  par: { t: "A projector and a speaker", d: "Your app gets a projector for pictures and video and a speaker for sound. You load the reel (file), then play, pause, scale or crop it." },
  what: "Load and display images, resize and convert them (Pillow, ImageSharp, image crate), play sounds and music, show video, and capture or generate audio. Mind formats, sizes and licensing.",
  tasks: ["resize an image", "play a sound effect", "make a thumbnail", "show a video", "convert PNG to JPEG"],
  code: {
    py: `from PIL import Image
img = Image.open("photo.png")
img.thumbnail((200, 200)); img.convert("RGB").save("thumb.jpg", quality=85)
# pygame sound
import pygame; pygame.mixer.init(); pygame.mixer.Sound("hit.wav").play()`,
    js: `const sfx = new Audio("hit.mp3"); playBtn.onclick = () => sfx.play();
const bmp = await createImageBitmap(file, { resizeWidth: 200 });
ctx.drawImage(bmp, 0, 0);`,
    html: `<video src="intro.mp4" controls width="640"></video>
<img src="logo.png" alt="Company logo" width="120" height="40">`,
    cs: `using var img = await Image.LoadAsync("photo.png");   // SixLabors.ImageSharp
img.Mutate(x => x.Resize(200, 0)); await img.SaveAsJpegAsync("thumb.jpg");`,
    rust: `let img = image::open("photo.png")?;
img.thumbnail(200, 200).save("thumb.jpg")?;`
  },
  pit: ["Browsers block autoplay with sound until the user interacts.", "Strip EXIF location data from uploaded photos."],
  rel: ["canvas", "files", "game-loop"] },

{ id: "keyboard-input", cat: "ui", name: "Keyboard shortcuts, mouse & touch", lvl: 2, g: "gamepad",
  par: { t: "The controls of a machine", d: "Buttons, levers and touch pads are different controls for the same machine. Good apps accept all of them and label which does what." },
  what: "Handle key presses (keydown with key and modifiers), mouse (click, drag, wheel), pointer events that unify mouse, pen and touch, and gamepads. Keep shortcuts discoverable and do not steal the browser's own.",
  tasks: ["add a Ctrl+S shortcut", "drag an item with the mouse", "detect arrow keys", "support touch gestures"],
  code: {
    js: `addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); save(); }
  if (e.key === "ArrowLeft") player.x -= 5;
});
el.addEventListener("pointerdown", (e) => {
  el.setPointerCapture(e.pointerId);
  const move = (m) => { el.style.translate = \`\${m.clientX}px \${m.clientY}px\`; };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", () => el.removeEventListener("pointermove", move), { once: true });
});`,
    py: `root.bind("<Control-s>", lambda e: save())
# pygame
for event in pygame.event.get():
    if event.type == pygame.KEYDOWN and event.key == pygame.K_LEFT: x -= 5`,
    cs: `protected override bool ProcessCmdKey(ref Message msg, Keys keyData) {
    if (keyData == (Keys.Control | Keys.S)) { Save(); return true; }
    return base.ProcessCmdKey(ref msg, keyData); }`
  },
  pit: ["Use e.key, not deprecated keyCode.", "Every mouse action needs a keyboard path too."],
  rel: ["events", "game-loop", "accessibility"] },

{ id: "dialogs", cat: "ui", name: "Dialogs, menus & notifications", lvl: 1, g: "bell",
  par: { t: "A tap on the shoulder", d: "A dialog is someone stopping you to ask a question that needs an answer now. A notification is a polite tap on the shoulder you can ignore. Use the gentlest one that works." },
  what: "Modal dialogs block until answered (confirm delete), toasts and banners inform without blocking, menus and context menus hold actions. Native file pickers open and save files. Keep focus trapped in modals and return it after.",
  tasks: ["confirm before deleting", "show a popup message", "open a file picker", "show a toast notification"],
  code: {
    html: `<dialog id="confirm">
  <form method="dialog">
    <p>Delete this note? This cannot be undone.</p>
    <button value="cancel">Cancel</button>
    <button value="ok">Delete</button>
  </form>
</dialog>`,
    js: `confirmDlg.showModal();
confirmDlg.addEventListener("close", () => { if (confirmDlg.returnValue === "ok") del(); });
// File picker
const input = Object.assign(document.createElement("input"), { type: "file" });
input.onchange = () => read(input.files[0]); input.click();`,
    py: `from tkinter import messagebox, filedialog
if messagebox.askyesno("Delete", "Delete this note?"): delete()
path = filedialog.askopenfilename(filetypes=[("Text", "*.txt")])`,
    cs: `if (MessageBox.Show("Delete?", "Confirm", MessageBoxButtons.YesNo) == DialogResult.Yes) Delete();
using var ofd = new OpenFileDialog { Filter = "Text|*.txt" };
if (ofd.ShowDialog() == DialogResult.OK) Load(ofd.FileName);`,
    java: `int r = JOptionPane.showConfirmDialog(frame, "Delete?");`
  },
  pit: ["Too many modals train users to click OK blindly.", "Dangerous actions should be undoable where possible."],
  rel: ["gui", "events", "accessibility", "undo-redo"] },

{ id: "undo-redo", cat: "ui", name: "Undo & redo", lvl: 2, g: "loop",
  par: { t: "A stack of tracing paper", d: "Each change is drawn on a new sheet of tracing paper on top. Undo lifts the top sheet onto a side pile; redo puts it back. Draw something new and the side pile is thrown away." },
  what: "Keep two stacks: past and future. Either store snapshots of state (simple, more memory) or commands that know how to do and undo themselves (the Command pattern). Cap history size.",
  tasks: ["add undo to my editor", "Ctrl+Z support", "history of changes"],
  code: {
    js: `const past = [], future = [];
function commit(next) { past.push(state); future.length = 0; state = next; render(); }
function undo() { if (past.length) { future.push(state); state = past.pop(); render(); } }
function redo() { if (future.length) { past.push(state); state = future.pop(); render(); } }`,
    py: `class History:
    def __init__(self, state): self.past, self.future, self.state = [], [], state
    def commit(self, s): self.past.append(self.state); self.future.clear(); self.state = s
    def undo(self):
        if self.past: self.future.append(self.state); self.state = self.past.pop()
    def redo(self):
        if self.future: self.past.append(self.state); self.state = self.future.pop()`,
    cs: `interface ICommand { void Do(); void Undo(); }
var undo = new Stack<ICommand>(); var redo = new Stack<ICommand>();`
  },
  pit: ["Snapshots of mutable objects must be copies, not references.", "Cap the stack to avoid unbounded memory."],
  rel: ["stacks-queues", "ui-state", "immutability", "design-patterns"] },

{ id: "i18n", cat: "ui", name: "Internationalization & localization", lvl: 2, g: "globe",
  par: { t: "A phrasebook and local customs", d: "Translating words is the phrasebook. Localization also knows local customs: date order, currency symbol, decimal comma, plural rules and right-to-left reading." },
  what: "Keep user-facing text in resource files keyed by id, format dates, numbers and currency with locale-aware APIs, handle plurals properly, support right-to-left layouts, and store times in UTC.",
  tasks: ["translate my app", "format dates for a user's country", "handle plurals", "support Arabic or Hebrew"],
  code: {
    js: `new Intl.DateTimeFormat("de-DE", { dateStyle: "long" }).format(new Date());  // 3. Dezember 2026
new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(1234.5);
const pr = new Intl.PluralRules("en-US");
const msg = { one: "1 file", other: "# files" }[pr.select(n)].replace("#", n);`,
    py: `import gettext
_ = gettext.translation("app", "locales", languages=["es"]).gettext
print(_("Welcome"))
from babel.numbers import format_currency
format_currency(1234.5, "EUR", locale="fr_FR")`,
    java: `ResourceBundle b = ResourceBundle.getBundle("messages", Locale.FRANCE);
NumberFormat.getCurrencyInstance(Locale.FRANCE).format(1234.5);`,
    cs: `1234.5m.ToString("C", new CultureInfo("fr-FR"));
// Resources.resx + Resources.fr.resx`,
    html: `<html lang="ar" dir="rtl">`
  },
  pit: ["Never build sentences by concatenating translated fragments.", "Allow text to grow ~30% when translated."],
  rel: ["unicode", "dates", "string-formatting"] },

{ id: "theming", cat: "ui", name: "Themes & dark mode", lvl: 1, g: "paint",
  par: { t: "Day and night lighting", d: "The same room with daylight or lamplight. Name each surface by its job ('background', 'text', 'accent') and swap the bulbs, not the furniture." },
  what: "Define colors as semantic tokens (CSS variables or resource dictionaries), follow the OS preference, let users override it and remember the choice. Check contrast in both themes.",
  tasks: ["add dark mode", "follow the system theme", "let users pick a theme"],
  code: {
    css: `:root { color-scheme: light dark; --bg: light-dark(#ffffff, #121212); --ink: light-dark(#111, #eee); }
:root[data-theme="dark"] { color-scheme: dark; }
:root[data-theme="light"] { color-scheme: light; }
body { background: var(--bg); color: var(--ink); }`,
    js: `const saved = localStorage.getItem("theme");
if (saved) document.documentElement.dataset.theme = saved;
toggle.onclick = () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t; localStorage.setItem("theme", t);
};`,
    cs: `// WPF: swap a ResourceDictionary at run time
Application.Current.Resources.MergedDictionaries[0] = new ResourceDictionary { Source = new Uri("Dark.xaml", UriKind.Relative) };`
  },
  pit: ["Pure black on pure white glare: soften both.", "Check contrast ratios (4.5:1 for body text)."],
  rel: ["css-layout", "accessibility", "ui-state"] },

{ id: "drag-drop", cat: "ui", name: "Drag & drop and the clipboard", lvl: 2, g: "box",
  par: { t: "Moving boxes between rooms", d: "Pick up a box (dragstart), carry it (dragover shows where it can land), put it down (drop). The clipboard is a shared shelf for copy and paste." },
  what: "Let users drop files onto your app, reorder lists by dragging, and copy or paste text and images. The browser clipboard API needs a user gesture; desktop toolkits have their own drag/drop and clipboard APIs.",
  tasks: ["drop a file onto my app", "reorder a list by dragging", "copy text to clipboard", "paste an image"],
  code: {
    js: `zone.addEventListener("dragover", (e) => e.preventDefault());
zone.addEventListener("drop", async (e) => {
  e.preventDefault();
  for (const f of e.dataTransfer.files) console.log(f.name, (await f.text()).length);
});
copyBtn.onclick = () => navigator.clipboard.writeText(code.textContent);`,
    py: `# Tkinter clipboard
root.clipboard_clear(); root.clipboard_append("copied!")`,
    cs: `Clipboard.SetText("copied!");
panel.AllowDrop = true;
panel.DragDrop += (s, e) => { var files = (string[])e.Data.GetData(DataFormats.FileDrop); };`
  },
  pit: ["Validate dropped files like any upload.", "Drag and drop needs a keyboard alternative."],
  rel: ["events", "files", "accessibility"] },

{ id: "ui-frameworks", cat: "ui", name: "Choosing a UI toolkit", lvl: 1, g: "window",
  par: { t: "Choosing a building kit", d: "LEGO, wood or steel: each kit builds houses, but some are faster to start, some prettier, some sturdier. Pick by where your app must run." },
  what: "Web: HTML/CSS with React, Vue or Svelte. Desktop: Electron/Tauri (web tech), WPF/WinUI/MAUI (C#), JavaFX/Swing (Java), Qt (C++/Python), Tkinter (Python), egui/iced (Rust), Fyne (Go). Mobile: Swift/Kotlin, Flutter, React Native, MAUI. Games: Unity (C#), Godot, Unreal (C++), pygame.",
  tasks: ["make a desktop app", "make a mobile app", "which GUI library should I use", "make a game"],
  code: {
    py: `import tkinter as tk
root = tk.Tk(); root.title("Hello")
tk.Button(root, text="Click", command=lambda: print("hi")).pack(padx=20, pady=20)
root.mainloop()`,
    js: `// React component
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicked {n} times</button>;
}`,
    cs: `// WPF XAML
// <Button Content="Click" Click="OnClick"/>
private void OnClick(object s, RoutedEventArgs e) => MessageBox.Show("hi");`,
    java: `JFrame f = new JFrame("Hello"); JButton b = new JButton("Click");
b.addActionListener(e -> System.out.println("hi")); f.add(b); f.pack(); f.setVisible(true);`,
    cpp: `// Qt
QPushButton btn("Click"); QObject::connect(&btn, &QPushButton::clicked, []{ qDebug() << "hi"; }); btn.show();`,
    go: `a := app.New(); w := a.NewWindow("Hello")   // fyne
w.SetContent(widget.NewButton("Click", func() { fmt.Println("hi") })); w.ShowAndRun()`,
    rust: `// egui
if ui.button("Click").clicked() { println!("hi"); }`
  },
  pit: ["Never block the UI thread with slow work.", "Electron apps are heavy; Tauri is lighter."],
  rel: ["gui", "events", "ui-state", "thread-pools"] },

/* ---------- ARCHITECTURE ---------- */
{ id: "message-queues", cat: "arch", name: "Message queues & pub/sub", lvl: 3, g: "mail",
  par: { t: "A sorting office", d: "Senders drop letters in the right pigeonhole and walk away. Workers collect from their pigeonholes at their own pace. Nobody waits for anybody, and letters are not lost if a worker is out sick." },
  what: "Queues (RabbitMQ, SQS, Redis streams) decouple producers from consumers, absorb traffic spikes and retry failures. Pub/sub (Kafka, NATS, Redis pub/sub) broadcasts events to many subscribers. Design consumers to be idempotent.",
  tasks: ["process work in the background", "decouple services", "broadcast events to many listeners", "handle traffic spikes"],
  code: {
    py: `import pika
ch = pika.BlockingConnection().channel()
ch.queue_declare("emails", durable=True)
ch.basic_publish("", "emails", body=json.dumps({"to": user.email}))
def on_msg(ch, method, props, body):
    send(json.loads(body)); ch.basic_ack(method.delivery_tag)
ch.basic_consume("emails", on_msg); ch.start_consuming()`,
    js: `// Redis pub/sub
await pub.publish("orders", JSON.stringify(order));
await sub.subscribe("orders", (msg) => ship(JSON.parse(msg)));`,
    go: `nc, _ := nats.Connect(nats.DefaultURL)
nc.Subscribe("orders", func(m *nats.Msg) { ship(m.Data) })
nc.Publish("orders", data)`,
    cs: `await sender.SendMessageAsync(new ServiceBusMessage(json));   // Azure Service Bus`
  },
  pit: ["Messages may arrive twice or out of order.", "Poison messages need a dead-letter queue."],
  rel: ["observer", "scheduling", "client-server", "microservices"] },

{ id: "microservices", cat: "arch", name: "Monolith vs microservices", lvl: 3, g: "team",
  par: { t: "One big shop vs a market of stalls", d: "A department store (monolith) is simple to run under one roof. A market of independent stalls (microservices) lets each stall change on its own, but now you need paths, signs and someone to keep order." },
  what: "Start with a well-structured monolith. Split into services only for real needs: separate scaling, team independence, isolation. Services communicate via HTTP/gRPC or messages and need observability, versioned APIs and resilience.",
  tasks: ["should I use microservices", "split an app into services", "design service boundaries"],
  code: {
    bash: `# docker-compose.yml sketch
# services:
#   api:     { build: ./api,     ports: ["8080:8080"], depends_on: [db, queue] }
#   worker:  { build: ./worker,  depends_on: [queue] }
#   db:      { image: postgres:16 }
#   queue:   { image: rabbitmq:3 }
docker compose up --build`
  },
  pit: ["Distributed systems turn function calls into network failures.", "Shared databases between services couple them again."],
  rel: ["client-server", "arch-layers", "message-queues", "containers"] },

{ id: "plugins", cat: "arch", name: "Plugin architectures", lvl: 3, g: "toolbox",
  par: { t: "A power strip", d: "The app is a power strip with standard sockets. Anyone can build a gadget with the right plug and add it later without rewiring the house." },
  what: "Define an interface, discover implementations at run time (entry points, folders, registries, dynamic loading) and call them through the interface. Version the plugin API and isolate untrusted plugins.",
  tasks: ["let others extend my app", "load modules dynamically", "add scanners as plugins"],
  code: {
    py: `import importlib, pkgutil
PLUGINS = {}
def register(name):
    def deco(cls): PLUGINS[name] = cls; return cls
    return deco
for m in pkgutil.iter_modules(["plugins"]): importlib.import_module(f"plugins.{m.name}")
# plugins/csv_export.py:  @register("csv") class CsvExport: ...`,
    js: `const plugins = await Promise.all(names.map(n => import(\`./plugins/\${n}.js\`)));
plugins.forEach(p => p.setup(api));`,
    java: `ServiceLoader<Exporter> loader = ServiceLoader.load(Exporter.class);
for (Exporter e : loader) register(e);`,
    cs: `var asm = Assembly.LoadFrom("plugins/MyPlugin.dll");
var types = asm.GetTypes().Where(t => typeof(IPlugin).IsAssignableFrom(t));`,
    go: `p, _ := plugin.Open("scanner.so"); sym, _ := p.Lookup("Scanner")`
  },
  pit: ["Plugins run with your app's permissions: only load trusted ones or sandbox them."],
  rel: ["interfaces", "abstract-classes", "modules", "least-privilege"] },

{ id: "repository-pattern", cat: "arch", name: "Repository & service layers", lvl: 2, g: "database",
  par: { t: "A storeroom clerk", d: "The rest of the shop never goes into the storeroom. They ask the clerk ('find order 7', 'save this'), so the storeroom can be reorganised or moved without retraining everyone." },
  what: "A repository hides how data is stored behind methods like find, save and delete. Services hold business rules and call repositories. Handlers (controllers, UI) call services. Swapping SQLite for Postgres or a fake for tests touches one place.",
  tasks: ["separate database code from business logic", "make code testable without a database", "switch databases later"],
  code: {
    py: `class OrderRepo(Protocol):
    def get(self, id: int) -> Order | None: ...
    def save(self, o: Order) -> None: ...

class SqlOrderRepo:
    def __init__(self, conn): self.conn = conn
    def get(self, id): ...
class OrderService:
    def __init__(self, repo: OrderRepo): self.repo = repo
    def cancel(self, id):
        o = self.repo.get(id)
        if o.shipped: raise ValueError("already shipped")
        o.status = "cancelled"; self.repo.save(o)`,
    cs: `public interface IOrderRepo { Task<Order?> Get(int id); Task Save(Order o); }
public class OrderService(IOrderRepo repo) { public async Task Cancel(int id) { /* rules */ } }`,
    java: `interface OrderRepository extends JpaRepository<Order, Long> { List<Order> findByCustomerId(long id); }`,
    go: `type OrderRepo interface { Get(ctx context.Context, id int) (Order, error) }
type OrderService struct{ repo OrderRepo }`,

  },
  pit: ["Do not leak ORM objects or SQL errors through the repository boundary."],
  rel: ["arch-layers", "dependency-injection", "orm", "mocking"] },

{ id: "middleware", cat: "arch", name: "Middleware & pipelines", lvl: 2, g: "pipe",
  par: { t: "Airport security lanes", d: "Every passenger passes the same checkpoints in order: ticket check, bag scan, passport. Any checkpoint can stop you. Middleware is that line of checkpoints in front of every request." },
  what: "Middleware wraps handlers to add cross-cutting behaviour: logging, auth, rate limiting, compression, CORS, error handling. Order matters: each can act before and after the next.",
  tasks: ["log every request", "add auth to all routes", "global error handler", "measure request time"],
  code: {
    js: `app.use((req, res, next) => {
  const t = Date.now();
  res.on("finish", () => console.log(req.method, req.url, res.statusCode, Date.now() - t, "ms"));
  next();
});
app.use((err, req, res, next) => res.status(500).json({ error: "internal" }));`,
    py: `@app.middleware("http")
async def timing(request, call_next):
    t = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Time"] = f"{time.perf_counter()-t:.3f}"
    return response`,
    go: `func Logging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        t := time.Now(); next.ServeHTTP(w, r); log.Println(r.Method, r.URL.Path, time.Since(t))
    })
}`,
    cs: `app.Use(async (ctx, next) => { var sw = Stopwatch.StartNew(); await next(); logger.LogInformation("{ms}", sw.ElapsedMilliseconds); });`
  },
  pit: ["Auth middleware placed after the route handler protects nothing."],
  rel: ["http-server", "py-decorators", "logging", "authn-authz"] },

{ id: "config", cat: "arch", name: "Configuration management", lvl: 1, g: "gear",
  par: { t: "A control panel with labelled dials", d: "Instead of rewiring the machine for each customer, you expose dials (settings). Defaults in the factory, overrides from the room it is installed in (environment)." },
  what: "Separate config from code: defaults in a file, overrides from environment variables or command-line flags, secrets from a secret store. Validate config at startup and fail fast with a clear message.",
  tasks: ["load settings from a file", "different settings for dev and prod", "validate config on startup"],
  code: {
    py: `from pydantic_settings import BaseSettings
class Settings(BaseSettings):
    database_url: str
    debug: bool = False
    port: int = 8000
settings = Settings()   # reads env vars / .env, validates types`,
    js: `import "dotenv/config";
const config = { port: Number(process.env.PORT ?? 3000), dbUrl: required("DATABASE_URL") };
function required(k) { const v = process.env[k]; if (!v) throw new Error(\`Missing \${k}\`); return v; }`,
    cs: `var port = builder.Configuration.GetValue<int>("Port");   // appsettings.json + env + args
builder.Services.Configure<SmtpOptions>(builder.Configuration.GetSection("Smtp"));`,
    go: `port := flag.Int("port", 8080, "listen port"); flag.Parse()
dsn := os.Getenv("DATABASE_URL")`,
    rust: `#[derive(serde::Deserialize)] struct Config { port: u16, database_url: String }
let cfg: Config = envy::from_env()?;`
  },
  pit: ["Never commit .env files with secrets.", "Unvalidated config fails at 3am instead of at startup."],
  rel: ["env-vars", "secrets", "cli-args", "serialization-formats"] },

{ id: "api-design", cat: "arch", name: "API design & versioning", lvl: 2, g: "door",
  par: { t: "A shop's front counter", d: "Customers only see the counter, not the back room. Keep the counter stable and well signposted; if you must change it, open a new counter (v2) and keep the old one open for a while." },
  what: "Design resource-oriented URLs, consistent naming and errors, proper status codes, idempotent PUT/DELETE, pagination, and documented schemas (OpenAPI). Version breaking changes and deprecate gently.",
  tasks: ["design a REST API", "version my API", "consistent error responses", "document my API"],
  code: {
    bash: `GET    /v1/orders?status=open&limit=20     200 list
GET    /v1/orders/42                        200 | 404
POST   /v1/orders                           201 + Location header
PATCH  /v1/orders/42                        200
DELETE /v1/orders/42                        204
# Error body, everywhere:
# { "error": { "code": "out_of_stock", "message": "Tea is out of stock", "field": "items[0]" } }`,
    py: `# FastAPI generates OpenAPI docs at /docs automatically
@app.post("/v1/orders", status_code=201)
def create(order: OrderIn) -> OrderOut: ...`
  },
  pit: ["Removing or renaming a field breaks clients.", "Verbs in URLs (/getOrder) are a REST smell."],
  rel: ["rest-api", "pagination", "http-server", "json"] },

/* ---------- TESTING & SHIPPING ---------- */
{ id: "mocking", cat: "ship", name: "Mocks, stubs & test doubles", lvl: 2, g: "flask",
  par: { t: "A crash-test dummy", d: "You do not crash-test cars with real people. A test double stands in for the database, the network or the clock so tests are fast, safe and repeatable." },
  what: "Replace slow or unpredictable dependencies with fakes (simple working versions), stubs (canned answers) or mocks (record calls for assertions). Inject dependencies so tests can swap them.",
  tasks: ["test code that calls an API", "fake the current time", "test without a database", "check a function was called"],
  code: {
    py: `from unittest.mock import patch, Mock
def test_weather():
    with patch("app.requests.get") as get:
        get.return_value = Mock(status_code=200, json=lambda: {"temp": 21})
        assert app.current_temp("Paris") == 21
        get.assert_called_once()`,
    js: `import { vi, test, expect } from "vitest";
test("weather", async () => {
  globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ temp: 21 }) });
  expect(await currentTemp("Paris")).toBe(21);
});`,
    java: `WeatherClient client = mock(WeatherClient.class);
when(client.temp("Paris")).thenReturn(21);
verify(client).temp("Paris");`,
    cs: `var client = new Mock<IWeatherClient>();
client.Setup(c => c.Temp("Paris")).ReturnsAsync(21);`,
    go: `type fakeClient struct{}
func (fakeClient) Temp(city string) (int, error) { return 21, nil }`,
    rust: `// mockall
let mut m = MockWeather::new(); m.expect_temp().returning(|_| Ok(21));`
  },
  pit: ["Over-mocking tests the mocks, not your code.", "Keep a few integration tests against real dependencies."],
  rel: ["unit-tests", "dependency-injection", "integration-tests"] },

{ id: "integration-tests", cat: "ship", name: "Integration & end-to-end tests", lvl: 2, g: "flask",
  par: { t: "A full dress rehearsal", d: "Unit tests check each actor's lines. A dress rehearsal runs the whole show with costumes, lights and stage, catching problems no single actor would." },
  what: "Integration tests run components together (API + real database in a container). End-to-end tests drive the real UI in a browser (Playwright, Cypress, Selenium). Fewer, slower, but they catch wiring bugs.",
  tasks: ["test my API with a real database", "automate clicking through my website", "test the login flow"],
  code: {
    js: `// Playwright
import { test, expect } from "@playwright/test";
test("login", async ({ page }) => {
  await page.goto("http://localhost:3000/login");
  await page.getByLabel("Email").fill("test@example.test");
  await page.getByLabel("Password").fill(process.env.TEST_PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Welcome")).toBeVisible();
});`,
    py: `from fastapi.testclient import TestClient
def test_create_order(db):          # db fixture spins up a test database
    c = TestClient(app)
    r = c.post("/v1/orders", json={"items": ["tea"]})
    assert r.status_code == 201`,
    java: `@SpringBootTest @AutoConfigureMockMvc
class OrderIT { @Autowired MockMvc mvc;
  @Test void create() throws Exception { mvc.perform(post("/v1/orders")).andExpect(status().isCreated()); } }`
  },
  pit: ["Flaky E2E tests are worse than none: wait for conditions, not fixed sleeps."],
  rel: ["unit-tests", "mocking", "ci-cd"] },

{ id: "tdd", cat: "ship", name: "Test-driven development", lvl: 2, g: "flask",
  par: { t: "Writing the exam before the lesson", d: "Write the question first (a failing test), teach just enough to pass it (code), then tidy your notes (refactor). Red, green, refactor." },
  what: "TDD writes a failing test, then the minimum code to pass, then refactors with the test as a safety net. It drives small, testable designs and gives instant feedback. Use it especially for logic-heavy code.",
  tasks: ["start a function test-first", "build a calculator with tests", "refactor safely"],
  code: {
    py: `# 1. red
def test_add():
    assert calc("2 + 3") == 5
# 2. green
def calc(expr):
    a, op, b = expr.split()
    return int(a) + int(b)
# 3. next test drives the next feature
def test_multiply(): assert calc("4 * 5") == 20`,
    js: `test("adds", () => expect(calc("2 + 3")).toBe(5));`
  },
  pit: ["Do not write tests that just repeat the implementation."],
  rel: ["unit-tests", "clean-code"] },

{ id: "linting", cat: "ship", name: "Linters, formatters & static analysis", lvl: 1, g: "ruler",
  par: { t: "A proofreader and a typesetter", d: "The formatter is the typesetter making every page look the same. The linter is the proofreader circling suspicious sentences before anyone else reads them." },
  what: "Formatters (black/ruff format, Prettier, gofmt, rustfmt, clang-format, dotnet format) end style debates. Linters (ruff, ESLint, Clippy, go vet, SpotBugs, Roslyn analyzers) catch bugs. Security scanners (Semgrep, CodeQL, Bandit) find risky patterns. Run them in CI and pre-commit.",
  tasks: ["format my code automatically", "catch bugs before running", "find security issues in my code", "enforce style in a team"],
  code: {
    bash: `ruff check . && ruff format .          # Python
npx eslint . && npx prettier -w .      # JS/TS
cargo clippy -- -D warnings && cargo fmt
go vet ./... && gofmt -w .
dotnet format
semgrep --config auto .
bandit -r src/`
  },
  pit: ["Turning on every rule at once buries real issues: start with defaults."],
  rel: ["clean-code", "ci-cd", "git"] },

{ id: "documentation", cat: "ship", name: "Documentation & READMEs", lvl: 1, g: "book",
  par: { t: "The instruction manual in the box", d: "A great gadget with no manual gets returned. A README tells people what it is, how to set it up, and how to use it in five minutes." },
  what: "Write a README (what, why, install, run, example, license), docstrings/doc comments for public APIs, and architecture notes for decisions. Generate API docs (Sphinx, JSDoc/TypeDoc, Javadoc, DocFX, godoc, rustdoc).",
  tasks: ["write a README", "document a function", "generate API docs"],
  code: {
    py: `def transfer(src: Account, dst: Account, cents: int) -> None:
    """Move money between accounts atomically.

    Raises:
        InsufficientFunds: if src has less than cents.
    """`,
    js: `/**
 * Move money between accounts.
 * @param {Account} src
 * @param {number} cents - positive amount in cents
 * @throws {InsufficientFunds}
 */`,
    java: `/** Moves money between accounts. @throws InsufficientFunds if the balance is too low */`,
    cs: `/// <summary>Moves money between accounts.</summary>`,
    rust: `/// Moves money between accounts.
/// # Errors
/// Returns InsufficientFunds if the balance is too low.`,
    go: `// Transfer moves money between accounts. It returns ErrInsufficientFunds if ...`
  },
  pit: ["Out-of-date docs are worse than none: keep examples tested."],
  rel: ["comments", "clean-code", "api-design"] },

{ id: "semver", cat: "ship", name: "Versioning & releases", lvl: 1, g: "tag",
  par: { t: "Edition numbers on a book", d: "MAJOR.MINOR.PATCH is like edition numbers: a new edition can rearrange chapters (breaking), a reprint adds a chapter (feature), a correction slip fixes typos (patch)." },
  what: "Semantic versioning signals compatibility. Tag releases in git, keep a changelog, and pin dependency versions with lock files. Release from CI so every build is reproducible.",
  tasks: ["number my releases", "tag a release in git", "write a changelog"],
  code: {
    bash: `# 1.4.2 -> 1.4.3 bug fix | 1.5.0 new feature | 2.0.0 breaking change
git tag -a v1.5.0 -m "Add CSV export"
git push origin v1.5.0
npm version minor          # bumps package.json and tags
cargo release minor`
  },
  pit: ["Never re-use or move a published tag."],
  rel: ["git", "packages", "ci-cd"] },

{ id: "containers", cat: "ship", name: "Containers & Docker", lvl: 2, g: "box",
  par: { t: "A shipping container", d: "Pack the app with everything it needs into a standard container, and any ship, train or truck (server) can carry it without caring what is inside." },
  what: "A Dockerfile describes an image: base OS, dependencies, your code, start command. Containers run the same everywhere. Compose runs several together; Kubernetes orchestrates many in production.",
  tasks: ["dockerize my app", "run a database locally", "same environment for the whole team"],
  code: {
    bash: `# Dockerfile
# FROM python:3.12-slim
# WORKDIR /app
# COPY requirements.txt .
# RUN pip install --no-cache-dir -r requirements.txt
# COPY . .
# USER 1000
# CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
docker build -t myapp .
docker run -p 8000:8000 --env-file .env myapp
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:16`
  },
  pit: ["Do not bake secrets into images.", "Run as a non-root user.", "Pin base image versions."],
  rel: ["deploy", "ci-cd", "least-privilege", "microservices"] },

{ id: "monitoring", cat: "ship", name: "Monitoring, metrics & tracing", lvl: 2, g: "radar",
  par: { t: "A car dashboard", d: "Speed, fuel and warning lights tell you how the car is doing while you drive. Monitoring is that dashboard for your running app, plus an alarm that calls you when the engine light comes on." },
  what: "Collect metrics (request rate, errors, latency, saturation), structured logs and traces (follow one request across services). Tools: Prometheus/Grafana, OpenTelemetry, Sentry for errors, uptime checks. Alert on symptoms users feel.",
  tasks: ["know when my app is down", "track errors in production", "measure response times", "find which service is slow"],
  code: {
    py: `from prometheus_client import Counter, Histogram, start_http_server
REQS = Counter("requests_total", "Requests", ["route", "status"])
LAT = Histogram("request_seconds", "Latency")
start_http_server(9100)
with LAT.time(): handle(); REQS.labels("/orders", 200).inc()
import sentry_sdk; sentry_sdk.init(dsn=os.environ["SENTRY_DSN"])`,
    js: `import * as Sentry from "@sentry/node";
Sentry.init({ dsn: process.env.SENTRY_DSN });
app.get("/health", (req, res) => res.json({ ok: true, uptime: process.uptime() }));`,
    go: `http.Handle("/metrics", promhttp.Handler())`
  },
  pit: ["Alert fatigue: page only on things that need a human now.", "Do not send personal data to third-party error trackers."],
  rel: ["logging", "deploy", "audit-logging", "profiling"] },

{ id: "distribution", cat: "ship", name: "Packaging & distributing apps", lvl: 2, g: "truck",
  par: { t: "Gift-wrapping and posting", d: "Finished goods need packaging and a delivery route: an installer for desktops, an app store for phones, a package registry for libraries, a URL for web apps." },
  what: "Ship desktop apps as installers or single executables (PyInstaller, jpackage, dotnet publish, Go/Rust static binaries, Electron Builder), libraries to registries (PyPI, npm, Maven Central, NuGet, crates.io), and sign binaries so OSes trust them.",
  tasks: ["turn my Python script into an exe", "publish a library", "make an installer", "code-sign my app"],
  code: {
    bash: `pyinstaller --onefile --windowed app.py
python -m build && twine upload dist/*
npm publish --access public
jpackage --input target --main-jar app.jar --type msi
dotnet publish -c Release -r win-x64 -p:PublishSingleFile=true
GOOS=darwin GOARCH=arm64 go build -o app-mac
cargo build --release && cargo publish`
  },
  pit: ["Unsigned executables trigger SmartScreen/Gatekeeper warnings.", "Never publish with secrets in the package."],
  rel: ["deploy", "semver", "compile-run", "supply-chain"] }
);
