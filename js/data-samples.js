/* Starter programs for the blueprint visualizer. Each is a complete, small, readable app. */
ATLAS.samples = [
{ id: "calculator", name: "Calculator (Python + tkinter)", lang: "py", code:
`import tkinter as tk

MAX_HISTORY = 10
history = []


def tokenize(expr):
    tokens, number = [], ""
    for ch in expr:
        if ch.isdigit() or ch == ".":
            number += ch
        else:
            if number:
                tokens.append(float(number))
                number = ""
            tokens.append(ch)
    if number:
        tokens.append(float(number))
    return tokens


def evaluate(expr):
    tokens = tokenize(expr)
    precedence = {"+": 1, "-": 1, "*": 2, "/": 2}
    values, ops = [], []

    def apply():
        b, a = values.pop(), values.pop()
        op = ops.pop()
        if op == "/" and b == 0:
            raise ZeroDivisionError("divide by zero")
        values.append({"+": a + b, "-": a - b, "*": a * b, "/": a / b}[op])

    for tok in tokens:
        if isinstance(tok, float):
            values.append(tok)
        else:
            while ops and precedence[ops[-1]] >= precedence[tok]:
                apply()
            ops.append(tok)
    while ops:
        apply()
    return values[0]


def press(symbol):
    if symbol == "=":
        try:
            result = evaluate(display.get())
            history.append(f"{display.get()} = {result:g}")
            del history[:-MAX_HISTORY]
            display.set(f"{result:g}")
        except (ZeroDivisionError, IndexError, KeyError):
            display.set("Error")
    elif symbol == "C":
        display.set("")
    else:
        display.set(display.get() + symbol)


root = tk.Tk()
root.title("Calculator")
display = tk.StringVar()
tk.Entry(root, textvariable=display, font=("Arial", 20), justify="right").grid(row=0, column=0, columnspan=4)

buttons = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "C", "0", "=", "+"]
for i, label in enumerate(buttons):
    tk.Button(root, text=label, width=5, height=2,
              command=lambda s=label: press(s)).grid(row=1 + i // 4, column=i % 4)

root.bind("<Return>", lambda event: press("="))
root.mainloop()
` },

{ id: "chat-server", name: "Chat server (Node.js + WebSockets)", lang: "js", code:
`import { WebSocketServer } from "ws";
import Database from "better-sqlite3";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET);
const db = new Database("chat.db");
db.prepare("CREATE TABLE IF NOT EXISTS messages (room TEXT, user TEXT, body TEXT, sent_at TEXT)").run();

const rooms = new Map();
const MAX_LENGTH = 2000;

async function authenticate(token) {
  const { payload } = await jwtVerify(token, SECRET);
  return payload.sub;
}

function joinRoom(socket, room) {
  if (!rooms.has(room)) rooms.set(room, new Set());
  rooms.get(room).add(socket);
  const recent = db.prepare("SELECT user, body, sent_at FROM messages WHERE room = ? ORDER BY sent_at DESC LIMIT 50").all(room);
  socket.send(JSON.stringify({ type: "history", messages: recent.reverse() }));
}

function broadcast(room, message) {
  const text = JSON.stringify(message);
  for (const client of rooms.get(room) ?? []) {
    if (client.readyState === 1) client.send(text);
  }
}

function saveMessage(room, user, body) {
  const sentAt = new Date().toISOString();
  db.prepare("INSERT INTO messages (room, user, body, sent_at) VALUES (?, ?, ?, ?)").run(room, user, body, sentAt);
  return sentAt;
}

const wss = new WebSocketServer({ port: 8080 });

wss.on("connection", async (socket, request) => {
  const token = new URL(request.url, "http://localhost").searchParams.get("token");
  let user;
  try {
    user = await authenticate(token);
  } catch {
    socket.close(4001, "unauthorized");
    return;
  }

  socket.on("message", (raw) => {
    let event;
    try {
      event = JSON.parse(raw);
    } catch {
      return;
    }
    if (event.type === "join") {
      joinRoom(socket, event.room);
    } else if (event.type === "message" && typeof event.body === "string" && event.body.length <= MAX_LENGTH) {
      const sentAt = saveMessage(event.room, user, event.body);
      broadcast(event.room, { type: "message", room: event.room, user, body: event.body, sentAt });
    }
  });

  socket.on("close", () => {
    for (const members of rooms.values()) members.delete(socket);
  });
});

console.log("chat server listening on ws://localhost:8080");
` },

{ id: "password-vault", name: "Password vault (Python + crypto)", lang: "py", code:
`import json
import os
import secrets
import string
from argon2.low_level import hash_secret_raw, Type
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag

VAULT_PATH = "vault.bin"
ALPHABET = string.ascii_letters + string.digits + "!@#$%^&*"


def derive_key(master_password, salt):
    return hash_secret_raw(master_password.encode(), salt, time_cost=3,
                           memory_cost=64 * 1024, parallelism=4, hash_len=32, type=Type.ID)


def generate_password(length=20):
    return "".join(secrets.choice(ALPHABET) for _ in range(length))


class Vault:
    def __init__(self, master_password):
        self.master_password = master_password
        self.entries = {}

    def add(self, site, username, password=None):
        self.entries[site] = {"username": username, "password": password or generate_password()}

    def save(self):
        salt = os.urandom(16)
        nonce = os.urandom(12)
        key = derive_key(self.master_password, salt)
        plaintext = json.dumps(self.entries).encode()
        ciphertext = AESGCM(key).encrypt(nonce, plaintext, None)
        tmp = VAULT_PATH + ".tmp"
        with open(tmp, "wb") as f:
            f.write(salt + nonce + ciphertext)
        os.replace(tmp, VAULT_PATH)

    def load(self):
        if not os.path.exists(VAULT_PATH):
            return
        with open(VAULT_PATH, "rb") as f:
            blob = f.read()
        salt, nonce, ciphertext = blob[:16], blob[16:28], blob[28:]
        key = derive_key(self.master_password, salt)
        try:
            self.entries = json.loads(AESGCM(key).decrypt(nonce, ciphertext, None))
        except InvalidTag:
            raise ValueError("Wrong master password or corrupted vault")


if __name__ == "__main__":
    master = input("Master password: ")
    vault = Vault(master)
    vault.load()
    vault.add("example.com", "ada")
    vault.save()
    print("Saved", len(vault.entries), "entries")
` },

{ id: "file-scanner", name: "Malware scanner (Python)", lang: "py", code:
`import hashlib
import json
import math
import os
import shutil
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

QUARANTINE_DIR = "quarantine"
SIGNATURES_FILE = "signatures.json"
ENTROPY_LIMIT = 7.5


def load_signatures():
    with open(SIGNATURES_FILE) as f:
        return set(json.load(f)["sha256"])


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(1 << 20):
            h.update(chunk)
    return h.hexdigest()


def entropy(path):
    with open(path, "rb") as f:
        data = f.read(1 << 20)
    if not data:
        return 0.0
    counts = Counter(data)
    return -sum(c / len(data) * math.log2(c / len(data)) for c in counts.values())


def quarantine(path, digest):
    os.makedirs(QUARANTINE_DIR, exist_ok=True)
    target = os.path.join(QUARANTINE_DIR, digest + ".quar")
    shutil.move(path, target)
    with open(os.path.join(QUARANTINE_DIR, "log.jsonl"), "a") as log:
        log.write(json.dumps({"original": path, "stored": target}) + "\\n")


def scan_file(path, signatures):
    try:
        digest = sha256_file(path)
    except PermissionError:
        return path, "skipped"
    if digest in signatures:
        quarantine(path, digest)
        return path, "quarantined"
    if entropy(path) > ENTROPY_LIMIT:
        return path, "suspicious"
    return path, "clean"


def walk(folder):
    for root, dirs, files in os.walk(folder):
        for name in files:
            yield os.path.join(root, name)


def main(folder):
    signatures = load_signatures()
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = pool.map(lambda p: scan_file(p, signatures), walk(folder))
        for path, verdict in results:
            if verdict != "clean":
                print(f"{verdict:12} {path}")


if __name__ == "__main__":
    main(os.path.expanduser("~/Downloads"))
` },

{ id: "weather", name: "Weather dashboard (browser JavaScript)", lang: "js", code:
`const API = "https://api.open-meteo.com/v1/forecast";
const cache = new Map();
const CACHE_MS = 10 * 60 * 1000;

const form = document.querySelector("#search");
const output = document.querySelector("#result");
const canvas = document.querySelector("#chart");

async function getForecast(lat, lon) {
  const key = lat + "," + lon;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.time < CACHE_MS) return hit.data;

  const url = new URL(API);
  url.search = new URLSearchParams({ latitude: lat, longitude: lon, daily: "temperature_2m_max", timezone: "auto" });
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  cache.set(key, { time: Date.now(), data });
  return data;
}

function drawChart(days, temps) {
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, canvas.width, canvas.height);
  const max = Math.max(...temps), min = Math.min(...temps);
  temps.forEach((t, i) => {
    const x = 20 + i * ((canvas.width - 40) / (temps.length - 1));
    const y = canvas.height - 20 - ((t - min) / (max - min || 1)) * (canvas.height - 40);
    g.fillRect(x - 3, y - 3, 6, 6);
    g.fillText(days[i].slice(5), x - 12, canvas.height - 4);
  });
}

function showError(message) {
  output.textContent = "Could not load the forecast: " + message;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const lat = Number(form.lat.value), lon = Number(form.lon.value);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return showError("enter valid coordinates");
  output.textContent = "Loading…";
  try {
    const data = await getForecast(lat, lon);
    output.textContent = "Max today: " + data.daily.temperature_2m_max[0] + " °C";
    drawChart(data.daily.time, data.daily.temperature_2m_max);
  } catch (err) {
    showError(err.message);
  }
});
` },

{ id: "todo-api", name: "To-do REST API (Go)", lang: "go", code:
`package main

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"strconv"

	_ "modernc.org/sqlite"
)

type Todo struct {
	ID    int    \`json:"id"\`
	Title string \`json:"title"\`
	Done  bool   \`json:"done"\`
}

type Server struct {
	db *sql.DB
}

func (s *Server) listTodos(w http.ResponseWriter, r *http.Request) {
	rows, err := s.db.Query("SELECT id, title, done FROM todos")
	if err != nil {
		http.Error(w, "database error", http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	todos := []Todo{}
	for rows.Next() {
		var t Todo
		rows.Scan(&t.ID, &t.Title, &t.Done)
		todos = append(todos, t)
	}
	writeJSON(w, http.StatusOK, todos)
}

func (s *Server) createTodo(w http.ResponseWriter, r *http.Request) {
	var in Todo
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil || in.Title == "" {
		http.Error(w, "title is required", http.StatusBadRequest)
		return
	}
	res, err := s.db.Exec("INSERT INTO todos (title, done) VALUES (?, false)", in.Title)
	if err != nil {
		http.Error(w, "database error", http.StatusInternalServerError)
		return
	}
	id, _ := res.LastInsertId()
	in.ID = int(id)
	writeJSON(w, http.StatusCreated, in)
}

func (s *Server) completeTodo(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, "bad id", http.StatusBadRequest)
		return
	}
	s.db.Exec("UPDATE todos SET done = true WHERE id = ?", id)
	w.WriteHeader(http.StatusNoContent)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func main() {
	db, err := sql.Open("sqlite", "todos.db")
	if err != nil {
		log.Fatal(err)
	}
	db.Exec("CREATE TABLE IF NOT EXISTS todos (id INTEGER PRIMARY KEY, title TEXT, done BOOLEAN)")
	s := &Server{db: db}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /todos", s.listTodos)
	mux.HandleFunc("POST /todos", s.createTodo)
	mux.HandleFunc("PATCH /todos/{id}/done", s.completeTodo)

	log.Println("listening on http://127.0.0.1:8080")
	log.Fatal(http.ListenAndServe("127.0.0.1:8080", mux))
}
` },

{ id: "game", name: "Dodge game (JavaScript canvas)", lang: "js", code:
`const canvas = document.querySelector("canvas");
const g = canvas.getContext("2d");
const keys = new Set();
const SPEED = 260;

let state = "menu";
let player, enemies, score, last, spawnTimer;

class Entity {
  constructor(x, y, w, h, vy) {
    this.x = x; this.y = y; this.w = w; this.h = h; this.vy = vy;
  }
  overlaps(other) {
    return this.x < other.x + other.w && this.x + this.w > other.x &&
           this.y < other.y + other.h && this.y + this.h > other.y;
  }
}

function reset() {
  player = new Entity(canvas.width / 2, canvas.height - 40, 24, 24, 0);
  enemies = [];
  score = 0;
  spawnTimer = 0;
}

function update(dt) {
  if (keys.has("ArrowLeft")) player.x -= SPEED * dt;
  if (keys.has("ArrowRight")) player.x += SPEED * dt;
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    enemies.push(new Entity(Math.random() * (canvas.width - 20), -20, 20, 20, 120 + score * 2));
    spawnTimer = 0.6;
  }
  for (const e of enemies) {
    e.y += e.vy * dt;
    if (e.overlaps(player)) state = "over";
  }
  enemies = enemies.filter(e => e.y < canvas.height);
  score += dt * 10;
}

function render() {
  g.fillStyle = "#0b1020";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = "#ffffff";
  g.fillRect(player.x, player.y, player.w, player.h);
  g.fillStyle = "#ff4a1c";
  for (const e of enemies) g.fillRect(e.x, e.y, e.w, e.h);
  g.fillStyle = "#ffffff";
  g.fillText("Score " + Math.floor(score), 10, 20);
  if (state !== "playing") g.fillText(state === "menu" ? "Press Space" : "Game over: Space", 120, 200);
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (state === "playing") update(dt);
  render();
  requestAnimationFrame(frame);
}

addEventListener("keydown", (e) => {
  keys.add(e.key);
  if (e.key === " " && state !== "playing") { reset(); state = "playing"; }
});
addEventListener("keyup", (e) => keys.delete(e.key));

reset();
last = performance.now();
requestAnimationFrame(frame);
` },

{ id: "port-monitor", name: "Port monitor for your own hosts (Python)", lang: "py", code:
`import json
import logging
import socket
import ssl
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
CHECK_EVERY = 300


def load_inventory(path="inventory.json"):
    with open(path) as f:
        return json.load(f)


def is_open(host, port, timeout=0.5):
    with socket.socket() as s:
        s.settimeout(timeout)
        return s.connect_ex((host, port)) == 0


def cert_days_left(host, port=443):
    ctx = ssl.create_default_context()
    with socket.create_connection((host, port), timeout=3) as raw:
        with ctx.wrap_socket(raw, server_hostname=host) as tls:
            expires = ssl.cert_time_to_seconds(tls.getpeercert()["notAfter"])
    return int((expires - time.time()) // 86400)


def audit(host, allowed, ports=range(1, 1025)):
    with ThreadPoolExecutor(max_workers=100) as pool:
        found = {p for p, ok in zip(ports, pool.map(lambda p: is_open(host, p), ports)) if ok}
    unexpected = found - set(allowed)
    if unexpected:
        logging.warning("%s has unexpected open ports: %s", host, sorted(unexpected))
    if 443 in found:
        days = cert_days_left(host)
        if days < 21:
            logging.warning("%s certificate expires in %d days", host, days)
    return found


def main():
    inventory = load_inventory()
    while True:
        for host, allowed in inventory.items():
            audit(host, allowed)
        logging.info("audit finished at %s", datetime.now(timezone.utc).isoformat())
        time.sleep(CHECK_EVERY)


if __name__ == "__main__":
    main()
` },

{ id: "bank-java", name: "Bank account service (Java)", lang: "java", code:
`import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Bank {

    static class InsufficientFundsException extends Exception {
        InsufficientFundsException(String message) { super(message); }
    }

    interface Notifier {
        void send(String owner, String message);
    }

    static class Account {
        private final String owner;
        private BigDecimal balance = BigDecimal.ZERO;
        private final List<String> history = new ArrayList<>();

        Account(String owner) { this.owner = owner; }

        void deposit(BigDecimal amount) {
            if (amount.signum() <= 0) throw new IllegalArgumentException("amount must be positive");
            balance = balance.add(amount);
            history.add("deposit " + amount);
        }

        void withdraw(BigDecimal amount) throws InsufficientFundsException {
            if (balance.compareTo(amount) < 0) {
                throw new InsufficientFundsException("balance too low");
            }
            balance = balance.subtract(amount);
            history.add("withdraw " + amount);
        }

        BigDecimal getBalance() { return balance; }
    }

    private final Map<String, Account> accounts = new HashMap<>();
    private final Notifier notifier;

    Bank(Notifier notifier) { this.notifier = notifier; }

    Account open(String owner) {
        Account account = new Account(owner);
        accounts.put(owner, account);
        return account;
    }

    synchronized void transfer(String from, String to, BigDecimal amount) {
        try {
            accounts.get(from).withdraw(amount);
            accounts.get(to).deposit(amount);
            notifier.send(to, "You received " + amount);
        } catch (InsufficientFundsException e) {
            notifier.send(from, "Transfer failed: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        Bank bank = new Bank((owner, msg) -> System.out.println(owner + ": " + msg));
        bank.open("ada").deposit(new BigDecimal("100"));
        bank.open("alan");
        for (int i = 0; i < 3; i++) {
            bank.transfer("ada", "alan", new BigDecimal("40"));
        }
    }
}
` },

{ id: "encrypt-rust", name: "File encryptor CLI (Rust)", lang: "rust", code:
`use aes_gcm::aead::{Aead, AeadCore, KeyInit, OsRng};
use aes_gcm::{Aes256Gcm, Key, Nonce};
use argon2::Argon2;
use clap::{Parser, Subcommand};
use rand::RngCore;
use std::fs;

const MAGIC: &[u8; 4] = b"CBA1";

#[derive(Parser)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    Encrypt { input: String, output: String },
    Decrypt { input: String, output: String },
}

fn derive_key(password: &str, salt: &[u8]) -> Key<Aes256Gcm> {
    let mut key = [0u8; 32];
    Argon2::default()
        .hash_password_into(password.as_bytes(), salt, &mut key)
        .expect("key derivation failed");
    key.into()
}

fn encrypt(input: &str, output: &str, password: &str) -> Result<(), String> {
    let plain = fs::read(input).map_err(|e| e.to_string())?;
    let mut salt = [0u8; 16];
    OsRng.fill_bytes(&mut salt);
    let nonce = Aes256Gcm::generate_nonce(&mut OsRng);
    let cipher = Aes256Gcm::new(&derive_key(password, &salt));
    let sealed = cipher.encrypt(&nonce, plain.as_ref()).map_err(|_| "encryption failed")?;
    let mut out = Vec::new();
    out.extend_from_slice(MAGIC);
    out.extend_from_slice(&salt);
    out.extend_from_slice(&nonce);
    out.extend_from_slice(&sealed);
    fs::write(output, out).map_err(|e| e.to_string())
}

fn decrypt(input: &str, output: &str, password: &str) -> Result<(), String> {
    let data = fs::read(input).map_err(|e| e.to_string())?;
    if data.len() < 32 || &data[..4] != MAGIC {
        return Err("not an encrypted file".into());
    }
    let (salt, rest) = data[4..].split_at(16);
    let (nonce, sealed) = rest.split_at(12);
    let cipher = Aes256Gcm::new(&derive_key(password, salt));
    match cipher.decrypt(Nonce::from_slice(nonce), sealed) {
        Ok(plain) => fs::write(output, plain).map_err(|e| e.to_string()),
        Err(_) => Err("wrong password or corrupted file".into()),
    }
}

fn main() {
    let cli = Cli::parse();
    let password = rpassword::prompt_password("Password: ").unwrap();
    let result = match cli.command {
        Command::Encrypt { input, output } => encrypt(&input, &output, &password),
        Command::Decrypt { input, output } => decrypt(&input, &output, &password),
    };
    if let Err(e) = result {
        eprintln!("error: {e}");
        std::process::exit(1);
    }
}
` },

{ id: "inventory-cs", name: "Inventory desktop app (C#)", lang: "cs", code:
`using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Windows.Forms;

public record Item(string Name, int Quantity, decimal Price);

public class InventoryStore
{
    private const string DataFile = "inventory.json";
    public List<Item> Items { get; private set; } = new();

    public void Load()
    {
        if (File.Exists(DataFile))
            Items = JsonSerializer.Deserialize<List<Item>>(File.ReadAllText(DataFile)) ?? new();
    }

    public void Save() => File.WriteAllText(DataFile, JsonSerializer.Serialize(Items));

    public decimal TotalValue() => Items.Sum(i => i.Quantity * i.Price);
}

public class MainForm : Form
{
    private readonly InventoryStore _store = new();
    private readonly ListBox _list = new() { Dock = DockStyle.Fill };
    private readonly TextBox _name = new() { Dock = DockStyle.Top, PlaceholderText = "Item name" };
    private readonly Button _add = new() { Text = "Add", Dock = DockStyle.Top };
    private readonly Label _total = new() { Dock = DockStyle.Bottom };

    public MainForm()
    {
        Text = "Inventory";
        Controls.AddRange(new Control[] { _list, _total, _add, _name });
        _add.Click += OnAdd;
        _store.Load();
        Refresh();
    }

    private void OnAdd(object? sender, EventArgs e)
    {
        if (string.IsNullOrWhiteSpace(_name.Text))
        {
            MessageBox.Show("Enter a name first");
            return;
        }
        _store.Items.Add(new Item(_name.Text.Trim(), 1, 9.99m));
        _store.Save();
        Refresh();
    }

    public override void Refresh()
    {
        _list.Items.Clear();
        foreach (var item in _store.Items)
            _list.Items.Add($"{item.Name} x{item.Quantity}");
        _total.Text = $"Total value: {_store.TotalValue():C}";
    }

    [STAThread]
    public static void Main() => Application.Run(new MainForm());
}
` }
];
