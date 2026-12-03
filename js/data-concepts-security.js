ATLAS.concepts.push(
{ id: "security-mindset", cat: "sec", name: "Threat modelling & the security mindset", lvl: 1, g: "shield",
  par: { t: "Planning a castle's defences", d: "Before building walls you ask: what treasure are we protecting, who wants it, and how might they get in (gate, wall, tunnel, bribed guard)? Then you put defences in layers: moat, wall, guards, locked vault. Attackers need one gap; defenders plan for all of them." },
  what: "Identify assets (data, accounts, money), attackers and entry points, then apply principles: least privilege, defence in depth, secure defaults, fail closed, validate input, minimize attack surface, log security events, and keep dependencies patched. STRIDE is a handy checklist: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.",
  tasks: ["make my app secure", "threat model", "security checklist", "owasp top 10", "least privilege", "secure coding"],
  code: {
    bash: `# A quick threat model for a messaging app
Assets:      messages, contacts, account credentials, encryption keys
Attackers:   network eavesdropper, malicious user, compromised server, thief with device
Entry points: login form, REST API, WebSocket, file uploads, push notifications
Controls:    TLS everywhere, E2E encryption, Argon2id passwords, rate-limited login,
             authz check on every message read, upload type/size limits, audit logs,
             dependency scanning in CI, encrypted local storage`
  },
  pit: ["Security bolted on at the end instead of designed in.", "Rolling your own crypto or auth."],
  rel: ["validation", "injection", "secrets", "auth-tokens"] },

{ id: "encoding-vs-encryption", cat: "sec", name: "Encoding vs hashing vs encryption", lvl: 1, g: "tag",
  par: { t: "Translation, fingerprint, locked safe", d: "Encoding is translating a letter into Morse code: anyone with the chart can read it. Hashing is taking a fingerprint: you can check a match but cannot rebuild the person. Encryption is locking the letter in a safe: only someone with the key can open it." },
  what: "Base64/hex/URL-encoding change representation and offer zero secrecy. Hashes (SHA-256) are one-way fingerprints for integrity. Encryption (AES, RSA) is two-way with a key, for confidentiality. Choose by goal: transport, verify, or hide.",
  tasks: ["base64 encode", "is base64 encryption", "difference between hashing and encryption", "hex encode"],
  code: {
    py: `import base64, hashlib
enc = base64.b64encode(b"secret").decode()     # 'c2VjcmV0' - NOT secret
dec = base64.b64decode(enc)
fingerprint = hashlib.sha256(b"secret").hexdigest()`,
    js: `const enc = btoa("secret");                  // browser base64
const dec = atob(enc);
const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("secret"));`,
    java: `String enc = Base64.getEncoder().encodeToString("secret".getBytes(StandardCharsets.UTF_8));
byte[] hash = MessageDigest.getInstance("SHA-256").digest("secret".getBytes(StandardCharsets.UTF_8));`,
    cs: `string enc = Convert.ToBase64String(Encoding.UTF8.GetBytes("secret"));
byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes("secret"));
string hex = Convert.ToHexString(hash);`,
    go: `enc := base64.StdEncoding.EncodeToString([]byte("secret"))
sum := sha256.Sum256([]byte("secret"))
fmt.Println(enc, hex.EncodeToString(sum[:]))`,
    rust: `use base64::Engine;
let enc = base64::engine::general_purpose::STANDARD.encode("secret");
let hash = sha2::Sha256::digest(b"secret");`
  },
  pit: ["'Encrypting' passwords with Base64.", "Using a plain fast hash (MD5/SHA-256) for passwords."],
  rel: ["hashing", "symmetric-encryption", "password-hashing"] },

{ id: "hashing", cat: "sec", name: "Hashing & file integrity", lvl: 2, g: "print",
  par: { t: "A fingerprint", d: "Every file has a unique fingerprint (hash). Change a single comma and the fingerprint is completely different. Download a file and compare its fingerprint with the publisher's to know it wasn't tampered with." },
  what: "Cryptographic hash functions (SHA-256, SHA-3, BLAKE2/3) map any input to a fixed-size digest; they are one-way and collision-resistant. Use for integrity checks, deduplication, content addressing and malware signatures. MD5 and SHA-1 are broken for security purposes. HMAC adds a secret key to prove authenticity.",
  tasks: ["hash a file", "sha256", "checksum", "verify download", "file integrity", "hmac", "detect file changes"],
  code: {
    py: `import hashlib, hmac
def sha256_file(path, chunk=1 << 20):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while block := f.read(chunk): h.update(block)
    return h.hexdigest()
tag = hmac.new(key, msg, hashlib.sha256).hexdigest()
hmac.compare_digest(tag, received_tag)     # constant-time compare`,
    js: `// Node
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { createReadStream } from "node:fs";
function sha256File(path) {
  return new Promise((ok, fail) => {
    const h = createHash("sha256");
    createReadStream(path).on("data", d => h.update(d)).on("end", () => ok(h.digest("hex"))).on("error", fail);
  });
}
const tag = createHmac("sha256", key).update(msg).digest();`,
    java: `MessageDigest md = MessageDigest.getInstance("SHA-256");
try (InputStream in = new DigestInputStream(Files.newInputStream(path), md)) { in.transferTo(OutputStream.nullOutputStream()); }
String hex = HexFormat.of().formatHex(md.digest());`,
    cs: `using var stream = File.OpenRead(path);
string hex = Convert.ToHexString(await SHA256.HashDataAsync(stream));
byte[] tag = HMACSHA256.HashData(key, message);
bool same = CryptographicOperations.FixedTimeEquals(tag, received);`,
    cpp: `// OpenSSL EVP
EVP_MD_CTX* ctx = EVP_MD_CTX_new();
EVP_DigestInit_ex(ctx, EVP_sha256(), nullptr);
std::ifstream f(path, std::ios::binary); std::vector<char> buf(1 << 20);
while (f.read(buf.data(), buf.size()) || f.gcount()) EVP_DigestUpdate(ctx, buf.data(), f.gcount());
unsigned char out[32]; unsigned len; EVP_DigestFinal_ex(ctx, out, &len); EVP_MD_CTX_free(ctx);`,
    go: `f, err := os.Open(path)
if err != nil { return "", err }
defer f.Close()
h := sha256.New()
io.Copy(h, f)
return hex.EncodeToString(h.Sum(nil)), nil`,
    rust: `use sha2::{Sha256, Digest};
let mut file = std::fs::File::open(path)?;
let mut hasher = Sha256::new();
std::io::copy(&mut file, &mut hasher)?;
let hex = format!("{:x}", hasher.finalize());`
  },
  pit: ["Comparing secrets with == leaks timing information: use constant-time compare.", "Loading huge files fully into memory to hash them."],
  rel: ["password-hashing", "signature-scanning", "digital-signatures"] },

{ id: "password-hashing", cat: "sec", name: "Storing passwords safely", lvl: 2, g: "key",
  par: { t: "A blender, not a safe", d: "You never keep customers' keys in a drawer. Instead you blend each key with a unique pinch of salt into a smoothie (slowly, on purpose) and keep the smoothie. At login you blend the offered key the same way and compare smoothies. Stealing smoothies doesn't give anyone the keys." },
  what: "Never store passwords or reversible encryption of them. Use a slow, salted, memory-hard password hashing function: Argon2id (preferred), scrypt, or bcrypt. Libraries generate the salt and embed parameters in the hash string. Add rate limiting, breached-password checks and MFA.",
  tasks: ["store passwords", "hash password", "bcrypt", "argon2", "login password check", "salt"],
  code: {
    py: `# pip install argon2-cffi
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
ph = PasswordHasher()                     # Argon2id with safe defaults
stored = ph.hash("correct horse battery staple")
try:
    ph.verify(stored, attempt)
    if ph.check_needs_rehash(stored): stored = ph.hash(attempt)
except VerifyMismatchError:
    print("wrong password")`,
    js: `// npm i argon2
import argon2 from "argon2";
const stored = await argon2.hash(password, { type: argon2.argon2id });
const ok = await argon2.verify(stored, attempt);`,
    java: `// Spring Security
PasswordEncoder enc = Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();
String stored = enc.encode(password);
boolean ok = enc.matches(attempt, stored);`,
    cs: `// ASP.NET Core Identity's hasher (PBKDF2), or Konscious/Isopoh for Argon2
var hasher = new PasswordHasher<User>();
string stored = hasher.HashPassword(user, password);
bool ok = hasher.VerifyHashedPassword(user, stored, attempt) != PasswordVerificationResult.Failed;`,
    cpp: `// libsodium
char stored[crypto_pwhash_STRBYTES];
crypto_pwhash_str(stored, pw.c_str(), pw.size(),
                  crypto_pwhash_OPSLIMIT_INTERACTIVE, crypto_pwhash_MEMLIMIT_INTERACTIVE);
bool ok = crypto_pwhash_str_verify(stored, attempt.c_str(), attempt.size()) == 0;`,
    go: `// golang.org/x/crypto/bcrypt (or argon2)
stored, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
err = bcrypt.CompareHashAndPassword(stored, []byte(attempt))   // nil means match`,
    rust: `use argon2::{Argon2, PasswordHasher, PasswordVerifier, password_hash::{SaltString, PasswordHash, rand_core::OsRng}};
let salt = SaltString::generate(&mut OsRng);
let stored = Argon2::default().hash_password(pw.as_bytes(), &salt)?.to_string();
let ok = Argon2::default().verify_password(attempt.as_bytes(), &PasswordHash::new(&stored)?).is_ok();`
  },
  pit: ["MD5/SHA-1/SHA-256 alone for passwords (cracked at billions per second).", "Reusing one global salt.", "Telling attackers whether the username or the password was wrong."],
  rel: ["hashing", "auth-tokens", "rate-limiting"] },

{ id: "symmetric-encryption", cat: "sec", name: "Symmetric encryption (AES-GCM)", lvl: 3, g: "lock",
  par: { t: "A lockbox with one shared key", d: "Both sender and receiver have a copy of the same key. Lock the box, ship it, they unlock it. The modern lockbox (AES-GCM) also has a tamper seal: if anyone pried at it in transit, it refuses to open." },
  what: "One secret key encrypts and decrypts. Use authenticated encryption (AES-256-GCM or ChaCha20-Poly1305) via a vetted library. Every message needs a unique nonce/IV (never reuse with the same key). Derive keys from passwords with a KDF (Argon2/scrypt/PBKDF2) and a random salt.",
  tasks: ["encrypt a file", "decrypt", "aes", "encrypt data with password", "encrypt text", "secure local storage"],
  code: {
    py: `# pip install cryptography
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import os
key = AESGCM.generate_key(bit_length=256)
aes = AESGCM(key)
nonce = os.urandom(12)                         # unique per message
ct = aes.encrypt(nonce, b"top secret", b"header")   # last arg: authenticated extra data
pt = aes.decrypt(nonce, ct, b"header")         # raises InvalidTag if tampered
# Simpler high-level option: cryptography.fernet.Fernet`,
    js: `// Web Crypto (browser and Node)
const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode("top secret"));
const pt = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct));`,
    java: `KeyGenerator kg = KeyGenerator.getInstance("AES"); kg.init(256);
SecretKey key = kg.generateKey();
byte[] iv = new byte[12]; new SecureRandom().nextBytes(iv);
Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
c.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, iv));
byte[] ct = c.doFinal("top secret".getBytes(StandardCharsets.UTF_8));`,
    cs: `byte[] key = RandomNumberGenerator.GetBytes(32);
byte[] nonce = RandomNumberGenerator.GetBytes(12);
byte[] plain = Encoding.UTF8.GetBytes("top secret");
byte[] cipher = new byte[plain.Length], tag = new byte[16];
using var aes = new AesGcm(key, 16);
aes.Encrypt(nonce, plain, cipher, tag);
aes.Decrypt(nonce, cipher, tag, plain);    // throws if tampered`,
    cpp: `// libsodium (XChaCha20-Poly1305: easy, misuse-resistant)
unsigned char key[crypto_aead_xchacha20poly1305_ietf_KEYBYTES]; crypto_aead_xchacha20poly1305_ietf_keygen(key);
unsigned char nonce[crypto_aead_xchacha20poly1305_ietf_NPUBBYTES]; randombytes_buf(nonce, sizeof nonce);
std::vector<unsigned char> ct(msg.size() + crypto_aead_xchacha20poly1305_ietf_ABYTES);
unsigned long long ctlen;
crypto_aead_xchacha20poly1305_ietf_encrypt(ct.data(), &ctlen, (const unsigned char*)msg.data(), msg.size(), nullptr, 0, nullptr, nonce, key);`,
    go: `key := make([]byte, 32); rand.Read(key)
block, _ := aes.NewCipher(key)
gcm, _ := cipher.NewGCM(block)
nonce := make([]byte, gcm.NonceSize()); rand.Read(nonce)
ct := gcm.Seal(nonce, nonce, []byte("top secret"), nil)       // nonce prepended
pt, err := gcm.Open(nil, ct[:gcm.NonceSize()], ct[gcm.NonceSize():], nil)`,
    rust: `use aes_gcm::{Aes256Gcm, aead::{Aead, KeyInit, OsRng, AeadCore}};
let key = Aes256Gcm::generate_key(OsRng);
let cipher = Aes256Gcm::new(&key);
let nonce = Aes256Gcm::generate_nonce(&mut OsRng);
let ct = cipher.encrypt(&nonce, b"top secret".as_ref())?;
let pt = cipher.decrypt(&nonce, ct.as_ref())?;`
  },
  pit: ["ECB mode or unauthenticated CBC.", "Reusing a nonce with the same key (catastrophic for GCM).", "Hard-coding the key in source code."],
  rel: ["asymmetric-encryption", "secrets", "randomness", "e2e-encryption"] },

{ id: "asymmetric-encryption", cat: "sec", name: "Public-key cryptography", lvl: 3, g: "mail",
  par: { t: "A mailbox with a slot", d: "Anyone can drop a letter through your mailbox slot (encrypt with your public key), but only you have the key to open the box (private key). You can publish the address of your mailbox to the whole world safely." },
  what: "Key pairs: the public key is shared, the private key never leaves its owner. Used for key exchange (X25519/ECDH), encryption to a recipient (RSA-OAEP, sealed boxes), and digital signatures. In practice, public-key crypto agrees on a symmetric key, which then encrypts the bulk data (hybrid encryption).",
  tasks: ["public key", "private key", "rsa", "key exchange", "encrypt for a recipient", "generate key pair"],
  code: {
    py: `from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
alice, bob = X25519PrivateKey.generate(), X25519PrivateKey.generate()
shared_a = alice.exchange(bob.public_key())
shared_b = bob.exchange(alice.public_key())          # identical secret
key = HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=b"chat v1").derive(shared_a)`,
    js: `const alice = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveKey"]);
const bob = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey({ name: "ECDH", public: bob.publicKey }, alice.privateKey,
  { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);`,
    java: `KeyPairGenerator kpg = KeyPairGenerator.getInstance("RSA"); kpg.initialize(3072);
KeyPair kp = kpg.generateKeyPair();
Cipher c = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding");
c.init(Cipher.ENCRYPT_MODE, kp.getPublic());
byte[] ct = c.doFinal(aesKeyBytes);     // wrap a symmetric key`,
    cs: `using var rsa = RSA.Create(3072);
byte[] wrapped = rsa.Encrypt(aesKey, RSAEncryptionPadding.OaepSHA256);
byte[] unwrapped = rsa.Decrypt(wrapped, RSAEncryptionPadding.OaepSHA256);
string publicPem = rsa.ExportSubjectPublicKeyInfoPem();`,
    cpp: `// libsodium sealed box: encrypt to a public key
unsigned char pk[crypto_box_PUBLICKEYBYTES], sk[crypto_box_SECRETKEYBYTES];
crypto_box_keypair(pk, sk);
std::vector<unsigned char> ct(msg.size() + crypto_box_SEALBYTES);
crypto_box_seal(ct.data(), (const unsigned char*)msg.data(), msg.size(), pk);`,
    go: `priv, _ := ecdh.X25519().GenerateKey(rand.Reader)
peer, _ := ecdh.X25519().GenerateKey(rand.Reader)
shared, _ := priv.ECDH(peer.PublicKey())`,
    rust: `use x25519_dalek::{EphemeralSecret, PublicKey};
let alice = EphemeralSecret::random_from_rng(OsRng);
let bob = EphemeralSecret::random_from_rng(OsRng);
let (alice_pub, bob_pub) = (PublicKey::from(&alice), PublicKey::from(&bob));
let shared = alice.diffie_hellman(&bob_pub);`
  },
  pit: ["Encrypting large data directly with RSA.", "Not verifying that a public key really belongs to who you think (man-in-the-middle)."],
  rel: ["digital-signatures", "symmetric-encryption", "tls", "e2e-encryption"] },

{ id: "digital-signatures", cat: "sec", name: "Digital signatures & code signing", lvl: 3, g: "recipe",
  par: { t: "A wax seal", d: "A king seals a letter with his unique signet ring (private key). Anyone can compare the seal to the known royal pattern (public key) to confirm who sent it and that it wasn't opened and resealed." },
  what: "Sign with a private key, verify with the public key. Proves authenticity and integrity (Ed25519, ECDSA, RSA-PSS). Used for software updates, code signing, JWTs, Git commits, certificates and license files.",
  tasks: ["sign data", "verify signature", "ed25519", "code signing", "verify update is genuine"],
  code: {
    py: `from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
sk = Ed25519PrivateKey.generate()
sig = sk.sign(b"release-1.4.zip digest")
sk.public_key().verify(sig, b"release-1.4.zip digest")   # raises InvalidSignature if forged`,
    js: `// Node
import { generateKeyPairSync, sign, verify } from "node:crypto";
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const sig = sign(null, Buffer.from("payload"), privateKey);
console.log(verify(null, Buffer.from("payload"), publicKey, sig));`,
    java: `KeyPair kp = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
Signature s = Signature.getInstance("Ed25519");
s.initSign(kp.getPrivate()); s.update(data); byte[] sig = s.sign();
s.initVerify(kp.getPublic()); s.update(data); boolean ok = s.verify(sig);`,
    cs: `using var ecdsa = ECDsa.Create(ECCurve.NamedCurves.nistP256);
byte[] sig = ecdsa.SignData(data, HashAlgorithmName.SHA256);
bool ok = ecdsa.VerifyData(data, sig, HashAlgorithmName.SHA256);`,
    go: `pub, priv, _ := ed25519.GenerateKey(rand.Reader)
sig := ed25519.Sign(priv, data)
ok := ed25519.Verify(pub, data, sig)`,
    rust: `use ed25519_dalek::{SigningKey, Signer, Verifier};
let sk = SigningKey::generate(&mut OsRng);
let sig = sk.sign(data);
assert!(sk.verifying_key().verify(data, &sig).is_ok());`,
    bash: `ssh-keygen -t ed25519 -f release_key
ssh-keygen -Y sign -f release_key -n file app.zip           # -> app.zip.sig
git commit -S -m "Signed commit"`
  },
  pit: ["Verifying the signature but not checking which key signed it."],
  rel: ["asymmetric-encryption", "hashing", "supply-chain"] },

{ id: "tls", cat: "sec", name: "TLS / HTTPS", lvl: 2, g: "lock",
  par: { t: "An armoured courier with ID", d: "Before handing over anything, the courier shows a badge issued by a trusted agency (a certificate signed by a certificate authority). Then you agree on a fresh lock for this trip only, and everything travels in the armoured van." },
  what: "TLS authenticates the server via certificates and encrypts traffic. Always use HTTPS (free certificates via Let's Encrypt), keep certificate verification on, prefer TLS 1.2+/1.3, and add HSTS. Mutual TLS (mTLS) authenticates clients too, common between services.",
  tasks: ["https", "ssl certificate", "tls", "secure connection", "certificate verify failed", "lets encrypt"],
  code: {
    py: `import ssl, socket
ctx = ssl.create_default_context()          # verifies certificates
with socket.create_connection(("example.com", 443)) as raw:
    with ctx.wrap_socket(raw, server_hostname="example.com") as s:
        print(s.version(), s.getpeercert()["subject"])
# requests verifies by default - never use verify=False in production`,
    js: `import tls from "node:tls";
const s = tls.connect(443, "example.com", { servername: "example.com" }, () => {
  console.log(s.getProtocol(), s.authorized);
  s.end();
});
// never set NODE_TLS_REJECT_UNAUTHORIZED=0 outside local debugging`,
    go: `conn, err := tls.Dial("tcp", "example.com:443", &tls.Config{MinVersion: tls.VersionTLS12})
fmt.Println(conn.ConnectionState().Version)
// server: http.ListenAndServeTLS(":443", "cert.pem", "key.pem", mux)`,
    bash: `openssl s_client -connect example.com:443 -servername example.com </dev/null | openssl x509 -noout -dates -subject
sudo certbot --nginx -d example.com        # free certificate from Let's Encrypt`
  },
  pit: ["Disabling certificate verification to 'fix' an error.", "Mixed content: HTTP resources on an HTTPS page."],
  rel: ["net-basics", "asymmetric-encryption", "http-client"] },

{ id: "e2e-encryption", cat: "sec", name: "End-to-end encryption", lvl: 3, g: "chat",
  par: { t: "Sealed letters through a nosy post office", d: "With TLS, the post office (server) opens your letter and reseals it for the recipient. With end-to-end encryption, you seal it with a lock only your friend can open, so the post office can deliver it but never read it." },
  what: "Messages are encrypted on the sender's device for the recipient's keys; servers only relay ciphertext. Real systems (Signal protocol: X3DH + Double Ratchet, MLS for groups) add forward secrecy and identity verification. Use libsignal, MLS libraries or libsodium boxes rather than inventing a protocol.",
  tasks: ["end to end encryption", "encrypted chat", "private messaging", "signal protocol", "secure messaging app"],
  code: {
    py: `# PyNaCl (libsodium) Box: Curve25519 + XSalsa20-Poly1305
from nacl.public import PrivateKey, Box
alice_sk, bob_sk = PrivateKey.generate(), PrivateKey.generate()
# Each side publishes only its public key to the server
to_bob = Box(alice_sk, bob_sk.public_key).encrypt(b"meet at 6")
# Server stores/relays to_bob: unreadable ciphertext
print(Box(bob_sk, alice_sk.public_key).decrypt(to_bob))`,
    js: `// libsodium-wrappers
await sodium.ready;
const alice = sodium.crypto_box_keypair(), bob = sodium.crypto_box_keypair();
const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES);
const ct = sodium.crypto_box_easy("meet at 6", nonce, bob.publicKey, alice.privateKey);
const pt = sodium.crypto_box_open_easy(ct, nonce, alice.publicKey, bob.privateKey);`
  },
  pit: ["Key storage on the device is now the weak point.", "No way to verify keys (safety numbers) leaves room for server-side impersonation."],
  rel: ["asymmetric-encryption", "symmetric-encryption", "websockets"] },

{ id: "injection", cat: "sec", name: "Injection attacks (SQL, command)", lvl: 2, g: "bug",
  par: { t: "A forged order slip", d: "A customer writes on the order slip: 'one coffee; ALSO GIVE ME THE TILL'. If the kitchen reads the slip as instructions instead of an order, you are robbed. Parameterized queries keep the customer's words in the 'order' box, never in the 'instructions' box." },
  what: "Injection happens when untrusted data is concatenated into a command interpreted by another system: SQL, shell, LDAP, template engines. Use parameterized queries/prepared statements, argument lists for processes, and safe APIs. Validate input as a second layer.",
  tasks: ["sql injection", "prevent sql injection", "parameterized query", "command injection", "prepared statement"],
  code: {
    py: `# VULNERABLE: f"SELECT * FROM users WHERE name = '{name}'"
cur.execute("SELECT * FROM users WHERE name = ?", (name,))       # safe
subprocess.run(["ping", "-c", "1", host], check=True)             # no shell`,
    js: `// VULNERABLE: db.query("SELECT * FROM users WHERE name = '" + name + "'")
await db.query("SELECT * FROM users WHERE name = $1", [name]);   // node-postgres
execFile("ping", ["-c", "1", host]);                             // not exec("ping " + host)`,
    java: `PreparedStatement ps = con.prepareStatement("SELECT * FROM users WHERE name = ?");
ps.setString(1, name);`,
    cs: `cmd.CommandText = "SELECT * FROM users WHERE name = @name";
cmd.Parameters.AddWithValue("@name", name);`,
    go: `rows, err := db.Query("SELECT * FROM users WHERE name = ?", name)`,
    rust: `conn.query_row("SELECT id FROM users WHERE name = ?1", [&name], |r| r.get(0))?;`,
    sql: `-- input: ' OR '1'='1
-- string-built query becomes:
SELECT * FROM users WHERE name = '' OR '1'='1';   -- returns every user`
  },
  pit: ["Escaping by hand instead of parameterizing.", "Table/column names cannot be parameters: allow-list them."],
  rel: ["databases", "validation", "processes", "xss"] },

{ id: "xss", cat: "sec", name: "Cross-site scripting (XSS) & CSRF", lvl: 2, g: "window",
  par: { t: "A poisoned notice board", d: "If anyone can pin notices on the board and some notices contain hidden instructions that passers-by automatically follow, a prankster can make every reader hand over their wallet. XSS is pinning script on your page; CSRF is tricking a visitor's browser into submitting a form on your site." },
  what: "XSS: never insert untrusted data as HTML; use textContent or framework escaping, sanitize rich HTML (DOMPurify), and add a Content-Security-Policy. CSRF: use SameSite cookies, CSRF tokens for cookie-authenticated forms, and check Origin headers.",
  tasks: ["xss", "prevent cross site scripting", "sanitize html", "csrf", "content security policy", "escape html"],
  code: {
    js: `// VULNERABLE: el.innerHTML = comment.text;
el.textContent = comment.text;                     // safe
el.innerHTML = DOMPurify.sanitize(richHtml);       // when HTML is required
// React escapes {value} automatically; avoid dangerouslySetInnerHTML`,
    py: `# Jinja2 / Django templates autoescape by default: {{ comment }}
from markupsafe import escape
html = f"<p>{escape(comment)}</p>"`,
    html: `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'">`,
    cs: `// Razor encodes @Model.Comment by default; ASP.NET Core forms include antiforgery tokens
builder.Services.AddAntiforgery();`
  },
  pit: ["Escaping for HTML but placing data inside a script or URL context.", "Session cookies without HttpOnly and SameSite."],
  rel: ["dom", "injection", "auth-tokens"] },

{ id: "path-traversal", cat: "sec", name: "Path traversal & unsafe file handling", lvl: 2, g: "file",
  par: { t: "A hotel guest asking for '../manager's office'", d: "The receptionist hands out room keys by room name. A guest asks for room '../../manager-office'. If the receptionist doesn't check, the guest walks into places they should never see." },
  what: "When user input forms part of a file path (downloads, uploads, archives), resolve the full path and verify it stays inside the allowed directory. Generate your own file names for uploads, check type and size, and never execute uploaded files. Beware of zip-slip when extracting archives.",
  tasks: ["file upload security", "path traversal", "safe file download", "zip slip", "restrict file access"],
  code: {
    py: `from pathlib import Path
BASE = Path("/srv/uploads").resolve()
def safe_path(name):
    p = (BASE / name).resolve()
    if not p.is_relative_to(BASE): raise PermissionError("outside upload folder")
    return p`,
    js: `import path from "node:path";
const BASE = path.resolve("/srv/uploads");
function safePath(name) {
  const p = path.resolve(BASE, name);
  if (!p.startsWith(BASE + path.sep)) throw new Error("outside upload folder");
  return p;
}`,
    java: `Path base = Path.of("/srv/uploads").toRealPath();
Path p = base.resolve(name).normalize();
if (!p.startsWith(base)) throw new SecurityException("outside upload folder");`,
    cs: `var baseDir = Path.GetFullPath("/srv/uploads/");
var full = Path.GetFullPath(Path.Combine(baseDir, name));
if (!full.StartsWith(baseDir, StringComparison.Ordinal)) throw new UnauthorizedAccessException();`,
    go: `// Go 1.24+: os.Root confines all access to a directory
root, err := os.OpenRoot("/srv/uploads")
f, err := root.Open(name)       // fails if name escapes the root`,
    rust: `let base = std::fs::canonicalize("/srv/uploads")?;
let p = std::fs::canonicalize(base.join(name))?;
if !p.starts_with(&base) { return Err("outside upload folder".into()); }`
  },
  pit: ["Checking the string for '..' instead of resolving the real path.", "Trusting the client-provided MIME type."],
  rel: ["paths", "validation", "files"] },

{ id: "secrets", cat: "sec", name: "Managing secrets & API keys", lvl: 1, g: "key",
  par: { t: "Keys on a hook vs a key safe", d: "Hanging the master key on a hook by the front door (hard-coding it in source) is convenient until someone walks in. Keep keys in a safe (secret manager), hand out copies only to those who need them, and change the locks if one goes missing." },
  what: "Never commit secrets. Load them from environment variables or a secrets manager (Vault, AWS/Azure/GCP secret stores, 1Password, OS keychain). Give each key the minimum permissions, rotate regularly, and scan repos for leaks (gitleaks, GitHub secret scanning). Front-end code cannot keep secrets: proxy calls through your server.",
  tasks: ["hide api key", "store secrets", "api key in code", "leaked password in git", "keychain", "secret manager"],
  code: {
    py: `import os, keyring
api_key = os.environ["WEATHER_API_KEY"]                # from env / secret store
keyring.set_password("my-app", "smtp", smtp_pass)     # OS keychain for desktop apps
pw = keyring.get_password("my-app", "smtp")`,
    js: `// server-side only
const apiKey = process.env.WEATHER_API_KEY;
if (!apiKey) throw new Error("WEATHER_API_KEY missing");
// browser -> your /api/weather -> provider (key stays on the server)`,
    cs: `// dotnet user-secrets set "Weather:ApiKey" "..."   (dev)
var key = builder.Configuration["Weather:ApiKey"];   // Key Vault in production`,
    bash: `gitleaks detect --source .        # scan a repo for leaked secrets
echo ".env" >> .gitignore
# if a secret was pushed: ROTATE it first, then rewrite history`
  },
  pit: ["Removing a leaked key from the latest commit but not revoking it.", "Shipping keys inside mobile apps or JS bundles."],
  rel: ["env-vars", "git", "logging"] },

{ id: "rate-limiting", cat: "sec", name: "Rate limiting & brute-force protection", lvl: 2, g: "clock",
  par: { t: "A turnstile", d: "A turnstile lets people through one at a time at a steady pace. Someone trying thousands of keys on the lock per second gets stopped at the turnstile long before they guess right." },
  what: "Limit requests per user/IP/key over time (token bucket, sliding window). Lock out or slow down after failed logins, add CAPTCHA or MFA for suspicious activity, and return HTTP 429 with Retry-After. Also protects against accidental overload.",
  tasks: ["rate limit api", "prevent brute force", "too many requests", "login attempts limit", "throttle"],
  code: {
    py: `import time
class TokenBucket:
    def __init__(self, rate, capacity):
        self.rate, self.capacity, self.tokens, self.t = rate, capacity, capacity, time.monotonic()
    def allow(self):
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.t) * self.rate); self.t = now
        if self.tokens >= 1: self.tokens -= 1; return True
        return False`,
    js: `// express-rate-limit
import rateLimit from "express-rate-limit";
app.use("/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 }));`,
    cs: `builder.Services.AddRateLimiter(o => o.AddFixedWindowLimiter("login", l => { l.PermitLimit = 5; l.Window = TimeSpan.FromMinutes(15); }));
app.MapPost("/login", Login).RequireRateLimiting("login");`,
    go: `limiter := rate.NewLimiter(rate.Every(time.Second), 5)   // golang.org/x/time/rate
if !limiter.Allow() { http.Error(w, "slow down", http.StatusTooManyRequests); return }`
  },
  pit: ["Limiting only by IP (attackers rotate IPs; users share NAT)."],
  rel: ["password-hashing", "auth-tokens", "rest-api"] },

{ id: "supply-chain", cat: "sec", name: "Dependency & supply-chain security", lvl: 2, g: "truck",
  par: { t: "Checking the delivery before it enters the kitchen", d: "A restaurant is only as safe as its suppliers. You check where ingredients come from, inspect seals, and keep a list of batches so you can recall them. Third-party packages are your ingredients." },
  what: "Pin versions with lock files, scan for known vulnerabilities (npm audit, pip-audit, cargo audit, OWASP Dependency-Check, govulncheck, Dependabot), prefer well-maintained packages, verify signatures/checksums, and generate an SBOM. Minimize dependencies.",
  tasks: ["vulnerable dependencies", "npm audit", "dependency scanning", "sbom", "malicious package"],
  code: {
    bash: `npm audit --omit=dev
pip-audit -r requirements.txt
cargo audit
govulncheck ./...
dotnet list package --vulnerable
# Generate a software bill of materials
syft dir:. -o cyclonedx-json > sbom.json`
  },
  pit: ["Copy-pasting install commands from untrusted sites.", "Auto-updating to new major versions in production without review."],
  rel: ["packages", "digital-signatures", "ci-cd"] },

{ id: "signature-scanning", cat: "sec", name: "Malware detection: signatures & heuristics", lvl: 3, g: "radar",
  par: { t: "Airport security", d: "Security has a list of known banned items (signatures: exact hashes and byte patterns), an X-ray that flags suspicious shapes (heuristics and YARA rules), and officers watching for odd behaviour (behavioural monitoring). Suspicious bags go to a side room (quarantine), not the bin." },
  what: "Antivirus engines combine: hash signatures (exact known-bad files), pattern rules (YARA: byte strings, regexes, file structure), heuristics (entropy, suspicious imports, packers), behavioural monitoring (process/file/registry actions) and reputation/cloud lookups. Detected files are quarantined (moved and neutralized), not deleted outright. Always test with the harmless EICAR test file, never real malware.",
  tasks: ["build antivirus", "malware scanner", "yara rules", "detect malicious files", "quarantine file", "eicar test file", "file scanner"],
  code: {
    py: `import hashlib, os, shutil, math
from collections import Counter
KNOWN_BAD = {"275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f"}  # EICAR test file SHA-256
def entropy(data):
    if not data: return 0.0
    counts = Counter(data); n = len(data)
    return -sum(c / n * math.log2(c / n) for c in counts.values())   # ~8 = packed/encrypted
def scan(path, quarantine="quarantine"):
    data = open(path, "rb").read()
    digest = hashlib.sha256(data).hexdigest()
    if digest in KNOWN_BAD:
        os.makedirs(quarantine, exist_ok=True)
        shutil.move(path, os.path.join(quarantine, digest + ".quar"))
        return "quarantined"
    return "suspicious (high entropy)" if entropy(data) > 7.5 else "clean"`,
    bash: `# YARA rule (yara-python / yara CLI)
rule Suspicious_PowerShell_Download {
  strings:
    $a = "DownloadString" nocase
    $b = "Invoke-Expression" nocase
  condition:
    all of them
}
# yara -r rules.yar ~/Downloads`,
    go: `func scanFile(path string, bad map[string]bool) (bool, error) {
    f, err := os.Open(path)
    if err != nil { return false, err }
    defer f.Close()
    h := sha256.New()
    if _, err := io.Copy(h, f); err != nil { return false, err }
    return bad[hex.EncodeToString(h.Sum(nil))], nil
}`,
    cs: `// Windows: ask the installed antivirus to scan via AMSI, or hash-match yourself
string hash = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(path))).ToLowerInvariant();
bool flagged = knownBad.Contains(hash);`
  },
  pit: ["Hash signatures miss any modified variant: layer heuristics on top.", "Scanners that run with high privileges and parse untrusted files are themselves attack targets: sandbox the parsing."],
  rel: ["hashing", "paths", "threads", "file-watching"] },

{ id: "file-watching", cat: "sec", name: "Watching files & system activity", lvl: 3, g: "bell",
  par: { t: "Motion sensors in a building", d: "Instead of walking every corridor every minute, you install motion sensors that call you when a door opens. File watchers notify your program when files are created, changed or deleted." },
  what: "OS APIs (inotify on Linux, FSEvents on macOS, ReadDirectoryChangesW on Windows) report file system changes. Libraries wrap them: watchdog (Python), chokidar/fs.watch (Node), WatchService (Java), FileSystemWatcher (.NET), fsnotify (Go), notify (Rust). Used for on-access scanning, sync tools, hot-reload and integrity monitoring.",
  tasks: ["watch folder for changes", "detect new file", "file watcher", "real time protection", "integrity monitoring"],
  code: {
    py: `from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
class OnCreate(FileSystemEventHandler):
    def on_created(self, event):
        if not event.is_directory: print("scan:", event.src_path)
obs = Observer(); obs.schedule(OnCreate(), "Downloads", recursive=True); obs.start()`,
    js: `import { watch } from "node:fs/promises";
for await (const evt of watch("Downloads", { recursive: true })) console.log(evt.eventType, evt.filename);`,
    java: `WatchService ws = FileSystems.getDefault().newWatchService();
Path.of("Downloads").register(ws, StandardWatchEventKinds.ENTRY_CREATE);
WatchKey key = ws.take();
for (WatchEvent<?> e : key.pollEvents()) System.out.println(e.context());`,
    cs: `using var w = new FileSystemWatcher("Downloads") { IncludeSubdirectories = true, EnableRaisingEvents = true };
w.Created += (_, e) => Console.WriteLine($"scan: {e.FullPath}");`,
    go: `w, _ := fsnotify.NewWatcher()
w.Add("Downloads")
for ev := range w.Events { if ev.Has(fsnotify.Create) { fmt.Println("scan:", ev.Name) } }`,
    rust: `let (tx, rx) = std::sync::mpsc::channel();
let mut w = notify::recommended_watcher(tx)?;
w.watch(Path::new("Downloads"), notify::RecursiveMode::Recursive)?;
for ev in rx { println!("{:?}", ev?); }`
  },
  pit: ["Events can fire before the file is fully written: wait until the size stops changing.", "Watchers can drop events under heavy load: periodic full scans still matter."],
  rel: ["signature-scanning", "events", "paths"] },

{ id: "port-scanning", cat: "sec", name: "Network scanning (for your own systems)", lvl: 3, g: "radar",
  par: { t: "Checking every door of your own building", d: "A security guard walks the building knocking on each door to see which are unlocked. A port scanner does the same for a machine's ports. Only walk buildings you own or have written permission to inspect." },
  what: "A TCP connect scan tries to open a connection to each port and records which accept. Use it to audit your own servers for unexpected open services. Production tools: nmap, masscan. Scanning networks you do not own or have authorization for may be illegal.",
  tasks: ["port scanner", "check open ports", "network audit", "security tool", "nmap"],
  code: {
    py: `import socket
from concurrent.futures import ThreadPoolExecutor
def check(host, port, timeout=0.5):
    with socket.socket() as s:
        s.settimeout(timeout)
        return port if s.connect_ex((host, port)) == 0 else None
host = "127.0.0.1"          # scan only systems you own or are authorized to test
with ThreadPoolExecutor(100) as pool:
    open_ports = [p for p in pool.map(lambda p: check(host, p), range(1, 1025)) if p]
print("open:", open_ports)`,
    go: `func scan(host string, ports []int) []int {
    var mu sync.Mutex; var wg sync.WaitGroup; var open []int
    for _, p := range ports {
        wg.Add(1)
        go func(p int) {
            defer wg.Done()
            c, err := net.DialTimeout("tcp", fmt.Sprintf("%s:%d", host, p), 500*time.Millisecond)
            if err == nil { c.Close(); mu.Lock(); open = append(open, p); mu.Unlock() }
        }(p)
    }
    wg.Wait(); return open
}`,
    bash: `nmap -sT -p 1-1024 127.0.0.1     # authorized targets only
ss -lntp                          # what is listening on this machine (Linux)`
  },
  pit: ["Scanning without permission.", "Too many concurrent connections can disrupt fragile devices."],
  rel: ["sockets", "threads", "net-basics"] }
);
