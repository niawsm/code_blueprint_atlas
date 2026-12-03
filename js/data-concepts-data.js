ATLAS.concepts.push(
/* ---------------- DATA STRUCTURES ---------------- */
{ id: "arrays", cat: "data", name: "Arrays & lists", lvl: 1, g: "shelf",
  par: { t: "A row of numbered lockers", d: "An array is a row of lockers numbered from 0. You can jump straight to locker 7 instantly, but squeezing a new locker into the middle means shifting all the others along." },
  what: "Ordered collections accessed by index (starting at 0 in all these languages). Fixed arrays have a set size; dynamic lists grow (Python list, JS Array, ArrayList, List<T>, std::vector, Go slice, Rust Vec). Index access is O(1); inserting at the front is O(n).",
  tasks: ["create a list", "add item to array", "remove item from list", "sort a list", "get last element", "array length", "slice"],
  code: {
    py: `items = ["a", "b", "c"]
items.append("d"); items.insert(0, "z"); items.remove("b")
print(items[0], items[-1], len(items), items[1:3])
items.sort(); last = items.pop()`,
    js: `const items = ["a", "b", "c"];
items.push("d"); items.unshift("z");
items.splice(items.indexOf("b"), 1);
console.log(items[0], items.at(-1), items.length, items.slice(1, 3));
items.sort(); const last = items.pop();`,
    java: `List<String> items = new ArrayList<>(List.of("a", "b", "c"));
items.add("d"); items.add(0, "z"); items.remove("b");
System.out.println(items.get(0) + items.get(items.size() - 1) + items.subList(1, 3));
Collections.sort(items);`,
    cs: `var items = new List<string> { "a", "b", "c" };
items.Add("d"); items.Insert(0, "z"); items.Remove("b");
Console.WriteLine($"{items[0]} {items[^1]} {items.Count}");
items.Sort();`,
    cpp: `std::vector<std::string> items{"a", "b", "c"};
items.push_back("d");
items.insert(items.begin(), "z");
items.erase(std::find(items.begin(), items.end(), "b"));
std::sort(items.begin(), items.end());
std::cout << items.front() << items.back() << items.size();`,
    go: `items := []string{"a", "b", "c"}
items = append(items, "d")
items = append([]string{"z"}, items...)
items = slices.DeleteFunc(items, func(s string) bool { return s == "b" })
slices.Sort(items)
fmt.Println(items[0], items[len(items)-1], len(items), items[1:3])`,
    rust: `let mut items = vec!["a", "b", "c"];
items.push("d"); items.insert(0, "z");
items.retain(|&s| s != "b");
items.sort();
println!("{} {:?} {} {:?}", items[0], items.last(), items.len(), &items[1..3]);`
  },
  pit: ["Index out of range errors: the last index is length - 1.", "Removing items while iterating forward skips elements."],
  rel: ["loops", "higher-order", "hash-maps", "sorting"] },

{ id: "hash-maps", cat: "data", name: "Dictionaries / hash maps", lvl: 1, g: "drawers",
  par: { t: "A coat check", d: "You hand over your coat and get a ticket number (the key). Later you hand over the ticket and instantly get your coat (the value) back, without searching every hook." },
  what: "Maps store key → value pairs with near O(1) lookup using hashing. Keys must be unique and hashable. Use them for lookups, counting, grouping, caches and configuration.",
  tasks: ["dictionary", "key value pairs", "count occurrences", "lookup table", "check if key exists", "group by", "word frequency"],
  code: {
    py: `stock = {"apple": 3, "pear": 0}
stock["kiwi"] = 7
print(stock.get("plum", 0), "apple" in stock)
for fruit, qty in stock.items(): print(fruit, qty)
from collections import Counter
print(Counter("mississippi").most_common(2))`,
    js: `const stock = new Map([["apple", 3], ["pear", 0]]);
stock.set("kiwi", 7);
console.log(stock.get("plum") ?? 0, stock.has("apple"));
for (const [fruit, qty] of stock) console.log(fruit, qty);
const counts = {};
for (const ch of "mississippi") counts[ch] = (counts[ch] ?? 0) + 1;`,
    java: `Map<String, Integer> stock = new HashMap<>();
stock.put("apple", 3); stock.put("kiwi", 7);
System.out.println(stock.getOrDefault("plum", 0) + " " + stock.containsKey("apple"));
for (var e : stock.entrySet()) System.out.println(e.getKey() + "=" + e.getValue());
stock.merge("apple", 1, Integer::sum);   // increment`,
    cs: `var stock = new Dictionary<string, int> { ["apple"] = 3, ["pear"] = 0 };
stock["kiwi"] = 7;
Console.WriteLine(stock.GetValueOrDefault("plum") + " " + stock.ContainsKey("apple"));
foreach (var (fruit, qty) in stock) Console.WriteLine($"{fruit} {qty}");
var counts = "mississippi".GroupBy(c => c).ToDictionary(g => g.Key, g => g.Count());`,
    cpp: `std::unordered_map<std::string, int> stock{{"apple", 3}, {"pear", 0}};
stock["kiwi"] = 7;
if (stock.contains("apple")) std::cout << stock.at("apple");   // C++20
for (const auto& [fruit, qty] : stock) std::cout << fruit << qty;`,
    go: `stock := map[string]int{"apple": 3, "pear": 0}
stock["kiwi"] = 7
if qty, ok := stock["apple"]; ok { fmt.Println(qty) }
for fruit, qty := range stock { fmt.Println(fruit, qty) }   // random order
delete(stock, "pear")`,
    rust: `use std::collections::HashMap;
let mut stock = HashMap::from([("apple", 3), ("pear", 0)]);
stock.insert("kiwi", 7);
println!("{:?} {}", stock.get("plum"), stock.contains_key("apple"));
*stock.entry("apple").or_insert(0) += 1;`
  },
  pit: ["Hash maps are unordered in Go and Rust (and were in old Python).", "Using mutable objects as keys."],
  rel: ["arrays", "sets", "caching", "json"] },

{ id: "sets", cat: "data", name: "Sets", lvl: 1, g: "sieve",
  par: { t: "A guest list", d: "A guest list has each name once; adding someone twice changes nothing. Checking whether someone is on the list is instant, and you can compare two lists: who is on both (intersection), on either (union)." },
  what: "Unordered collections of unique items with fast membership tests. Great for de-duplicating, visited-tracking in graph searches, and comparing groups.",
  tasks: ["remove duplicates", "unique values", "intersection of two lists", "check membership fast"],
  code: {
    py: `a = {1, 2, 3}; b = {2, 3, 4}
print(a & b, a | b, a - b, 2 in a)
unique = list(set([3, 1, 3, 2]))`,
    js: `const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
const both = [...a].filter(x => b.has(x));
const unique = [...new Set([3, 1, 3, 2])];`,
    java: `Set<Integer> a = new HashSet<>(Set.of(1, 2, 3));
Set<Integer> b = Set.of(2, 3, 4);
a.retainAll(b);   // intersection in place`,
    cs: `var a = new HashSet<int> { 1, 2, 3 };
a.IntersectWith(new[] { 2, 3, 4 });
var unique = new[] { 3, 1, 3, 2 }.Distinct().ToList();`,
    cpp: `std::set<int> a{1, 2, 3}, b{2, 3, 4}, both;
std::set_intersection(a.begin(), a.end(), b.begin(), b.end(), std::inserter(both, both.begin()));`,
    go: `seen := map[string]struct{}{}   // Go idiom for a set
seen["x"] = struct{}{}
if _, ok := seen["x"]; ok { fmt.Println("present") }`,
    rust: `use std::collections::HashSet;
let a: HashSet<i32> = [1, 2, 3].into();
let b: HashSet<i32> = [2, 3, 4].into();
let both: HashSet<_> = a.intersection(&b).collect();`
  },
  pit: ["Sets do not keep insertion order (except JS Set and Python dict keys)."],
  rel: ["hash-maps", "arrays", "graph-search"] },

{ id: "structs", cat: "data", name: "Records, structs & tuples", lvl: 1, g: "file",
  par: { t: "A filled-in form", d: "A struct is a paper form with named fields (name, age, email). A tuple is a quick sticky note with values in a fixed order but no field labels." },
  what: "Group related values into one unit. Records/data classes give you equality, printing and immutability for free. Tuples are lightweight and positional, handy for returning two things from a function.",
  tasks: ["return multiple values", "data class", "struct", "record type", "tuple"],
  code: {
    py: `from dataclasses import dataclass
@dataclass(frozen=True)
class Point:
    x: float
    y: float
p = Point(1, 2)
def min_max(xs): return min(xs), max(xs)   # tuple
lo, hi = min_max([4, 1, 9])`,
    js: `const p = { x: 1, y: 2 };              // object literal
const { x, y } = p;                      // destructure
function minMax(xs) { return [Math.min(...xs), Math.max(...xs)]; }
const [lo, hi] = minMax([4, 1, 9]);`,
    java: `record Point(double x, double y) {}
var p = new Point(1, 2);
System.out.println(p.x() + " " + p);   // Point[x=1.0, y=2.0]`,
    cs: `record Point(double X, double Y);
var p = new Point(1, 2);
var moved = p with { X = 5 };          // non-destructive copy
(int lo, int hi) MinMax(int[] xs) => (xs.Min(), xs.Max());`,
    cpp: `struct Point { double x, y; };
Point p{1, 2};
auto minMax(const std::vector<int>& xs) {
    auto [lo, hi] = std::minmax_element(xs.begin(), xs.end());
    return std::pair{*lo, *hi};
}`,
    go: `type Point struct{ X, Y float64 }
p := Point{X: 1, Y: 2}
func minMax(xs []int) (int, int) { return slices.Min(xs), slices.Max(xs) }
lo, hi := minMax([]int{4, 1, 9})`,
    rust: `#[derive(Debug, Clone, Copy, PartialEq)]
struct Point { x: f64, y: f64 }
let p = Point { x: 1.0, y: 2.0 };
fn min_max(xs: &[i32]) -> (i32, i32) { (*xs.iter().min().unwrap(), *xs.iter().max().unwrap()) }`
  },
  pit: ["Tuples with many fields become unreadable: switch to a named struct."],
  rel: ["classes", "json", "hash-maps"] },

{ id: "stacks-queues", cat: "data", name: "Stacks & queues", lvl: 2, g: "layers",
  par: { t: "A stack of plates vs a checkout line", d: "A stack is a pile of plates: the last plate placed is the first one taken (LIFO). A queue is a supermarket line: first come, first served (FIFO). Undo buttons use stacks; print jobs use queues." },
  what: "Stack: push/pop at one end (undo history, call stack, bracket matching, DFS). Queue: enqueue at back, dequeue at front (task scheduling, BFS, message buffers). Deques allow both ends. Priority queues pop the most important item first.",
  tasks: ["undo feature", "queue of tasks", "stack data structure", "priority queue", "process in order"],
  code: {
    py: `stack = []; stack.append(1); stack.append(2); stack.pop()     # 2
from collections import deque
q = deque(); q.append("job1"); q.append("job2"); q.popleft()   # job1
import heapq
pq = []; heapq.heappush(pq, (1, "urgent")); heapq.heappop(pq)`,
    js: `const stack = []; stack.push(1); stack.push(2); stack.pop();  // 2
const queue = []; queue.push("job1"); queue.push("job2"); queue.shift(); // job1 (O(n); use a ring buffer for big queues)`,
    java: `Deque<Integer> stack = new ArrayDeque<>(); stack.push(1); stack.pop();
Queue<String> q = new ArrayDeque<>(); q.offer("job1"); q.poll();
PriorityQueue<Integer> pq = new PriorityQueue<>(); pq.add(5); pq.add(1); pq.poll(); // 1`,
    cs: `var stack = new Stack<int>(); stack.Push(1); stack.Pop();
var q = new Queue<string>(); q.Enqueue("job1"); q.Dequeue();
var pq = new PriorityQueue<string, int>(); pq.Enqueue("urgent", 1); pq.Dequeue();`,
    cpp: `std::stack<int> s; s.push(1); s.pop();
std::queue<std::string> q; q.push("job1"); q.front(); q.pop();
std::priority_queue<int> pq; pq.push(5); pq.top();   // max-heap`,
    go: `stack := []int{}
stack = append(stack, 1)
top := stack[len(stack)-1]; stack = stack[:len(stack)-1]
queue := []string{"job1", "job2"}
next := queue[0]; queue = queue[1:]
_ = top; _ = next   // container/heap for priority queues`,
    rust: `let mut stack = vec![1, 2]; stack.pop();
use std::collections::{VecDeque, BinaryHeap};
let mut q = VecDeque::new(); q.push_back("job1"); q.pop_front();
let mut pq = BinaryHeap::new(); pq.push(5); pq.pop();   // max first`
  },
  pit: ["Popping from an empty stack or queue.", "Using a plain array as a queue with shift() is O(n) per dequeue."],
  rel: ["arrays", "graph-search", "recursion"] },

{ id: "linked-lists", cat: "data", name: "Linked lists", lvl: 3, g: "branch",
  par: { t: "A treasure hunt", d: "Each clue tells you where the next clue is hidden. Adding a new clue in the middle is easy (just change one pointer), but to reach clue 50 you have to follow the first 49." },
  what: "Nodes holding a value and a pointer to the next node. O(1) insert/remove when you have the node, O(n) indexed access. Rare in everyday code (arrays are usually faster due to caching) but essential for understanding pointers, LRU caches and interview questions.",
  tasks: ["linked list", "node next pointer", "reverse linked list"],
  code: {
    py: `class Node:
    def __init__(self, val, nxt=None): self.val, self.next = val, nxt
def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev`,
    js: `class Node { constructor(val, next = null) { this.val = val; this.next = next; } }
function reverse(head) {
  let prev = null;
  while (head) { [head.next, prev, head] = [prev, head, head.next]; }
  return prev;
}`,
    java: `class Node { int val; Node next; Node(int v) { val = v; } }
Node reverse(Node head) {
    Node prev = null;
    while (head != null) { Node nxt = head.next; head.next = prev; prev = head; head = nxt; }
    return prev;
}`,
    cs: `class Node(int val) { public int Val = val; public Node? Next; }
// LinkedList<T> exists in System.Collections.Generic`,
    cpp: `struct Node { int val; std::unique_ptr<Node> next; };
// std::list<T> is a ready-made doubly linked list`,
    go: `type Node struct { Val int; Next *Node }
func reverse(head *Node) *Node {
    var prev *Node
    for head != nil { head.Next, prev, head = prev, head, head.Next }
    return prev
}`,
    rust: `struct Node { val: i32, next: Option<Box<Node>> }
fn reverse(mut head: Option<Box<Node>>) -> Option<Box<Node>> {
    let mut prev = None;
    while let Some(mut n) = head { head = n.next.take(); n.next = prev; prev = Some(n); }
    prev
}`
  },
  pit: ["Losing the rest of the list by overwriting next before saving it."],
  rel: ["arrays", "memory-model", "trees"] },

{ id: "trees", cat: "data", name: "Trees", lvl: 2, g: "tree",
  par: { t: "A family tree or a company org chart", d: "One root at the top, each person has children below them, and there are no loops. Folders on your disk, the HTML page structure (DOM) and menu systems are all trees." },
  what: "Hierarchical nodes with children. Binary search trees keep items sorted for O(log n) search; heaps power priority queues; tries index words for autocomplete. Traversal orders: depth-first (pre/in/post-order) and breadth-first.",
  tasks: ["tree structure", "folder hierarchy", "binary search tree", "traverse tree", "autocomplete trie", "nested menu"],
  code: {
    py: `class Node:
    def __init__(self, name, children=None):
        self.name, self.children = name, children or []
def walk(node, depth=0):
    print("  " * depth + node.name)
    for c in node.children: walk(c, depth + 1)
walk(Node("root", [Node("docs", [Node("a.txt")]), Node("src")]))`,
    js: `const tree = { name: "root", children: [{ name: "docs", children: [{ name: "a.txt", children: [] }] }] };
function walk(node, depth = 0) {
  console.log("  ".repeat(depth) + node.name);
  node.children.forEach(c => walk(c, depth + 1));
}`,
    java: `record Node(String name, List<Node> children) {}
void walk(Node n, int depth) {
    System.out.println("  ".repeat(depth) + n.name());
    for (Node c : n.children()) walk(c, depth + 1);
}
TreeMap<String, Integer> sorted = new TreeMap<>();   // red-black tree`,
    cs: `record Node(string Name, List<Node> Children);
void Walk(Node n, int depth = 0) {
    Console.WriteLine(new string(' ', depth * 2) + n.Name);
    foreach (var c in n.Children) Walk(c, depth + 1);
}
var sorted = new SortedDictionary<string, int>();`,
    cpp: `struct Node { std::string name; std::vector<Node> children; };
void walk(const Node& n, int depth = 0) {
    std::cout << std::string(depth * 2, ' ') << n.name << "\\n";
    for (const auto& c : n.children) walk(c, depth + 1);
}
std::map<std::string, int> sorted;   // balanced BST`,
    go: `type Node struct { Name string; Children []*Node }
func walk(n *Node, depth int) {
    fmt.Println(strings.Repeat("  ", depth) + n.Name)
    for _, c := range n.Children { walk(c, depth+1) }
}`,
    rust: `struct Node { name: String, children: Vec<Node> }
fn walk(n: &Node, depth: usize) {
    println!("{}{}", "  ".repeat(depth), n.name);
    for c in &n.children { walk(c, depth + 1); }
}
let sorted: std::collections::BTreeMap<String, i32> = Default::default();`
  },
  pit: ["Unbalanced BSTs degrade to linked lists (O(n)); use library balanced trees."],
  rel: ["recursion", "graph-search", "dom"] },

{ id: "graphs", cat: "data", name: "Graphs", lvl: 3, g: "spider",
  par: { t: "A subway map", d: "Stations are nodes and tracks are edges. Some tracks are one-way (directed), some have travel times (weights). Route planners, social networks and network maps are all graphs." },
  what: "Nodes connected by edges, stored as adjacency lists (map from node to neighbours) or matrices. Used for routing, dependency resolution, recommendations, network topology and social graphs.",
  tasks: ["graph", "shortest path", "network of connections", "adjacency list", "friends of friends", "dependency order"],
  code: {
    py: `graph = {
    "A": ["B", "C"],
    "B": ["D"],
    "C": ["D"],
    "D": [],
}
from graphlib import TopologicalSorter
print(list(TopologicalSorter({"app": {"lib"}, "lib": {"core"}}).static_order()))`,
    js: `const graph = new Map([["A", ["B", "C"]], ["B", ["D"]], ["C", ["D"]], ["D", []]]);
const neighbours = graph.get("A");`,
    java: `Map<String, List<String>> graph = Map.of(
    "A", List.of("B", "C"), "B", List.of("D"), "C", List.of("D"), "D", List.of());`,
    cs: `var graph = new Dictionary<string, List<string>> {
    ["A"] = new() { "B", "C" }, ["B"] = new() { "D" }, ["C"] = new() { "D" }, ["D"] = new() };`,
    cpp: `std::unordered_map<std::string, std::vector<std::string>> graph{
    {"A", {"B", "C"}}, {"B", {"D"}}, {"C", {"D"}}, {"D", {}}};`,
    go: `graph := map[string][]string{"A": {"B", "C"}, "B": {"D"}, "C": {"D"}, "D": {}}`,
    rust: `let graph: HashMap<&str, Vec<&str>> = HashMap::from([
    ("A", vec!["B", "C"]), ("B", vec!["D"]), ("C", vec!["D"]), ("D", vec![])]);`
  },
  pit: ["Forgetting to track visited nodes leads to infinite loops on cycles."],
  rel: ["graph-search", "trees", "hash-maps"] },

/* ---------------- DATA HANDLING & STORAGE ---------------- */
{ id: "json", cat: "store", name: "JSON & serialization", lvl: 1, g: "mail",
  par: { t: "Flat-pack furniture", d: "Serialization flattens an object into a box of labelled parts (text or bytes) so it can be shipped or stored. Deserialization assembles it again at the other end, following the labels." },
  what: "JSON is the lingua franca of web APIs and config files: objects, arrays, strings, numbers, booleans and null. Other formats: YAML/TOML (config), XML (legacy/enterprise), Protocol Buffers/MessagePack (compact binary). Never deserialize untrusted data with formats that can execute code (Python pickle, Java native serialization).",
  tasks: ["parse json", "convert object to json", "read json file", "save settings", "serialize", "deserialize"],
  code: {
    py: `import json
user = {"name": "Ada", "langs": ["py", "js"], "admin": False}
text = json.dumps(user, indent=2)
back = json.loads(text)
with open("user.json", "w") as f: json.dump(user, f)`,
    js: `const user = { name: "Ada", langs: ["py", "js"], admin: false };
const text = JSON.stringify(user, null, 2);
const back = JSON.parse(text);
const data = await (await fetch("/api/user")).json();`,
    java: `// Jackson
ObjectMapper mapper = new ObjectMapper();
record User(String name, List<String> langs, boolean admin) {}
String text = mapper.writeValueAsString(new User("Ada", List.of("py"), false));
User back = mapper.readValue(text, User.class);`,
    cs: `using System.Text.Json;
record User(string Name, List<string> Langs, bool Admin);
string text = JsonSerializer.Serialize(new User("Ada", ["py"], false));
User? back = JsonSerializer.Deserialize<User>(text);`,
    cpp: `// nlohmann/json
#include <nlohmann/json.hpp>
nlohmann::json user = {{"name", "Ada"}, {"langs", {"py", "js"}}, {"admin", false}};
std::string text = user.dump(2);
auto back = nlohmann::json::parse(text);`,
    go: `type User struct {
    Name  string   \`json:"name"\`
    Langs []string \`json:"langs"\`
    Admin bool     \`json:"admin"\`
}
b, _ := json.MarshalIndent(User{"Ada", []string{"py"}, false}, "", "  ")
var back User
err := json.Unmarshal(b, &back)`,
    rust: `use serde::{Serialize, Deserialize};
#[derive(Serialize, Deserialize)]
struct User { name: String, langs: Vec<String>, admin: bool }
let text = serde_json::to_string_pretty(&user)?;
let back: User = serde_json::from_str(&text)?;`
  },
  pit: ["Large integers lose precision in JS JSON (beyond 2^53).", "Dates have no JSON type: agree on ISO 8601 strings."],
  rel: ["files", "http-client", "rest-api", "structs"] },

{ id: "csv", cat: "store", name: "CSV & spreadsheets", lvl: 1, g: "shelf",
  par: { t: "A ledger book", d: "Each line is a row in the ledger, columns separated by commas. Simple enough to open in any spreadsheet, but tricky when a cell itself contains a comma (quotes save the day)." },
  what: "Comma-separated values are a universal tabular format. Always use a CSV library: hand-splitting on commas breaks on quoted fields. For analysis, dataframe libraries (pandas, Polars) load, filter and aggregate tables.",
  tasks: ["read csv", "write csv", "export to spreadsheet", "parse table data", "pandas"],
  code: {
    py: `import csv
with open("sales.csv", newline="") as f:
    for row in csv.DictReader(f):
        print(row["product"], float(row["amount"]))
import pandas as pd
df = pd.read_csv("sales.csv"); print(df.groupby("product")["amount"].sum())`,
    js: `// papaparse (browser or node)
import Papa from "papaparse";
const { data } = Papa.parse(csvText, { header: true, dynamicTyping: true });
data.forEach(r => console.log(r.product, r.amount));`,
    java: `// OpenCSV
try (var reader = new CSVReader(new FileReader("sales.csv"))) {
    for (String[] row : reader) System.out.println(row[0] + " " + row[1]);
}`,
    cs: `// CsvHelper
using var reader = new StreamReader("sales.csv");
using var csv = new CsvReader(reader, CultureInfo.InvariantCulture);
var rows = csv.GetRecords<Sale>().ToList();`,
    cpp: `std::ifstream in("sales.csv");
std::string line;
while (std::getline(in, line)) {
    std::stringstream ss(line); std::string product, amount;
    std::getline(ss, product, ','); std::getline(ss, amount, ',');   // naive: no quotes
}`,
    go: `f, _ := os.Open("sales.csv")
defer f.Close()
records, err := csv.NewReader(f).ReadAll()
for _, r := range records { fmt.Println(r[0], r[1]) }`,
    rust: `// csv crate
let mut rdr = csv::Reader::from_path("sales.csv")?;
for result in rdr.records() { let rec = result?; println!("{} {}", &rec[0], &rec[1]); }`
  },
  pit: ["Spreadsheet apps execute cells starting with = + - @ (CSV injection): escape them on export.", "Different locales use ; and decimal commas."],
  rel: ["files", "json", "databases"] },

{ id: "databases", cat: "store", name: "Databases & SQL", lvl: 2, g: "database",
  par: { t: "A warehouse with a clerk", d: "A database is a warehouse with labelled shelves (tables) and a clerk (the query engine). You hand the clerk a precise request slip (SQL) and they fetch, add or update items, keeping a log so nothing is lost even if the power fails." },
  what: "Relational databases (SQLite, PostgreSQL, MySQL, SQL Server) store rows in tables with relations, queried with SQL. Key ideas: primary/foreign keys, indexes for speed, transactions (all-or-nothing), and parameterized queries to prevent SQL injection. NoSQL stores (MongoDB, Redis, DynamoDB) trade structure for flexibility or speed.",
  tasks: ["save data permanently", "sql query", "connect to database", "sqlite", "insert row", "transaction", "store users"],
  code: {
    sql: `CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_users_email ON users(email);
INSERT INTO users (email) VALUES ('ada@example.com');
SELECT id, email FROM users WHERE email LIKE '%@example.com' ORDER BY id;`,
    py: `import sqlite3
con = sqlite3.connect("app.db")
con.execute("CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE)")
with con:   # transaction: commit or roll back
    con.execute("INSERT INTO users(email) VALUES (?)", (email,))   # parameterized!
rows = con.execute("SELECT id, email FROM users").fetchall()`,
    js: `// better-sqlite3 (Node)
import Database from "better-sqlite3";
const db = new Database("app.db");
db.prepare("CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE)").run();
db.prepare("INSERT INTO users(email) VALUES (?)").run(email);
const rows = db.prepare("SELECT * FROM users").all();`,
    java: `try (Connection con = DriverManager.getConnection("jdbc:sqlite:app.db");
     PreparedStatement ps = con.prepareStatement("INSERT INTO users(email) VALUES (?)")) {
    ps.setString(1, email);
    ps.executeUpdate();
}`,
    cs: `// Microsoft.Data.Sqlite
using var con = new SqliteConnection("Data Source=app.db"); con.Open();
var cmd = con.CreateCommand();
cmd.CommandText = "INSERT INTO users(email) VALUES ($email)";
cmd.Parameters.AddWithValue("$email", email);
cmd.ExecuteNonQuery();`,
    cpp: `// sqlite3 C API
sqlite3* db; sqlite3_open("app.db", &db);
sqlite3_stmt* st;
sqlite3_prepare_v2(db, "INSERT INTO users(email) VALUES (?)", -1, &st, nullptr);
sqlite3_bind_text(st, 1, email.c_str(), -1, SQLITE_TRANSIENT);
sqlite3_step(st); sqlite3_finalize(st); sqlite3_close(db);`,
    go: `db, err := sql.Open("sqlite3", "app.db")
_, err = db.Exec("INSERT INTO users(email) VALUES (?)", email)
rows, err := db.Query("SELECT id, email FROM users")
defer rows.Close()
for rows.Next() { var id int; var e string; rows.Scan(&id, &e) }`,
    rust: `// rusqlite
let conn = rusqlite::Connection::open("app.db")?;
conn.execute("INSERT INTO users(email) VALUES (?1)", [&email])?;
let mut stmt = conn.prepare("SELECT id, email FROM users")?;`
  },
  pit: ["Building SQL by string concatenation (SQL injection).", "No index on columns you search by.", "Opening a new connection per query instead of pooling."],
  rel: ["orm", "injection", "transactions", "json"] },

{ id: "orm", cat: "store", name: "ORMs & data models", lvl: 2, g: "blueprint",
  par: { t: "An interpreter at the warehouse", d: "An ORM translates between your objects and the database clerk's SQL. You say 'save this customer', it writes the request slip for you. Convenient, but you should still know what it asks the clerk to do." },
  what: "Object-relational mappers (SQLAlchemy, Django ORM, Prisma, Hibernate/JPA, Entity Framework, GORM, Diesel/SeaORM) map tables to classes, handle migrations and build parameterized queries. Watch for the N+1 query problem.",
  tasks: ["orm", "model class to table", "migrations", "entity framework", "prisma"],
  code: {
    py: `# SQLAlchemy 2.x
class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(unique=True)
with Session(engine) as s:
    s.add(User(email="ada@example.com")); s.commit()
    ada = s.scalars(select(User).where(User.email.like("%ada%"))).first()`,
    js: `// Prisma
const user = await prisma.user.create({ data: { email: "ada@example.com" } });
const users = await prisma.user.findMany({ where: { email: { contains: "ada" } } });`,
    java: `@Entity class User { @Id @GeneratedValue Long id; @Column(unique = true) String email; }
interface UserRepo extends JpaRepository<User, Long> { Optional<User> findByEmail(String e); }`,
    cs: `public class User { public int Id { get; set; } public string Email { get; set; } = ""; }
db.Users.Add(new User { Email = "ada@example.com" });
await db.SaveChangesAsync();
var ada = await db.Users.FirstOrDefaultAsync(u => u.Email.Contains("ada"));`,
    go: `type User struct { ID uint; Email string \`gorm:"unique"\` }
db.Create(&User{Email: "ada@example.com"})
var u User; db.Where("email LIKE ?", "%ada%").First(&u)`,
    rust: `// SeaORM / Diesel generate models from the schema
let ada = User::find().filter(user::Column::Email.contains("ada")).one(&db).await?;`
  },
  pit: ["N+1 queries: loading a list then querying each item's relation one by one.", "Letting the ORM auto-migrate production without review."],
  rel: ["databases", "classes", "arch-layers"] },

{ id: "transactions", cat: "store", name: "Transactions & consistency", lvl: 3, g: "lock",
  par: { t: "A bank transfer at the counter", d: "Moving money means debiting one account and crediting another. If the power fails half-way, neither should happen. A transaction is the teller's promise: both steps or none." },
  what: "ACID: Atomic (all or nothing), Consistent (rules hold), Isolated (concurrent transactions don't see half-done work), Durable (survives crashes). Use transactions for any multi-step write. Distributed systems use idempotency keys and sagas.",
  tasks: ["all or nothing update", "rollback", "commit", "money transfer safely", "atomic"],
  code: {
    sql: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- or ROLLBACK on any error`,
    py: `with con:   # sqlite3: commits on success, rolls back on exception
    con.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", (100, 1))
    con.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (100, 2))`,
    java: `con.setAutoCommit(false);
try { debit.executeUpdate(); credit.executeUpdate(); con.commit(); }
catch (SQLException e) { con.rollback(); throw e; }`,
    cs: `using var tx = await db.Database.BeginTransactionAsync();
from.Balance -= 100; to.Balance += 100;
await db.SaveChangesAsync();
await tx.CommitAsync();`,
    go: `tx, err := db.Begin()
if err != nil { return err }
defer tx.Rollback()   // no-op after Commit
if _, err = tx.Exec("UPDATE accounts SET balance = balance - 100 WHERE id = 1"); err != nil { return err }
if _, err = tx.Exec("UPDATE accounts SET balance = balance + 100 WHERE id = 2"); err != nil { return err }
return tx.Commit()`
  },
  pit: ["Reading a value, computing in app code, then writing it back without a lock (lost update)."],
  rel: ["databases", "race-conditions"] },

{ id: "regex", cat: "store", name: "Regular expressions", lvl: 2, g: "sieve",
  par: { t: "A stencil or a sieve", d: "A regex is a stencil you slide over text: only shapes that fit the pattern show through. Use it to find phone numbers, validate formats or pull dates out of a log file." },
  what: "A compact pattern language: . any char, \\d digit, \\w word char, + one or more, * zero or more, ? optional, [abc] class, ^ $ anchors, ( ) capture groups. Great for matching and extracting; terrible for parsing nested formats like HTML.",
  tasks: ["regex", "find pattern in text", "extract numbers from string", "validate phone number", "search and replace pattern", "parse log file"],
  code: {
    py: `import re
log = "2026-12-03 ERROR disk full; 2026-12-04 WARN cpu"
for date, level in re.findall(r"(\\d{4}-\\d{2}-\\d{2}) (ERROR|WARN)", log):
    print(date, level)
clean = re.sub(r"\\s+", " ", "too    many   spaces")`,
    js: `const log = "2026-12-03 ERROR disk full; 2026-12-04 WARN cpu";
for (const m of log.matchAll(/(\\d{4}-\\d{2}-\\d{2}) (ERROR|WARN)/g)) console.log(m[1], m[2]);
const clean = "too    many".replace(/\\s+/g, " ");`,
    java: `Pattern p = Pattern.compile("(\\\\d{4}-\\\\d{2}-\\\\d{2}) (ERROR|WARN)");
Matcher m = p.matcher(log);
while (m.find()) System.out.println(m.group(1) + " " + m.group(2));`,
    cs: `foreach (Match m in Regex.Matches(log, @"(\\d{4}-\\d{2}-\\d{2}) (ERROR|WARN)"))
    Console.WriteLine($"{m.Groups[1]} {m.Groups[2]}");`,
    cpp: `std::regex re(R"((\\d{4}-\\d{2}-\\d{2}) (ERROR|WARN))");
for (std::sregex_iterator it(log.begin(), log.end(), re), end; it != end; ++it)
    std::cout << (*it)[1] << " " << (*it)[2] << "\\n";`,
    go: `re := regexp.MustCompile(\`(\\d{4}-\\d{2}-\\d{2}) (ERROR|WARN)\`)
for _, m := range re.FindAllStringSubmatch(log, -1) { fmt.Println(m[1], m[2]) }`,
    rust: `let re = regex::Regex::new(r"(\\d{4}-\\d{2}-\\d{2}) (ERROR|WARN)").unwrap();
for c in re.captures_iter(log) { println!("{} {}", &c[1], &c[2]); }`
  },
  pit: ["Catastrophic backtracking: patterns like (a+)+ can freeze on crafted input (ReDoS).", "Forgetting to escape special characters such as . and +."],
  rel: ["strings", "validation", "logging"] },

{ id: "dates", cat: "store", name: "Dates, times & time zones", lvl: 2, g: "clock",
  par: { t: "Clocks on a hotel lobby wall", d: "The lobby shows London, New York and Tokyo at once: same moment, different local readings. Store the moment once (UTC), and only convert to a local clock when showing it to a person." },
  what: "Store timestamps in UTC (or with offset), convert at the edges, use ISO 8601 strings for exchange, and use timezone-aware libraries for arithmetic across daylight-saving changes. Use monotonic clocks to measure durations.",
  tasks: ["current date time", "format date", "time zone conversion", "add days to date", "difference between dates", "timestamp"],
  code: {
    py: `from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
now = datetime.now(timezone.utc)
tokyo = now.astimezone(ZoneInfo("Asia/Tokyo"))
due = now + timedelta(days=7)
print(now.isoformat(), tokyo.strftime("%Y-%m-%d %H:%M"))`,
    js: `const now = new Date();
console.log(now.toISOString());   // UTC
console.log(now.toLocaleString("en-GB", { timeZone: "Asia/Tokyo" }));
const due = new Date(now.getTime() + 7 * 864e5);`,
    java: `Instant now = Instant.now();
ZonedDateTime tokyo = now.atZone(ZoneId.of("Asia/Tokyo"));
LocalDate due = LocalDate.now().plusDays(7);
long days = ChronoUnit.DAYS.between(LocalDate.now(), due);`,
    cs: `var now = DateTimeOffset.UtcNow;
var tokyo = TimeZoneInfo.ConvertTime(now, TimeZoneInfo.FindSystemTimeZoneById("Asia/Tokyo"));
var due = now.AddDays(7);
Console.WriteLine(now.ToString("O"));`,
    cpp: `using namespace std::chrono;
auto now = system_clock::now();
auto due = now + days{7};
std::cout << std::format("{:%Y-%m-%d %H:%M}", floor<minutes>(now));`,
    go: `now := time.Now().UTC()
loc, _ := time.LoadLocation("Asia/Tokyo")
fmt.Println(now.Format(time.RFC3339), now.In(loc).Format("2006-01-02 15:04"))
due := now.AddDate(0, 0, 7)`,
    rust: `// chrono
let now = chrono::Utc::now();
let due = now + chrono::Duration::days(7);
println!("{}", now.to_rfc3339());`
  },
  pit: ["Storing local times without a zone.", "Assuming every day has 24 hours (DST)."],
  rel: ["json", "databases"] },

{ id: "randomness", cat: "store", name: "Random numbers", lvl: 1, g: "dice",
  par: { t: "Dice vs a casino-grade shuffler", d: "Ordinary random functions are like cheap dice: fine for games, but a clever observer can predict them. Cryptographic randomness is a sealed casino shuffler: use it for passwords, tokens and keys." },
  what: "Pseudo-random generators (PRNGs) are fast and reproducible with a seed: good for games and simulations. Cryptographically secure generators (CSPRNG) are unpredictable: required for security tokens, salts, keys and session IDs.",
  tasks: ["random number", "dice roll", "shuffle list", "random password", "secure token", "pick random item"],
  code: {
    py: `import random, secrets
roll = random.randint(1, 6)
random.shuffle(deck)
token = secrets.token_urlsafe(32)      # for security
pin = "".join(secrets.choice("0123456789") for _ in range(6))`,
    js: `const roll = 1 + Math.floor(Math.random() * 6);            // games only
const bytes = crypto.getRandomValues(new Uint8Array(32));  // secure
const id = crypto.randomUUID();`,
    java: `int roll = ThreadLocalRandom.current().nextInt(1, 7);
SecureRandom sr = new SecureRandom();
byte[] token = new byte[32]; sr.nextBytes(token);`,
    cs: `int roll = Random.Shared.Next(1, 7);
byte[] token = RandomNumberGenerator.GetBytes(32);
int securePin = RandomNumberGenerator.GetInt32(0, 1_000_000);`,
    cpp: `std::mt19937 rng(std::random_device{}());
std::uniform_int_distribution<int> die(1, 6);
int roll = die(rng);   // not for security; use OS CSPRNG / libsodium randombytes_buf`,
    go: `roll := rand.IntN(6) + 1          // math/rand/v2
token := make([]byte, 32)
_, err := cryptorand.Read(token)  // crypto/rand`,
    rust: `use rand::Rng;
let roll = rand::thread_rng().gen_range(1..=6);
let mut key = [0u8; 32];
rand::rngs::OsRng.fill(&mut key);`
  },
  pit: ["Using Math.random / random.random for passwords or tokens.", "Re-seeding with the current time on each call."],
  rel: ["password-hashing", "symmetric-encryption", "game-loop"] },

{ id: "unicode", cat: "store", name: "Text encoding & Unicode", lvl: 2, g: "tag",
  par: { t: "A universal alphabet book", d: "Unicode gives every character on Earth a number. UTF-8 is the handwriting used to store those numbers as bytes: plain English takes one byte per letter, emoji take four." },
  what: "Bytes are not text until decoded with an encoding. Use UTF-8 everywhere (files, HTTP, databases). Know the difference between bytes, code points and user-visible characters (grapheme clusters).",
  tasks: ["encoding error", "utf-8", "bytes to string", "emoji length wrong", "mojibake"],
  code: {
    py: `data = "café ☕".encode("utf-8")   # bytes
text = data.decode("utf-8")
print(len(text), len(data))          # 6 characters, 9 bytes`,
    js: `const bytes = new TextEncoder().encode("café ☕");
const text = new TextDecoder("utf-8").decode(bytes);
console.log([..."👍🏽"].length, "👍🏽".length);   // code points vs UTF-16 units`,
    java: `byte[] bytes = "café".getBytes(StandardCharsets.UTF_8);
String text = new String(bytes, StandardCharsets.UTF_8);`,
    cs: `byte[] bytes = Encoding.UTF8.GetBytes("café");
string text = Encoding.UTF8.GetString(bytes);`,
    go: `s := "café"
fmt.Println(len(s), utf8.RuneCountInString(s))   // 5 bytes, 4 runes
for i, r := range s { fmt.Println(i, string(r)) }`,
    rust: `let s = "café";
println!("{} {}", s.len(), s.chars().count());   // 5 bytes, 4 chars
let bytes = s.as_bytes();`
  },
  pit: ["Reading files with the platform default encoding (often not UTF-8 on Windows).", "Slicing a UTF-8 string in the middle of a character."],
  rel: ["strings", "files"] },

/* ---------------- ALGORITHMS ---------------- */
{ id: "sorting", cat: "algo", name: "Sorting", lvl: 2, g: "shelf",
  par: { t: "Arranging books on a shelf", d: "You could swap neighbours until nothing is out of order (bubble sort, slow) or split the pile in half, sort each half and merge them (merge sort, fast). Libraries use tuned hybrids, so you mostly choose what to sort by." },
  what: "Use the built-in sort with a key or comparator: it is O(n log n) and stable in most languages. Learn merge sort and quicksort to understand divide and conquer.",
  tasks: ["sort list", "sort by property", "sort descending", "custom sort", "merge sort", "quicksort"],
  code: {
    py: `people = [{"name": "Ada", "age": 36}, {"name": "Alan", "age": 41}]
people.sort(key=lambda p: p["age"], reverse=True)
def merge_sort(xs):
    if len(xs) <= 1: return xs
    mid = len(xs) // 2
    a, b = merge_sort(xs[:mid]), merge_sort(xs[mid:])
    out = []
    while a and b: out.append(a.pop(0) if a[0] <= b[0] else b.pop(0))
    return out + a + b`,
    js: `people.sort((a, b) => b.age - a.age);           // numeric, descending
names.sort((a, b) => a.localeCompare(b));         // text
// default sort() compares as strings: [10, 9, 1].sort() -> [1, 10, 9]`,
    java: `people.sort(Comparator.comparingInt(Person::age).reversed());
names.sort(String.CASE_INSENSITIVE_ORDER);`,
    cs: `var sorted = people.OrderByDescending(p => p.Age).ThenBy(p => p.Name).ToList();`,
    cpp: `std::sort(people.begin(), people.end(), [](const Person& a, const Person& b) { return a.age > b.age; });
std::stable_sort(v.begin(), v.end());`,
    go: `slices.SortFunc(people, func(a, b Person) int { return cmp.Compare(b.Age, a.Age) })`,
    rust: `people.sort_by(|a, b| b.age.cmp(&a.age));
people.sort_by_key(|p| p.name.clone());`
  },
  pit: ["JavaScript's default sort compares numbers as text.", "Comparators that are inconsistent (a<b and b<a) produce garbage."],
  rel: ["big-o", "searching", "arrays"] },

{ id: "searching", cat: "algo", name: "Searching & binary search", lvl: 2, g: "radar",
  par: { t: "Guess the number game", d: "Guessing 1 to 100: say 50, hear 'higher', say 75... Halving the range each time finds any number in 7 guesses. Binary search does this on sorted data." },
  what: "Linear search checks each item (O(n)). Binary search on sorted data halves the range each step (O(log n)). Hash lookups are O(1) on average. Choose based on how often data changes vs is searched.",
  tasks: ["find item in list", "binary search", "search sorted array", "index of"],
  code: {
    py: `import bisect
xs = [2, 5, 8, 12, 16, 23]
i = bisect.bisect_left(xs, 12)
found = i < len(xs) and xs[i] == 12
def bsearch(xs, t):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == t: return mid
        if xs[mid] < t: lo = mid + 1
        else: hi = mid - 1
    return -1`,
    js: `function bsearch(xs, t) {
  let lo = 0, hi = xs.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] === t) return mid;
    xs[mid] < t ? (lo = mid + 1) : (hi = mid - 1);
  }
  return -1;
}`,
    java: `int i = Collections.binarySearch(sortedList, 12);   // negative if absent
int j = Arrays.binarySearch(sortedArray, 12);`,
    cs: `int i = sortedList.BinarySearch(12);
int j = Array.BinarySearch(sortedArray, 12);`,
    cpp: `bool found = std::binary_search(v.begin(), v.end(), 12);
auto it = std::lower_bound(v.begin(), v.end(), 12);`,
    go: `i, found := slices.BinarySearch(xs, 12)`,
    rust: `match xs.binary_search(&12) { Ok(i) => println!("at {i}"), Err(i) => println!("insert at {i}") }`
  },
  pit: ["Binary search on unsorted data returns nonsense.", "(lo + hi) / 2 can overflow in fixed-width ints: use lo + (hi - lo) / 2."],
  rel: ["sorting", "big-o", "hash-maps"] },

{ id: "graph-search", cat: "algo", name: "BFS, DFS & shortest paths", lvl: 3, g: "map",
  par: { t: "Exploring a maze", d: "Depth-first search follows one corridor to its dead end before backtracking (a stubborn explorer). Breadth-first search explores every room one step away, then two steps away (a spreading flood), so it finds the shortest route first." },
  what: "BFS uses a queue and finds shortest paths in unweighted graphs. DFS uses a stack/recursion and suits cycle detection, topological sort and maze generation. Dijkstra (priority queue) handles weighted edges; A* adds a heuristic for games and maps.",
  tasks: ["shortest path", "maze solver", "pathfinding", "breadth first search", "depth first search", "dijkstra", "flood fill"],
  code: {
    py: `from collections import deque
def shortest_path(graph, start, goal):
    q, prev = deque([start]), {start: None}
    while q:
        node = q.popleft()
        if node == goal: break
        for nxt in graph[node]:
            if nxt not in prev:
                prev[nxt] = node; q.append(nxt)
    path, n = [], goal
    while n is not None: path.append(n); n = prev.get(n)
    return path[::-1]`,
    js: `function bfs(graph, start, goal) {
  const queue = [start], prev = new Map([[start, null]]);
  while (queue.length) {
    const node = queue.shift();
    if (node === goal) break;
    for (const nxt of graph.get(node) ?? [])
      if (!prev.has(nxt)) { prev.set(nxt, node); queue.push(nxt); }
  }
  const path = []; for (let n = goal; n != null; n = prev.get(n)) path.unshift(n);
  return path;
}`,
    java: `List<String> bfs(Map<String, List<String>> g, String start, String goal) {
    Deque<String> q = new ArrayDeque<>(List.of(start));
    Map<String, String> prev = new HashMap<>(); prev.put(start, null);
    while (!q.isEmpty()) {
        String n = q.poll(); if (n.equals(goal)) break;
        for (String x : g.getOrDefault(n, List.of())) if (!prev.containsKey(x)) { prev.put(x, n); q.add(x); }
    }
    LinkedList<String> path = new LinkedList<>();
    for (String n = goal; n != null; n = prev.get(n)) path.addFirst(n);
    return path;
}`,
    go: `func bfs(g map[string][]string, start, goal string) []string {
    prev := map[string]string{start: ""}
    q := []string{start}
    for len(q) > 0 {
        n := q[0]; q = q[1:]
        if n == goal { break }
        for _, x := range g[n] { if _, seen := prev[x]; !seen { prev[x] = n; q = append(q, x) } }
    }
    var path []string
    for n := goal; n != ""; n = prev[n] { path = append([]string{n}, path...) }
    return path
}`,
    rust: `use std::collections::{HashMap, VecDeque};
fn bfs<'a>(g: &HashMap<&'a str, Vec<&'a str>>, start: &'a str, goal: &'a str) -> Vec<&'a str> {
    let mut prev: HashMap<&str, Option<&str>> = HashMap::from([(start, None)]);
    let mut q = VecDeque::from([start]);
    while let Some(n) = q.pop_front() {
        if n == goal { break; }
        for &x in g.get(n).into_iter().flatten() { if !prev.contains_key(x) { prev.insert(x, Some(n)); q.push_back(x); } }
    }
    let mut path = vec![]; let mut cur = Some(goal);
    while let Some(n) = cur { path.push(n); cur = prev.get(n).copied().flatten(); }
    path.reverse(); path
}`
  },
  pit: ["Not marking nodes visited when enqueued leads to duplicate work."],
  rel: ["graphs", "stacks-queues", "game-loop"] },

{ id: "dynamic-programming", cat: "algo", name: "Dynamic programming", lvl: 3, g: "recipe",
  par: { t: "Writing answers on the whiteboard", d: "A tutor solving a big problem writes each small sub-answer on the whiteboard so they never redo it. Dynamic programming = recursion + a whiteboard (memo table)." },
  what: "Break a problem into overlapping subproblems, solve each once, and store the results (top-down memoization or bottom-up tables). Classic uses: shortest edit distance (spell-check), knapsack, coin change, longest common subsequence (diff tools).",
  tasks: ["dynamic programming", "coin change", "edit distance", "knapsack", "optimize recursive solution"],
  code: {
    py: `def min_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a: best[a] = min(best[a], best[a - c] + 1)
    return best[amount] if best[amount] != float("inf") else -1
print(min_coins([1, 5, 10, 25], 63))   # 6`,
    js: `function minCoins(coins, amount) {
  const best = [0, ...Array(amount).fill(Infinity)];
  for (let a = 1; a <= amount; a++)
    for (const c of coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
  return best[amount] === Infinity ? -1 : best[amount];
}`,
    java: `int minCoins(int[] coins, int amount) {
    int[] best = new int[amount + 1]; Arrays.fill(best, Integer.MAX_VALUE); best[0] = 0;
    for (int a = 1; a <= amount; a++) for (int c : coins)
        if (c <= a && best[a - c] != Integer.MAX_VALUE) best[a] = Math.min(best[a], best[a - c] + 1);
    return best[amount] == Integer.MAX_VALUE ? -1 : best[amount];
}`,
    go: `func minCoins(coins []int, amount int) int {
    best := make([]int, amount+1)
    for a := 1; a <= amount; a++ {
        best[a] = math.MaxInt32
        for _, c := range coins { if c <= a && best[a-c]+1 < best[a] { best[a] = best[a-c] + 1 } }
    }
    if best[amount] == math.MaxInt32 { return -1 }
    return best[amount]
}`,
    rust: `fn min_coins(coins: &[usize], amount: usize) -> Option<usize> {
    let mut best = vec![usize::MAX; amount + 1]; best[0] = 0;
    for a in 1..=amount { for &c in coins { if c <= a && best[a - c] != usize::MAX { best[a] = best[a].min(best[a - c] + 1); } } }
    (best[amount] != usize::MAX).then_some(best[amount])
}`
  },
  pit: ["Greedy shortcuts (always take the largest coin) fail on some coin systems."],
  rel: ["recursion", "caching", "big-o"] }
);
