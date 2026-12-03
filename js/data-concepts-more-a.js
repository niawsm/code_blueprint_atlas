/* More concepts: language core, data, objects, errors, memory, algorithms. */
ATLAS.concepts.push(
/* ---------- FOUNDATIONS / FLOW / FUNCTIONS ---------- */
{ id: "string-formatting", cat: "basics", name: "String formatting & templates", lvl: 1, g: "print",
  par: { t: "A fill-in-the-blanks letter", d: "A template is a form letter with blanks: 'Dear ___, your total is ___'. Formatting fills the blanks and decides how numbers look, like two decimals or a thousands comma." },
  what: "Interpolation inserts values into text. Format specifiers control padding, decimals, alignment, percentages and dates. Never build SQL or HTML this way with user input: use parameters or escaping.",
  tasks: ["put a variable in a string", "show 2 decimal places", "pad a number with zeros", "format money", "align text in columns"],
  code: {
    py: `name, total = "Ada", 1234.5
print(f"Hi {name}, you owe {total:,.2f}")   # 1,234.50
print(f"{7:03d}")        # 007
print(f"{'left':<10}|{'right':>10}")
print(f"{0.256:.1%}")    # 25.6%`,
    js: `const name = "Ada", total = 1234.5;
console.log(\`Hi \${name}, you owe \${total.toFixed(2)}\`);
String(7).padStart(3, "0");      // "007"
new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(total);`,
    java: `String s = String.format("Hi %s, you owe %,.2f", name, total);
String z = "%03d".formatted(7);`,
    cs: `var s = $"Hi {name}, you owe {total:N2}";
var z = $"{7:D3}";   // 007`,
    cpp: `#include <format>
auto s = std::format("Hi {}, you owe {:.2f}", name, total);`,
    go: `s := fmt.Sprintf("Hi %s, you owe %.2f", name, total)
z := fmt.Sprintf("%03d", 7)`,
    rust: `let s = format!("Hi {name}, you owe {total:.2}");
let z = format!("{:03}", 7);`
  },
  pit: ["Floats like 0.1 + 0.2 print oddly: format, or use decimals for money.", "Locale matters: 1.234,50 in Germany."],
  rel: ["strings", "money-decimals", "injection", "i18n"] },

{ id: "bitwise", cat: "basics", name: "Bits, bytes & bitwise operators", lvl: 2, g: "chip",
  par: { t: "A row of light switches", d: "A byte is a row of 8 switches. Bitwise operators flip, test and combine switches: AND checks which are on in both rows, OR turns on either, XOR flips the ones that differ, shifts slide the row along." },
  what: "&, |, ^, ~, << and >> work on individual bits. Uses: permission flags, packing data, hashing, checksums, graphics colors, network masks and fast multiply/divide by powers of two. XOR is the core of many ciphers.",
  tasks: ["store several on/off flags in one number", "check if a bit is set", "read RGB from a color int", "check if a number is even quickly", "convert to binary or hex"],
  code: {
    py: `READ, WRITE, EXEC = 1, 2, 4
perm = READ | WRITE
can_write = bool(perm & WRITE)
perm &= ~WRITE                     # clear a flag
color = 0xFF8800
r, g, b = (color >> 16) & 0xFF, (color >> 8) & 0xFF, color & 0xFF
print(bin(10), hex(255), int("ff", 16))`,
    js: `const READ = 1, WRITE = 2;
let perm = READ | WRITE;
const canWrite = (perm & WRITE) !== 0;
const r = (0xff8800 >> 16) & 0xff;
(10).toString(2);   // "1010"`,
    java: `int perm = READ | WRITE;
boolean canWrite = (perm & WRITE) != 0;
Integer.toBinaryString(10);`,
    cs: `[Flags] enum Perm { Read = 1, Write = 2, Exec = 4 }
var p = Perm.Read | Perm.Write;
bool w = p.HasFlag(Perm.Write);`,
    cpp: `#include <bitset>
unsigned perm = READ | WRITE;
bool canWrite = perm & WRITE;
std::bitset<8> b(10);   // 00001010`,
    go: `perm := READ | WRITE
canWrite := perm&WRITE != 0
perm &^= WRITE        // Go's AND NOT`,
    rust: `let perm = READ | WRITE;
let can_write = perm & WRITE != 0;
println!("{:08b}", 10u8);`
  },
  pit: ["Operator precedence: wrap bit tests in parentheses.", "Right-shifting negative numbers differs between languages (>> vs >>> in JS/Java)."],
  rel: ["operators", "types", "bitsets", "hashing"] },

{ id: "null-safety", cat: "basics", name: "Null, None & missing values", lvl: 1, g: "box",
  par: { t: "An empty parking space", d: "null means 'this space has no car'. The danger is driving off in a car that is not there. Null-safe tools make you check the space first." },
  what: "Most languages have a 'nothing' value (null, None, nil, undefined). Using it as if it were real causes the classic crash. Modern tools: optional types, ?. and ?? operators, and compilers that track which values may be empty.",
  tasks: ["check if something is null", "give a default when missing", "avoid NullPointerException", "safely read a nested field"],
  code: {
    py: `user = find_user(7)          # may return None
if user is None:
    print("not found")
name = (user and user.name) or "guest"
city = data.get("address", {}).get("city", "unknown")`,
    js: `const city = user?.address?.city ?? "unknown";
if (value == null) { /* null or undefined */ }`,
    java: `Optional<User> u = repo.find(7);
String name = u.map(User::name).orElse("guest");
Objects.requireNonNull(arg, "arg must not be null");`,
    cs: `string? nick = user?.Nickname;
var shown = nick ?? "guest";
user ??= new User();`,
    cpp: `std::optional<int> port = parsePort(s);
int p = port.value_or(8080);
if (ptr != nullptr) { /* safe */ }`,
    go: `if u == nil { return errors.New("no user") }
v, ok := m["key"]   // ok false when missing`,
    rust: `let port: Option<u16> = s.parse().ok();
let p = port.unwrap_or(8080);
if let Some(u) = find_user(7) { println!("{}", u.name); }`
  },
  pit: ["'Falsy' checks treat 0 and empty strings as missing: be explicit.", "Return empty lists instead of null for 'no results'."],
  rel: ["types", "rust-result", "cs-nullable", "validation"] },

{ id: "pattern-matching", cat: "flow", name: "Pattern matching", lvl: 2, g: "fork",
  par: { t: "A shape sorter toy", d: "Each hole has a shape; a block falls through the first hole it fits. Pattern matching checks a value's shape (type, fields, length) and pulls the pieces out in the same move." },
  what: "Beyond switch on a single value, pattern matching tests structure: types, tuple and list shapes, object fields, ranges and guards, binding variables as it goes. Great for parsers, commands, state machines and message handling.",
  tasks: ["handle different command shapes", "branch on type", "destructure while checking", "replace long if-elif chains"],
  code: {
    py: `match command.split():
    case ["go", direction]:
        move(direction)
    case ["take", *items] if items:
        take(items)
    case ["quit" | "exit"]:
        quit()
    case _:
        print("unknown")`,
    js: `// No native match yet: destructure + switch(true)
const [verb, ...args] = cmd.split(" ");
switch (verb) { case "go": move(args[0]); break; default: help(); }`,
    java: `String describe(Object o) {
    return switch (o) {
        case Integer i when i > 0 -> "positive " + i;
        case String s -> "text " + s;
        case null, default -> "other";
    };
}`,
    cs: `var msg = shape switch {
    Circle { Radius: 0 } => "dot",
    Circle c => $"circle {c.Radius}",
    _ => "unknown"
};`,
    cpp: `// std::variant + std::visit
std::visit([](auto&& v) { std::cout << v; }, value);`,
    go: `switch v := x.(type) {
case int: fmt.Println("int", v)
case string: fmt.Println("string", v)
}`,
    rust: `match (x, y) {
    (0, 0) => "origin",
    (0, _) | (_, 0) => "axis",
    (a, b) if a == b => "diagonal",
    _ => "elsewhere",
};`
  },
  pit: ["Order matters: the first matching case wins.", "A catch-all case hides new variants you forgot to handle."],
  rel: ["switch", "conditionals", "rust-enums-match", "state-machines"] },

{ id: "iterators-generators", cat: "flow", name: "Iterators & generators", lvl: 2, g: "loop",
  par: { t: "A ticket dispenser", d: "An iterator hands out one ticket at a time when asked ('next!'), so you never need the whole roll printed up front. A generator is a dispenser you build by writing 'yield' wherever a ticket comes out." },
  what: "Iterators produce items lazily on demand; for-loops use them under the hood. Generators let a function pause at yield and resume later, ideal for huge files, infinite sequences and pipelines that never hold everything in memory.",
  tasks: ["process a huge file line by line", "make my object loopable", "infinite sequence", "lazy pipeline", "pause and resume a function"],
  code: {
    py: `def read_big(path):
    with open(path) as f:
        for line in f:
            if line.strip():
                yield line.rstrip()

def count_up(start=0):
    while True:
        yield start; start += 1

from itertools import islice
print(list(islice(count_up(), 5)))   # [0..4]`,
    js: `function* countUp(n = 0) { while (true) yield n++; }
const it = countUp();
it.next().value;   // 0
class Range { constructor(a, b) { this.a = a; this.b = b; }
  *[Symbol.iterator]() { for (let i = this.a; i < this.b; i++) yield i; } }
for (const i of new Range(0, 3)) console.log(i);`,
    java: `Stream.iterate(0, n -> n + 1).limit(5).forEach(System.out::println);
class Range implements Iterable<Integer> { /* return an Iterator */ }`,
    cs: `IEnumerable<int> CountUp() { int n = 0; while (true) yield return n++; }
foreach (var x in CountUp().Take(5)) Console.WriteLine(x);`,
    cpp: `#include <ranges>
for (int i : std::views::iota(0) | std::views::take(5)) std::cout << i;`,
    go: `// Go 1.23 range-over-func
func CountUp(yield func(int) bool) { for n := 0; ; n++ { if !yield(n) { return } } }
for n := range CountUp { if n > 4 { break }; fmt.Println(n) }`,
    rust: `struct Counter { n: u32 }
impl Iterator for Counter { type Item = u32;
  fn next(&mut self) -> Option<u32> { self.n += 1; Some(self.n) } }
let firsts: Vec<u32> = Counter { n: 0 }.take(5).collect();`
  },
  pit: ["Most generators can be consumed only once.", "Infinite iterators need a limit (take, islice, break)."],
  rel: ["loops", "py-comprehensions", "streams-buffers", "async-await"] },

{ id: "functional", cat: "func", name: "Functional programming: map, filter, reduce", lvl: 2, g: "pipe",
  par: { t: "A kitchen prep line", d: "map is a chef who does the same thing to every vegetable, filter is the one who throws out bruised ones, reduce is the pot where everything combines into one soup." },
  what: "Functional style favors pure functions (same input, same output, no side effects), immutable data and composing small functions. map transforms each item, filter keeps some, reduce folds them into one value.",
  tasks: ["sum a list", "transform every item", "chain data transformations", "write side-effect-free code"],
  code: {
    py: `from functools import reduce
nums = [1, 2, 3, 4, 5]
squares = list(map(lambda n: n * n, nums))
evens = list(filter(lambda n: n % 2 == 0, nums))
product = reduce(lambda a, b: a * b, nums, 1)`,
    js: `const total = cart
  .filter(i => i.inStock)
  .map(i => i.price * i.qty)
  .reduce((sum, x) => sum + x, 0);`,
    java: `int total = cart.stream().filter(Item::inStock).mapToInt(i -> i.price() * i.qty()).sum();`,
    cs: `var total = cart.Where(i => i.InStock).Sum(i => i.Price * i.Qty);`,
    cpp: `#include <numeric>
int total = std::accumulate(v.begin(), v.end(), 0);
std::ranges::transform(v, v.begin(), [](int x){ return x * x; });`,
    go: `// Go prefers plain loops; generics allow helpers
func Map[T, U any](xs []T, f func(T) U) []U { out := make([]U, 0, len(xs)); for _, x := range xs { out = append(out, f(x)) }; return out }`,
    rust: `let total: i32 = cart.iter().filter(|i| i.in_stock).map(|i| i.price * i.qty).sum();`
  },
  pit: ["reduce without an initial value fails on empty lists.", "Long chains can be harder to debug than a loop: name intermediate steps."],
  rel: ["higher-order", "immutability", "closures", "java-streams"] },

{ id: "immutability", cat: "func", name: "Immutability & pure functions", lvl: 2, g: "lock",
  par: { t: "Carved in stone vs written in pencil", d: "Immutable data is carved in stone: to change it you carve a new tablet. Nobody can sneak in and rub out your numbers, so sharing it is always safe." },
  what: "Immutable values cannot change after creation. Combined with pure functions they make code easier to test, cache and run in parallel. You 'change' data by building a new copy with the difference.",
  tasks: ["prevent accidental changes", "share data between threads safely", "copy with one field changed", "make a constant list"],
  code: {
    py: `from dataclasses import dataclass, replace
point = (1, 2)              # tuples are immutable
frozen = frozenset({1, 2})
@dataclass(frozen=True)
class User: name: str; age: int
older = replace(user, age=user.age + 1)`,
    js: `const cfg = Object.freeze({ debug: false });
const next = { ...state, count: state.count + 1 };
const sorted = list.toSorted();   // non-mutating`,
    java: `record User(String name, int age) {}
var older = new User(u.name(), u.age() + 1);
List<String> fixed = List.of("a", "b");`,
    cs: `public record User(string Name, int Age);
var older = user with { Age = user.Age + 1 };`,
    cpp: `const std::vector<int> v{1, 2, 3};
constexpr int MAX = 10;`,
    go: `// Go has no immutable structs: pass by value to copy
func older(u User) User { u.Age++; return u }`,
    rust: `let v = vec![1, 2];        // immutable by default
let mut w = v.clone(); w.push(3);`
  },
  pit: ["'const' often only freezes the variable, not the object inside.", "Freeze is shallow in JS: nested objects remain mutable."],
  rel: ["constants", "functional", "race-conditions", "ui-state"] },

{ id: "variadic", cat: "func", name: "Variadic args, defaults & named arguments", lvl: 1, g: "machine",
  par: { t: "An adjustable funnel", d: "Some machines take any number of items through a funnel (*args); others have dials with factory settings (defaults) that you can turn by name." },
  what: "Variadic parameters accept any number of arguments. Defaults make parameters optional. Named or keyword arguments make calls self-documenting and order-independent.",
  tasks: ["function with any number of arguments", "optional parameter", "pass arguments by name", "forward all arguments to another function"],
  code: {
    py: `def log(*msgs, sep=" ", level="info", **extra):
    print(f"[{level}]", sep.join(map(str, msgs)), extra)
log("a", 1, level="warn", user="ada")
args = [1, 2]; opts = {"level": "debug"}
log(*args, **opts)`,
    js: `function log(level = "info", ...msgs) { console.log(\`[\${level}]\`, ...msgs); }
function connect({ host = "localhost", port = 80 } = {}) {}
connect({ port: 8080 });`,
    java: `void log(String level, Object... msgs) { }
log("info", "a", 1);`,
    cs: `void Log(string level = "info", params object[] msgs) { }
Log(msgs: new object[] { "a" }, level: "warn");`,
    cpp: `template <typename... Args>
void log(Args&&... args) { (std::cout << ... << args) << "\\n"; }`,
    go: `func sum(nums ...int) (t int) { for _, n := range nums { t += n }; return }
sum(xs...)`,
    rust: `// No variadics: use slices, builders or macros
fn sum(nums: &[i32]) -> i32 { nums.iter().sum() }
println!("{} {}", a, b);  // macros are variadic`
  },
  pit: ["Python evaluates default values once: never use a mutable default."],
  rel: ["parameters", "functions", "py-dataclasses"] },

/* ---------- DATA STRUCTURES ---------- */
{ id: "heaps", cat: "data", name: "Heaps & priority queues", lvl: 2, g: "layers",
  par: { t: "A hospital triage desk", d: "Patients are not seen in arrival order but by urgency. A heap always keeps the most urgent at the front, and adding or removing someone is quick." },
  what: "A binary heap gives O(1) peek and O(log n) push/pop of the smallest (or largest) item. Used for schedulers, Dijkstra's shortest path, top-K problems, event simulations and merging sorted streams.",
  tasks: ["always get the smallest item fast", "task scheduler by priority", "top 10 largest items", "merge sorted lists"],
  code: {
    py: `import heapq
tasks = []
heapq.heappush(tasks, (2, "write"))
heapq.heappush(tasks, (1, "urgent"))
prio, job = heapq.heappop(tasks)       # (1, 'urgent')
top3 = heapq.nlargest(3, scores)`,
    js: `// No built-in heap: tiny version
class MinHeap { a = [];
  push(x) { this.a.push(x); this.a.sort((p, q) => p[0] - q[0]); } // fine for small n
  pop() { return this.a.shift(); } }`,
    java: `PriorityQueue<Task> q = new PriorityQueue<>(Comparator.comparingInt(Task::prio));
q.add(t); Task next = q.poll();`,
    cs: `var q = new PriorityQueue<string, int>();
q.Enqueue("urgent", 1);
var next = q.Dequeue();`,
    cpp: `std::priority_queue<int, std::vector<int>, std::greater<>> q; // min-heap
q.push(5); int top = q.top(); q.pop();`,
    go: `import "container/heap"  // implement Len, Less, Swap, Push, Pop`,
    rust: `use std::collections::BinaryHeap; use std::cmp::Reverse;
let mut h = BinaryHeap::new();
h.push(Reverse(5)); let Reverse(min) = h.pop().unwrap();`
  },
  pit: ["Python's heapq is a min-heap: negate for max.", "Ties need a tie-breaker so items stay comparable."],
  rel: ["stacks-queues", "trees", "graph-search", "sorting"] },

{ id: "tries", cat: "data", name: "Tries (prefix trees)", lvl: 3, g: "tree",
  par: { t: "A word-guessing tree", d: "Each branch is a letter. Walk c-a-t and you are at 'cat'; every word below that branch starts with 'cat'. Perfect for autocomplete." },
  what: "A trie stores strings letter by letter, so prefix lookups take time proportional to the prefix length. Used for autocomplete, spell check, IP routing tables and word games.",
  tasks: ["autocomplete", "find all words with a prefix", "spell checker"],
  code: {
    py: `class Trie:
    def __init__(self): self.kids, self.end = {}, False
    def add(self, word):
        node = self
        for ch in word: node = node.kids.setdefault(ch, Trie())
        node.end = True
    def starts(self, prefix):
        node = self
        for ch in prefix:
            if ch not in node.kids: return []
            node = node.kids[ch]
        out = []
        def walk(n, acc):
            if n.end: out.append(prefix + acc)
            for c, k in n.kids.items(): walk(k, acc + c)
        walk(node, ""); return out`,
    js: `const root = {};
function add(w) { let n = root; for (const c of w) n = n[c] ??= {}; n.$ = true; }
function has(w) { let n = root; for (const c of w) { n = n[c]; if (!n) return false; } return !!n.$; }`
  },
  pit: ["Tries use a lot of memory; compressed (radix) tries help."],
  rel: ["trees", "hash-maps", "searching"] },

{ id: "matrices", cat: "data", name: "2D grids & matrices", lvl: 1, g: "ruler",
  par: { t: "A chessboard", d: "A grid is a board of rows and columns. Every square has an address (row, col), and moving means changing one number or the other." },
  what: "A 2D array (list of lists) represents game boards, images, spreadsheets, maps and matrices. Know row-major order, neighbor lookups, bounds checks and when to reach for NumPy or a math library.",
  tasks: ["make a game board", "loop over a grid", "find neighbors of a cell", "rotate or transpose a matrix", "multiply matrices"],
  code: {
    py: `rows, cols = 3, 4
grid = [[0] * cols for _ in range(rows)]   # NOT [[0]*cols]*rows
grid[1][2] = 9
def neighbors(r, c):
    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < rows and 0 <= nc < cols: yield nr, nc
transposed = list(zip(*grid))
import numpy as np; m = np.array(grid) @ np.ones((4, 1))`,
    js: `const grid = Array.from({ length: 3 }, () => Array(4).fill(0));
grid[1][2] = 9;
const t = grid[0].map((_, c) => grid.map(row => row[c]));`,
    java: `int[][] grid = new int[3][4];
grid[1][2] = 9;`,
    cs: `var grid = new int[3, 4];   // rectangular
grid[1, 2] = 9;`,
    cpp: `std::vector<std::vector<int>> grid(3, std::vector<int>(4));
// or flat: std::vector<int> g(3 * 4); g[r * 4 + c]`,
    go: `grid := make([][]int, 3)
for i := range grid { grid[i] = make([]int, 4) }`,
    rust: `let mut grid = vec![vec![0; 4]; 3];
grid[1][2] = 9;`
  },
  pit: ["Python [[0]*n]*m shares one row m times.", "Check bounds before reading neighbors."],
  rel: ["arrays", "game-loop", "graph-search", "dynamic-programming"] },

{ id: "ring-buffers", cat: "data", name: "Deques & ring buffers", lvl: 2, g: "loop",
  par: { t: "A revolving sushi belt", d: "A ring buffer is a fixed-size circular belt: new plates go on, and when it is full the oldest plate falls off. A deque lets you add or remove at either end." },
  what: "Deques give O(1) push/pop at both ends. Ring buffers keep the last N items in fixed memory: log tails, undo history, moving averages, audio and network buffers.",
  tasks: ["keep the last N items", "moving average", "undo history with a limit", "queue with both ends"],
  code: {
    py: `from collections import deque
recent = deque(maxlen=5)
for x in range(10): recent.append(x)   # keeps 5..9
recent.appendleft(-1); recent.pop()`,
    js: `class Ring { constructor(n) { this.a = Array(n); this.i = 0; this.n = n; }
  push(x) { this.a[this.i++ % this.n] = x; } }`,
    java: `ArrayDeque<Integer> d = new ArrayDeque<>();
d.addFirst(1); d.addLast(2); d.pollFirst();`,
    cs: `var q = new Queue<int>(); q.Enqueue(1); if (q.Count > 5) q.Dequeue();`,
    cpp: `std::deque<int> d; d.push_front(1); d.push_back(2);`,
    go: `import "container/ring"
r := ring.New(5); r.Value = 1; r = r.Next()`,
    rust: `use std::collections::VecDeque;
let mut d = VecDeque::with_capacity(5);
d.push_back(1); if d.len() > 5 { d.pop_front(); }`
  },
  pit: ["Removing from the front of a plain list/array is O(n): use a deque."],
  rel: ["stacks-queues", "arrays", "undo-redo"] },

{ id: "bitsets", cat: "data", name: "Bitsets & bloom filters", lvl: 3, g: "chip",
  par: { t: "A bouncer's quick glance", d: "A bloom filter is a bouncer who can say 'definitely not on the list' instantly, or 'maybe on the list, let me check the clipboard'. It never wrongly turns away a real guest." },
  what: "Bitsets pack booleans into bits for tiny, fast sets of small integers. Bloom filters use several hashes over a bitset to test membership with no false negatives and tunable false positives: used in databases, caches, malware and URL blocklists.",
  tasks: ["memory-efficient set of flags", "quick 'have I seen this?' check", "pre-filter a big blocklist"],
  code: {
    py: `import hashlib
class Bloom:
    def __init__(self, bits=8192, k=4): self.m, self.k, self.b = bits, k, 0
    def _idx(self, s):
        for i in range(self.k):
            h = hashlib.sha256(f"{i}:{s}".encode()).digest()
            yield int.from_bytes(h[:8], "big") % self.m
    def add(self, s):
        for i in self._idx(s): self.b |= 1 << i
    def maybe(self, s): return all(self.b >> i & 1 for i in self._idx(s))`,
    cpp: `std::bitset<1024> seen; seen.set(42); bool has = seen.test(42);`,
    java: `BitSet seen = new BitSet(); seen.set(42); seen.get(42);`
  },
  pit: ["Bloom filters cannot delete items (use a counting filter).", "Size them for the expected item count or false positives soar."],
  rel: ["bitwise", "sets", "hashing", "signature-scanning"] },

/* ---------- OBJECTS ---------- */
{ id: "abstract-classes", cat: "oop", name: "Abstract classes & polymorphism", lvl: 2, g: "blueprint",
  par: { t: "A job description", d: "An abstract class is a job description: 'every Vehicle must be able to move()'. You cannot hire 'a vehicle', only a Car or a Bike that fills the role in its own way. Polymorphism is calling move() without caring which one showed up." },
  what: "Abstract classes declare methods that subclasses must implement, and can share code. Polymorphism means one call site works with many types: the right method runs based on the actual object.",
  tasks: ["force subclasses to implement a method", "treat different types the same way", "plugin with a common base"],
  code: {
    py: `from abc import ABC, abstractmethod
class Exporter(ABC):
    @abstractmethod
    def export(self, rows): ...
    def run(self, rows): print("exporting"); return self.export(rows)
class CsvExporter(Exporter):
    def export(self, rows): return "\\n".join(",".join(map(str, r)) for r in rows)
for e in [CsvExporter()]: e.run([[1, 2]])`,
    js: `class Exporter { export() { throw new Error("not implemented"); }
  run(rows) { return this.export(rows); } }
class CsvExporter extends Exporter { export(rows) { return rows.map(r => r.join(",")).join("\\n"); } }`,
    java: `abstract class Exporter {
    abstract String export(List<List<Object>> rows);
    String run(List<List<Object>> rows) { return export(rows); }
}`,
    cs: `abstract class Exporter {
    public abstract string Export(IEnumerable<object[]> rows);
}
class CsvExporter : Exporter { public override string Export(IEnumerable<object[]> rows) => ""; }`,
    cpp: `struct Exporter { virtual std::string exportRows() = 0; virtual ~Exporter() = default; };
struct Csv : Exporter { std::string exportRows() override { return ""; } };`,
    go: `// Go uses interfaces instead
type Exporter interface { Export(rows [][]any) string }`,
    rust: `trait Exporter { fn export(&self, rows: &[Vec<String>]) -> String;
  fn run(&self, rows: &[Vec<String>]) -> String { self.export(rows) } }`
  },
  pit: ["C++ base classes need a virtual destructor.", "Deep hierarchies get brittle: prefer interfaces + composition."],
  rel: ["inheritance", "interfaces", "composition", "plugins"] },

{ id: "static-members", cat: "oop", name: "Static members & class-level state", lvl: 1, g: "house",
  par: { t: "The town notice board", d: "Instance fields are things inside each house. Static members belong to the town: one notice board everyone shares, readable without visiting any house." },
  what: "Static (class) members belong to the class itself, not to each object: counters, constants, factory methods and utility functions. Shared mutable static state is effectively a global, with the same risks.",
  tasks: ["count how many objects were made", "utility function on a class", "factory method", "class-wide constant"],
  code: {
    py: `class User:
    count = 0                       # class attribute
    def __init__(self, name): self.name = name; User.count += 1
    @classmethod
    def guest(cls): return cls("guest")
    @staticmethod
    def valid(name): return name.isalnum()`,
    js: `class User { static count = 0;
  constructor(n) { this.n = n; User.count++; }
  static guest() { return new User("guest"); } }`,
    java: `class User { static int count = 0; static final int MAX = 10;
  static User guest() { return new User("guest"); } }`,
    cs: `static class MathUtil { public static int Sq(int x) => x * x; }`,
    cpp: `struct User { static inline int count = 0; static User guest(); };`,
    go: `// Package-level vars and functions play this role
var userCount int
func NewGuest() User { userCount++; return User{"guest"} }`,
    rust: `impl User { const MAX: u32 = 10; fn guest() -> Self { User { name: "guest".into() } } }`
  },
  pit: ["Static mutable state is shared by all threads: protect it.", "Hard to mock in tests: inject instead."],
  rel: ["classes", "constants", "design-patterns", "dependency-injection"] },

{ id: "operator-overloading", cat: "oop", name: "Operator overloading & equality", lvl: 2, g: "calc",
  par: { t: "Teaching a calculator new units", d: "Overloading teaches + and == how to work with your own things, like adding two money amounts or comparing two dates, so they behave like built-ins." },
  what: "Many languages let classes define what +, -, ==, <, [] mean. Equality also needs a matching hash function so objects work as dictionary keys. Use it when the meaning is obvious (vectors, money), never for surprises.",
  tasks: ["add two custom objects", "compare objects by value", "use my object as a dictionary key", "sort custom objects"],
  code: {
    py: `from functools import total_ordering
@total_ordering
class Money:
    def __init__(self, cents): self.cents = cents
    def __add__(self, o): return Money(self.cents + o.cents)
    def __eq__(self, o): return self.cents == o.cents
    def __lt__(self, o): return self.cents < o.cents
    def __hash__(self): return hash(self.cents)`,
    js: `// No overloading: use methods and valueOf for comparisons
class Money { constructor(c) { this.c = c; } plus(o) { return new Money(this.c + o.c); }
  equals(o) { return this.c === o.c; } valueOf() { return this.c; } }`,
    java: `@Override public boolean equals(Object o) { return o instanceof Money m && m.cents == cents; }
@Override public int hashCode() { return Long.hashCode(cents); }`,
    cs: `public static Money operator +(Money a, Money b) => new(a.Cents + b.Cents);
// records get value equality for free`,
    cpp: `struct Money { long cents;
  Money operator+(const Money& o) const { return {cents + o.cents}; }
  auto operator<=>(const Money&) const = default; };`,
    go: `// No overloading: write methods
func (m Money) Add(o Money) Money { return Money{m.Cents + o.Cents} }`,
    rust: `#[derive(PartialEq, Eq, Hash, PartialOrd, Ord, Clone, Copy)]
struct Money(i64);
impl std::ops::Add for Money { type Output = Money; fn add(self, o: Money) -> Money { Money(self.0 + o.0) } }`
  },
  pit: ["Equal objects must have equal hashes.", "Do not overload operators with surprising meanings."],
  rel: ["py-dunder", "classes", "hash-maps", "sorting"] },

{ id: "annotations-reflection", cat: "oop", name: "Annotations, attributes & reflection", lvl: 3, g: "tag",
  par: { t: "Sticky notes for the framework", d: "Annotations are sticky notes on your code ('this is a route', 'this field is required'). Reflection is the framework walking around reading the notes and wiring things up for you." },
  what: "Metadata attached to classes, methods and fields lets frameworks generate routes, validation, serialization and DI. Reflection inspects types at run time: names, fields, methods. Powerful, but slower and less type-safe.",
  tasks: ["list an object's fields at run time", "mark a field as required", "how do frameworks find my routes", "call a method by name"],
  code: {
    py: `import inspect
class User: name: str; age: int
print(User.__annotations__)          # {'name': str, 'age': int}
print([m for m, _ in inspect.getmembers(obj, inspect.ismethod)])
getattr(obj, "save")()               # call by name`,
    js: `Object.keys(obj); Reflect.ownKeys(obj);
obj["save"]();`,
    java: `@Retention(RetentionPolicy.RUNTIME) @interface Route { String value(); }
for (Method m : Api.class.getDeclaredMethods())
    if (m.isAnnotationPresent(Route.class)) register(m.getAnnotation(Route.class).value(), m);`,
    cs: `[AttributeUsage(AttributeTargets.Property)] class RequiredAttribute : Attribute {}
foreach (var p in typeof(User).GetProperties())
    if (p.GetCustomAttribute<RequiredAttribute>() != null) Check(p.GetValue(u));`,
    go: `type User struct { Name string \`json:"name" validate:"required"\` }
f, _ := reflect.TypeOf(User{}).FieldByName("Name")
fmt.Println(f.Tag.Get("json"))`,
    rust: `// Compile-time instead: derive macros
#[derive(serde::Serialize, Debug)]
struct User { #[serde(rename = "user_name")] name: String }`
  },
  pit: ["Reflection breaks when code is minified or trimmed.", "Calling methods by user-supplied name is a security hole."],
  rel: ["py-decorators", "json", "dependency-injection", "validation"] },

/* ---------- ERRORS ---------- */
{ id: "custom-errors", cat: "errors", name: "Custom error types", lvl: 2, g: "bell",
  par: { t: "Specific alarm sounds", d: "A building with one generic alarm is confusing. Different sounds for fire, flood and intruder tell responders exactly what to do. Custom errors are those specific alarms." },
  what: "Define your own error types so callers can react to specific failures (NotFound vs PermissionDenied) and attach useful data. Keep the original cause when wrapping.",
  tasks: ["create my own exception", "add data to an error", "catch only one kind of error", "wrap a low-level error"],
  code: {
    py: `class AppError(Exception): pass
class NotFound(AppError):
    def __init__(self, what, id): super().__init__(f"{what} {id} not found"); self.id = id
try:
    raise NotFound("user", 7)
except NotFound as e:
    print(e, e.id)
except OSError as e:
    raise AppError("storage failed") from e`,
    js: `class NotFound extends Error {
  constructor(what, id) { super(\`\${what} \${id} not found\`); this.name = "NotFound"; this.id = id; } }
try { throw new NotFound("user", 7); } catch (e) { if (e instanceof NotFound) console.log(e.id); }
throw new Error("storage failed", { cause: err });`,
    java: `class NotFoundException extends RuntimeException {
    NotFoundException(String what, long id) { super(what + " " + id + " not found"); } }`,
    cs: `public class NotFoundException(string what, int id) : Exception($"{what} {id} not found");`,
    cpp: `struct NotFound : std::runtime_error { using std::runtime_error::runtime_error; };
throw NotFound("user 7");`,
    go: `type NotFoundError struct{ ID int }
func (e *NotFoundError) Error() string { return fmt.Sprintf("%d not found", e.ID) }
var nf *NotFoundError
if errors.As(err, &nf) { fmt.Println(nf.ID) }`,
    rust: `#[derive(thiserror::Error, Debug)]
enum AppError {
    #[error("{0} not found")] NotFound(u32),
    #[error(transparent)] Io(#[from] std::io::Error),
}`
  },
  pit: ["Do not expose internal error details to end users or attackers.", "Keep the cause chain: it is gold when debugging."],
  rel: ["exceptions", "go-errors", "rust-result", "logging"] },

{ id: "assertions", cat: "errors", name: "Assertions & invariants", lvl: 2, g: "mark",
  par: { t: "A pilot's checklist", d: "Before takeoff a pilot checks things that must be true. If one is not, you stop right there rather than discovering it in the air. Assertions are checklist items for your code." },
  what: "assert states something that must always be true if the code is correct. Failures signal bugs, not bad user input. Some languages strip asserts in optimized builds, so never put required logic inside them.",
  tasks: ["catch impossible states early", "document assumptions in code", "sanity check a result"],
  code: {
    py: `def withdraw(balance, amount):
    assert amount >= 0, "amount must be non-negative"
    new = balance - amount
    assert new <= balance
    return new
# python -O disables asserts: validate user input with if/raise instead`,
    js: `import assert from "node:assert";
assert.ok(amount >= 0, "amount must be non-negative");
console.assert(x > 0, "x should be positive");`,
    java: `assert amount >= 0 : "negative";   // enable with java -ea`,
    cs: `Debug.Assert(amount >= 0, "negative");`,
    cpp: `#include <cassert>
assert(amount >= 0);
static_assert(sizeof(int) == 4);  // compile-time`,
    go: `if amount < 0 { panic("amount must be non-negative") }`,
    rust: `assert!(amount >= 0, "negative: {amount}");
debug_assert!(sorted(&v));`
  },
  pit: ["Never use asserts for validating user input or security checks."],
  rel: ["validation", "unit-tests", "debugging"] },

{ id: "retries", cat: "errors", name: "Retries, timeouts & backoff", lvl: 2, g: "clock",
  par: { t: "Redialling a busy phone", d: "If the line is busy you wait a bit and try again, waiting longer each time, and you give up after a few tries instead of dialling forever." },
  what: "Networks and services fail temporarily. Retry only safe (idempotent) operations, with exponential backoff and jitter, a maximum number of attempts and an overall timeout. Circuit breakers stop hammering a dead service.",
  tasks: ["retry a failing request", "add a timeout to a call", "exponential backoff", "stop calling a broken service"],
  code: {
    py: `import random, time, requests
def get_with_retry(url, tries=5):
    for attempt in range(tries):
        try:
            r = requests.get(url, timeout=5)
            if r.status_code < 500: return r
        except requests.RequestException:
            pass
        time.sleep(min(30, 2 ** attempt) + random.random())
    raise RuntimeError("gave up")`,
    js: `async function retry(fn, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try { return await fn(AbortSignal.timeout(5000)); }
    catch (e) { await new Promise(r => setTimeout(r, 2 ** i * 200 + Math.random() * 100)); }
  }
  throw new Error("gave up");
}`,
    java: `HttpRequest req = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(5)).build();`,
    cs: `// Polly
var policy = Policy.Handle<HttpRequestException>().WaitAndRetryAsync(5, i => TimeSpan.FromSeconds(Math.Pow(2, i)));`,
    go: `ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
defer cancel()
for i := 0; i < 5; i++ { if err = call(ctx); err == nil { break }; time.Sleep(time.Duration(1<<i) * 100 * time.Millisecond) }`,
    rust: `for attempt in 0..5 {
    match client.get(url).timeout(Duration::from_secs(5)).send().await {
        Ok(r) => return Ok(r),
        Err(_) => tokio::time::sleep(Duration::from_millis(100 << attempt)).await,
    }
}`
  },
  pit: ["Retrying non-idempotent actions (payments) can double-charge.", "Without jitter, clients retry in sync and overload the server again."],
  rel: ["http-client", "exceptions", "rate-limiting", "cancellation"] },

/* ---------- MEMORY & PERFORMANCE ---------- */
{ id: "resource-cleanup", cat: "memory", name: "Resource cleanup (files, sockets, locks)", lvl: 1, g: "door",
  par: { t: "Returning library books", d: "Memory may be tidied by a cleaner (GC), but borrowed things like files, network connections and locks must be returned on time or the library runs out." },
  what: "Garbage collection frees memory, not OS resources. Close files, sockets, DB connections and release locks deterministically with with, using, try-with-resources, defer, or RAII destructors.",
  tasks: ["close a file automatically", "avoid 'too many open files'", "always release a lock", "close database connections"],
  code: {
    py: `with open("a.txt") as f, db.connect() as conn:
    conn.execute("...")`,
    js: `const fh = await fs.open("a.txt");
try { await fh.read(); } finally { await fh.close(); }
// newer: await using fh = await fs.open("a.txt");`,
    java: `try (var conn = ds.getConnection(); var st = conn.prepareStatement(sql)) { st.execute(); }`,
    cs: `await using var conn = new SqlConnection(cs);
using var file = File.OpenRead(path);`,
    cpp: `{ std::ifstream f("a.txt"); std::lock_guard g(mu); } // both released here`,
    go: `f, err := os.Open("a.txt"); if err != nil { return err }
defer f.Close()`,
    rust: `{ let f = File::open("a.txt")?; } // dropped and closed here`
  },
  pit: ["Finalizers/destructors in GC languages run late or never: do not rely on them.", "Leaked connections exhaust the pool under load."],
  rel: ["py-context-managers", "go-defer", "cpp-raii", "garbage-collection"] },

{ id: "profiling", cat: "memory", name: "Profiling & benchmarking", lvl: 2, g: "clock",
  par: { t: "A stopwatch on every worker", d: "Before reorganising a factory, time each station. Usually one bottleneck holds everyone up, and it is rarely where you guessed." },
  what: "Measure before optimizing. Profilers show where time and memory go; benchmarks compare alternatives reliably with warmup and repeats. Fix the hottest path, then measure again.",
  tasks: ["find what makes my program slow", "measure how long code takes", "find a memory leak", "compare two implementations"],
  code: {
    py: `import cProfile, timeit
cProfile.run("main()", sort="cumtime")
print(timeit.timeit("sorted(data)", globals=globals(), number=100))
# memory: import tracemalloc; tracemalloc.start()`,
    js: `console.time("load"); await load(); console.timeEnd("load");
const t = performance.now();
// node --prof app.js  or Chrome DevTools > Performance`,
    java: `long t = System.nanoTime(); work(); System.out.println(System.nanoTime() - t);
// JMH for real benchmarks, VisualVM / JFR for profiling`,
    cs: `var sw = Stopwatch.StartNew(); Work(); Console.WriteLine(sw.ElapsedMilliseconds);
// BenchmarkDotNet: [Benchmark] public void Sort() {}`,
    cpp: `auto t = std::chrono::steady_clock::now(); work();
auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now() - t);
// perf record ./app ; valgrind --tool=massif ./app`,
    go: `func BenchmarkSort(b *testing.B) { for i := 0; i < b.N; i++ { sort.Ints(data()) } }
// go test -bench . -cpuprofile cpu.out ; go tool pprof cpu.out`,
    rust: `let t = std::time::Instant::now(); work(); println!("{:?}", t.elapsed());
// criterion crate for benchmarks, cargo flamegraph for profiles`
  },
  pit: ["Benchmark release/optimized builds.", "Micro-benchmarks lie: test with realistic data sizes."],
  rel: ["big-o", "caching", "debugging"] },

{ id: "lazy-evaluation", cat: "memory", name: "Lazy loading & pagination", lvl: 2, g: "truck",
  par: { t: "Delivering a library one box at a time", d: "Instead of trucking the entire library to someone's house, you deliver the box they asked for, and the next when they finish." },
  what: "Do not load or compute what you may not need. Lazy evaluation, streaming, pagination and virtualized lists keep memory flat and apps responsive with huge data.",
  tasks: ["load data only when needed", "handle millions of rows", "show a huge list without freezing", "compute a value once on first use"],
  code: {
    py: `from functools import cached_property
class Report:
    @cached_property
    def data(self): return load_expensive()   # computed on first access
for chunk in pd.read_csv("huge.csv", chunksize=50_000): process(chunk)`,
    js: `let cache; const getData = () => (cache ??= loadExpensive());
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && loadMore()));
io.observe(document.querySelector("#sentinel"));`,
    java: `private Supplier<Data> data = Suppliers.memoize(this::load); // Guava`,
    cs: `private readonly Lazy<Data> _data = new(() => Load());
var d = _data.Value;`,
    cpp: `static Data& get() { static Data d = load(); return d; } // thread-safe init`,
    go: `var once sync.Once; var data Data
func Get() Data { once.Do(func() { data = load() }); return data }`,
    rust: `use std::sync::OnceLock;
static DATA: OnceLock<Data> = OnceLock::new();
let d = DATA.get_or_init(load);`
  },
  pit: ["Lazy work can surprise you later at a bad moment (first click).", "Offset pagination slows on deep pages: use keyset (WHERE id > last)."],
  rel: ["iterators-generators", "caching", "pagination", "databases"] },

{ id: "stack-heap", cat: "memory", name: "Stack vs heap & value vs reference", lvl: 2, g: "layers",
  par: { t: "A desk vs a warehouse", d: "The stack is your desk: small, fast, cleared when you finish a task. The heap is a warehouse: big, flexible, but you need an address slip (a reference) to find things." },
  what: "Local values and call frames live on the stack; long-lived or variable-size data on the heap. Value types are copied on assignment; reference types share one object. This explains surprising mutations and stack overflows.",
  tasks: ["why did changing a copy change the original", "copy an object deeply", "fix a stack overflow"],
  code: {
    py: `a = [1, 2]; b = a; b.append(3)   # a is [1, 2, 3]: same list
import copy; c = copy.deepcopy(a)
x = 5; y = x; y += 1              # ints are immutable: x stays 5`,
    js: `const a = { n: 1 }; const b = a; b.n = 2;  // a.n is 2
const deep = structuredClone(a);`,
    java: `int x = 5; int y = x;                     // primitives copy
List<Integer> a = new ArrayList<>(); var b = a; // same list`,
    cs: `struct P { public int X; }   // value type: copied
class R { public int X; }    // reference type: shared`,
    cpp: `Point p{1, 2};                  // stack
auto q = std::make_unique<Point>(1, 2);  // heap
Point copy = p;                 // full copy`,
    go: `a := [3]int{1, 2, 3}; b := a; b[0] = 9   // arrays copy
s := []int{1, 2}; t := s; t[0] = 9       // slices share`,
    rust: `let a = [1, 2, 3];       // stack, Copy
let v = vec![1, 2, 3];   // heap, moved on assignment
let w = v.clone();`
  },
  pit: ["Deep recursion overflows the stack: use iteration.", "Shallow copies share nested objects."],
  rel: ["memory-model", "garbage-collection", "recursion", "cpp-pointers"] },

/* ---------- ALGORITHMS ---------- */
{ id: "two-pointers", cat: "algo", name: "Two pointers & sliding window", lvl: 2, g: "ruler",
  par: { t: "A tape measure with two hands", d: "Instead of measuring every pair, put one hand at each end (or both at the start) and slide them toward the answer. The window between your hands is what you are looking at." },
  what: "Two indexes moving through a sequence turn many O(n²) problems into O(n): pair sums in sorted arrays, removing duplicates, longest substring without repeats, moving averages and rate limiting windows.",
  tasks: ["find two numbers that add to a target", "longest substring without repeats", "moving average", "remove duplicates in place"],
  code: {
    py: `def pair_sum(sorted_nums, target):
    i, j = 0, len(sorted_nums) - 1
    while i < j:
        s = sorted_nums[i] + sorted_nums[j]
        if s == target: return i, j
        if s < target: i += 1
        else: j -= 1

def longest_unique(s):
    seen, start, best = {}, 0, 0
    for i, ch in enumerate(s):
        if seen.get(ch, -1) >= start: start = seen[ch] + 1
        seen[ch] = i; best = max(best, i - start + 1)
    return best`,
    js: `function maxWindowSum(a, k) {
  let sum = a.slice(0, k).reduce((x, y) => x + y, 0), best = sum;
  for (let i = k; i < a.length; i++) { sum += a[i] - a[i - k]; best = Math.max(best, sum); }
  return best;
}`,
    java: `int i = 0, j = a.length - 1;
while (i < j) { int s = a[i] + a[j]; if (s == t) break; if (s < t) i++; else j--; }`,
    cpp: `auto it = std::unique(v.begin(), v.end()); v.erase(it, v.end());`,
    go: `for i, j := 0, len(a)-1; i < j; { s := a[i] + a[j]; if s == t { break }; if s < t { i++ } else { j-- } }`,
    rust: `let best = a.windows(k).map(|w| w.iter().sum::<i32>()).max();`
  },
  pit: ["Pair-sum with two pointers needs a sorted array."],
  rel: ["arrays", "big-o", "searching", "rate-limiting"] },

{ id: "greedy-divide", cat: "algo", name: "Greedy, divide & conquer, backtracking", lvl: 3, g: "branch",
  par: { t: "Three ways to solve a maze", d: "Greedy always takes the turn that looks best now. Divide and conquer splits the maze into small mazes. Backtracking walks a path and steps back at dead ends." },
  what: "Algorithm design strategies: greedy (making change, scheduling, Huffman), divide and conquer (merge sort, binary search, quicksort), and backtracking (sudoku, N-queens, permutations, puzzle solvers).",
  tasks: ["solve a sudoku", "generate all permutations", "make change with fewest coins", "split a problem in half"],
  code: {
    py: `def permutations(items):
    if len(items) <= 1: return [items]
    out = []
    for i, x in enumerate(items):
        for rest in permutations(items[:i] + items[i+1:]): out.append([x] + rest)
    return out

def make_change(amount, coins=(25, 10, 5, 1)):   # greedy
    used = []
    for c in coins:
        while amount >= c: amount -= c; used.append(c)
    return used

def solve(board):                                   # backtracking sudoku
    for r in range(9):
        for c in range(9):
            if board[r][c] == 0:
                for v in range(1, 10):
                    if ok(board, r, c, v):
                        board[r][c] = v
                        if solve(board): return True
                        board[r][c] = 0
                return False
    return True`,
    js: `function* perms(a) { if (a.length <= 1) { yield a; return; }
  for (let i = 0; i < a.length; i++) for (const p of perms([...a.slice(0, i), ...a.slice(i + 1)])) yield [a[i], ...p]; }`,
    cpp: `std::sort(v.begin(), v.end());
do { /* use v */ } while (std::next_permutation(v.begin(), v.end()));`,
    rust: `// itertools: v.iter().permutations(v.len())`
  },
  pit: ["Greedy is not always optimal (coins 1, 3, 4 for amount 6).", "Backtracking is exponential: prune early."],
  rel: ["recursion", "dynamic-programming", "sorting"] },

{ id: "math-basics", cat: "algo", name: "Everyday math: modulo, primes, gcd, rounding", lvl: 1, g: "calc",
  par: { t: "A clock face", d: "Modulo is clock arithmetic: 10 o'clock plus 5 hours is 3 o'clock. Many tricks in code (wrapping around, even/odd, every Nth item) are clock problems." },
  what: "Modulo for wrapping and cycles, integer vs float division, rounding modes, gcd/lcm for ratios, prime checks, powers, square roots and safe handling of overflow. These show up in calculators, games, crypto and scheduling.",
  tasks: ["check even or odd", "wrap around an index", "round to 2 decimals", "check if a number is prime", "greatest common divisor"],
  code: {
    py: `import math
7 % 3, -7 % 3          # 1, 2 (Python modulo is never negative for positive n)
7 // 2, 7 / 2          # 3, 3.5
round(2.675, 2)        # 2.67: float surprise
math.gcd(12, 18), math.isqrt(50), pow(2, 10, 1000)
def is_prime(n):
    return n > 1 and all(n % d for d in range(2, math.isqrt(n) + 1))`,
    js: `((-7 % 3) + 3) % 3;    // safe modulo: 2
Math.trunc(7 / 2); Math.round(2.5); Math.hypot(3, 4);
const gcd = (a, b) => b ? gcd(b, a % b) : a;`,
    java: `Math.floorMod(-7, 3);  Math.floorDiv(7, 2);  Math.addExact(a, b); // throws on overflow`,
    cs: `Math.Round(2.5, MidpointRounding.AwayFromZero); // 3 (default is banker's: 2)`,
    cpp: `#include <numeric>
std::gcd(12, 18); std::lcm(4, 6);`,
    go: `a % b   // sign follows a
math.Sqrt(2); math.Round(2.5)`,
    rust: `(-7i32).rem_euclid(3);   // 2
a.checked_add(b);         // None on overflow`
  },
  pit: ["% with negatives differs between languages.", "Integer overflow wraps silently in C/C++/Java/Go."],
  rel: ["operators", "types", "money-decimals", "randomness"] },

{ id: "money-decimals", cat: "algo", name: "Money & decimal precision", lvl: 2, g: "counter",
  par: { t: "Counting coins, not weighing them", d: "Floats measure money like a kitchen scale, close but not exact. Store money as whole cents (count the coins) or use a decimal type built for it." },
  what: "Binary floating point cannot represent 0.1 exactly, so sums drift. Use integer minor units (cents) or decimal types, define a rounding rule, and keep the currency code with every amount.",
  tasks: ["calculate totals without rounding errors", "store prices in a database", "split a bill fairly", "why 0.1 + 0.2 != 0.3"],
  code: {
    py: `from decimal import Decimal, ROUND_HALF_UP
0.1 + 0.2                         # 0.30000000000000004
price = Decimal("19.99")
total = (price * 3).quantize(Decimal("0.01"), ROUND_HALF_UP)
cents = 1999                      # or store integer cents`,
    js: `const cents = Math.round(19.99 * 100);   // 1999
const total = (cents * 3) / 100;
new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(total);`,
    java: `BigDecimal total = new BigDecimal("19.99").multiply(BigDecimal.valueOf(3)).setScale(2, RoundingMode.HALF_UP);`,
    cs: `decimal total = 19.99m * 3;   // decimal is exact base-10`,
    cpp: `long long cents = 1999 * 3;   // integer cents`,
    go: `cents := int64(1999) * 3   // or github.com/shopspring/decimal`,
    rust: `let cents: i64 = 1999 * 3;  // or rust_decimal crate`,
    sql: `price NUMERIC(12, 2) NOT NULL`
  },
  pit: ["Never use float/double columns for money.", "Splitting 10.00 three ways leaves a cent: decide who gets it."],
  rel: ["types", "math-basics", "string-formatting", "transactions"] }
);
