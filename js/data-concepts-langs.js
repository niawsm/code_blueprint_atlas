/* Language superpowers: features that belong to one language (field `lang`).
   Other code tabs show the closest equivalent elsewhere, so you can bridge languages. */
ATLAS.categories.push({ id: "lang", name: "Language superpowers", d: "Features one language is known for, with the closest equivalent in the others." });

ATLAS.concepts.push(
/* ---------------- PYTHON ---------------- */
{ id: "py-comprehensions", cat: "lang", lang: "py", name: "Python comprehensions", lvl: 1, g: "sieve",
  par: { t: "A sorting conveyor with a stamp", d: "Items ride past a gate (the if), the ones that pass get stamped (the expression), and they drop into a new bin. One line describes the whole assembly line." },
  what: "List, dict, set and generator comprehensions build a new collection from an existing one in a single expression: [expr for x in items if test]. They are faster and clearer than an append loop for simple transforms.",
  tasks: ["transform a list in one line", "filter a list", "build a dict from two lists", "flatten a nested list"],
  code: {
    py: `squares = [n * n for n in range(10)]
evens   = [n for n in nums if n % 2 == 0]
by_id   = {u["id"]: u for u in users}
unique  = {w.lower() for w in words}
flat    = [x for row in grid for x in row]
total   = sum(p.price for p in cart)   # generator: no list built`,
    js: `// Closest: map / filter chains
const squares = [...Array(10).keys()].map(n => n * n);
const evens = nums.filter(n => n % 2 === 0);
const byId = Object.fromEntries(users.map(u => [u.id, u]));`,
    cs: `// Closest: LINQ
var evens = nums.Where(n => n % 2 == 0).Select(n => n * n).ToList();`,
    rust: `// Closest: iterator adapters
let evens: Vec<i32> = nums.iter().filter(|n| *n % 2 == 0).map(|n| n * n).collect();`
  },
  pit: ["Nesting more than two for clauses gets unreadable: use a loop.", "Square brackets build the whole list in memory; use parentheses (a generator) for huge data.", "Comprehensions are for building collections, not for side effects like printing."],
  rel: ["higher-order", "iterators-generators", "loops", "cs-linq"] },

{ id: "py-decorators", cat: "lang", lang: "py", name: "Python decorators", lvl: 2, g: "paint",
  par: { t: "Gift wrapping", d: "A decorator wraps a present (your function) in paper that adds something (logging, timing, a login check) without changing what is inside. @wrap is shorthand for func = wrap(func)." },
  what: "A decorator is a function that takes a function and returns a new one, usually calling the original inside. Frameworks use them for routes (@app.get), caching (@lru_cache), access control and timing.",
  tasks: ["time a function", "add logging to every call", "cache function results", "require login on a route", "retry on failure"],
  code: {
    py: `import functools, time

def timed(fn):
    @functools.wraps(fn)          # keep name and docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__} took {time.perf_counter()-start:.3f}s")
    return wrapper

@timed
@functools.lru_cache(maxsize=256)
def fib(n): return n if n < 2 else fib(n-1) + fib(n-2)`,
    js: `// Closest: higher-order wrapper (TS also has @decorators on classes)
const timed = (fn) => (...args) => {
  const t = performance.now();
  try { return fn(...args); } finally { console.log(fn.name, performance.now() - t); }
};
const slowAdd = timed((a, b) => a + b);`,
    java: `// Closest: annotations + a framework (Spring @Cacheable, @Transactional)
@Cacheable("prices")
public Price lookup(String sku) { ... }`,
    cs: `// Closest: attributes read by a framework
[Authorize]
public IActionResult Secret() => View();`
  },
  pit: ["Forgetting functools.wraps hides the real function name in tracebacks.", "Decorators run once at definition time; the wrapper runs on every call.", "Stacked decorators apply bottom-up."],
  rel: ["closures", "higher-order", "caching", "annotations-reflection"] },

{ id: "py-context-managers", cat: "lang", lang: "py", name: "Python with & context managers", lvl: 2, g: "door",
  par: { t: "A self-closing door", d: "You walk in, do your work, and the door shuts and locks behind you no matter how you leave: calmly, running, or carried out on a stretcher (an exception)." },
  what: "The with statement guarantees cleanup: files closed, locks released, transactions committed or rolled back. Write your own with a class (__enter__/__exit__) or @contextmanager.",
  tasks: ["make sure a file closes", "release a lock automatically", "temporarily change a setting", "time a block of code"],
  code: {
    py: `from contextlib import contextmanager
import time

with open("data.txt") as f, lock:
    process(f.read())             # f closed, lock released, even on error

@contextmanager
def stopwatch(label):
    t = time.perf_counter()
    try:
        yield
    finally:
        print(label, time.perf_counter() - t)

with stopwatch("load"):
    load_everything()`,
    java: `// Equivalent: try-with-resources
try (var reader = Files.newBufferedReader(path)) {
    return reader.readLine();
}`,
    cs: `// Equivalent: using
using var file = File.OpenRead(path);`,
    go: `// Equivalent: defer
f, err := os.Open(path)
if err != nil { return err }
defer f.Close()`,
    cpp: `// Equivalent: RAII destructor runs at scope exit
{ std::lock_guard<std::mutex> g(mu); counter++; }`,
    rust: `// Equivalent: Drop runs when the value goes out of scope
{ let _g = mutex.lock().unwrap(); }`
  },
  pit: ["Returning True from __exit__ swallows the exception: rarely what you want.", "A generator context manager must yield exactly once."],
  rel: ["resource-cleanup", "exceptions", "files", "cpp-raii", "go-defer"] },

{ id: "py-dunder", cat: "lang", lang: "py", name: "Python magic (dunder) methods", lvl: 2, g: "gear",
  par: { t: "Universal sockets", d: "Dunder methods are standard-shaped sockets. Fit your object with __len__ and len() plugs in; fit __eq__ and == works; fit __iter__ and for-loops can drive it." },
  what: "Methods named __like_this__ let your classes work with built-in syntax: printing (__repr__), comparison (__eq__, __lt__), arithmetic (__add__), containers (__len__, __getitem__, __contains__) and iteration (__iter__).",
  tasks: ["print an object nicely", "compare two objects", "make my class work with len()", "add two vectors with +", "make my object iterable"],
  code: {
    py: `class Vec:
    def __init__(self, x, y): self.x, self.y = x, y
    def __repr__(self): return f"Vec({self.x}, {self.y})"
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)
    def __add__(self, o): return Vec(self.x + o.x, self.y + o.y)
    def __abs__(self): return (self.x**2 + self.y**2) ** 0.5
    def __iter__(self): yield self.x; yield self.y

v = Vec(1, 2) + Vec(3, 4)   # Vec(4, 6)
x, y = v                    # unpacking via __iter__`,
    cpp: `// Equivalent: operator overloading
Vec operator+(const Vec& a, const Vec& b) { return {a.x + b.x, a.y + b.y}; }`,
    rust: `// Equivalent: traits (Add, Display, PartialEq)
impl std::ops::Add for Vec2 { type Output = Vec2;
  fn add(self, o: Vec2) -> Vec2 { Vec2 { x: self.x + o.x, y: self.y + o.y } } }`,
    java: `// Closest: override toString / equals / hashCode
@Override public String toString() { return "Vec(" + x + ", " + y + ")"; }`
  },
  pit: ["Defining __eq__ without __hash__ makes objects unhashable.", "__repr__ is for developers, __str__ for users."],
  rel: ["operator-overloading", "classes", "py-dataclasses", "iterators-generators"] },

{ id: "py-dataclasses", cat: "lang", lang: "py", name: "Python dataclasses & type hints", lvl: 1, g: "tag",
  par: { t: "A labelled form", d: "A dataclass is a pre-printed form with named, typed boxes. You list the fields once and Python prints the constructor, the display and the equality check for you." },
  what: "@dataclass generates __init__, __repr__ and __eq__ from annotated fields. Type hints (x: int, list[str], str | None) are not enforced at run time but power editors and checkers such as mypy and pyright.",
  tasks: ["make a simple record class", "add type hints", "make an immutable object", "check types before running"],
  code: {
    py: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class Point:
    x: float
    y: float = 0.0

@dataclass
class Order:
    id: int
    items: list[str] = field(default_factory=list)
    note: str | None = None

def total(orders: list[Order]) -> int:
    return sum(len(o.items) for o in orders)`,
    java: `// Equivalent: records
record Point(double x, double y) {}`,
    cs: `// Equivalent: records
public record Point(double X, double Y);`,
    rust: `#[derive(Debug, Clone, PartialEq)]
struct Point { x: f64, y: f64 }`
  },
  pit: ["Never use a mutable default like items: list = []: use default_factory.", "Hints do nothing at run time; use pydantic if you need validation."],
  rel: ["structs", "types", "immutability", "py-dunder"] },

{ id: "py-venv", cat: "lang", lang: "py", name: "Python virtual environments & pip", lvl: 1, g: "toolbox",
  par: { t: "A separate toolbox per job", d: "Each project gets its own toolbox, so upgrading a hammer for one job never breaks another job that needed the old hammer." },
  what: "A venv is a private folder of packages for one project. pip installs into it; requirements.txt or pyproject.toml records exact versions so others can rebuild the same box.",
  tasks: ["install a package", "isolate project dependencies", "share my dependencies", "fix 'module not found'"],
  code: {
    bash: `python -m venv .venv
source .venv/bin/activate        # Windows: .venv\\Scripts\\activate
pip install requests
pip freeze > requirements.txt
pip install -r requirements.txt  # on another machine`,
    py: `# pyproject.toml (modern)
# [project]
# name = "myapp"
# dependencies = ["requests>=2.32", "rich"]
import requests  # works once installed in the active venv`
  },
  pit: ["Commit requirements.txt, not the .venv folder.", "Installing with the system pip can break OS tools.", "Check 'which python' when imports fail: the wrong interpreter is the usual cause."],
  rel: ["packages", "supply-chain", "modules"] },

/* ---------------- JAVASCRIPT ---------------- */
{ id: "js-this", cat: "lang", lang: "js", name: "JavaScript this & arrow functions", lvl: 2, g: "mark",
  par: { t: "The word 'here'", d: "'this' means 'here', and here depends on who is speaking. A regular function asks 'who called me?'. An arrow function remembers where it was written, like a note that says 'this house'." },
  what: "In a regular function, this is set by how it is called (obj.method() makes this obj). Arrow functions have no own this; they use the surrounding one. Detached methods lose their this, which is why callbacks often use arrows or .bind.",
  tasks: ["fix 'this is undefined'", "use a method as a callback", "bind a function to an object"],
  code: {
    js: `class Timer {
  count = 0;
  start() {
    setInterval(() => this.count++, 1000);   // arrow: this = the Timer
    // setInterval(function () { this.count++ }) // wrong: this is undefined
  }
}
const t = new Timer();
const s = t.start;          // detached
s.call(t);                  // set this explicitly
button.addEventListener("click", t.start.bind(t));`,
    py: `# Python passes the object explicitly as self, so there is no ambiguity
class Timer:
    def start(self): self.count += 1`
  },
  pit: ["Do not use arrow functions as object methods if you need this to be the object.", "Class fields with arrows (handle = () => {}) are bound per instance."],
  rel: ["closures", "classes", "events", "js-prototypes"] },

{ id: "js-prototypes", cat: "lang", lang: "js", name: "JavaScript prototypes", lvl: 3, g: "layers",
  par: { t: "Asking your parents", d: "If an object does not know an answer, it asks its prototype, which asks its own prototype, all the way up the family tree. class syntax is a friendly sign over this same family tree." },
  what: "Every object links to a prototype. Property lookups walk the chain. Classes, extends and methods are built on prototypes; understanding the chain explains inheritance, instanceof and why adding to built-in prototypes is dangerous.",
  tasks: ["understand class inheritance in JS", "share a method between objects", "check an object's type"],
  code: {
    js: `const animal = { speak() { return this.name + " makes a sound"; } };
const dog = Object.create(animal);
dog.name = "Rex";
dog.speak();                          // found on the prototype
Object.getPrototypeOf(dog) === animal; // true

class Cat { meow() {} }
Object.getPrototypeOf(new Cat()) === Cat.prototype; // true`
  },
  pit: ["Never modify Array.prototype or Object.prototype in shared code.", "Use Object.hasOwn(obj, key) to ignore inherited properties."],
  rel: ["inheritance", "classes", "js-this"] },

{ id: "js-destructuring", cat: "lang", lang: "js", name: "Destructuring, spread & optional chaining", lvl: 1, g: "box",
  par: { t: "Unpacking a delivery", d: "Destructuring opens the box and puts each item straight onto its own shelf. Spread empties one box into another. ?. peeks inside only if the box actually arrived." },
  what: "Destructuring pulls values out of arrays and objects by position or name. Spread (...) copies or merges. Optional chaining (a?.b) stops at null, and ?? gives a default only for null or undefined.",
  tasks: ["get several fields from an object", "copy and change an object", "merge arrays", "read a deep property safely", "default value for missing data"],
  code: {
    js: `const { name, address: { city } = {}, ...rest } = user;
const [first, , third] = list;
const updated = { ...user, name: "Ada" };    // shallow copy + change
const all = [...a, ...b];
const zip = user?.address?.zip ?? "unknown";
function draw({ x = 0, y = 0, color = "red" } = {}) {}`,
    py: `name, *rest = items                 # unpacking
updated = {**user, "name": "Ada"}    # merge dicts
zip_ = (user.get("address") or {}).get("zip", "unknown")`,
    rust: `let Point { x, y } = p;            // pattern destructuring
let (a, b) = pair;`,
    cs: `var (x, y) = point;                 // deconstruction
var zip = user?.Address?.Zip ?? "unknown";`
  },
  pit: ["Spread copies only one level: nested objects are still shared.", "|| treats 0 and \"\" as missing; ?? does not."],
  rel: ["hash-maps", "null-safety", "immutability"] },

{ id: "js-modules", cat: "lang", lang: "js", name: "ES modules vs CommonJS", lvl: 2, g: "toolbox",
  par: { t: "Two kinds of plug", d: "Node grew up with one plug shape (require) and the web standardised another (import). Most tools now accept the new plug, but old sockets still exist, so adapters are common." },
  what: "ES modules use import/export, load asynchronously and are what browsers understand. CommonJS uses require/module.exports and is the older Node default. Set \"type\": \"module\" in package.json to make .js files ES modules.",
  tasks: ["import a function from another file", "fix 'cannot use import outside a module'", "export several things"],
  code: {
    js: `// math.js (ESM)
export const add = (a, b) => a + b;
export default function mul(a, b) { return a * b; }

// app.js
import mul, { add } from "./math.js";
const { readFile } = await import("node:fs/promises"); // dynamic import

// CommonJS equivalent
// const { add } = require("./math"); module.exports = { add };`,
    html: `<script type="module" src="app.js"></script>`
  },
  pit: ["Browsers need the .js extension in import paths.", "Mixing require and import in one package causes confusing errors: pick one."],
  rel: ["modules", "packages"] },

{ id: "js-equality", cat: "lang", lang: "js", name: "JavaScript equality & coercion", lvl: 1, g: "ruler",
  par: { t: "A lenient vs strict ticket inspector", d: "== is a lenient inspector who converts your ticket to whatever format it likes before checking. === checks type and value exactly. Always hire the strict one." },
  what: "== converts types before comparing (\"5\" == 5 is true, null == undefined is true). === never converts. Truthy/falsy rules: false, 0, \"\", null, undefined and NaN are falsy; everything else, including [] and {}, is truthy.",
  tasks: ["compare values safely", "check for null or undefined", "check if a value is NaN"],
  code: {
    js: `"5" == 5;          // true  (coerced)
"5" === 5;         // false
[] == false;       // true  (surprise)
NaN === NaN;       // false: use Number.isNaN(x)
Object.is(-0, 0);  // false
if (value == null) {}   // the one accepted use of ==: null or undefined`
  },
  pit: ["Objects and arrays compare by reference: [1] === [1] is false.", "Use a library or JSON comparison for deep equality."],
  rel: ["operators", "type-conversion", "js-typescript"] },

{ id: "js-typescript", cat: "lang", lang: "js", name: "TypeScript", lvl: 2, g: "ruler",
  par: { t: "A spell-checker for code", d: "TypeScript underlines mistakes before you hit send. The final letter (JavaScript) is the same; you just catch typos like 'passing a string where a number goes' while typing." },
  what: "TypeScript adds static types to JavaScript and compiles away to plain JS. Interfaces, unions, generics and strict null checks catch whole classes of bugs. Most large JS projects use it.",
  tasks: ["add types to JavaScript", "describe the shape of an API response", "catch undefined errors early"],
  code: {
    js: `// user.ts
interface User { id: number; name: string; email?: string }
type Status = "active" | "banned";

function greet(u: User): string {
  return "Hi " + u.name.toUpperCase();
}
function first<T>(xs: T[]): T | undefined { return xs[0]; }

const res = await fetch("/api/user");
const user = (await res.json()) as User;  // a claim, not a check: validate!`
  },
  pit: ["Types vanish at run time: validate external data (zod, valibot).", "any switches checking off; prefer unknown."],
  rel: ["types", "generics", "interfaces", "validation"] },

/* ---------------- JAVA ---------------- */
{ id: "java-streams", cat: "lang", lang: "java", name: "Java Streams API", lvl: 2, g: "pipe",
  par: { t: "A factory pipeline", d: "Raw items enter a pipe, pass through stations (filter, map, sort) and come out packaged (collect). Nothing moves until someone at the end asks for the product." },
  what: "Streams process collections declaratively: filter, map, sorted, distinct, then a terminal operation like collect, count, sum or forEach. They are lazy, and parallel() can split work across cores.",
  tasks: ["filter a list in Java", "group items by a key", "sum a field", "convert a list to a map"],
  code: {
    java: `import java.util.stream.*;

List<String> names = users.stream()
    .filter(u -> u.age() >= 18)
    .map(User::name)
    .sorted()
    .toList();

Map<String, Long> byCity = users.stream()
    .collect(Collectors.groupingBy(User::city, Collectors.counting()));

int total = orders.stream().mapToInt(Order::qty).sum();`,
    py: `names = sorted(u.name for u in users if u.age >= 18)`,
    cs: `var names = users.Where(u => u.Age >= 18).Select(u => u.Name).OrderBy(n => n).ToList();`
  },
  pit: ["A stream can be consumed only once.", "Avoid side effects inside map/filter.", "parallel() helps only for big, CPU-heavy work."],
  rel: ["higher-order", "cs-linq", "py-comprehensions"] },

{ id: "java-checked", cat: "lang", lang: "java", name: "Java checked exceptions", lvl: 2, g: "shield",
  par: { t: "A hazard label on the box", d: "A method that might fail in a known way must say so on its label (throws IOException), and anyone who opens it must either handle the hazard or pass the label on." },
  what: "Checked exceptions (IOException, SQLException) must be caught or declared with throws. Unchecked ones (RuntimeException subclasses) need not be. The compiler forces you to think about expected failures.",
  tasks: ["fix 'unreported exception'", "declare that a method can fail", "wrap a checked exception"],
  code: {
    java: `String read(Path p) throws IOException {
    return Files.readString(p);
}

try {
    var text = read(Path.of("a.txt"));
} catch (NoSuchFileException e) {
    System.out.println("missing");
} catch (IOException e) {
    throw new UncheckedIOException(e);   // wrap in lambdas/streams
}`
  },
  pit: ["Do not catch Exception and ignore it.", "Lambdas cannot throw checked exceptions: wrap them."],
  rel: ["exceptions", "custom-errors", "rust-result", "go-errors"] },

{ id: "java-jvm", cat: "lang", lang: "java", name: "The JVM, records & Maven/Gradle", lvl: 2, g: "chip",
  par: { t: "A universal adapter", d: "Java compiles to bytecode for an imaginary machine, the JVM. Every real computer runs a JVM, so the same .jar plugs in everywhere." },
  what: "javac turns .java into .class bytecode; the JVM runs and JIT-compiles it. Maven or Gradle fetch dependencies and build .jar files. Modern Java adds records, var, switch expressions and virtual threads.",
  tasks: ["build a Java project", "add a dependency", "make a data class in Java", "run a jar"],
  code: {
    java: `record Point(int x, int y) {}          // immutable data class
var p = new Point(1, 2);
String kind = switch (p.x()) {
    case 0 -> "origin";
    default -> "other";
};
// Virtual threads (Java 21)
try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    ex.submit(() -> fetch(url));
}`,
    bash: `mvn package && java -jar target/app.jar
gradle build`
  },
  pit: ["Mismatched JDK versions between build and run cause UnsupportedClassVersionError."],
  rel: ["compile-run", "packages", "threads"] },

/* ---------------- C# ---------------- */
{ id: "cs-linq", cat: "lang", lang: "cs", name: "C# LINQ", lvl: 2, g: "sieve",
  par: { t: "Asking a librarian", d: "LINQ lets you ask any collection, or a database, the same kind of question: 'books by Ada, newest first'. The librarian works out how to fetch them." },
  what: "Language Integrated Query adds Where, Select, OrderBy, GroupBy, Join, Any, Sum and more to every IEnumerable. With Entity Framework the same query becomes SQL.",
  tasks: ["filter and sort a list in C#", "group by a key", "query a database with C#"],
  code: {
    cs: `var adults = people
    .Where(p => p.Age >= 18)
    .OrderBy(p => p.Name)
    .Select(p => new { p.Name, p.City })
    .ToList();

var counts = people.GroupBy(p => p.City)
    .ToDictionary(g => g.Key, g => g.Count());

// Query syntax
var q = from p in people where p.Age > 30 select p.Name;`,
    java: `// Equivalent: Streams
people.stream().filter(p -> p.age() >= 18).map(Person::name).toList();`
  },
  pit: ["Queries are lazy: calling ToList twice runs them twice.", "With EF, a method it cannot translate runs in memory or throws."],
  rel: ["java-streams", "orm", "higher-order"] },

{ id: "cs-delegates", cat: "lang", lang: "cs", name: "C# delegates, events & properties", lvl: 2, g: "bell",
  par: { t: "A doorbell wiring diagram", d: "A delegate is the wire type, an event is the doorbell button, and subscribers are bells wired to it. Properties are reception desks that check visitors before letting them touch a field." },
  what: "Delegates are typed function references (Action, Func). Events expose a delegate that others can subscribe to with += but only the owner can raise. Properties wrap fields with get/set logic.",
  tasks: ["raise an event in C#", "pass a function as a parameter", "validate when a property is set"],
  code: {
    cs: `public class Thermostat {
    public event Action<double>? TooHot;
    private double _temp;
    public double Temp {
        get => _temp;
        set {
            if (value < -50) throw new ArgumentOutOfRangeException();
            _temp = value;
            if (value > 30) TooHot?.Invoke(value);
        }
    }
}
var t = new Thermostat();
t.TooHot += v => Console.WriteLine($"Hot: {v}");
Func<int, int> square = x => x * x;`
  },
  pit: ["Unsubscribe (-=) from long-lived publishers or you leak memory.", "Always raise with ?.Invoke in case nobody subscribed."],
  rel: ["events", "observer", "encapsulation"] },

{ id: "cs-nullable", cat: "lang", lang: "cs", name: "C# records, nullable & pattern matching", lvl: 2, g: "fork",
  par: { t: "A customs form with 'may be empty' boxes", d: "Nullable reference types mark which boxes may be empty (string?), and the compiler checks you looked before using them." },
  what: "With <Nullable>enable</Nullable>, string means never null and string? means maybe. Records give value equality. Switch expressions and patterns test shape and values in one go.",
  tasks: ["avoid NullReferenceException", "match on type and value", "immutable data in C#"],
  code: {
    cs: `public record Shape;
public record Circle(double R) : Shape;
public record Rect(double W, double H) : Shape;

double Area(Shape s) => s switch {
    Circle { R: > 0 } c => Math.PI * c.R * c.R,
    Rect(var w, var h)  => w * h,
    _ => 0
};

string? nick = user.Nickname;
Console.WriteLine(nick ?? "anonymous");`
  },
  pit: ["! (null-forgiving) silences the compiler but not the crash."],
  rel: ["pattern-matching", "null-safety", "immutability"] },

{ id: "cs-dotnet", cat: "lang", lang: "cs", name: ".NET projects & NuGet", lvl: 1, g: "toolbox",
  par: { t: "A kit with an instruction sheet", d: "The .csproj file is the instruction sheet listing every part; dotnet restore fetches them from the NuGet warehouse." },
  what: "The dotnet CLI creates, builds, tests and publishes projects. NuGet is the package registry. Templates exist for console apps, web APIs, Blazor, WPF/WinForms and MAUI.",
  tasks: ["create a C# project", "add a NuGet package", "publish a single exe"],
  code: {
    bash: `dotnet new console -n MyApp
dotnet add package Newtonsoft.Json
dotnet run
dotnet publish -c Release -r win-x64 --self-contained -p:PublishSingleFile=true`
  },
  pit: ["Target framework mismatches cause restore errors: check <TargetFramework>."],
  rel: ["packages", "compile-run", "deploy"] },

/* ---------------- C++ ---------------- */
{ id: "cpp-pointers", cat: "lang", lang: "cpp", name: "C++ pointers & references", lvl: 2, g: "map",
  par: { t: "A street address", d: "A pointer is a written-down address of a house. You can visit it (*p), change which house it names, or have it name nothing (nullptr). A reference is a permanent nickname for one house." },
  what: "Pointers store memory addresses; references are aliases that must bind once and cannot be null. Pass by const reference to avoid copies; use pointers when 'nothing' is valid or when re-pointing.",
  tasks: ["change a variable inside a function", "avoid copying a big object", "understand * and &"],
  code: {
    cpp: `void bump(int& n) { n++; }               // reference: edits caller's int
void show(const std::string& s) {}      // no copy, read-only
int x = 5;
int* p = &x;      // address of x
*p = 7;           // x is now 7
int* none = nullptr;
if (none) { /* never runs */ }
int arr[3] = {1, 2, 3};
int* q = arr; q++;  // pointer arithmetic: now arr[1]`,
    go: `func bump(n *int) { *n++ }  // Go has pointers but no arithmetic`,
    rust: `fn bump(n: &mut i32) { *n += 1; }   // borrow checker keeps it safe`,
    cs: `void Bump(ref int n) { n++; }`
  },
  pit: ["Dereferencing nullptr or a dangling pointer is undefined behavior.", "Never return a pointer or reference to a local variable.", "Prefer references and smart pointers over raw new/delete."],
  rel: ["memory-model", "cpp-raii", "rust-borrowing", "parameters"] },

{ id: "cpp-raii", cat: "lang", lang: "cpp", name: "C++ RAII & smart pointers", lvl: 2, g: "key",
  par: { t: "A hotel key card", d: "Checking in gives you a key card; checking out (leaving scope) automatically returns it. unique_ptr is a single key card; shared_ptr counts how many guests share the room and frees it when the last leaves." },
  what: "Resource Acquisition Is Initialization: tie every resource to an object whose destructor frees it. unique_ptr (sole owner), shared_ptr (reference counted) and weak_ptr (observer) replace manual delete.",
  tasks: ["avoid memory leaks in C++", "own heap memory safely", "share an object between owners"],
  code: {
    cpp: `#include <memory>
struct Engine { ~Engine() { /* cleanup */ } };

auto e = std::make_unique<Engine>();        // freed at scope end
auto shared = std::make_shared<Engine>();
auto copy = shared;                         // count = 2
std::weak_ptr<Engine> watch = shared;
if (auto s = watch.lock()) { /* still alive */ }

void take(std::unique_ptr<Engine> e);       // transfers ownership
take(std::move(e));`
  },
  pit: ["Cycles of shared_ptr never free: break them with weak_ptr.", "Do not mix raw delete with smart pointers."],
  rel: ["ownership", "resource-cleanup", "cpp-pointers", "cpp-move"] },

{ id: "cpp-templates", cat: "lang", lang: "cpp", name: "C++ templates & the STL", lvl: 3, g: "blueprint",
  par: { t: "A cookie cutter for code", d: "A template is a cutter shape; the compiler presses out a separate cookie for each type you use it with. The STL is a full bakery of ready-made shapes." },
  what: "Templates generate code per type at compile time. The Standard Template Library provides containers (vector, map, unordered_map, set, deque), algorithms (sort, find_if, accumulate) and iterators. C++20 concepts constrain templates.",
  tasks: ["write a generic function in C++", "use a dynamic array in C++", "sort with a custom rule"],
  code: {
    cpp: `#include <vector>
#include <algorithm>
#include <unordered_map>
#include <concepts>

template <typename T> requires std::totally_ordered<T>
T biggest(const std::vector<T>& v) { return *std::max_element(v.begin(), v.end()); }

std::vector<int> v{5, 2, 9};
std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
std::unordered_map<std::string, int> counts;
counts["apple"]++;`
  },
  pit: ["Template errors can be pages long: read the first line.", "Iterators are invalidated when a vector reallocates."],
  rel: ["generics", "arrays", "hash-maps", "sorting"] },

{ id: "cpp-move", cat: "lang", lang: "cpp", name: "C++ move semantics", lvl: 3, g: "truck",
  par: { t: "Moving house vs photocopying it", d: "Copying a house builds a duplicate. Moving hands over the keys and leaves the old address empty: much cheaper for big things." },
  what: "Rvalue references (T&&) let objects steal resources from temporaries instead of copying. std::move casts to an rvalue. Rule of zero: let members manage themselves; rule of five when you write a destructor.",
  tasks: ["avoid copying large objects", "return big vectors efficiently", "understand std::move"],
  code: {
    cpp: `std::vector<std::string> build() {
    std::vector<std::string> out(1'000'000);
    return out;                 // moved (or elided), not copied
}
std::string a = "big text";
std::string b = std::move(a);   // a is now valid but unspecified (empty)
names.push_back(std::move(b));`,
    rust: `let a = String::from("big"); let b = a;  // moves by default; a unusable`
  },
  pit: ["Do not use an object after moving from it except to reassign or destroy."],
  rel: ["ownership", "cpp-raii", "rust-borrowing"] },

{ id: "cpp-headers", cat: "lang", lang: "cpp", name: "C/C++ headers, compiling & CMake", lvl: 2, g: "layers",
  par: { t: "Menu vs kitchen", d: "A header (.h) is the menu that tells others what dishes exist. The .cpp file is the kitchen that cooks them. The linker matches orders to kitchens." },
  what: "Declarations go in headers, definitions in source files. The compiler turns each .cpp into an object file; the linker joins them. CMake generates build files; vcpkg or Conan fetch libraries.",
  tasks: ["split C++ into files", "fix 'undefined reference'", "build with CMake"],
  code: {
    cpp: `// math.h
#pragma once
int add(int a, int b);

// math.cpp
#include "math.h"
int add(int a, int b) { return a + b; }`,
    bash: `g++ -std=c++20 -Wall -O2 main.cpp math.cpp -o app
# CMakeLists.txt: add_executable(app main.cpp math.cpp)
cmake -B build && cmake --build build`
  },
  pit: ["'undefined reference' means declared but not linked.", "Without include guards or #pragma once, headers get defined twice."],
  rel: ["compile-run", "modules"] },

{ id: "cpp-ub", cat: "lang", lang: "cpp", name: "Undefined behavior & sanitizers", lvl: 3, g: "bug",
  par: { t: "Walking off the map", d: "Undefined behavior is walking where the map says 'here be dragons'. Anything may happen, including seeming fine until the day it is not." },
  what: "Out-of-bounds access, use after free, signed overflow, data races and uninitialized reads have no defined meaning in C/C++. Sanitizers (-fsanitize=address,undefined) and valgrind find them at run time.",
  tasks: ["find a memory corruption bug", "catch buffer overflows", "debug a random crash"],
  code: {
    cpp: `int a[3];
a[3] = 1;               // UB: out of bounds
int* p = new int(5); delete p;
*p = 6;                 // UB: use after free
int x;                  // uninitialized
std::vector<int> v(3);
v.at(3);                // throws std::out_of_range instead of UB`,
    bash: `g++ -g -fsanitize=address,undefined main.cpp && ./a.out`
  },
  pit: ["The optimizer assumes UB never happens and may delete your checks.", "Buffer overflows are the root of many security exploits."],
  rel: ["memory-model", "debugging", "security-mindset"] },

/* ---------------- GO ---------------- */
{ id: "go-goroutines", cat: "lang", lang: "go", name: "Go goroutines & select", lvl: 2, g: "team",
  par: { t: "Hiring temps by the hundred", d: "Starting a goroutine is as cheap as hiring a temp for one errand. Channels are their walkie-talkies, and select listens to several radios at once." },
  what: "go f() runs f concurrently on a lightweight thread managed by the Go runtime. sync.WaitGroup waits for a group; select waits on multiple channel operations, often with a timeout via context or time.After.",
  tasks: ["run tasks in parallel in Go", "wait for many goroutines", "add a timeout"],
  code: {
    go: `var wg sync.WaitGroup
results := make(chan string, len(urls))
for _, u := range urls {
    wg.Add(1)
    go func(u string) {
        defer wg.Done()
        results <- fetch(u)
    }(u)
}
wg.Wait(); close(results)

select {
case r := <-results:
    fmt.Println(r)
case <-time.After(2 * time.Second):
    fmt.Println("timeout")
}`
  },
  pit: ["A goroutine blocked forever on a channel is a leak.", "Run tests with -race to catch data races."],
  rel: ["channels", "threads", "race-conditions", "cancellation"] },

{ id: "go-defer", cat: "lang", lang: "go", name: "Go defer, panic & recover", lvl: 2, g: "door",
  par: { t: "A to-do list for leaving", d: "defer writes a note on the exit door: 'turn off lights'. Whatever way you leave the function, the notes run, last written first." },
  what: "defer schedules a call for when the function returns, in LIFO order. panic aborts the normal flow; recover inside a deferred function catches it. Errors are normal values; panic is for programmer bugs.",
  tasks: ["close a file in Go", "unlock a mutex reliably", "stop a crash from killing a server"],
  code: {
    go: `func copyFile(src, dst string) error {
    in, err := os.Open(src)
    if err != nil { return err }
    defer in.Close()
    out, err := os.Create(dst)
    if err != nil { return err }
    defer out.Close()
    _, err = io.Copy(out, in)
    return err
}

func safe(h http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        defer func() {
            if v := recover(); v != nil { http.Error(w, "oops", 500) }
        }()
        h(w, r)
    }
}`
  },
  pit: ["Deferred args are evaluated immediately.", "defer in a long loop piles up until the function ends."],
  rel: ["resource-cleanup", "exceptions", "py-context-managers"] },

{ id: "go-errors", cat: "lang", lang: "go", name: "Go errors as values", lvl: 1, g: "mark",
  par: { t: "A receipt with a status line", d: "Every Go function that can fail hands back the goods plus a receipt. You read the receipt (if err != nil) before using the goods." },
  what: "Functions return (value, error). Wrap context with fmt.Errorf(\"...: %w\", err), test with errors.Is and errors.As, and define sentinel or custom error types.",
  tasks: ["handle errors in Go", "add context to an error", "check for a specific error"],
  code: {
    go: `var ErrNotFound = errors.New("not found")

func find(id int) (User, error) {
    u, ok := db[id]
    if !ok { return User{}, fmt.Errorf("find %d: %w", id, ErrNotFound) }
    return u, nil
}

u, err := find(7)
if errors.Is(err, ErrNotFound) {
    fmt.Println("no such user")
} else if err != nil {
    log.Fatal(err)
}`,
    rust: `// Equivalent: Result<T, E> and ?`
  },
  pit: ["Ignoring err with _ hides failures.", "Wrap with %w, not %v, or errors.Is cannot see through."],
  rel: ["exceptions", "rust-result", "custom-errors"] },

{ id: "go-slices", cat: "lang", lang: "go", name: "Go slices, maps & structs", lvl: 1, g: "shelf",
  par: { t: "A window onto a shelf", d: "A slice is a window onto part of a shelf (the underlying array). Two windows can look at the same shelf, so moving a book through one moves it in the other." },
  what: "Slices are growable views over arrays with len and cap; append may reallocate. Maps are hash tables. Structs group fields, and methods attach with receivers. Struct embedding reuses fields and methods.",
  tasks: ["dynamic list in Go", "count words in Go", "attach a method to a struct"],
  code: {
    go: `nums := []int{1, 2, 3}
nums = append(nums, 4)
part := nums[1:3]          // shares memory with nums

counts := map[string]int{}
for _, w := range strings.Fields(text) { counts[w]++ }
if n, ok := counts["go"]; ok { fmt.Println(n) }

type Animal struct{ Name string }
func (a Animal) Hello() string { return "hi " + a.Name }
type Dog struct {
    Animal                  // embedding
    Breed string
}
Dog{Animal{"Rex"}, "lab"}.Hello()`
  },
  pit: ["Writing to a nil map panics: make it first.", "Map iteration order is random.", "Use a pointer receiver to modify the struct."],
  rel: ["arrays", "hash-maps", "structs", "composition"] },

{ id: "go-interfaces", cat: "lang", lang: "go", name: "Go implicit interfaces", lvl: 2, g: "door",
  par: { t: "If it fits the socket, it is a plug", d: "Go never asks for a certificate. Any type with a Read method fits the Reader socket, even one written before the socket existed." },
  what: "A type satisfies an interface automatically by having its methods. Small interfaces (io.Reader, io.Writer, fmt.Stringer, error) compose into a huge ecosystem. Accept interfaces, return structs.",
  tasks: ["write code that accepts any reader", "mock a dependency in Go"],
  code: {
    go: `type Shape interface { Area() float64 }
type Circle struct{ R float64 }
func (c Circle) Area() float64 { return math.Pi * c.R * c.R }

func total(shapes ...Shape) (t float64) {
    for _, s := range shapes { t += s.Area() }
    return
}
// Any io.Reader works: files, network, strings, gzip
func countLines(r io.Reader) int { /* ... */ return 0 }`
  },
  pit: ["An interface holding a nil pointer is not nil.", "Do not define interfaces before you have two users."],
  rel: ["interfaces", "dependency-injection", "rust-traits"] },

{ id: "go-modules", cat: "lang", lang: "go", name: "Go modules & tooling", lvl: 1, g: "toolbox",
  par: { t: "One toolbelt included", d: "Go ships with its formatter, tester, profiler and package manager in the same belt, so every Go project looks and builds the same." },
  what: "go mod init creates go.mod; go get adds dependencies; go build produces a single static binary. gofmt, go vet, go test and pprof are built in. Cross-compile with GOOS and GOARCH.",
  tasks: ["start a Go project", "build for another OS", "format Go code"],
  code: {
    bash: `go mod init example.com/app
go get github.com/gorilla/websocket
go fmt ./... && go vet ./... && go test ./...
GOOS=windows GOARCH=amd64 go build -o app.exe`
  },
  pit: ["Unused imports and variables are compile errors."],
  rel: ["packages", "compile-run", "unit-tests"] },

/* ---------------- RUST ---------------- */
{ id: "rust-borrowing", cat: "lang", lang: "rust", name: "Rust borrowing & lifetimes", lvl: 3, g: "book",
  par: { t: "A library book", d: "One person owns the book. Many may read it at once (&), or exactly one may write in it (&mut), never both. Lifetimes are due dates proving nobody keeps a borrowed book after the library closes." },
  what: "The borrow checker enforces at compile time: either many shared references or one mutable reference, and no reference outlives its owner. This removes data races and dangling pointers without a garbage collector.",
  tasks: ["fix 'borrowed value does not live long enough'", "fix 'cannot borrow as mutable'", "return a reference from a function"],
  code: {
    rust: `fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

let mut v = vec![1, 2, 3];
let first = &v[0];
// v.push(4);          // error: v borrowed immutably by first
println!("{first}");
v.push(4);             // fine: first no longer used

fn add_one(xs: &mut Vec<i32>) { for x in xs.iter_mut() { *x += 1; } }`
  },
  pit: ["Fighting the checker? Clone, restructure, or use indices instead of references.", "Struct fields holding references need lifetime parameters: prefer owned data at first."],
  rel: ["ownership", "cpp-pointers", "race-conditions"] },

{ id: "rust-result", cat: "lang", lang: "rust", name: "Rust Result, Option & ?", lvl: 2, g: "mark",
  par: { t: "A parcel that might be empty", d: "Option is a parcel that may contain something or nothing. Result is a parcel holding either the goods or a note explaining what went wrong. You must open it before using it; ? passes a bad parcel back to sender." },
  what: "Rust has no null and no exceptions for expected failures. Option<T> is Some or None; Result<T, E> is Ok or Err. The ? operator returns early on Err. anyhow and thiserror make error types easy.",
  tasks: ["handle errors in Rust", "propagate an error", "deal with a missing value"],
  code: {
    rust: `use std::fs;
use std::num::ParseIntError;

fn read_port(path: &str) -> Result<u16, Box<dyn std::error::Error>> {
    let text = fs::read_to_string(path)?;   // early return on error
    let port: u16 = text.trim().parse()?;
    Ok(port)
}

let name: Option<&str> = args.get(1).map(|s| s.as_str());
let name = name.unwrap_or("guest");
match read_port("port.txt") {
    Ok(p) => println!("port {p}"),
    Err(e) => eprintln!("error: {e}"),
}`
  },
  pit: [".unwrap() panics on Err/None: fine in prototypes, not in production.", "Use expect(\"why\") to document assumptions."],
  rel: ["exceptions", "null-safety", "go-errors", "pattern-matching"] },

{ id: "rust-traits", cat: "lang", lang: "rust", name: "Rust traits & generics", lvl: 2, g: "tag",
  par: { t: "Skill badges", d: "A trait is a badge like 'can swim'. Any type that earns it (impl) can go wherever swimmers are needed, and generics say 'any type wearing this badge'." },
  what: "Traits define shared behavior; impl Trait for Type adds it. Generics with trait bounds give zero-cost polymorphism; dyn Trait gives run-time polymorphism. derive auto-implements common traits.",
  tasks: ["shared behavior across types in Rust", "write a generic function", "print a custom struct"],
  code: {
    rust: `use std::fmt;
trait Shape { fn area(&self) -> f64; }

struct Circle { r: f64 }
impl Shape for Circle { fn area(&self) -> f64 { 3.14159 * self.r * self.r } }
impl fmt::Display for Circle {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result { write!(f, "Circle({})", self.r) }
}

fn total<T: Shape>(items: &[T]) -> f64 { items.iter().map(|s| s.area()).sum() }
let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Circle { r: 1.0 })];`
  },
  pit: ["You can only implement a trait if you own the trait or the type (orphan rule)."],
  rel: ["interfaces", "generics", "go-interfaces"] },

{ id: "rust-enums-match", cat: "lang", lang: "rust", name: "Rust enums & match", lvl: 2, g: "fork",
  par: { t: "A railway switchyard", d: "An enum lists every track a train could be on; match is the switchyard that must send every possible train somewhere. Forget a track and the compiler stops you." },
  what: "Rust enums can carry data in each variant. match must be exhaustive, so adding a variant shows every place to update. if let and let-else handle a single case.",
  tasks: ["model states in Rust", "handle every case", "parse commands into an enum"],
  code: {
    rust: `enum Msg {
    Quit,
    Move { x: i32, y: i32 },
    Write(String),
}

fn handle(m: Msg) {
    match m {
        Msg::Quit => println!("bye"),
        Msg::Move { x, y } if x == 0 && y == 0 => println!("stay"),
        Msg::Move { x, y } => println!("to {x},{y}"),
        Msg::Write(text) => println!("{text}"),
    }
}
if let Msg::Write(t) = msg { println!("{t}"); }`
  },
  pit: ["A catch-all _ arm hides new variants: avoid it when exhaustiveness matters."],
  rel: ["enums", "pattern-matching", "state-machines"] },

{ id: "rust-cargo", cat: "lang", lang: "rust", name: "Cargo & crates", lvl: 1, g: "truck",
  par: { t: "A delivery service for parts", d: "Cargo orders crates (packages), builds them, runs tests and ships your binary. Cargo.toml is the order form." },
  what: "cargo new, build, run, test, clippy (lints), fmt and doc cover the full workflow. Dependencies come from crates.io. Popular crates: serde, tokio, reqwest, clap, anyhow, rayon.",
  tasks: ["start a Rust project", "add a crate", "build a release binary"],
  code: {
    bash: `cargo new app && cd app
cargo add serde --features derive
cargo add tokio --features full
cargo clippy && cargo test
cargo build --release   # target/release/app`
  },
  pit: ["Debug builds are much slower than --release: benchmark in release."],
  rel: ["packages", "compile-run", "supply-chain"] },

{ id: "rust-unsafe", cat: "lang", lang: "rust", name: "Rust unsafe & FFI", lvl: 3, g: "shield",
  par: { t: "The staff-only door", d: "unsafe is a door marked 'staff only'. Behind it you can do things the compiler cannot check, and you sign that you have checked them yourself." },
  what: "unsafe blocks allow raw pointer dereference, calling C functions (FFI) and other operations the compiler cannot verify. Keep them small and wrap them in safe APIs.",
  tasks: ["call a C library from Rust", "use raw pointers"],
  code: {
    rust: `extern "C" { fn abs(x: i32) -> i32; }
fn safe_abs(x: i32) -> i32 { unsafe { abs(x) } }

let x = 5;
let p = &x as *const i32;
let y = unsafe { *p };`
  },
  pit: ["Undefined behavior inside unsafe breaks every guarantee everywhere."],
  rel: ["cpp-ub", "memory-model"] }
);
