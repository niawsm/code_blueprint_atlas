/* Concept schema:
   id, cat, name, lvl (1 beginner, 2 intermediate, 3 advanced), g (glyph id),
   par {t, d}  real-world parallel, what (plain explanation), tasks (how-do-I phrases),
   code {py, js, java, cs, cpp, go, rust, sql, html, css, bash}, pit (pitfalls), rel (related ids) */
ATLAS.categories = [
  { id: "basics", name: "Foundations", d: "The bricks every program is made of." },
  { id: "flow", name: "Control flow", d: "Deciding what runs, when, and how often." },
  { id: "func", name: "Functions", d: "Reusable machines that turn inputs into outputs." },
  { id: "data", name: "Data structures", d: "Containers for organizing information." },
  { id: "oop", name: "Objects & types", d: "Blueprints, objects and the contracts between them." },
  { id: "errors", name: "Errors & debugging", d: "Planning for failure and finding bugs." },
  { id: "memory", name: "Memory & performance", d: "Where data lives and how fast code runs." },
  { id: "modules", name: "Modules & tooling", d: "Organizing code and borrowing other people's." },
  { id: "async", name: "Concurrency & async", d: "Doing many things at once without chaos." },
  { id: "io", name: "Files & the system", d: "Talking to the disk, the OS and the command line." },
  { id: "net", name: "Networking & APIs", d: "Talking to other computers." },
  { id: "store", name: "Data handling & storage", d: "Formats, databases and transformations." },
  { id: "sec", name: "Security & cryptography", d: "Protecting data, users and systems." },
  { id: "ui", name: "GUI, graphics & events", d: "What the user sees and touches." },
  { id: "algo", name: "Algorithms", d: "Step-by-step recipes for solving problems efficiently." },
  { id: "arch", name: "Architecture & patterns", d: "How the pieces fit into a whole design." },
  { id: "ship", name: "Testing & shipping", d: "Proving it works and getting it to users." }
];

ATLAS.concepts.push(
/* ---------------- FOUNDATIONS ---------------- */
{ id: "program", cat: "basics", name: "What a program is", lvl: 1, g: "recipe",
  par: { t: "A recipe card", d: "A program is a list of instructions the computer follows in order, exactly like a recipe. The computer is a very fast cook that never improvises: if a step is missing or wrong, the dish is wrong." },
  what: "Source code is text you write. A compiler (C++, Go, Rust) translates it into machine code ahead of time; an interpreter (Python, JavaScript) reads and runs it on the fly; some (Java, C#) compile to bytecode for a virtual machine. Execution normally starts at an entry point such as main().",
  tasks: ["hello world", "run my first program", "entry point main", "compile vs interpret"],
  code: {
    py: `# hello.py  ->  python hello.py
print("Hello, world!")`,
    js: `// hello.js  ->  node hello.js
console.log("Hello, world!");`,
    java: `// Hello.java  ->  java Hello.java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, world!");
    }
}`,
    cs: `// Program.cs  ->  dotnet run
Console.WriteLine("Hello, world!");`,
    cpp: `// hello.cpp  ->  g++ hello.cpp -o hello && ./hello
#include <iostream>
int main() {
    std::cout << "Hello, world!" << std::endl;
    return 0;
}`,
    go: `// main.go  ->  go run main.go
package main

import "fmt"

func main() {
    fmt.Println("Hello, world!")
}`,
    rust: `// main.rs  ->  cargo run
fn main() {
    println!("Hello, world!");
}`
  },
  pit: ["Running a file with the wrong interpreter or forgetting to save before running.", "Compiled languages need a rebuild after every change."],
  rel: ["variables", "comments", "compile-run"] },

{ id: "variables", cat: "basics", name: "Variables", lvl: 1, g: "box",
  par: { t: "A labelled storage box", d: "A variable is a box with a name label. You put a value inside, look at it later, or swap the contents. The label (name) stays the same while the contents can change." },
  what: "A variable binds a name to a value stored in memory. Some languages require you to state the type of box (int, string); others figure it out. Reassignment replaces what is in the box.",
  tasks: ["store a value", "declare a variable", "change a variable", "save user score"],
  code: {
    py: `name = "Ada"
age = 36
age = age + 1          # reassign
print(name, age)`,
    js: `let name = "Ada";
let age = 36;
age += 1;              // reassign
const PI = 3.14159;    // cannot be reassigned
console.log(name, age);`,
    java: `String name = "Ada";
int age = 36;
age += 1;
var city = "London";   // type inferred (Java 10+)
System.out.println(name + " " + age);`,
    cs: `string name = "Ada";
int age = 36;
age += 1;
var city = "London";   // inferred
Console.WriteLine($"{name} {age}");`,
    cpp: `std::string name = "Ada";
int age = 36;
age += 1;
auto city = std::string("London");
std::cout << name << " " << age << "\\n";`,
    go: `name := "Ada"      // declare + infer
var age int = 36
age++
fmt.Println(name, age)`,
    rust: `let name = "Ada";        // immutable by default
let mut age = 36;        // mut = may change
age += 1;
println!("{name} {age}");`
  },
  pit: ["Using a variable before giving it a value.", "Shadowing: re-declaring the same name in an inner block hides the outer one.", "In Rust and JS const, a binding you forgot to make mutable cannot change."],
  rel: ["types", "scope", "constants"] },

{ id: "types", cat: "basics", name: "Data types", lvl: 1, g: "tag",
  par: { t: "Containers shaped for their contents", d: "An egg carton holds eggs, a bottle holds liquid. Types tell the computer what shape of data a box holds (number, text, true/false) so it knows which operations make sense: you can add numbers, but you cannot add a number to a bottle." },
  what: "Primitive types include integers, floating-point numbers, booleans, characters and strings. Static typing checks types before running (Java, C#, Go, Rust, C++); dynamic typing checks while running (Python, JS). Strong typing refuses silent conversions; weak typing converts automatically (JS: \"5\" * 2 === 10).",
  tasks: ["check type of variable", "integer vs float", "boolean true false", "what type is this"],
  code: {
    py: `n = 42            # int (unlimited size)
f = 3.14          # float
ok = True         # bool
s = "text"        # str
print(type(n), isinstance(f, float))`,
    js: `const n = 42;         // number (64-bit float)
const big = 2n ** 64n; // bigint
const ok = true;      // boolean
const s = "text";     // string
console.log(typeof n, typeof big);`,
    java: `int n = 42;          long big = 9_000_000_000L;
double f = 3.14;     boolean ok = true;
char c = 'A';        String s = "text";`,
    cs: `int n = 42;      long big = 9_000_000_000;
double f = 3.14; decimal money = 19.99m;  // exact decimal
bool ok = true;  char c = 'A'; string s = "text";`,
    cpp: `int n = 42;        long long big = 9000000000LL;
double f = 3.14;   bool ok = true;
char c = 'A';      std::string s = "text";
std::uint8_t byte = 255;`,
    go: `var n int = 42
var f float64 = 3.14
var ok bool = true
var b byte = 255
s := "text"
fmt.Printf("%T %T\\n", n, s)`,
    rust: `let n: i32 = 42;     let big: u64 = 9_000_000_000;
let f: f64 = 3.14;   let ok: bool = true;
let c: char = 'A';   let s: &str = "text";
let owned: String = String::from("text");`
  },
  pit: ["Floating point is approximate: 0.1 + 0.2 != 0.3. Use decimal types for money.", "Integer overflow wraps or panics in fixed-size types.", "JS == converts types; prefer ===."],
  rel: ["variables", "type-conversion", "generics"] },

{ id: "operators", cat: "basics", name: "Operators & expressions", lvl: 1, g: "calc",
  par: { t: "The buttons on a calculator", d: "Operators are the + − × ÷ and comparison buttons. An expression is the whole sum you type in; pressing = (evaluating) gives one result." },
  what: "Arithmetic (+ - * / %), comparison (== != < > <= >=), logical (and/or/not, && || !), assignment (= += -=) and bitwise (& | ^ << >>). Precedence decides order, just like maths; parentheses override it.",
  tasks: ["add subtract multiply divide", "remainder modulo", "compare two values", "and or not logic", "integer division"],
  code: {
    py: `a, b = 7, 2
print(a + b, a - b, a * b, a / b)   # 9 5 14 3.5
print(a // b, a % b, a ** b)        # 3 1 49
print(a > b and b > 0, not True)`,
    js: `const a = 7, b = 2;
console.log(a + b, a / b, Math.floor(a / b), a % b, a ** b);
console.log(a > b && b > 0, !true);
console.log(5 === "5", 5 == "5");  // false true`,
    java: `int a = 7, b = 2;
System.out.println(a / b);          // 3 (integer division)
System.out.println((double) a / b); // 3.5
System.out.println(a % b + " " + Math.pow(a, b));
boolean ok = a > b && b > 0;`,
    cs: `int a = 7, b = 2;
Console.WriteLine(a / b);           // 3
Console.WriteLine((double)a / b);   // 3.5
Console.WriteLine(a % b);
bool ok = a > b && b > 0;`,
    cpp: `int a = 7, b = 2;
std::cout << a / b << " " << a % b << "\\n";      // 3 1
std::cout << static_cast<double>(a) / b << "\\n"; // 3.5
bool ok = a > b && b > 0;`,
    go: `a, b := 7, 2
fmt.Println(a/b, a%b, float64(a)/float64(b)) // 3 1 3.5
ok := a > b && b > 0`,
    rust: `let (a, b) = (7, 2);
println!("{} {} {}", a / b, a % b, a as f64 / b as f64);
let ok = a > b && b > 0;
let p = 7_i32.pow(2);`
  },
  pit: ["Integer division truncates in Java, C#, C++, Go and Rust.", "= assigns, == compares.", "Division by zero crashes integer code."],
  rel: ["types", "conditionals"] },

{ id: "strings", cat: "basics", name: "Strings & text", lvl: 1, g: "file",
  par: { t: "A string of beads", d: "A string is a row of character beads threaded in order. You can count the beads, cut a section out, glue two strings together or search for a bead pattern." },
  what: "Strings are sequences of characters. Common operations: length, concatenation, slicing, search, replace, split, join, upper/lower case, trimming whitespace and formatting values into text. Most languages make strings immutable: every change builds a new string.",
  tasks: ["join strings", "split a sentence into words", "string format", "uppercase", "find text in string", "reverse a string", "string interpolation"],
  code: {
    py: `s = "  Hello, World  "
t = s.strip().lower()            # 'hello, world'
words = t.split(", ")            # ['hello', 'world']
print("-".join(words), len(t), t[::-1])
name = "Ada"; print(f"Hi {name}, {2+3}")`,
    js: `const s = "  Hello, World  ";
const t = s.trim().toLowerCase();
const words = t.split(", ");
console.log(words.join("-"), t.length, [...t].reverse().join(""));
const name = "Ada"; console.log(\`Hi \${name}, \${2 + 3}\`);`,
    java: `String s = "  Hello, World  ";
String t = s.strip().toLowerCase();
String[] words = t.split(", ");
System.out.println(String.join("-", words) + t.length());
String rev = new StringBuilder(t).reverse().toString();`,
    cs: `string s = "  Hello, World  ";
string t = s.Trim().ToLower();
string[] words = t.Split(", ");
Console.WriteLine($"{string.Join("-", words)} {t.Length}");
string rev = new string(t.Reverse().ToArray());`,
    cpp: `std::string s = "Hello, World";
std::string sub = s.substr(0, 5);          // "Hello"
auto pos = s.find("World");                // 7
std::string rev(s.rbegin(), s.rend());
std::cout << sub << " " << pos << " " << s.size();`,
    go: `s := strings.TrimSpace("  Hello, World  ")
t := strings.ToLower(s)
words := strings.Split(t, ", ")
fmt.Println(strings.Join(words, "-"), len(t), strings.Contains(t, "world"))`,
    rust: `let s = "  Hello, World  ";
let t = s.trim().to_lowercase();
let words: Vec<&str> = t.split(", ").collect();
let rev: String = t.chars().rev().collect();
println!("{} {} {rev}", words.join("-"), t.len());`
  },
  pit: ["Length in bytes vs characters differs for emoji and non-Latin text (Go/Rust len counts bytes).", "Building strings in a loop with + is slow; use a builder or join.", "Comparing strings with == in Java compares references; use .equals()."],
  rel: ["regex", "unicode", "types"] },

{ id: "input-output", cat: "basics", name: "Console input & output", lvl: 1, g: "terminal",
  par: { t: "A shop counter conversation", d: "Output is the shopkeeper speaking to the customer; input is listening for the reply. The console is the counter where this conversation happens, one line at a time." },
  what: "Programs read text from standard input (keyboard) and write to standard output (screen) and standard error (error messages). Input always arrives as text; convert it to numbers yourself.",
  tasks: ["read user input", "ask the user a question", "print to screen", "read a number from keyboard"],
  code: {
    py: `name = input("Your name? ")
age = int(input("Age? "))
print(f"Hi {name}, next year you'll be {age + 1}")`,
    js: `// Node.js
import readline from "node:readline/promises";
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const name = await rl.question("Your name? ");
console.log("Hi " + name);
rl.close();`,
    java: `Scanner in = new Scanner(System.in);
System.out.print("Your name? ");
String name = in.nextLine();
System.out.print("Age? ");
int age = in.nextInt();
System.out.println("Hi " + name + ", " + (age + 1));`,
    cs: `Console.Write("Your name? ");
string? name = Console.ReadLine();
Console.Write("Age? ");
int age = int.Parse(Console.ReadLine()!);
Console.WriteLine($"Hi {name}, {age + 1}");`,
    cpp: `std::string name; int age;
std::cout << "Your name? ";
std::getline(std::cin, name);
std::cout << "Age? ";
std::cin >> age;
std::cout << "Hi " << name << ", " << age + 1 << "\\n";`,
    go: `reader := bufio.NewReader(os.Stdin)
fmt.Print("Your name? ")
name, _ := reader.ReadString('\\n')
fmt.Println("Hi", strings.TrimSpace(name))`,
    rust: `use std::io::{self, Write};
print!("Your name? ");
io::stdout().flush().unwrap();
let mut name = String::new();
io::stdin().read_line(&mut name).unwrap();
println!("Hi {}", name.trim());`
  },
  pit: ["Input includes the trailing newline in Go/Rust/C++ getline: trim it.", "Converting invalid text to a number throws; validate first."],
  rel: ["type-conversion", "validation", "cli-args"] },

{ id: "comments", cat: "basics", name: "Comments & documentation", lvl: 1, g: "recipe",
  par: { t: "Sticky notes in the margin", d: "Comments are notes for humans written beside the instructions. The cook (computer) ignores them, but the next person reading the recipe is grateful." },
  what: "Comments explain why, not what. Doc comments (docstrings, JSDoc, Javadoc, XML docs, rustdoc) are structured comments that tools turn into documentation and editor hints.",
  tasks: ["write a comment", "document a function", "docstring"],
  code: {
    py: `# single line
def area(r):
    """Return the area of a circle with radius r."""
    return 3.14159 * r * r`,
    js: `// single line
/**
 * Area of a circle.
 * @param {number} r radius
 * @returns {number}
 */
function area(r) { return Math.PI * r * r; }`,
    java: `// single line   /* block */
/** Area of a circle.
 *  @param r radius */
double area(double r) { return Math.PI * r * r; }`,
    cs: `// single line
/// <summary>Area of a circle.</summary>
/// <param name="r">Radius</param>
double Area(double r) => Math.PI * r * r;`,
    cpp: `// single line   /* block */
/// Area of a circle (Doxygen style)
double area(double r) { return 3.14159 * r * r; }`,
    go: `// Area returns the area of a circle with radius r.
// Go doc comments start with the name they describe.
func Area(r float64) float64 { return math.Pi * r * r }`,
    rust: `// single line
/// Area of a circle. Shows up in \`cargo doc\`.
fn area(r: f64) -> f64 { std::f64::consts::PI * r * r }`
  },
  pit: ["Comments that repeat the code go stale; explain intent and gotchas instead."],
  rel: ["functions", "clean-code"] },

{ id: "constants", cat: "basics", name: "Constants & immutability", lvl: 1, g: "lock",
  par: { t: "A label printed on the box", d: "A constant is a box whose contents are sealed when it is packed. Anyone can read the label, nobody can swap what is inside, so nobody can break it by accident." },
  what: "Constants hold values that never change (tax rates, limits, configuration). Immutability extends the idea to data structures: instead of editing, you create an updated copy. Immutable data is easier to reason about and safe to share between threads.",
  tasks: ["make a constant", "prevent changing a value", "read only variable", "freeze object"],
  code: {
    py: `MAX_USERS = 100          # convention only
from typing import Final
RATE: Final = 0.2        # type checkers enforce
point = (3, 4)           # tuples are immutable`,
    js: `const MAX_USERS = 100;
const cfg = Object.freeze({ rate: 0.2 });
// cfg.rate = 1  -> ignored (TypeError in strict mode)`,
    java: `static final int MAX_USERS = 100;
final List<String> names = List.of("a", "b"); // immutable list
record Point(int x, int y) {}                 // immutable data`,
    cs: `const int MaxUsers = 100;
static readonly TimeSpan Timeout = TimeSpan.FromSeconds(5);
record Point(int X, int Y);   // immutable by default`,
    cpp: `constexpr int MAX_USERS = 100;      // compile-time
const std::string name = "Ada";
void print(const std::vector<int>& v); // promise not to modify`,
    go: `const MaxUsers = 100
const (
    StatusOK   = 200
    StatusFail = 500
)`,
    rust: `const MAX_USERS: u32 = 100;
static GREETING: &str = "hi";
let v = vec![1, 2];   // immutable unless 'let mut'`
  },
  pit: ["const on an object/reference often protects only the reference, not the contents (JS, Java final)."],
  rel: ["variables", "scope", "threads"] },

{ id: "type-conversion", cat: "basics", name: "Type conversion & parsing", lvl: 1, g: "pipe",
  par: { t: "Currency exchange", d: "Converting types is like exchanging money: dollars in, euros out. Some exchanges are exact, some lose a little (rounding), and some are refused (\"abc\" cannot become a number)." },
  what: "Casting changes how a value is interpreted (int to float). Parsing reads text into structured values (\"42\" to 42). Formatting goes the other way. Always handle parse failures.",
  tasks: ["string to number", "number to string", "parse int", "convert float to int", "cast"],
  code: {
    py: `n = int("42"); f = float("3.5"); s = str(99)
try:
    bad = int("abc")
except ValueError:
    print("not a number")`,
    js: `const n = Number("42");          // NaN if invalid
const i = parseInt("42px", 10);   // 42
const s = String(99);
if (Number.isNaN(Number("abc"))) console.log("not a number");`,
    java: `int n = Integer.parseInt("42");
double f = Double.parseDouble("3.5");
String s = String.valueOf(99);
int t = (int) 3.9;  // 3, truncates`,
    cs: `int n = int.Parse("42");
if (int.TryParse("abc", out int v)) { /* ok */ } else Console.WriteLine("not a number");
string s = 99.ToString();
int t = (int)3.9;   // 3`,
    cpp: `int n = std::stoi("42");      // throws std::invalid_argument
double f = std::stod("3.5");
std::string s = std::to_string(99);
int t = static_cast<int>(3.9);`,
    go: `n, err := strconv.Atoi("42")
if err != nil { fmt.Println("not a number") }
s := strconv.Itoa(99)
f := float64(n)`,
    rust: `let n: i32 = "42".parse().unwrap();
match "abc".parse::<i32>() {
    Ok(v) => println!("{v}"),
    Err(_) => println!("not a number"),
}
let s = 99.to_string(); let f = n as f64;`
  },
  pit: ["Casting a float to int truncates, it does not round.", "Never trust user text to parse cleanly."],
  rel: ["types", "input-output", "validation"] },

{ id: "scope", cat: "basics", name: "Scope & lifetime", lvl: 2, g: "house",
  par: { t: "Rooms in a house", d: "A variable declared inside a room (block or function) is only visible in that room. Things in the hallway (global scope) can be seen from every room, which is convenient but means anyone can mess with them." },
  what: "Scope is where a name is visible. Lifetime is how long the value exists. Block scope ({ } or indentation), function scope and global/module scope are the main levels. Prefer the smallest scope that works.",
  tasks: ["global variable", "local variable", "variable not defined error", "why can't function see variable"],
  code: {
    py: `count = 0              # module (global) scope
def bump():
    global count       # needed to reassign a global
    count += 1
    local = "only here"
bump(); print(count)`,
    js: `let count = 0;
function bump() {
  count++;
  if (true) { let inner = 1; var leaky = 2; }
  // inner is not visible here; leaky is (var is function-scoped)
}`,
    java: `class Counter {
    private int count = 0;     // field: lives as long as the object
    void bump() {
        int step = 1;          // local: gone when method returns
        count += step;
    }
}`,
    cs: `int total = 0;
for (int i = 0; i < 3; i++) { total += i; }
// i is not visible here
Console.WriteLine(total);`,
    cpp: `int total = 0;
{
    int temp = 5;     // destroyed at the closing brace
    total += temp;
}`,
    go: `var count int // package scope
func bump() {
    step := 1      // local
    count += step
}`,
    rust: `let outer = 1;
{
    let inner = 2;   // dropped at end of block
    println!("{}", outer + inner);
}
// inner no longer exists`
  },
  pit: ["Globals make bugs hard to trace.", "Closures capture variables, not values: loops can surprise you."],
  rel: ["closures", "variables", "memory-model"] },

/* ---------------- CONTROL FLOW ---------------- */
{ id: "conditionals", cat: "flow", name: "If / else decisions", lvl: 1, g: "fork",
  par: { t: "A fork in the road with a signpost", d: "The program reaches a junction and reads the sign: if it is raining, take the left road (umbrella); otherwise take the right one. Only one road is travelled." },
  what: "Conditionals run a block only when a boolean expression is true. else-if chains test several conditions in order; the first true one wins.",
  tasks: ["if statement", "check if number is positive", "else if", "make a decision", "ternary operator"],
  code: {
    py: `temp = 31
if temp > 30:
    print("hot")
elif temp > 15:
    print("mild")
else:
    print("cold")
label = "even" if temp % 2 == 0 else "odd"`,
    js: `const temp = 31;
if (temp > 30) console.log("hot");
else if (temp > 15) console.log("mild");
else console.log("cold");
const label = temp % 2 === 0 ? "even" : "odd";`,
    java: `int temp = 31;
if (temp > 30) System.out.println("hot");
else if (temp > 15) System.out.println("mild");
else System.out.println("cold");
String label = temp % 2 == 0 ? "even" : "odd";`,
    cs: `int temp = 31;
if (temp > 30) Console.WriteLine("hot");
else if (temp > 15) Console.WriteLine("mild");
else Console.WriteLine("cold");`,
    cpp: `int temp = 31;
if (temp > 30) std::cout << "hot";
else if (temp > 15) std::cout << "mild";
else std::cout << "cold";`,
    go: `temp := 31
if temp > 30 {
    fmt.Println("hot")
} else if temp > 15 {
    fmt.Println("mild")
} else {
    fmt.Println("cold")
}`,
    rust: `let temp = 31;
let label = if temp > 30 { "hot" } else if temp > 15 { "mild" } else { "cold" };
println!("{label}");   // if is an expression in Rust`
  },
  pit: ["Order matters: put the most specific condition first.", "Deep nesting is hard to read; return early instead."],
  rel: ["switch", "operators", "loops"] },

{ id: "switch", cat: "flow", name: "Switch & pattern matching", lvl: 2, g: "drawers",
  par: { t: "A mail sorter", d: "Each letter is dropped into the slot that matches its postcode. Pattern matching is a smarter sorter that can also look at the shape of the parcel and unpack it while sorting." },
  what: "switch/match compares one value against many cases. Modern pattern matching (Python match, C# switch expressions, Rust match, Java 21 switch) can destructure data and must often handle every case.",
  tasks: ["switch case", "match statement", "menu choice", "handle many options"],
  code: {
    py: `def handle(cmd):
    match cmd.split():
        case ["go", direction]: return f"going {direction}"
        case ["quit"]:          return "bye"
        case _:                 return "unknown"`,
    js: `switch (op) {
  case "+": result = a + b; break;
  case "-": result = a - b; break;
  default: throw new Error("unknown op");
}`,
    java: `String result = switch (op) {
    case "+" -> String.valueOf(a + b);
    case "-" -> String.valueOf(a - b);
    default -> throw new IllegalArgumentException(op);
};`,
    cs: `var result = op switch {
    "+" => a + b,
    "-" => a - b,
    _ => throw new ArgumentException(op)
};`,
    cpp: `switch (op) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    default: throw std::invalid_argument("op");
}`,
    go: `switch op {
case "+":
    result = a + b   // no fallthrough by default
case "-":
    result = a - b
default:
    return errors.New("unknown op")
}`,
    rust: `let result = match op {
    '+' => a + b,
    '-' => a - b,
    _ => return Err("unknown op"),
};`
  },
  pit: ["C, C++, Java (classic) and JS fall through to the next case without break."],
  rel: ["conditionals", "enums"] },

{ id: "loops", cat: "flow", name: "Loops (for / while)", lvl: 1, g: "loop",
  par: { t: "A conveyor belt", d: "A loop is a conveyor belt that brings items to a worker one at a time. A for-loop runs a known number of items; a while-loop keeps the belt moving until a stop condition is met." },
  what: "for loops iterate over a range or collection; while loops repeat while a condition stays true; do-while runs at least once. break leaves the loop; continue skips to the next round.",
  tasks: ["repeat code", "loop through a list", "count from 1 to 10", "while loop", "iterate over dictionary", "break out of loop"],
  code: {
    py: `for i in range(1, 6):
    print(i)
for i, fruit in enumerate(["apple", "pear"]):
    print(i, fruit)
n = 10
while n > 0:
    n //= 2`,
    js: `for (let i = 1; i <= 5; i++) console.log(i);
for (const fruit of ["apple", "pear"]) console.log(fruit);
for (const [key, val] of Object.entries({ a: 1 })) console.log(key, val);
let n = 10;
while (n > 0) n = Math.floor(n / 2);`,
    java: `for (int i = 1; i <= 5; i++) System.out.println(i);
for (String fruit : List.of("apple", "pear")) System.out.println(fruit);
int n = 10;
while (n > 0) n /= 2;`,
    cs: `for (int i = 1; i <= 5; i++) Console.WriteLine(i);
foreach (var fruit in new[] { "apple", "pear" }) Console.WriteLine(fruit);
int n = 10;
while (n > 0) n /= 2;`,
    cpp: `for (int i = 1; i <= 5; ++i) std::cout << i << "\\n";
std::vector<std::string> fruits{"apple", "pear"};
for (const auto& f : fruits) std::cout << f << "\\n";
int n = 10;
while (n > 0) n /= 2;`,
    go: `for i := 1; i <= 5; i++ { fmt.Println(i) }
for i, fruit := range []string{"apple", "pear"} { fmt.Println(i, fruit) }
n := 10
for n > 0 { n /= 2 }   // Go's only loop keyword is for`,
    rust: `for i in 1..=5 { println!("{i}"); }
for (i, fruit) in ["apple", "pear"].iter().enumerate() { println!("{i} {fruit}"); }
let mut n = 10;
while n > 0 { n /= 2; }
loop { break; }        // infinite loop until break`
  },
  pit: ["Off-by-one errors: < vs <=.", "Infinite loops when the stop condition never changes.", "Modifying a list while looping over it."],
  rel: ["arrays", "higher-order", "recursion", "big-o"] },

{ id: "recursion", cat: "flow", name: "Recursion", lvl: 2, g: "layers",
  par: { t: "Russian nesting dolls", d: "To find the smallest doll you open a doll, and inside is a smaller version of the same problem. You stop when a doll does not open (the base case), then work your way back out." },
  what: "A recursive function calls itself on a smaller input. It needs a base case that stops the recursion. Each call uses stack memory, so very deep recursion can overflow; iteration or memoization can help.",
  tasks: ["factorial", "recursive function", "walk a folder tree", "fibonacci", "stack overflow"],
  code: {
    py: `def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)

from functools import lru_cache
@lru_cache
def fib(n): return n if n < 2 else fib(n-1) + fib(n-2)`,
    js: `function factorial(n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}
function sumTree(node) {
  return node.value + node.children.reduce((s, c) => s + sumTree(c), 0);
}`,
    java: `long factorial(int n) {
    return n <= 1 ? 1 : n * factorial(n - 1);
}`,
    cs: `long Factorial(int n) => n <= 1 ? 1 : n * Factorial(n - 1);`,
    cpp: `unsigned long long factorial(unsigned n) {
    return n <= 1 ? 1 : n * factorial(n - 1);
}`,
    go: `func factorial(n uint64) uint64 {
    if n <= 1 { return 1 }
    return n * factorial(n-1)
}`,
    rust: `fn factorial(n: u64) -> u64 {
    if n <= 1 { 1 } else { n * factorial(n - 1) }
}`
  },
  pit: ["Missing base case means infinite recursion and a stack overflow.", "Naive recursive Fibonacci is exponential; memoize."],
  rel: ["functions", "trees", "caching"] },

/* ---------------- FUNCTIONS ---------------- */
{ id: "functions", cat: "func", name: "Functions", lvl: 1, g: "machine",
  par: { t: "A machine on the factory floor", d: "A function is a machine: raw materials go in the input chute (parameters), it does its one job, and a finished product comes out (return value). Build it once, use it everywhere." },
  what: "Functions package a task behind a name. They take parameters, may return a value, and should do one thing well. Calling a function pauses the caller until the function returns.",
  tasks: ["create a function", "reuse code", "call a function", "return a value", "method"],
  code: {
    py: `def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Ada"))
print(greet("Linus", greeting="Hi"))`,
    js: `function greet(name, greeting = "Hello") {
  return \`\${greeting}, \${name}!\`;
}
const square = (x) => x * x;   // arrow function
console.log(greet("Ada"), square(4));`,
    java: `static String greet(String name) { return greet(name, "Hello"); }  // overload
static String greet(String name, String greeting) {
    return greeting + ", " + name + "!";
}`,
    cs: `string Greet(string name, string greeting = "Hello") => $"{greeting}, {name}!";
Console.WriteLine(Greet("Ada"));
Console.WriteLine(Greet("Linus", greeting: "Hi"));`,
    cpp: `std::string greet(const std::string& name, const std::string& greeting = "Hello") {
    return greeting + ", " + name + "!";
}`,
    go: `func greet(name, greeting string) string {
    return greeting + ", " + name + "!"
}
func divmod(a, b int) (int, int) { return a / b, a % b } // multiple returns`,
    rust: `fn greet(name: &str, greeting: &str) -> String {
    format!("{greeting}, {name}!")   // last expression is returned
}`
  },
  pit: ["Functions that do many things are hard to test.", "Python default arguments are evaluated once: never use a mutable default like []."],
  rel: ["parameters", "closures", "higher-order", "scope"] },

{ id: "parameters", cat: "func", name: "Parameters: value vs reference", lvl: 2, g: "mail",
  par: { t: "Photocopy vs house key", d: "Passing by value hands the function a photocopy: scribble on it and the original is untouched. Passing by reference hands over your house key: the function can rearrange your actual furniture." },
  what: "Primitives are usually copied. Objects are usually passed as references (or a copy of the reference). C++, C# (ref/out), Go (pointers) and Rust (&mut) let you choose explicitly. Variadic functions accept any number of arguments.",
  tasks: ["pass by reference", "modify argument in function", "variable number of arguments", "named arguments", "pointer parameter"],
  code: {
    py: `def add_item(lst, item):   # list reference is shared
    lst.append(item)
def total(*nums, **opts):   # variadic + keyword args
    return sum(nums) * opts.get("scale", 1)
print(total(1, 2, 3, scale=2))`,
    js: `function addItem(arr, item) { arr.push(item); }   // mutates caller's array
function total(...nums) { return nums.reduce((a, b) => a + b, 0); }
function make({ name, size = 1 }) { return name + size; } // named via object`,
    java: `void addItem(List<String> list, String item) { list.add(item); }
int total(int... nums) { return Arrays.stream(nums).sum(); }`,
    cs: `void Swap(ref int a, ref int b) { (a, b) = (b, a); }
bool TryGet(string key, out int value) { value = 42; return true; }
int Total(params int[] nums) => nums.Sum();`,
    cpp: `void byValue(int x)       { x = 1; }      // caller unchanged
void byRef(int& x)        { x = 1; }      // caller changed
void readOnly(const std::vector<int>& v); // no copy, no change
void byPtr(int* x)        { if (x) *x = 1; }`,
    go: `func setToOne(x *int) { *x = 1 }
n := 5
setToOne(&n)            // n == 1
func total(nums ...int) int { s := 0; for _, v := range nums { s += v }; return s }`,
    rust: `fn read(v: &Vec<i32>) -> usize { v.len() }     // borrow
fn change(v: &mut Vec<i32>) { v.push(1); }      // mutable borrow
fn consume(v: Vec<i32>) { /* takes ownership */ }`
  },
  pit: ["Accidentally mutating a caller's list or object.", "Copying large structs by value in C++/Go/Rust can be slow."],
  rel: ["functions", "memory-model", "ownership"] },

{ id: "closures", cat: "func", name: "Lambdas & closures", lvl: 2, g: "toolbox",
  par: { t: "A packed lunchbox", d: "A closure is a small function that carries a lunchbox of variables from where it was made. Even after leaving home, it can still open the box and use what was packed." },
  what: "Lambdas are anonymous inline functions. A closure captures variables from its surrounding scope and keeps them alive. They power callbacks, event handlers, counters and function factories.",
  tasks: ["anonymous function", "lambda", "callback function", "function that returns a function", "closure counter"],
  code: {
    py: `def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc
c = make_counter(); c(); print(c())  # 2
double = lambda x: x * 2`,
    js: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const c = makeCounter(); c(); console.log(c()); // 2
button.addEventListener("click", () => console.log("clicked"));`,
    java: `Function<Integer, Integer> doubler = x -> x * 2;
Runnable hello = () -> System.out.println("hi");
int base = 10;                       // must be effectively final
Function<Integer, Integer> addBase = x -> x + base;`,
    cs: `Func<int, int> doubler = x => x * 2;
int count = 0;
Func<int> inc = () => ++count;      // captures count
inc(); Console.WriteLine(inc());     // 2`,
    cpp: `int count = 0;
auto inc = [&count]() { return ++count; };  // capture by reference
auto doubler = [](int x) { return x * 2; };
inc(); std::cout << inc();                   // 2`,
    go: `func makeCounter() func() int {
    count := 0
    return func() int { count++; return count }
}
c := makeCounter(); c(); fmt.Println(c()) // 2`,
    rust: `let mut count = 0;
let mut inc = || { count += 1; count };
inc(); println!("{}", inc());   // 2
let doubler = |x: i32| x * 2;`
  },
  pit: ["Loop variables captured by reference all see the final value (old JS var, C++ [&]).", "Closures keep captured objects alive: possible memory leaks in long-lived handlers."],
  rel: ["functions", "higher-order", "events"] },

{ id: "higher-order", cat: "func", name: "Map, filter, reduce", lvl: 2, g: "pipe",
  par: { t: "An assembly line of stations", d: "Items ride down a line: one station transforms each item (map), one throws away rejects (filter), and the last packs everything into one box (reduce)." },
  what: "Higher-order functions take or return functions. map transforms each element, filter keeps matching elements, reduce/fold combines them into one value. They replace many hand-written loops with clear intent.",
  tasks: ["transform every item in list", "filter a list", "sum a list", "functional programming", "list comprehension", "LINQ", "streams"],
  code: {
    py: `nums = [1, 2, 3, 4, 5]
squares = [n * n for n in nums]                 # map
evens = [n for n in nums if n % 2 == 0]         # filter
from functools import reduce
total = reduce(lambda a, b: a + b, nums, 0)     # or sum(nums)`,
    js: `const nums = [1, 2, 3, 4, 5];
const squares = nums.map(n => n * n);
const evens = nums.filter(n => n % 2 === 0);
const total = nums.reduce((a, b) => a + b, 0);`,
    java: `List<Integer> nums = List.of(1, 2, 3, 4, 5);
List<Integer> evenSquares = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * n)
    .toList();
int total = nums.stream().mapToInt(Integer::intValue).sum();`,
    cs: `var nums = new[] { 1, 2, 3, 4, 5 };
var evenSquares = nums.Where(n => n % 2 == 0).Select(n => n * n).ToList();
int total = nums.Aggregate(0, (a, b) => a + b);   // or nums.Sum()`,
    cpp: `std::vector<int> nums{1, 2, 3, 4, 5}, squares;
std::transform(nums.begin(), nums.end(), std::back_inserter(squares),
               [](int n) { return n * n; });
int total = std::accumulate(nums.begin(), nums.end(), 0);`,
    go: `nums := []int{1, 2, 3, 4, 5}
var evens []int
for _, n := range nums {           // Go favours plain loops
    if n%2 == 0 { evens = append(evens, n) }
}
total := 0
for _, n := range nums { total += n }`,
    rust: `let nums = vec![1, 2, 3, 4, 5];
let even_squares: Vec<i32> = nums.iter()
    .filter(|n| *n % 2 == 0)
    .map(|n| n * n)
    .collect();
let total: i32 = nums.iter().sum();`
  },
  pit: ["Long chains can hide expensive work; name intermediate steps.", "Java streams and Rust iterators are lazy: nothing happens until a terminal operation."],
  rel: ["loops", "closures", "arrays"] },

/* ---------------- OBJECTS & TYPES ---------------- */
{ id: "classes", cat: "oop", name: "Classes & objects", lvl: 2, g: "blueprint",
  par: { t: "Blueprint and houses", d: "A class is an architect's blueprint; objects are the houses built from it. Every house has the same layout (fields and methods) but its own furniture (data). Changing paint in one house does not repaint the others." },
  what: "A class bundles data (fields/properties) and behaviour (methods). A constructor builds a new object. Each object (instance) has its own state. Methods use self/this to reach that state.",
  tasks: ["create a class", "make an object", "constructor", "method", "instance variable", "this self"],
  code: {
    py: `class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
    def deposit(self, amount):
        self.balance += amount
        return self.balance

acct = BankAccount("Ada")
acct.deposit(50)`,
    js: `class BankAccount {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this.balance = balance;
  }
  deposit(amount) { this.balance += amount; return this.balance; }
}
const acct = new BankAccount("Ada");
acct.deposit(50);`,
    java: `public class BankAccount {
    private final String owner;
    private double balance;
    public BankAccount(String owner) { this.owner = owner; }
    public double deposit(double amount) { balance += amount; return balance; }
}
BankAccount acct = new BankAccount("Ada");`,
    cs: `public class BankAccount {
    public string Owner { get; }
    public decimal Balance { get; private set; }
    public BankAccount(string owner) => Owner = owner;
    public decimal Deposit(decimal amount) => Balance += amount;
}
var acct = new BankAccount("Ada");`,
    cpp: `class BankAccount {
public:
    explicit BankAccount(std::string owner) : owner_(std::move(owner)) {}
    double deposit(double amount) { return balance_ += amount; }
private:
    std::string owner_;
    double balance_ = 0;
};
BankAccount acct("Ada");`,
    go: `type BankAccount struct {
    Owner   string
    balance float64   // lowercase = private to package
}
func (a *BankAccount) Deposit(amount float64) float64 {
    a.balance += amount
    return a.balance
}
acct := &BankAccount{Owner: "Ada"}`,
    rust: `struct BankAccount { owner: String, balance: f64 }
impl BankAccount {
    fn new(owner: &str) -> Self { Self { owner: owner.into(), balance: 0.0 } }
    fn deposit(&mut self, amount: f64) -> f64 { self.balance += amount; self.balance }
}
let mut acct = BankAccount::new("Ada");`
  },
  pit: ["Giant 'god classes' that do everything.", "Exposing every field publicly removes the class's ability to protect its rules."],
  rel: ["encapsulation", "inheritance", "interfaces", "composition"] },

{ id: "encapsulation", cat: "oop", name: "Encapsulation", lvl: 2, g: "shield",
  par: { t: "A vending machine", d: "You press buttons and get a drink; you never reach inside to move coins around. The machine hides its workings behind a small public panel, so it can keep its rules (no free drinks)." },
  what: "Keep internal data private and expose a small set of methods that enforce the rules. Access modifiers: public, private, protected, internal. Python and JS use conventions (_name) and #private fields.",
  tasks: ["private variable", "getter setter", "hide implementation", "access modifier", "property"],
  code: {
    py: `class Thermostat:
    def __init__(self): self._temp = 20
    @property
    def temp(self): return self._temp
    @temp.setter
    def temp(self, v):
        if not 5 <= v <= 30: raise ValueError("out of range")
        self._temp = v`,
    js: `class Thermostat {
  #temp = 20;                       // truly private
  get temp() { return this.#temp; }
  set temp(v) {
    if (v < 5 || v > 30) throw new RangeError("out of range");
    this.#temp = v;
  }
}`,
    java: `public class Thermostat {
    private int temp = 20;
    public int getTemp() { return temp; }
    public void setTemp(int v) {
        if (v < 5 || v > 30) throw new IllegalArgumentException("out of range");
        temp = v;
    }
}`,
    cs: `public class Thermostat {
    private int _temp = 20;
    public int Temp {
        get => _temp;
        set => _temp = value is >= 5 and <= 30 ? value
                     : throw new ArgumentOutOfRangeException(nameof(value));
    }
}`,
    cpp: `class Thermostat {
public:
    int temp() const { return temp_; }
    void setTemp(int v) {
        if (v < 5 || v > 30) throw std::out_of_range("temp");
        temp_ = v;
    }
private:
    int temp_ = 20;
};`,
    go: `type Thermostat struct{ temp int }   // lowercase: unexported
func (t *Thermostat) Temp() int { return t.temp }
func (t *Thermostat) SetTemp(v int) error {
    if v < 5 || v > 30 { return errors.New("out of range") }
    t.temp = v
    return nil
}`,
    rust: `pub struct Thermostat { temp: i32 }   // fields private by default
impl Thermostat {
    pub fn temp(&self) -> i32 { self.temp }
    pub fn set_temp(&mut self, v: i32) -> Result<(), String> {
        if !(5..=30).contains(&v) { return Err("out of range".into()); }
        self.temp = v; Ok(())
    }
}`
  },
  pit: ["Getters and setters for every field add ceremony without protection; only expose what callers need."],
  rel: ["classes", "validation", "modules"] },

{ id: "inheritance", cat: "oop", name: "Inheritance", lvl: 2, g: "tree",
  par: { t: "A family recipe passed down", d: "A child recipe starts from the parent's (inherits it) and changes a few steps (overrides). Grandma's lasagne becomes your vegetarian lasagne: same structure, one ingredient swapped." },
  what: "A subclass reuses and extends a base class. It can override methods. Use it for true 'is-a' relationships; prefer composition when you only want to reuse behaviour. Go and Rust have no class inheritance and use embedding/traits instead.",
  tasks: ["extend a class", "subclass", "override method", "call parent constructor", "super"],
  code: {
    py: `class Animal:
    def __init__(self, name): self.name = name
    def speak(self): return "..."
class Dog(Animal):
    def speak(self): return f"{self.name}: Woof"
print(Dog("Rex").speak())`,
    js: `class Animal {
  constructor(name) { this.name = name; }
  speak() { return "..."; }
}
class Dog extends Animal {
  speak() { return \`\${this.name}: Woof\`; }
}`,
    java: `class Animal {
    protected final String name;
    Animal(String name) { this.name = name; }
    String speak() { return "..."; }
}
class Dog extends Animal {
    Dog(String name) { super(name); }
    @Override String speak() { return name + ": Woof"; }
}`,
    cs: `class Animal {
    public string Name { get; }
    public Animal(string name) => Name = name;
    public virtual string Speak() => "...";
}
class Dog : Animal {
    public Dog(string name) : base(name) {}
    public override string Speak() => $"{Name}: Woof";
}`,
    cpp: `class Animal {
public:
    explicit Animal(std::string n) : name(std::move(n)) {}
    virtual ~Animal() = default;
    virtual std::string speak() const { return "..."; }
protected:
    std::string name;
};
class Dog : public Animal {
public:
    using Animal::Animal;
    std::string speak() const override { return name + ": Woof"; }
};`,
    go: `type Animal struct{ Name string }
func (a Animal) Describe() string { return "I am " + a.Name }
type Dog struct {
    Animal          // embedding: Dog gets Describe()
}
func (d Dog) Speak() string { return d.Name + ": Woof" }`,
    rust: `// Rust uses traits with default methods instead of inheritance
trait Animal {
    fn name(&self) -> &str;
    fn speak(&self) -> String { format!("{}: ...", self.name()) }
}
struct Dog { name: String }
impl Animal for Dog {
    fn name(&self) -> &str { &self.name }
    fn speak(&self) -> String { format!("{}: Woof", self.name) }
}`
  },
  pit: ["Deep inheritance trees become fragile: a change at the top ripples everywhere.", "Forgetting a virtual destructor in C++ base classes leaks resources."],
  rel: ["classes", "interfaces", "composition", "interfaces"] },

{ id: "interfaces", cat: "oop", name: "Interfaces, traits & polymorphism", lvl: 2, g: "pipe",
  par: { t: "A standard wall socket", d: "Any appliance with the right plug works in the socket: a lamp, a kettle, a phone charger. The socket does not care what the device is, only that it fits the shape (the interface). That is polymorphism: one shape, many behaviours." },
  what: "An interface (Java, C#, Go, TypeScript) or trait (Rust) or protocol / duck typing (Python) defines a contract of methods. Code written against the contract works with any type that fulfils it, so parts become swappable.",
  tasks: ["interface", "abstract class", "interfaces", "plug in different implementations", "duck typing", "trait"],
  code: {
    py: `from typing import Protocol
class Shape(Protocol):
    def area(self) -> float: ...
class Circle:
    def __init__(self, r): self.r = r
    def area(self): return 3.14159 * self.r ** 2
class Square:
    def __init__(self, s): self.s = s
    def area(self): return self.s ** 2
print(sum(s.area() for s in [Circle(1), Square(2)]))`,
    js: `// JS uses duck typing: anything with area() works
const shapes = [
  { area: () => Math.PI * 1 ** 2 },
  { area: () => 2 ** 2 },
];
console.log(shapes.reduce((t, s) => t + s.area(), 0));`,
    java: `interface Shape { double area(); }
record Circle(double r) implements Shape { public double area() { return Math.PI * r * r; } }
record Square(double s) implements Shape { public double area() { return s * s; } }
double total = List.of(new Circle(1), new Square(2)).stream().mapToDouble(Shape::area).sum();`,
    cs: `interface IShape { double Area(); }
record Circle(double R) : IShape { public double Area() => Math.PI * R * R; }
record Square(double S) : IShape { public double Area() => S * S; }
double total = new IShape[] { new Circle(1), new Square(2) }.Sum(s => s.Area());`,
    cpp: `struct Shape { virtual ~Shape() = default; virtual double area() const = 0; };
struct Circle : Shape { double r; explicit Circle(double r) : r(r) {} double area() const override { return 3.14159 * r * r; } };
struct Square : Shape { double s; explicit Square(double s) : s(s) {} double area() const override { return s * s; } };
std::vector<std::unique_ptr<Shape>> shapes;
shapes.push_back(std::make_unique<Circle>(1));`,
    go: `type Shape interface{ Area() float64 }
type Circle struct{ R float64 }
func (c Circle) Area() float64 { return math.Pi * c.R * c.R }
type Square struct{ S float64 }
func (s Square) Area() float64 { return s.S * s.S }
// satisfied implicitly: no "implements" keyword
shapes := []Shape{Circle{1}, Square{2}}`,
    rust: `trait Shape { fn area(&self) -> f64; }
struct Circle(f64);
struct Square(f64);
impl Shape for Circle { fn area(&self) -> f64 { std::f64::consts::PI * self.0 * self.0 } }
impl Shape for Square { fn area(&self) -> f64 { self.0 * self.0 } }
let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Circle(1.0)), Box::new(Square(2.0))];
let total: f64 = shapes.iter().map(|s| s.area()).sum();`
  },
  pit: ["Fat interfaces force implementers to write methods they do not need; keep them small."],
  rel: ["inheritance", "generics", "dependency-injection"] },

{ id: "composition", cat: "oop", name: "Composition over inheritance", lvl: 3, g: "layers",
  par: { t: "LEGO vs carving", d: "Inheritance is carving a new statue from an old one. Composition is building with LEGO: a car HAS an engine, wheels and a radio, and you can swap the engine without rebuilding the car." },
  what: "Build objects by combining smaller objects that each do one job ('has-a') rather than extending a parent ('is-a'). It keeps parts independent and testable.",
  tasks: ["has-a relationship", "combine objects", "avoid deep inheritance"],
  code: {
    py: `class Engine:
    def start(self): return "vroom"
class Car:
    def __init__(self, engine): self.engine = engine
    def drive(self): return self.engine.start() + " -> driving"
print(Car(Engine()).drive())`,
    js: `const engine = { start: () => "vroom" };
const car = { engine, drive() { return this.engine.start() + " -> driving"; } };`,
    java: `class Car {
    private final Engine engine;
    Car(Engine engine) { this.engine = engine; }
    String drive() { return engine.start() + " -> driving"; }
}`,
    cs: `class Car(IEngine engine) {               // primary constructor (C# 12)
    public string Drive() => engine.Start() + " -> driving";
}`,
    cpp: `class Car {
public:
    explicit Car(std::unique_ptr<Engine> e) : engine_(std::move(e)) {}
    std::string drive() { return engine_->start() + " -> driving"; }
private:
    std::unique_ptr<Engine> engine_;
};`,
    go: `type Car struct{ engine Engine }
func (c Car) Drive() string { return c.engine.Start() + " -> driving" }`,
    rust: `struct Car<E: Engine> { engine: E }
impl<E: Engine> Car<E> {
    fn drive(&self) -> String { format!("{} -> driving", self.engine.start()) }
}`
  },
  pit: ["Over-splitting into dozens of tiny classes can be as confusing as deep inheritance."],
  rel: ["inheritance", "interfaces", "dependency-injection"] },

{ id: "generics", cat: "oop", name: "Generics & templates", lvl: 3, g: "box",
  par: { t: "A universal shipping container", d: "A shipping container is built once and can carry cars, bananas or furniture. Generics let you write a container or function once and reuse it for any type, while still checking that you do not mix bananas with cars." },
  what: "Generics parameterize code by type: List<T>, Map<K,V>, fn max<T: Ord>. They provide reuse with type safety. Constraints (bounds) say what a type must support.",
  tasks: ["generic function", "template", "type parameter", "reusable container"],
  code: {
    py: `from typing import TypeVar, Generic
T = TypeVar("T")
class Stack(Generic[T]):
    def __init__(self): self.items: list[T] = []
    def push(self, x: T): self.items.append(x)
    def pop(self) -> T: return self.items.pop()`,
    js: `// TypeScript
class Stack<T> {
  private items: T[] = [];
  push(x: T) { this.items.push(x); }
  pop(): T | undefined { return this.items.pop(); }
}`,
    java: `class Stack<T> {
    private final Deque<T> items = new ArrayDeque<>();
    void push(T x) { items.push(x); }
    T pop() { return items.pop(); }
}
static <T extends Comparable<T>> T max(T a, T b) { return a.compareTo(b) > 0 ? a : b; }`,
    cs: `class Stack<T> {
    private readonly List<T> _items = new();
    public void Push(T x) => _items.Add(x);
    public T Pop() { var x = _items[^1]; _items.RemoveAt(_items.Count - 1); return x; }
}
T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) > 0 ? a : b;`,
    cpp: `template <typename T>
T maxOf(T a, T b) { return a > b ? a : b; }
template <typename T>
class Stack {
    std::vector<T> items;
public:
    void push(T x) { items.push_back(std::move(x)); }
    T pop() { T x = items.back(); items.pop_back(); return x; }
};`,
    go: `func Max[T cmp.Ordered](a, b T) T {
    if a > b { return a }
    return b
}
type Stack[T any] struct{ items []T }
func (s *Stack[T]) Push(x T) { s.items = append(s.items, x) }`,
    rust: `fn max_of<T: PartialOrd>(a: T, b: T) -> T { if a > b { a } else { b } }
struct Stack<T> { items: Vec<T> }
impl<T> Stack<T> {
    fn push(&mut self, x: T) { self.items.push(x); }
    fn pop(&mut self) -> Option<T> { self.items.pop() }
}`
  },
  pit: ["Over-generic code is hard to read; start concrete and generalize when you have two real uses."],
  rel: ["types", "interfaces", "stacks-queues"] },

{ id: "enums", cat: "oop", name: "Enums & algebraic types", lvl: 2, g: "drawers",
  par: { t: "A traffic light", d: "A traffic light can only be red, amber or green, never 'purple'. An enum lists every allowed state, so the compiler can warn you if you forget to handle one." },
  what: "Enums name a fixed set of values. Rust enums, Swift enums, TypeScript unions, and Java sealed types can carry data per variant (sum types), which pairs beautifully with pattern matching for state machines.",
  tasks: ["enum", "fixed set of options", "state machine", "status codes"],
  code: {
    py: `from enum import Enum
class Light(Enum):
    RED = 1; AMBER = 2; GREEN = 3
def next_light(l):
    return {Light.RED: Light.GREEN, Light.GREEN: Light.AMBER, Light.AMBER: Light.RED}[l]`,
    js: `const Light = Object.freeze({ RED: "red", AMBER: "amber", GREEN: "green" });
// TypeScript: type Light = "red" | "amber" | "green";`,
    java: `enum Light { RED, AMBER, GREEN;
    Light next() { return switch (this) { case RED -> GREEN; case GREEN -> AMBER; case AMBER -> RED; }; }
}`,
    cs: `enum Light { Red, Amber, Green }
Light Next(Light l) => l switch { Light.Red => Light.Green, Light.Green => Light.Amber, _ => Light.Red };`,
    cpp: `enum class Light { Red, Amber, Green };
Light next(Light l) {
    switch (l) { case Light::Red: return Light::Green; case Light::Green: return Light::Amber; default: return Light::Red; }
}`,
    go: `type Light int
const (
    Red Light = iota
    Amber
    Green
)`,
    rust: `enum Shape { Circle { r: f64 }, Rect { w: f64, h: f64 } }   // variants carry data
fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle { r } => 3.14159 * r * r,
        Shape::Rect { w, h } => w * h,
    }
}`
  },
  pit: ["Storing enums as raw integers in files/databases breaks if you reorder them."],
  rel: ["switch", "state-machines", "types"] },

/* ---------------- ERRORS & DEBUGGING ---------------- */
{ id: "exceptions", cat: "errors", name: "Error handling", lvl: 2, g: "net",
  par: { t: "A circus safety net", d: "The acrobat (your code) tries a risky move. If they fall (an error), the safety net (catch) stops the fall and decides what happens next, instead of the whole show (program) ending." },
  what: "Exceptions (Python, JS, Java, C#, C++) jump out of normal flow to the nearest matching catch. Go returns error values; Rust returns Result<T, E> and uses ? to pass errors up. finally/defer/Drop clean up resources either way.",
  tasks: ["try catch", "handle error", "throw exception", "custom error", "finally cleanup", "program crashes"],
  code: {
    py: `class InsufficientFunds(Exception): pass
def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFunds(f"need {amount - balance} more")
    return balance - amount
try:
    withdraw(10, 50)
except InsufficientFunds as e:
    print("Declined:", e)
finally:
    print("done")`,
    js: `class InsufficientFunds extends Error {}
function withdraw(balance, amount) {
  if (amount > balance) throw new InsufficientFunds("need more");
  return balance - amount;
}
try { withdraw(10, 50); }
catch (e) { if (e instanceof InsufficientFunds) console.log("Declined:", e.message); else throw e; }
finally { console.log("done"); }`,
    java: `class InsufficientFunds extends Exception {
    InsufficientFunds(String m) { super(m); }
}
double withdraw(double bal, double amt) throws InsufficientFunds {
    if (amt > bal) throw new InsufficientFunds("need more");
    return bal - amt;
}
try { withdraw(10, 50); }
catch (InsufficientFunds e) { System.out.println("Declined: " + e.getMessage()); }`,
    cs: `class InsufficientFundsException(string m) : Exception(m);
decimal Withdraw(decimal bal, decimal amt) =>
    amt > bal ? throw new InsufficientFundsException("need more") : bal - amt;
try { Withdraw(10, 50); }
catch (InsufficientFundsException e) { Console.WriteLine($"Declined: {e.Message}"); }
finally { Console.WriteLine("done"); }`,
    cpp: `struct InsufficientFunds : std::runtime_error {
    using std::runtime_error::runtime_error;
};
double withdraw(double bal, double amt) {
    if (amt > bal) throw InsufficientFunds("need more");
    return bal - amt;
}
try { withdraw(10, 50); }
catch (const InsufficientFunds& e) { std::cerr << "Declined: " << e.what(); }`,
    go: `var ErrInsufficient = errors.New("insufficient funds")
func withdraw(bal, amt float64) (float64, error) {
    if amt > bal { return 0, fmt.Errorf("withdraw %.2f: %w", amt, ErrInsufficient) }
    return bal - amt, nil
}
if _, err := withdraw(10, 50); errors.Is(err, ErrInsufficient) {
    fmt.Println("Declined:", err)
}`,
    rust: `#[derive(Debug)]
enum BankError { Insufficient(f64) }
fn withdraw(bal: f64, amt: f64) -> Result<f64, BankError> {
    if amt > bal { return Err(BankError::Insufficient(amt - bal)); }
    Ok(bal - amt)
}
match withdraw(10.0, 50.0) {
    Ok(b) => println!("left {b}"),
    Err(e) => println!("Declined: {e:?}"),
}`
  },
  pit: ["Catching every exception and ignoring it hides bugs.", "Showing raw error details (stack traces, SQL) to users leaks information."],
  rel: ["validation", "logging", "debugging", "garbage-collection"] },

{ id: "validation", cat: "errors", name: "Input validation", lvl: 2, g: "shield",
  par: { t: "The bouncer at the door", d: "The bouncer checks every guest's ID before they enter: wrong age, no entry. Validating input at the door means everything inside the club can trust that guests are legit." },
  what: "Never trust data from users, files or the network. Check type, range, length, format and allowed values at the boundary, reject early with a clear message, and prefer allow-lists over deny-lists.",
  tasks: ["validate user input", "check email format", "sanitize input", "form validation", "prevent bad data"],
  code: {
    py: `from pydantic import BaseModel, EmailStr, Field
class SignUp(BaseModel):
    email: EmailStr
    age: int = Field(ge=13, le=120)
    username: str = Field(pattern=r"^[a-z0-9_]{3,20}$")
user = SignUp(email="a@b.com", age=30, username="ada_l")  # raises on bad data`,
    js: `// with zod
import { z } from "zod";
const SignUp = z.object({
  email: z.string().email(),
  age: z.number().int().min(13).max(120),
  username: z.string().regex(/^[a-z0-9_]{3,20}$/),
});
const result = SignUp.safeParse(input);
if (!result.success) console.log(result.error.issues);`,
    java: `// Jakarta Bean Validation
record SignUp(
    @Email String email,
    @Min(13) @Max(120) int age,
    @Pattern(regexp = "^[a-z0-9_]{3,20}$") String username) {}`,
    cs: `public record SignUp(
    [property: EmailAddress] string Email,
    [property: Range(13, 120)] int Age,
    [property: RegularExpression("^[a-z0-9_]{3,20}$")] string Username);`,
    cpp: `bool validUsername(const std::string& u) {
    static const std::regex re("^[a-z0-9_]{3,20}$");
    return std::regex_match(u, re);
}
if (age < 13 || age > 120) throw std::invalid_argument("age");`,
    go: `var userRe = regexp.MustCompile(\`^[a-z0-9_]{3,20}$\`)
func validate(u string, age int) error {
    if !userRe.MatchString(u) { return errors.New("bad username") }
    if age < 13 || age > 120 { return errors.New("bad age") }
    return nil
}`,
    rust: `fn validate(username: &str, age: u8) -> Result<(), String> {
    let ok = (3..=20).contains(&username.len())
        && username.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_');
    if !ok { return Err("bad username".into()); }
    if !(13..=120).contains(&age) { return Err("bad age".into()); }
    Ok(())
}`
  },
  pit: ["Validating only in the browser: attackers skip the browser. Always validate on the server too.", "Regex for emails can never be perfect; send a confirmation link instead."],
  rel: ["injection", "exceptions", "regex"] },

{ id: "logging", cat: "errors", name: "Logging", lvl: 2, g: "book",
  par: { t: "A ship's logbook", d: "The captain writes what happened, when, and how serious it was. When something goes wrong at sea, the logbook is how you reconstruct the voyage." },
  what: "Logs record events with a timestamp and level (DEBUG, INFO, WARNING, ERROR). Use a logging library instead of print, add context (user id, request id), and never log secrets or passwords. Structured (JSON) logs are easy to search.",
  tasks: ["log errors", "write log file", "debug messages", "log levels", "audit trail"],
  code: {
    py: `import logging
logging.basicConfig(level=logging.INFO, filename="app.log",
                    format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("payments")
log.info("charge ok user=%s amount=%s", user_id, amount)
log.exception("charge failed")   # includes the stack trace`,
    js: `// pino (fast structured logger)
import pino from "pino";
const log = pino({ level: "info" });
log.info({ userId, amount }, "charge ok");
log.error({ err }, "charge failed");`,
    java: `private static final Logger log = LoggerFactory.getLogger(Payments.class); // SLF4J
log.info("charge ok user={} amount={}", userId, amount);
log.error("charge failed", exception);`,
    cs: `// Microsoft.Extensions.Logging
logger.LogInformation("Charge ok {UserId} {Amount}", userId, amount);
logger.LogError(ex, "Charge failed for {UserId}", userId);`,
    cpp: `// spdlog
spdlog::info("charge ok user={} amount={}", user_id, amount);
spdlog::error("charge failed: {}", e.what());`,
    go: `logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
logger.Info("charge ok", "user", userID, "amount", amount)
logger.Error("charge failed", "err", err)`,
    rust: `// tracing crate
tracing::info!(user_id, amount, "charge ok");
tracing::error!(error = %e, "charge failed");`
  },
  pit: ["Logging passwords, tokens or full card numbers.", "Logging too much in hot loops slows the app and floods storage."],
  rel: ["exceptions", "debugging", "secrets"] },

{ id: "debugging", cat: "errors", name: "Debugging", lvl: 1, g: "bug",
  par: { t: "A detective at a crime scene", d: "Debugging is detective work: gather clues (error messages, logs), form a theory, test it by changing one thing, and narrow down the suspect line by line. Breakpoints freeze time so you can inspect the scene." },
  what: "Read the full error message and stack trace (it says where). Reproduce reliably, shrink the input, use a debugger (breakpoints, step over/into, watch variables), add assertions, and use version control to find which change broke it (git bisect). Explaining the code out loud (rubber-duck debugging) works surprisingly well.",
  tasks: ["fix a bug", "read stack trace", "breakpoint", "step through code", "why does my code not work", "assert"],
  code: {
    py: `def average(nums):
    assert len(nums) > 0, "empty list"
    breakpoint()            # drops into pdb: n=next, s=step, p var
    return sum(nums) / len(nums)
# python -m pdb script.py`,
    js: `function average(nums) {
  console.assert(nums.length > 0, "empty list");
  debugger;                 // pauses when DevTools is open
  return nums.reduce((a, b) => a + b) / nums.length;
}
// node --inspect app.js   then open chrome://inspect`,
    java: `// Set breakpoints in IntelliJ/VS Code; run with assertions enabled:
// java -ea Main
assert nums.length > 0 : "empty list";`,
    cs: `System.Diagnostics.Debug.Assert(nums.Length > 0, "empty list");
System.Diagnostics.Debugger.Break();   // pause in Visual Studio / Rider`,
    cpp: `#include <cassert>
assert(!nums.empty());
// g++ -g main.cpp && gdb ./a.out   (break, run, next, print x)
// compile with -fsanitize=address,undefined to catch memory bugs`,
    go: `// dlv debug ./cmd/app   (break main.go:20, continue, print x)
if len(nums) == 0 { panic("empty list") }`,
    rust: `debug_assert!(!nums.is_empty(), "empty list");
dbg!(&nums);   // prints file:line and value
// RUST_BACKTRACE=1 cargo run`
  },
  pit: ["Changing many things at once so you never learn which fixed it.", "Leaving debug prints and breakpoints in shipped code."],
  rel: ["logging", "unit-tests", "exceptions"] },

/* ---------------- MEMORY & PERFORMANCE ---------------- */
{ id: "memory-model", cat: "memory", name: "Stack, heap & references", lvl: 3, g: "chip",
  par: { t: "Desk vs warehouse", d: "The stack is your desk: small, fast, cleared when the task ends. The heap is a warehouse: huge and flexible, but you need an address slip (a reference/pointer) to find things, and someone must clear out what is no longer needed." },
  what: "Local variables and call frames live on the stack. Objects that outlive a function or vary in size live on the heap. A reference or pointer is the address of heap data. Two references to the same object see each other's changes.",
  tasks: ["pointer", "reference", "heap vs stack", "why did my copy change", "aliasing"],
  code: {
    py: `a = [1, 2, 3]
b = a            # same list (alias)
b.append(4)
print(a)         # [1, 2, 3, 4]
c = a.copy()     # shallow copy
import copy; d = copy.deepcopy(a)`,
    js: `const a = [1, 2, 3];
const b = a;               // alias
b.push(4);                 // a is [1,2,3,4]
const c = [...a];          // shallow copy
const d = structuredClone({ deep: { x: 1 } });`,
    java: `int[] a = {1, 2, 3};
int[] b = a;          // alias
b[0] = 99;            // a[0] is 99
int[] c = a.clone();  // copy`,
    cs: `struct PointS { public int X; }   // value type: copied
class PointC { public int X; }    // reference type: shared
var s1 = new PointS(); var s2 = s1; s2.X = 5;   // s1.X still 0
var c1 = new PointC(); var c2 = c1; c2.X = 5;   // c1.X is 5`,
    cpp: `int x = 5;                       // stack
int* p = &x;                     // pointer to x
*p = 6;                          // x is 6
auto h = std::make_unique<int>(7);  // heap, freed automatically`,
    go: `x := 5
p := &x
*p = 6           // x is 6
s := []int{1, 2}
t := s           // slices share the backing array
t[0] = 99        // s[0] is 99`,
    rust: `let a = vec![1, 2, 3];   // Vec header on stack, data on heap
let b = &a;              // borrow (reference)
let c = a.clone();       // explicit deep copy
let boxed = Box::new(5); // heap allocation`
  },
  pit: ["Shallow copies still share nested objects.", "Dangling pointers in C++ (using memory after it was freed)."],
  rel: ["parameters", "garbage-collection", "ownership"] },

{ id: "garbage-collection", cat: "memory", name: "Memory management (GC, RAII, ownership)", lvl: 3, g: "truck",
  par: { t: "Who takes out the trash?", d: "Garbage-collected languages have a cleaning crew that sweeps up objects nobody points to. C++ uses RAII: each object cleans its own room when it leaves. Rust's ownership is a strict landlord: every item has exactly one owner, and it is thrown out the moment the owner moves away." },
  what: "Garbage collection (Python, JS, Java, C#, Go) frees unreachable memory automatically at some cost in pauses. C++ relies on destructors and smart pointers (unique_ptr, shared_ptr). Rust enforces ownership and borrowing at compile time, giving safety without a GC.",
  tasks: ["memory leak", "free memory", "smart pointer", "garbage collector", "dispose resources"],
  code: {
    py: `# GC handles memory; use 'with' for other resources
with open("data.txt") as f:
    data = f.read()      # file closed automatically
import weakref           # references that don't keep objects alive`,
    js: `// GC automatic. Leaks come from forgotten references:
const handler = () => {/* ... */};
window.addEventListener("resize", handler);
window.removeEventListener("resize", handler); // clean up when done`,
    java: `try (var reader = Files.newBufferedReader(Path.of("data.txt"))) {
    System.out.println(reader.readLine());
} // closed automatically (AutoCloseable)`,
    cs: `using var stream = File.OpenRead("data.txt");  // Dispose() at end of scope
// IDisposable is for unmanaged resources; GC handles memory`,
    cpp: `{
    auto buf = std::make_unique<char[]>(1024);   // freed at end of scope
    auto shared = std::make_shared<Widget>();    // ref-counted
}   // destructors run here (RAII). Avoid raw new/delete.`,
    go: `f, err := os.Open("data.txt")
if err != nil { return err }
defer f.Close()    // runs when function returns`,
    rust: `fn main() {
    let s = String::from("hi");
    let t = s;            // ownership MOVES to t
    // println!("{s}");   // compile error: s no longer owns it
}   // t dropped (freed) here automatically`
  },
  pit: ["GC does not close files, sockets or database connections: do that yourself.", "Reference cycles with shared_ptr / Rc leak; break them with weak pointers."],
  rel: ["memory-model", "ownership", "garbage-collection"] },

{ id: "ownership", cat: "memory", name: "Ownership & borrowing (Rust)", lvl: 3, g: "key",
  par: { t: "A library book", d: "One person owns the book. Others can borrow it to read (many readers at once) or one person can borrow it to write notes in it, but never both at the same time. When the owner leaves, the book goes back." },
  what: "Rust's rules: each value has one owner; when the owner goes out of scope the value is dropped; you may have many immutable borrows (&T) OR one mutable borrow (&mut T) at a time. The compiler's borrow checker enforces this, eliminating use-after-free and data races.",
  tasks: ["borrow checker error", "move semantics", "lifetimes", "rust ownership"],
  code: {
    rust: `fn length(s: &String) -> usize { s.len() }      // borrow, don't take
fn shout(s: &mut String) { s.push('!'); }       // mutable borrow

let mut msg = String::from("hi");
let n = length(&msg);
shout(&mut msg);
let moved = msg;          // ownership moves
// msg is no longer usable here`,
    cpp: `// C++ analogue: move semantics
std::string msg = "hi";
std::string moved = std::move(msg);   // msg is now valid-but-unspecified
auto owner = std::make_unique<int>(5); // unique ownership`
  },
  pit: ["Fighting the borrow checker usually means data is shared in a confusing way: restructure, clone small data, or use Rc/Arc."],
  rel: ["garbage-collection", "memory-model", "threads"] },

{ id: "big-o", cat: "memory", name: "Big-O & performance", lvl: 2, g: "clock",
  par: { t: "Finding a name: phone book vs shoebox", d: "Finding a name in a sorted phone book takes a few flips (O(log n)). Finding it in a shoebox of loose cards means checking each one (O(n)). Comparing every card with every other card is O(n²): fine for 10 cards, hopeless for a million." },
  what: "Big-O describes how work grows with input size. Common classes: O(1) constant, O(log n) binary search, O(n) one pass, O(n log n) good sorting, O(n²) nested loops. Choosing the right data structure usually matters more than micro-optimizing. Measure with a profiler before optimizing.",
  tasks: ["make code faster", "time complexity", "profile code", "why is my program slow", "benchmark"],
  code: {
    py: `# O(n^2): nested loops
def has_dup_slow(xs):
    return any(xs[i] == xs[j] for i in range(len(xs)) for j in range(i+1, len(xs)))
# O(n): use a set
def has_dup(xs): return len(set(xs)) != len(xs)
# python -m cProfile -s cumtime app.py`,
    js: `const hasDup = xs => new Set(xs).size !== xs.length;   // O(n)
console.time("work"); doWork(); console.timeEnd("work");`,
    java: `boolean hasDup(List<Integer> xs) { return new HashSet<>(xs).size() != xs.size(); }
long t0 = System.nanoTime(); work(); long ms = (System.nanoTime() - t0) / 1_000_000;`,
    cs: `bool HasDup(IEnumerable<int> xs) => xs.Count() != xs.Distinct().Count();
var sw = System.Diagnostics.Stopwatch.StartNew(); Work(); Console.WriteLine(sw.ElapsedMilliseconds);`,
    cpp: `bool hasDup(const std::vector<int>& xs) {
    std::unordered_set<int> seen;
    for (int x : xs) if (!seen.insert(x).second) return true;
    return false;
}`,
    go: `func BenchmarkHasDup(b *testing.B) {      // go test -bench .
    for i := 0; i < b.N; i++ { hasDup(data) }
}`,
    rust: `use std::collections::HashSet;
fn has_dup(xs: &[i32]) -> bool { let s: HashSet<_> = xs.iter().collect(); s.len() != xs.len() }
let t = std::time::Instant::now(); work(); println!("{:?}", t.elapsed());`
  },
  pit: ["Optimizing code that is not the bottleneck.", "Ignoring I/O: one network call costs more than millions of additions."],
  rel: ["sorting", "searching", "hash-maps", "caching"] },

{ id: "caching", cat: "memory", name: "Caching & memoization", lvl: 2, g: "drawers",
  par: { t: "A notepad by the phone", d: "Instead of calling directory enquiries every time, you jot frequently used numbers on a notepad. Next time you check the notepad first. Just remember the numbers can go out of date." },
  what: "A cache stores results of expensive work (calculations, database queries, HTTP calls) for reuse. Memoization caches a function's results by its arguments. Hard parts: invalidation (when is it stale?) and size limits (LRU eviction).",
  tasks: ["cache results", "memoize", "speed up repeated calls", "lru cache", "redis"],
  code: {
    py: `from functools import lru_cache
@lru_cache(maxsize=1024)
def price(sku): return slow_lookup(sku)`,
    js: `const memo = new Map();
function price(sku) {
  if (!memo.has(sku)) memo.set(sku, slowLookup(sku));
  return memo.get(sku);
}`,
    java: `Map<String, Double> cache = new ConcurrentHashMap<>();
double price(String sku) { return cache.computeIfAbsent(sku, this::slowLookup); }`,
    cs: `// Microsoft.Extensions.Caching.Memory
var price = cache.GetOrCreate(sku, e => { e.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5); return SlowLookup(sku); });`,
    cpp: `std::unordered_map<std::string, double> cache;
double price(const std::string& sku) {
    if (auto it = cache.find(sku); it != cache.end()) return it->second;
    return cache[sku] = slowLookup(sku);
}`,
    go: `var cache sync.Map
func price(sku string) float64 {
    if v, ok := cache.Load(sku); ok { return v.(float64) }
    p := slowLookup(sku); cache.Store(sku, p); return p
}`,
    rust: `use std::collections::HashMap;
fn price(cache: &mut HashMap<String, f64>, sku: &str) -> f64 {
    *cache.entry(sku.to_string()).or_insert_with(|| slow_lookup(sku))
}`
  },
  pit: ["Caches that never expire grow forever and serve stale data.", "Caching per-user data in a shared cache can leak it to other users."],
  rel: ["big-o", "hash-maps", "recursion"] },

/* ---------------- MODULES & TOOLING ---------------- */
{ id: "modules", cat: "modules", name: "Modules & imports", lvl: 1, g: "toolbox",
  par: { t: "Borrowing tools from the shed", d: "Instead of forging a hammer every time, you go to the shed (a module or library) and take the hammer you need. Importing brings a ready-made tool into your workshop." },
  what: "Modules split code into files and namespaces. Imports pull in standard-library or third-party code. Export only what other modules should use. Avoid circular imports by layering modules.",
  tasks: ["import a library", "split code into files", "use another file", "namespace", "export function"],
  code: {
    py: `# utils.py
def slugify(s): return s.lower().replace(" ", "-")
# main.py
from utils import slugify
import json, os.path as p`,
    js: `// utils.js
export function slugify(s) { return s.toLowerCase().replaceAll(" ", "-"); }
// main.js
import { slugify } from "./utils.js";
import fs from "node:fs";`,
    java: `// src/com/acme/util/Text.java
package com.acme.util;
public class Text { public static String slugify(String s) { return s.toLowerCase().replace(" ", "-"); } }
// elsewhere
import com.acme.util.Text;`,
    cs: `namespace Acme.Util;
public static class Text { public static string Slugify(string s) => s.ToLower().Replace(" ", "-"); }
// elsewhere
using Acme.Util;`,
    cpp: `// text.h
#pragma once
#include <string>
std::string slugify(std::string s);
// main.cpp
#include "text.h"`,
    go: `// module github.com/acme/app, file util/text.go
package util
func Slugify(s string) string { return strings.ReplaceAll(strings.ToLower(s), " ", "-") } // Capital = exported
// main.go
import "github.com/acme/app/util"`,
    rust: `// src/util.rs
pub fn slugify(s: &str) -> String { s.to_lowercase().replace(' ', "-") }
// src/main.rs
mod util;
use util::slugify;`
  },
  pit: ["Circular imports.", "Importing everything (from x import *) pollutes the namespace."],
  rel: ["packages", "encapsulation"] },

{ id: "packages", cat: "modules", name: "Package managers & dependencies", lvl: 1, g: "book",
  par: { t: "A hardware store with a delivery list", d: "A package manager is a hardware store that delivers parts on your shopping list (manifest) and writes down exactly which batch arrived (lock file), so every builder gets identical parts." },
  what: "Package managers install third-party libraries and their dependencies, pin versions in a lock file, and isolate projects (virtual environments). Audit dependencies: each one is code you trust.",
  tasks: ["install a library", "add dependency", "virtual environment", "requirements file", "update packages", "vulnerable dependency"],
  code: {
    bash: `# Python
python -m venv .venv && . .venv/bin/activate
pip install requests && pip freeze > requirements.txt
# JavaScript
npm init -y && npm install express && npm audit
# Java (Maven) -> add <dependency> to pom.xml ; mvn install
# C#
dotnet add package Newtonsoft.Json
# C++
vcpkg install fmt
# Go
go mod init example.com/app && go get github.com/gorilla/websocket
# Rust
cargo add serde --features derive && cargo audit`
  },
  pit: ["Typosquatted packages with names one letter off.", "Not committing the lock file, so builds drift.", "Pulling in a huge library for one tiny function."],
  rel: ["modules", "supply-chain", "compile-run"] },

{ id: "compile-run", cat: "modules", name: "Compilers, interpreters & build tools", lvl: 2, g: "gear",
  par: { t: "Translator vs interpreter at a meeting", d: "A compiler is a translator who rewrites the whole book in your language before you read it: slow to prepare, fast to read. An interpreter translates live, sentence by sentence: start instantly, but slower overall." },
  what: "Compiled languages produce native binaries (C++, Go, Rust). JVM/.NET compile to bytecode then JIT-compile at runtime. Python and JS are interpreted/JIT-compiled. Build tools (Make, CMake, Maven, Gradle, dotnet, cargo, npm scripts, bundlers like Vite) automate compiling, testing and packaging.",
  tasks: ["build my project", "compile code", "make an executable", "bundle javascript"],
  code: {
    bash: `g++ -O2 -std=c++20 main.cpp -o app      # C++
go build -o app ./cmd/app                # Go
cargo build --release                    # Rust
dotnet publish -c Release                # C#
mvn package                              # Java -> target/app.jar
npx vite build                           # JS bundle for the browser
pyinstaller --onefile app.py             # Python -> single executable`
  },
  pit: ["Debug builds are much slower than release builds; benchmark release."],
  rel: ["packages", "deploy", "program"] },

{ id: "clean-code", cat: "modules", name: "Naming & clean code", lvl: 1, g: "ruler",
  par: { t: "A tidy, labelled kitchen", d: "In a tidy kitchen the jars are labelled, knives live in one drawer and every tool has one job. Anyone can cook there. Clean code is the same: good names, small functions, one place for each idea." },
  what: "Use descriptive names (total_price, not tp). Keep functions short and focused. Avoid duplication (DRY) but prefer clarity over cleverness. Follow each language's style guide and let formatters/linters enforce it.",
  tasks: ["naming conventions", "code style", "format code", "linter", "refactor"],
  code: {
    bash: `# formatters / linters per language
ruff format . && ruff check .         # Python (PEP 8: snake_case)
npx prettier -w . && npx eslint .     # JavaScript (camelCase)
mvn spotless:apply                    # Java (camelCase, PascalCase classes)
dotnet format                         # C# (PascalCase methods)
clang-format -i *.cpp && clang-tidy   # C++
gofmt -w . && go vet ./...            # Go (MixedCaps, exported = Capital)
cargo fmt && cargo clippy             # Rust (snake_case)`
  },
  pit: ["Abbreviations only you understand.", "Abstracting too early: wait until a pattern repeats three times."],
  rel: ["comments", "functions", "design-patterns"] }
);
