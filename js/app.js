{
const A = window.ATLAS, V = window.Viz, K = V.K;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const G = (id, cls = "g") => `<svg class="${cls}" aria-hidden="true"><use href="#g-${id}"/></svg>`;
const store = {
  get(k, d) { try { const v = localStorage.getItem("cba:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("cba:" + k, JSON.stringify(v)); } catch {} }
};
const LANG = Object.fromEntries(A.languages.map((l) => [l.id, l]));
const LANG_IDS = A.languages.map((l) => l.id);
const langName = (id) => (LANG[id] ? LANG[id].name : A.extras[id] || id);
const CON = new Map(A.concepts.map((c) => [c.id, c]));
const CAT = new Map(A.categories.map((c) => [c.id, c]));
const REC = new Map(A.recipes.map((r) => [r.id, r]));
const LVL = ["", "Beginner", "Intermediate", "Advanced"];
const kShort = (k) => K[k].l.split(" (")[0];
const kTech = (k) => (K[k].l.match(/\(([^)]+)\)/) || [])[1] || k;
const view = $("#view");
let prefLang = store.get("lang", "py");
let pendingSample = null;
let rosettaState = { cat: "basics", langs: store.get("rlangs", ["py", "js", "go"]) };
let libState = { cat: "all", lvl: 0, q: "" };

/* recipes that use a concept */
const usedIn = new Map();
A.recipes.forEach((r) => [...r.parts.flatMap((p) => p.c), ...r.steps.flatMap((s) => s.c)].forEach((c) => {
  if (!usedIn.has(c)) usedIn.set(c, new Set());
  usedIn.get(c).add(r.id);
}));

/* ---------- tiny syntax highlighter ---------- */
const KW = "def class return if elif else for while in import from as try except finally raise with lambda async await function const let var new this self public private protected internal static void int long double float string bool boolean char true false True False None null nil fn mut impl struct enum trait pub use match func package go defer type interface extends implements using namespace throw throws catch switch case break continue yield of export default record override virtual auto template typename loop where select readonly final abstract sealed val yield not and or is unsafe dyn move ref out params".split(" ");
const KWRE = new RegExp("\\b(" + KW.join("|") + ")\\b");
function hl(code, lang) {
  const hashCmt = lang === "py" || lang === "bash";
  const re = new RegExp([
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/" + (hashCmt ? "|#[^\\n]*" : "") + (lang === "sql" ? "|--[^\\n]*" : "") + ")",
    "(\"\"\"[\\s\\S]*?\"\"\"|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'|`(?:\\\\.|[^`\\\\])*`)",
    "(\\b\\d[\\d_.xa-fA-F]*\\b)",
    "\\b(" + KW.join("|") + ")\\b"
  ].join("|"), "g");
  let out = "", last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "hc" : m[2] ? "hs" : m[3] ? "hn" : "hk";
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
const st = document.createElement("style");
st.textContent = ".hc{color:#7d89a6;font-style:italic}.hs{color:#ffa58a}.hn{color:#e7c8ff}.hk{color:#8fb2ff;font-weight:600}";
document.head.append(st);

function codeBlock(code, lang) {
  return `<div class="codebox"><button class="copy" data-copy>Copy</button><pre><code>${hl(code, lang)}</code></pre></div>`;
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  const text = b.parentElement.querySelector("code").textContent;
  try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
  catch { b.textContent = "Select and copy"; }
  setTimeout(() => (b.textContent = "Copy"), 1600);
});

/* ---------- router ---------- */
let stopViz = () => {};
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || (store.get("seenIntro", false) ? "build" : "intro");
  store.set("seenIntro", true);
  let tab = h;
  if (h.startsWith("c-")) tab = "concepts";
  if (h.startsWith("r-")) tab = "recipes";
  if (h.startsWith("k-")) tab = "languages";
  $$("#tabs a").forEach((a) => a.classList.toggle("on", a.dataset.v === tab));
  stopViz();
  if (h === "intro") window.renderIntro(view, { G, esc });
  else if (h === "concepts") renderConcepts();
  else if (h.startsWith("c-") && CON.has(h.slice(2))) renderConcept(CON.get(h.slice(2)));
  else if (h === "recipes") renderRecipes();
  else if (h.startsWith("r-") && REC.has(h.slice(2))) renderRecipe(REC.get(h.slice(2)));
  else if (h === "rosetta") renderRosetta();
  else if (h === "languages") renderLanguages();
  else if (h.startsWith("k-") && A.keywords[h.split("-")[1]]) { const [, l, ...w] = h.split("-"); renderLanguages(); showKeywords(l, w.join("-"), true); return; }
  else renderBuild();
  if (h !== "build") window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* =====================================================================
   BLUEPRINT VISUALIZER
   ===================================================================== */
const VS = { model: null, events: [], cursor: 0, sel: null, timer: null, sample: store.get("sample", "calculator"), lang: "auto" };

function renderBuild() {
  if (pendingSample) { VS.sample = pendingSample; store.set("code", null); pendingSample = null; }
  const saved = store.get("code", null);
  const sample = A.samples.find((s) => s.id === VS.sample) || A.samples[0];
  const code = saved && VS.sample === "custom" ? saved : sample.code;
  view.innerHTML = `
  <h2>Blueprint visualizer</h2>
  <p class="lede">Write or paste code in Python, JavaScript, Java, C#, C++, Go or Rust. Each piece becomes a real-world object on the blueprint: imports are toolboxes, functions are machines, classes are blueprints, files are filing cabinets, APIs are waiters. Press Play to watch it being built line by line.</p>
  <div class="viz">
    <div class="left">
      <div class="bar">
        <label class="hide" for="sample">Starter program</label>
        <select id="sample" aria-label="Starter program">
          ${A.samples.map((s) => `<option value="${s.id}" ${s.id === VS.sample ? "selected" : ""}>${esc(s.name)}</option>`).join("")}
          <option value="custom" ${VS.sample === "custom" ? "selected" : ""}>My own code</option>
        </select>
        <select id="vlang" aria-label="Language">
          <option value="auto">Auto-detect language</option>
          ${A.languages.map((l) => `<option value="${l.id}" ${VS.lang === l.id ? "selected" : ""}>${l.name}</option>`).join("")}
        </select>
      </div>
      <div class="edwrap"><div class="gut" id="gut"></div><textarea class="ed" id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor"></textarea></div>
      <div class="tl">
        <button class="btn" id="vback" aria-label="Previous build step">Back</button>
        <button class="btn pri" id="vplay">Play build</button>
        <input type="range" id="vrange" min="0" value="0" aria-label="Build up to line">
        <button class="btn" id="vnext" aria-label="Next build step">Next</button>
        <output id="vout"></output>
      </div>
      <div class="narr" id="narr" aria-live="polite"></div>
      <div class="log" id="vlog"></div>
    </div>
    <div class="right">
      <div class="sheet" id="sheet"></div>
      <div class="insp" id="insp"></div>
    </div>
  </div>
  <h3 style="margin-top:40px">The parallels key</h3>
  <p class="lede">Every object on the blueprint maps a programming idea to something from everyday life. Click any card to open the full concept.</p>
  ${keySection()}`;
  const ed = $("#ed");
  ed.value = code;
  $("#sample").addEventListener("change", (e) => {
    VS.sample = e.target.value; store.set("sample", VS.sample);
    if (VS.sample !== "custom") { ed.value = A.samples.find((s) => s.id === VS.sample).code; VS.lang = "auto"; $("#vlang").value = "auto"; }
    else ed.value = store.get("code", "") || "# Paste your code here\n";
    rebuild(true);
  });
  $("#vlang").addEventListener("change", (e) => { VS.lang = e.target.value; rebuild(true); });
  let deb;
  ed.addEventListener("input", () => {
    clearTimeout(deb);
    deb = setTimeout(() => {
      if (VS.sample !== "custom") { VS.sample = "custom"; $("#sample").value = "custom"; store.set("sample", "custom"); }
      store.set("code", ed.value);
      rebuild(true);
    }, 350);
  });
  ed.addEventListener("scroll", () => { $("#gut").style.transform = `translateY(${-ed.scrollTop}px)`; });
  $("#vrange").addEventListener("input", (e) => { pause(); setCursor(+e.target.value); });
  $("#vnext").addEventListener("click", () => { pause(); step(1); });
  $("#vback").addEventListener("click", () => { pause(); step(-1); });
  $("#vplay").addEventListener("click", () => (VS.timer ? pause() : play()));
  $("#sheet").addEventListener("click", onSheetClick);
  $("#vlog").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    pause(); setCursor(+b.dataset.line);
  });
  stopViz = pause;
  rebuild(true);
}

function keySection() {
  const groups = [
    ["Sections of the building", ["main", "function", "method", "ctor", "class", "iface", "enum", "handler"]],
    ["Supplies", ["import", "const", "global"]],
    ["Parts inside a machine", ["var", "field", "loop", "cond", "try", "errcheck", "throw", "ret", "recurse", "await"]],
    ["The outside world", ["http", "server", "ws", "socket", "db", "file", "hash", "crypt", "kdf", "auth", "tls", "ui", "gfx", "events", "out", "in", "cli", "env", "log", "time", "random", "json", "threads", "regex", "proc"]]
  ];
  return groups.map(([title, kinds]) => `<h4 style="margin:22px 0 4px">${title}</h4><div class="arch">${kinds.map((k) =>
    `<a href="#c-${K[k].c}">${G(K[k].g)}<span><b>${esc(kShort(k))}</b><span>${esc(kTech(k))}. ${esc(K[k].t)}.</span></span></a>`).join("")}</div>`).join("");
}

function rebuild(toEnd) {
  const ed = $("#ed");
  if (!ed) return;
  const model = V.parse(ed.value, VS.lang);
  VS.model = model;
  VS.byId = new Map(model.comps.map((c) => [c.id, c]));
  VS.events = V.timeline(model);
  VS.evLines = [...new Set(VS.events.map((e) => e.line))].sort((a, b) => a - b);
  if (VS.sel && !VS.byId.has(VS.sel)) VS.sel = null;
  const n = model.lines.length;
  $("#gut").innerHTML = model.lines.map((_, i) => `<span>${i + 1}</span>`).join("");
  const r = $("#vrange"); r.max = n;
  renderSheet();
  renderLog();
  setCursor(toEnd ? n : Math.min(VS.cursor, n));
}

function nameOf(c) {
  if (c.kind === "main") return "main program";
  if (["function", "method", "ctor", "handler"].includes(c.kind)) return c.name + "(" + (c.sig || "") + ")";
  return c.name;
}

function cmpBtn(c, extra = "") {
  return `<button class="cmp ${extra}" data-id="${c.id}">${G(K[c.kind].g)}<span><span class="nm">${esc(nameOf(c))}</span><span class="pa">${esc(kShort(c.kind))}${c.count > 1 ? " ×" + c.count : ""}</span></span></button>`;
}
function partBtn(c) {
  const label = c.kind === "var" || c.kind === "field" ? c.name : c.kind === "ret" ? "return" + (c.count > 1 ? " ×" + c.count : "") : c.name;
  return `<button class="part" data-id="${c.id}" title="${esc(K[c.kind].l)}">${G(K[c.kind].g)}${esc(label.length > 30 ? label.slice(0, 29) + "…" : label)}</button>`;
}

function renderSheet() {
  const m = VS.model, comps = m.comps;
  const kids = new Map();
  comps.forEach((c) => { if (c.parent) { if (!kids.has(c.parent)) kids.set(c.parent, []); kids.get(c.parent).push(c); } });
  const machine = (c) => {
    const ch = kids.get(c.id) || [];
    const parts = ch.filter((x) => K[x.kind].p);
    const subs = ch.filter((x) => !K[x.kind].p).sort((a, b) => a.line - b.line);
    return `<div class="mach" data-wrap="${c.id}">${cmpBtn(c)}
      ${parts.length ? `<div class="parts">${parts.map(partBtn).join("")}</div>` : ""}
      ${subs.length ? `<div class="sub">${subs.map(machine).join("")}</div>` : ""}</div>`;
  };
  const top = comps.filter((c) => !c.parent);
  const imports = top.filter((c) => c.kind === "import");
  const storage = top.filter((c) => c.kind === "const" || c.kind === "global");
  const order = { main: 0, class: 1, iface: 1, enum: 1, function: 2, handler: 3 };
  const work = top.filter((c) => K[c.kind].z === "work").sort((a, b) => order[a.kind] - order[b.kind] || a.line - b.line);
  const world = top.filter((c) => K[c.kind].z === "world");
  const machines = comps.filter((c) => ["function", "method", "ctor", "handler"].includes(c.kind)).length;
  const sample = A.samples.find((s) => s.id === VS.sample);
  $("#sheet").innerHTML = `
    <div class="stitle"><h3>${esc(sample ? sample.name.replace(/ \(.*\)$/, "") : "Your program")}</h3>
      <span>${langName(m.lang)} · ${m.lines.length} lines · ${machines} machines · ${world.length} outside connections</span></div>
    <div class="zwrap" style="position:relative">
      <svg class="wires" id="wires"><defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="rgba(255,255,255,.75)"/></marker><marker id="ahh" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="#ff4a1c"/></marker></defs></svg>
      <div class="zones">
        <div class="zone"><h4>Supplies</h4><div class="list">
          ${imports.length ? imports.map((c) => cmpBtn(c)).join("") : '<p class="empty">No toolboxes borrowed yet.</p>'}
          ${storage.length ? `<h4 style="margin-top:10px">Storage</h4>` + storage.map((c) => cmpBtn(c)).join("") : ""}
        </div></div>
        <div class="zone"><h4>Workshop</h4><div class="list">${work.length ? work.map(machine).join("") : '<p class="empty">No machines yet. Define a function or class.</p>'}</div></div>
        <div class="zone"><h4>Outside world</h4><div class="list">${world.length ? world.map((c) => cmpBtn(c)).join("") : '<p class="empty">This code does not talk to anything outside yet.</p>'}</div></div>
      </div>
    </div>
    <div class="legend"><span><i></i> calls or uses</span><span><i style="border-top:2.4px solid #ff4a1c"></i> just built / selected</span><span>Click any part to inspect it</span></div>`;
  if (VS.ro) VS.ro.disconnect();
  VS.ro = new ResizeObserver(() => drawWires());
  VS.ro.observe($(".zwrap"));
}

function onSheetClick(e) {
  const b = e.target.closest("[data-id]");
  if (!b) return;
  select(b.dataset.id, true);
}
function select(id, scrollCode) {
  VS.sel = VS.sel === id ? null : id;
  $$("#sheet [data-id]").forEach((el) => el.classList.toggle("sel", el.dataset.id === VS.sel));
  renderInspector();
  drawWires();
  if (VS.sel && scrollCode) {
    const c = VS.byId.get(VS.sel);
    const ed = $("#ed");
    ed.scrollTop = Math.max(0, (c.line - 4) * 21);
    markGutter(c.line, c.end);
  } else markGutter(VS.curLine);
}

function markGutter(a, b) {
  const end = b && b > a ? Math.min(b, a + 40) : a;
  $$("#gut span").forEach((s, i) => s.classList.toggle("cur", i + 1 >= a && i + 1 <= end));
}

function setCursor(line) {
  VS.cursor = line;
  const curLine = VS.evLines.filter((l) => l <= line).pop() || 0;
  VS.curLine = curLine;
  let built = 0;
  for (const c of VS.model.comps) {
    const vis = c.line <= line;
    if (vis) built++;
    $$(`#sheet [data-id="${c.id}"]`).forEach((el) => {
      el.classList.toggle("hid", !vis);
      el.classList.toggle("new", c.line === curLine && line < VS.model.lines.length);
    });
    const w = $(`#sheet [data-wrap="${c.id}"]`);
    if (w) w.style.display = vis ? "" : "none";
  }
  $("#vrange").value = line;
  $("#vout").textContent = `Line ${line} of ${VS.model.lines.length} · ${built} of ${VS.model.comps.length} parts built`;
  const evs = VS.events.filter((e) => e.line === curLine);
  const narr = $("#narr");
  if (line >= VS.model.lines.length && !VS.timer) {
    narr.innerHTML = `<b>Blueprint complete</b>${esc(summary())} Press Play build to watch it assemble from line 1, or click any part.`;
  } else if (evs.length) {
    const n = V.narrate(evs[0]);
    narr.innerHTML = `<b>Line ${curLine} · ${esc(n.head)}</b>${esc(n.text)}${evs.length > 1 ? ` <em>(+${evs.length - 1} more on this line)</em>` : ""}`;
  } else narr.innerHTML = `<b>Empty lot</b>Nothing is built yet. Press Next to lay the first brick.`;
  const complete = line >= VS.model.lines.length;
  $$("#vlog button").forEach((b) => {
    const l = +b.dataset.line;
    b.className = l === curLine && !complete ? "now done" : l <= line ? "done" : "todo";
  });
  const now = $("#vlog .now");
  if (now) { const lg = $("#vlog"); lg.scrollTop = now.offsetTop - lg.clientHeight / 2; }
  if (!VS.sel) markGutter(curLine);
  drawWires();
  renderInspector();
}

function summary() {
  const c = VS.model.comps, cnt = (k) => c.filter((x) => k.includes(x.kind)).length;
  const world = c.filter((x) => K[x.kind].z === "world").map((x) => K[x.kind].t.toLowerCase().replace(/^an? /, ""));
  const bits = [];
  if (cnt(["import"])) bits.push(`borrows ${cnt(["import"])} toolbox${cnt(["import"]) > 1 ? "es" : ""}`);
  if (cnt(["class"])) bits.push(`draws ${cnt(["class"])} blueprint${cnt(["class"]) > 1 ? "s" : ""}`);
  const mac = cnt(["function", "method", "ctor", "handler"]);
  if (mac) bits.push(`runs ${mac} machine${mac > 1 ? "s" : ""}`);
  if (cnt(["loop"])) bits.push(`${cnt(["loop"])} conveyor belt${cnt(["loop"]) > 1 ? "s" : ""}`);
  if (cnt(["cond"])) bits.push(`${cnt(["cond"])} decision fork${cnt(["cond"]) > 1 ? "s" : ""}`);
  return ` This program ${bits.join(", ")}${world.length ? ", and reaches the outside world through: " + world.slice(0, 6).join("; ") + (world.length > 6 ? "; and more" : "") : ""}.`;
}

function renderLog() {
  $("#vlog").innerHTML = VS.events.map((ev) => {
    const n = V.narrate(ev);
    const g = ev.comp ? K[ev.comp.kind].g : ev.edge.type === "builds" ? "house" : "pipe";
    return `<button data-line="${ev.line}" data-id="${ev.comp ? ev.comp.id : ev.to.id}"><span class="ln">L${ev.line}</span>${G(g)}<span>${esc(n.head)}</span></button>`;
  }).join("") || '<p class="empty" style="padding:10px">Nothing to build yet.</p>';
}

function step(dir) {
  const L = VS.evLines;
  if (dir > 0) { const nx = L.find((l) => l > VS.cursor); setCursor(nx ?? VS.model.lines.length); }
  else {
    const prev = L.filter((l) => l < VS.curLine).pop();
    setCursor(prev ?? 0);
  }
}
function play() {
  if (VS.cursor >= VS.model.lines.length) setCursor(0);
  $("#vplay").textContent = "Pause";
  VS.timer = setInterval(() => {
    if (VS.cursor >= VS.model.lines.length || !VS.evLines.some((l) => l > VS.cursor)) { pause(); setCursor(VS.model.lines.length); return; }
    step(1);
  }, 1100);
  step(1);
}
function pause() {
  if (VS.timer) clearInterval(VS.timer);
  VS.timer = null;
  const b = $("#vplay");
  if (b) b.textContent = "Play build";
}

function drawWires() {
  const svg = $("#wires"), wrap = $(".zwrap");
  if (!svg || !wrap) return;
  svg.querySelectorAll("path.w").forEach((p) => p.remove());
  if (window.innerWidth <= 640) return;
  const box = wrap.getBoundingClientRect();
  const pos = (id) => {
    const el = $(`#sheet .cmp[data-id="${id}"]`);
    if (!el || el.classList.contains("hid") || !el.offsetParent) return null;
    const r = el.getBoundingClientRect();
    return { l: r.left - box.left, r: r.right - box.left, y: r.top - box.top + Math.min(r.height / 2, 22) };
  };
  const frag = [];
  for (const e of VS.model.edges) {
    if (e.line > VS.cursor) continue;
    const a = pos(e.from), b = pos(e.to);
    if (!a || !b) continue;
    const hot = (VS.sel && (e.from === VS.sel || e.to === VS.sel)) || (!VS.sel && e.line === VS.curLine && VS.cursor < VS.model.lines.length);
    const to = VS.byId.get(e.to);
    let d;
    if (K[to.kind].z === "world") d = `M${a.r} ${a.y} C${a.r + 60} ${a.y}, ${b.l - 60} ${b.y}, ${b.l - 2} ${b.y}`;
    else { const x = Math.min(a.l, b.l); const bend = 26 + Math.min(40, Math.abs(a.y - b.y) / 8); d = `M${a.l} ${a.y} C${x - bend} ${a.y}, ${x - bend} ${b.y}, ${b.l - 2} ${b.y}`; }
    frag.push(`<path class="w${hot ? " hot" : ""}" d="${d}" marker-end="url(#${hot ? "ahh" : "ah"})"/>`);
  }
  svg.insertAdjacentHTML("beforeend", frag.sort((a, b) => a.includes(" hot") - b.includes(" hot")).join(""));
}

function renderInspector() {
  const box = $("#insp");
  if (!box) return;
  const c = VS.sel && VS.byId.get(VS.sel);
  if (!c) {
    box.innerHTML = `${G("blueprint", "g big")}<div><h3>How to read this blueprint</h3>
      <p>Left column: <b>supplies</b> (imported toolboxes, sealed constants, shared storage). Middle: the <b>workshop</b> of machines and blueprints, with the parts fitted inside each one. Right: the <b>outside world</b> your code talks to. Dashed wires show who calls or uses what.</p>
      <p>Select any part to see its real-world parallel, the exact lines of code, and what it connects to.</p></div>`;
    return;
  }
  const k = K[c.kind], con = CON.get(k.c);
  const lines = VS.model.lines;
  const end = Math.min(c.end || c.line, c.line + 11);
  const excerpt = lines.slice(c.line - 1, end).join("\n");
  const out = VS.model.edges.filter((e) => e.from === c.id).map((e) => VS.byId.get(e.to));
  const inn = VS.model.edges.filter((e) => e.to === c.id).map((e) => VS.byId.get(e.from));
  const kids = VS.model.comps.filter((x) => x.parent === c.id);
  const tally = {};
  kids.forEach((x) => (tally[x.kind] = (tally[x.kind] || 0) + 1));
  const chip = (x) => `<button class="chip" data-pick="${x.id}">${G(K[x.kind].g)}${esc(x.kind === "main" ? "main program" : x.name)}</button>`;
  box.innerHTML = `${G(k.g, "g big")}<div>
    <h3>${esc(nameOf(c))}</h3>
    <p class="lvl">${esc(k.l)} · line ${c.line}${c.end > c.line ? "–" + c.end : ""}${c.uses ? " · used on lines " + c.uses.slice(0, 8).join(", ") + (c.uses.length > 8 ? "…" : "") : ""}</p>
    <p><b>Real-world parallel: ${esc(k.t)}.</b> ${esc(k.d)}</p>
    ${con ? `<p>${esc(con.what.split(". ").slice(0, 2).join(". ").replace(/\.?$/, "."))}</p>` : ""}
    ${Object.keys(tally).length ? `<p><b>Inside:</b> ${Object.entries(tally).map(([kk, n]) => `${n} × ${esc(kShort(kk).toLowerCase())}`).join(", ")}</p>` : ""}
    ${out.length ? `<p style="margin-bottom:4px"><b>Calls or uses</b></p><div class="chips">${out.map(chip).join("")}</div>` : ""}
    ${inn.length ? `<p style="margin-bottom:4px"><b>Used by</b></p><div class="chips">${inn.map(chip).join("")}</div>` : ""}
    <div style="margin-top:10px">${codeBlock(excerpt + (end < c.end ? "\n…" : ""), VS.model.lang)}</div>
    ${con ? `<p style="margin-top:10px"><a class="btn" href="#c-${con.id}">Learn: ${esc(con.name)}</a></p>` : ""}
  </div>`;
  box.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { VS.sel = null; select(b.dataset.pick, true); }));
}

/* =====================================================================
   CONCEPT LIBRARY
   ===================================================================== */
const POPULAR = [["hash a password", "password-hashing"], ["call an API", "http-client"], ["read a file line by line", "files"], ["make a button do something", "events"], ["store data permanently", "databases"], ["encrypt a file", "symmetric-encryption"], ["run tasks in parallel", "threads"], ["build a REST API", "rest-api"], ["parse JSON", "json"], ["validate user input", "validation"], ["real-time chat", "websockets"], ["make a game loop", "game-loop"], ["find a pattern in text", "regex"], ["handle errors", "exceptions"]];

function conceptCard(c) {
  return `<a class="cc" href="#c-${c.id}">${G(c.g)}<span><b>${esc(c.name)}</b><span>${esc(c.par.t)}</span><span class="lvl">${LVL[c.lvl]} · ${Object.keys(c.code).length} languages</span></span></a>`;
}

function renderConcepts() {
  view.innerHTML = `
  <h2>Concept library</h2>
  <p class="lede">${A.concepts.length} concepts in ${A.categories.length} areas, from your first variable to end-to-end encryption. Each one pairs a real-world parallel with working code in up to seven languages.</p>
  <p style="margin:18px 0 6px;font-weight:600">Popular questions</p>
  <div class="chips">${POPULAR.map(([q, id]) => `<a class="chip" href="#c-${id}">How do I ${esc(q)}?</a>`).join("")}</div>
  <div class="cgrid">
    <nav class="cats" aria-label="Categories">
      <button data-cat="all" class="${libState.cat === "all" ? "on" : ""}">All concepts <small>${A.concepts.length}</small></button>
      ${A.categories.map((c) => `<button data-cat="${c.id}" class="${libState.cat === c.id ? "on" : ""}">${esc(c.name)} <small>${A.concepts.filter((x) => x.cat === c.id).length}</small></button>`).join("")}
    </nav>
    <div>
      <div class="filters">
        <input type="text" id="cq" placeholder="Filter concepts" value="${esc(libState.q)}" aria-label="Filter concepts" style="flex:1;min-width:180px">
        ${LVL.map((l, i) => i === 0 ? `<button class="chip ${libState.lvl === 0 ? "on" : ""}" data-lvl="0">All levels</button>` : `<button class="chip ${libState.lvl === i ? "on" : ""}" data-lvl="${i}">${l}</button>`).join("")}
      </div>
      <div id="clist"></div>
    </div>
  </div>`;
  const draw = () => {
    const q = libState.q.toLowerCase();
    const ok = (c) => (libState.lvl === 0 || c.lvl === libState.lvl) && (!q || (c.name + " " + c.par.t + " " + c.tasks.join(" ") + " " + c.what).toLowerCase().includes(q));
    const cats = libState.cat === "all" ? A.categories : [CAT.get(libState.cat)];
    const html = cats.map((cat) => {
      const list = A.concepts.filter((c) => c.cat === cat.id && ok(c));
      if (!list.length) return "";
      return `<section style="margin-bottom:26px"><h3>${esc(cat.name)}</h3><p class="lede" style="margin:4px 0 12px">${esc(cat.d)}</p><div class="ccards">${list.map(conceptCard).join("")}</div></section>`;
    }).join("");
    $("#clist").innerHTML = html || '<p class="empty">No concepts match. Try a different word, or use the search at the top.</p>';
  };
  $$(".cats button").forEach((b) => b.addEventListener("click", () => {
    libState.cat = b.dataset.cat; $$(".cats button").forEach((x) => x.classList.toggle("on", x === b)); draw();
  }));
  $$("[data-lvl]").forEach((b) => b.addEventListener("click", () => {
    libState.lvl = +b.dataset.lvl; $$("[data-lvl]").forEach((x) => x.classList.toggle("on", x === b)); draw();
  }));
  $("#cq").addEventListener("input", (e) => { libState.q = e.target.value; draw(); });
  draw();
}

function renderConcept(c) {
  const langs = Object.keys(c.code).sort((a, b) => (LANG_IDS.indexOf(a) + 1 || 99) - (LANG_IDS.indexOf(b) + 1 || 99));
  let cur = c.lang && c.code[c.lang] ? c.lang : langs.includes(prefLang) ? prefLang : langs[0];
  const sameCat = A.concepts.filter((x) => x.cat === c.cat);
  const idx = sameCat.indexOf(c);
  const prev = sameCat[idx - 1], next = sameCat[idx + 1];
  const rel = [...new Set(c.rel || [])].filter((r) => CON.has(r)).map((r) => CON.get(r));
  const recs = [...(usedIn.get(c.id) || [])].map((r) => REC.get(r));
  const missing = LANG_IDS.filter((l) => !c.code[l]);
  view.innerHTML = `
  <p class="crumbs"><a href="#concepts">Concept library</a> / ${esc(CAT.get(c.cat).name)}</p>
  <div class="cdhead cd">
    <div>
      <h2>${esc(c.name)}</h2>
      <p class="lvl">${LVL[c.lvl]} · ${esc(CAT.get(c.cat).name)}</p>
      <p>${esc(c.what)}</p>
      <p style="margin:14px 0 6px;font-weight:600">Reach for this when you want to…</p>
      <div class="chips">${c.tasks.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
    </div>
    <div class="analogy">${G(c.g)}<div><b>${esc(c.par.t)}</b><p>${esc(c.par.d)}</p></div></div>
  </div>
  <div class="ltabs" role="tablist">${langs.map((l) => `<button role="tab" data-l="${l}" class="${l === cur ? "on" : ""}" aria-selected="${l === cur}">${esc(langName(l))}</button>`).join("")}</div>
  <div id="cbox"></div>
  ${(() => { const t = A.stdlib.find(([, id]) => id === c.id); return t ? `<p class="na">Built-in toolbox for this job: ${LANG_IDS.map((l) => `<b>${esc(langName(l))}</b> <code>${esc(t[2][l])}</code>`).join(" · ")}</p>` : ""; })()}
  ${c.neutral ? `<p class="na">Same in every language: ${esc(c.neutral)}</p>` : c.lang ? `<p class="na">A ${esc(langName(c.lang))} feature. The other tabs show the closest equivalent in those languages, so you can carry the idea across.</p>` : missing.length && missing.length < 7 ? `<p class="na">No dedicated snippet for ${missing.map(langName).join(", ")}: the idea is the same, see the closest language above or the Rosetta.</p>` : ""}
  <div class="cols2">
    <div class="box"><h4>Watch out for</h4><ul>${c.pit.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>
    <div class="box"><h4>Related concepts</h4><div class="chips">${rel.map((r) => `<a class="chip" href="#c-${r.id}">${G(r.g)}${esc(r.name)}</a>`).join("") || '<span class="na">None listed</span>'}</div>
      ${recs.length ? `<h4 style="margin-top:14px">Used in these app recipes</h4><div class="chips">${recs.map((r) => `<a class="chip" href="#r-${r.id}">${G(r.g)}${esc(r.name)}</a>`).join("")}</div>` : ""}
      <p style="margin:14px 0 0"><a href="#rosetta" id="toRos">Compare this concept across languages</a></p>
    </div>
  </div>
  <div class="bar" style="justify-content:space-between;margin-top:24px">
    ${prev ? `<a class="btn" href="#c-${prev.id}">Previous: ${esc(prev.name)}</a>` : "<span></span>"}
    ${next ? `<a class="btn" href="#c-${next.id}">Next: ${esc(next.name)}</a>` : ""}
  </div>`;
  const show = () => { $("#cbox").innerHTML = codeBlock(c.code[cur], cur); };
  $$(".ltabs button").forEach((b) => b.addEventListener("click", () => {
    cur = b.dataset.l;
    if (LANG[cur]) { prefLang = cur; store.set("lang", cur); }
    $$(".ltabs button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    show();
  }));
  $("#toRos").addEventListener("click", () => { rosettaState.cat = c.cat; rosettaState.focus = c.id; });
  show();
}

/* =====================================================================
   APP RECIPES
   ===================================================================== */
function renderRecipes() {
  view.innerHTML = `
  <h2>App recipes</h2>
  <p class="lede">Pick what you want to build. Each recipe breaks the app into parts with real-world jobs, gives a build order that links every step to the concepts you need, suggests a stack in each language, and lists the security work that is easy to forget.</p>
  <div class="rgrid">${A.recipes.map((r) => `<a class="rc" href="#r-${r.id}">${G(r.g)}<b>${esc(r.name)}</b><span>${esc(r.blurb)}</span><span class="lvl">${LVL[r.lvl]} · ${r.parts.length} parts · ${r.steps.length} steps${r.sample ? " · starter code" : ""}</span></a>`).join("")}</div>`;
}

function renderRecipe(r) {
  const cchips = (ids) => ids.filter((i) => CON.has(i)).map((i) => `<a class="chip" href="#c-${i}">${esc(CON.get(i).name)}</a>`).join("");
  view.innerHTML = `
  <p class="crumbs"><a href="#recipes">App recipes</a> / ${esc(r.name)}</p>
  <div class="cdhead cd">
    <div>
      <h2>${esc(r.name)}</h2>
      <p class="lvl">${LVL[r.lvl]} project</p>
      <p>${esc(r.blurb)}</p>
      ${r.sample ? `<p style="margin-top:16px"><button class="btn pri" id="openViz">Open the starter code in the visualizer</button></p>` : ""}
    </div>
    <div class="analogy">${G(r.g)}<div><b>${esc(r.par.t)}</b><p>${esc(r.par.d)}</p></div></div>
  </div>
  <h3 style="margin-top:32px">The parts and their jobs</h3>
  <div class="arch">${r.parts.map((p) => `<div class="part-card" style="display:grid;grid-template-columns:30px minmax(0,1fr);gap:10px;padding:12px;border-radius:10px;background:var(--soft);border:1px solid var(--line)">${G(p.g)}<span><b style="display:block">${esc(p.n)}</b><span style="display:block;font-size:14px;color:var(--mute);margin:2px 0 6px">${esc(p.r)}</span><span class="chips">${cchips(p.c)}</span></span></div>`).join("")}</div>
  <h3 style="margin-top:32px">Build order</h3>
  <ol class="steps">${r.steps.map((s) => `<li><div><b>${esc(s.t)}</b>${esc(s.d)}<div class="chips">${cchips(s.c)}</div></div></li>`).join("")}</ol>
  <div class="cols2">
    <div class="box"><h4>Suggested stack per language</h4>
      <div class="ltable" style="margin-top:6px"><table style="min-width:0"><tbody>${LANG_IDS.filter((l) => r.stacks[l]).map((l) => `<tr><th style="width:110px">${langName(l)}</th><td>${esc(r.stacks[l])}</td></tr>`).join("")}</tbody></table></div>
    </div>
    <div>
      <div class="box"><h4>Security checklist</h4><ul>${r.sec.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
      <div class="box" style="margin-top:14px"><h4>Stretch goals</h4><ul>${r.stretch.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
    </div>
  </div>`;
  const b = $("#openViz");
  if (b) b.addEventListener("click", () => { pendingSample = r.sample; store.set("sample", r.sample); location.hash = "build"; });
}

/* =====================================================================
   ROSETTA
   ===================================================================== */
function renderRosetta() {
  const s = rosettaState;
  view.innerHTML = `
  <h2>Language Rosetta</h2>
  <p class="lede">The same idea written in different languages, side by side. Choose an area and up to four languages. Concepts translate; only the spelling changes.</p>
  <div class="rbar">
    <label>Area<select id="rcat">${A.categories.map((c) => `<option value="${c.id}" ${c.id === s.cat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
    <div><span style="font-size:13px;font-weight:600;color:var(--mute);display:block;margin-bottom:4px">Languages</span>
      <div class="chips" id="rlangs">${[...LANG_IDS, "sql", "bash", "html", "css"].map((l) => `<button class="chip ${s.langs.includes(l) ? "on" : ""}" data-l="${l}" aria-pressed="${s.langs.includes(l)}">${esc(langName(l))}</button>`).join("")}</div></div>
  </div>
  <div class="rtable" id="rt"></div>`;
  const draw = () => {
    const list = A.concepts.filter((c) => c.cat === s.cat);
    const langs = s.langs;
    $("#rt").innerHTML = `<table style="min-width:${180 + langs.length * 300}px"><thead><tr><th>Concept</th>${langs.map((l) => `<th>${esc(langName(l))}</th>`).join("")}</tr></thead><tbody>
      ${list.map((c) => `<tr id="ro-${c.id}"${s.focus === c.id ? ' style="background:color-mix(in srgb,var(--accent) 8%,transparent)"' : ""}><td><a href="#c-${c.id}">${esc(c.name)}</a><span>${esc(c.par.t)}</span></td>
        ${langs.map((l) => `<td>${c.code[l] ? `<pre><code>${hl(c.code[l], l)}</code></pre>` : '<span class="na">No snippet</span>'}</td>`).join("")}</tr>`).join("")}
    </tbody></table>`;
    if (s.focus) { const row = $("#ro-" + s.focus); if (row) row.scrollIntoView({ block: "center" }); s.focus = null; }
  };
  $("#rcat").addEventListener("change", (e) => { s.cat = e.target.value; draw(); });
  $$("#rlangs button").forEach((b) => b.addEventListener("click", () => {
    const l = b.dataset.l;
    if (s.langs.includes(l)) { if (s.langs.length > 1) s.langs = s.langs.filter((x) => x !== l); }
    else { s.langs = [...s.langs, l]; if (s.langs.length > 4) s.langs.shift(); }
    store.set("rlangs", s.langs);
    $$("#rlangs button").forEach((x) => { const on = s.langs.includes(x.dataset.l); x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    draw();
  }));
  draw();
}

/* =====================================================================
   LANGUAGES
   ===================================================================== */
const PICK = [
  ["Websites and web apps (front-end)", "JavaScript (TypeScript)", "The only language browsers run natively, plus HTML and CSS."],
  ["Web back-ends and APIs", "Python, JavaScript, Go, C#, Java", "All excellent; choose what your team knows."],
  ["Desktop apps", "C# (Windows), Python, JavaScript (Electron/Tauri), Rust (Tauri), C++ (Qt)", "C# is the smoothest on Windows; web tech is cross-platform."],
  ["Mobile apps", "Kotlin (Android), Swift (iOS), C# (MAUI), JavaScript (React Native)", "Not covered in code here, but every concept carries over."],
  ["Games", "C# (Unity/Godot), C++ (Unreal, raylib), Rust (Bevy), Python (pygame for learning)", "Start with C# + Unity or Godot for the biggest community."],
  ["Data science and AI", "Python", "The ecosystem (NumPy, pandas, PyTorch) is unmatched."],
  ["Security tools and scripting", "Python, Go, Rust", "Python for speed of writing; Go and Rust for fast, single-binary tools."],
  ["Antivirus engines, OS and embedded", "C, C++, Rust", "Need direct memory control and top speed; Rust adds memory safety."],
  ["Cloud services, CLIs and DevOps", "Go, Rust, Python", "Go dominates cloud tooling (Docker, Kubernetes)."],
  ["Large enterprise systems", "Java, C#", "Mature frameworks, strong typing, huge talent pool."]
];
function renderLanguages() {
  const hello = CON.get("program").code;
  const meter = (label, v) => `<dt>${label}</dt><dd><div class="meter" role="img" aria-label="${label} ${v} of 5"><i style="width:${v * 20}%"></i></div></dd>`;
  view.innerHTML = `
  <h2>Languages at a glance</h2>
  <p class="lede">Seven languages, each with a personality. The real-world parallel tells you what it feels like to use; the table below shows how the same ideas are spelled in each.</p>
  <div class="lgrid">${A.languages.map((l) => `<div class="lc">
    <h3>${l.name}<small>since ${l.year}</small></h3>
    <div class="par">${esc(l.parallel)}</div>
    <dl>
      <dt>Style</dt><dd>${esc(l.paradigm)}</dd>
      <dt>Typing</dt><dd>${esc(l.typing)}</dd>
      <dt>Memory</dt><dd>${esc(l.memory)}</dd>
      <dt>Runs on</dt><dd>${esc(l.runs)}</dd>
      <dt>Packages</dt><dd>${esc(l.pkg)}</dd>
      <dt>Best for</dt><dd>${esc(l.best)}</dd>
      <dt>Key libraries</dt><dd>${esc(l.libs)}</dd>
      ${meter("Speed", l.speed)}${meter("Ease", l.ease)}${meter("Safety", l.safety)}
    </dl>
    <div style="margin-top:10px">${codeBlock(hello[l.id], l.id)}</div>
    <p style="margin:12px 0 6px;font-weight:600">Superpowers</p>
    <div class="chips">${A.concepts.filter((c) => c.lang === l.id).map((c) => `<a class="chip" href="#c-${c.id}">${esc(c.name.replace(/^(Python|JavaScript|Java|C#|C\/C\+\+|C\+\+|Go|Rust) /, ""))}</a>`).join("")}</div>
    <p class="na" style="margin-top:8px">${A.concepts.filter((c) => c.code[l.id]).length} concepts have ${esc(l.name)} code, plus ${A.concepts.filter((c) => c.neutral).length} language-neutral topics that apply as-is.</p>
  </div>`).join("")}</div>
  <p class="na" style="margin-top:8px">Speed, ease and safety are rough relative ratings to guide a first choice, not benchmarks.</p>
  <h3 style="margin-top:36px">Same idea, seven spellings</h3>
  <div class="ltable"><table><thead><tr><th>Idea</th>${A.languages.map((l) => `<th>${l.name}</th>`).join("")}</tr></thead><tbody>
    ${A.traits.map(([name, row]) => `<tr><th>${esc(name)}</th>${LANG_IDS.map((l) => `<td><code>${esc(row[l])}</code></td>`).join("")}</tr>`).join("")}
    <tr><th>Comment</th>${A.languages.map((l) => `<td><code>${esc(l.comment)}</code></td>`).join("")}</tr>
    <tr><th>Blocks</th>${A.languages.map((l) => `<td>${esc(l.blocks)}</td>`).join("")}</tr>
  </tbody></table></div>
  <h3 style="margin-top:36px">Which language for which goal?</h3>
  <div class="ltable"><table class="stack"><thead><tr><th>Goal</th><th>Good choices</th><th>Why</th></tr></thead><tbody>
    ${PICK.map(([g, l, w]) => `<tr><td>${esc(g)}</td><td><b>${esc(l)}</b></td><td>${esc(w)}</td></tr>`).join("")}
  </tbody></table></div>
  <h3 style="margin-top:36px" id="toolbox">Built-in toolbox: which module does the job?</h3>
  <p class="lede">For ${A.stdlib.length} everyday jobs, the module to reach for in each language. Plain names ship with the language; a * marks the de facto standard package you install.</p>
  <div class="ltable"><table class="stack"><thead><tr><th>Job</th>${A.languages.map((l) => `<th>${l.name}</th>`).join("")}</tr></thead><tbody>
    ${A.stdlib.map(([job, c, m]) => `<tr><td>${CON.has(c) ? `<a href="#c-${c}">${esc(job)}</a>` : esc(job)}</td>${LANG_IDS.map((l) => `<td><code>${esc(m[l] || "")}</code></td>`).join("")}</tr>`).join("")}
  </tbody></table></div>
  <h3 style="margin-top:36px" id="kwref">Every keyword, explained</h3>
  <p class="lede">The complete reserved-word list of each language (${Object.values(A.keywords).reduce((n, a) => n + a.length, 0)} entries), each linked to the concept that explains it. Contextual words act as keywords only in certain spots.</p>
  <div class="bar" style="flex-wrap:wrap;gap:8px">
    <div class="chips" id="kwlangs">${LANG_IDS.map((l) => `<button class="chip" data-kl="${l}">${esc(langName(l))} <small>${A.keywords[l].length}</small></button>`).join("")}</div>
    <input id="kwq" type="search" placeholder="Filter keywords" aria-label="Filter keywords" style="flex:1 1 200px;min-height:44px;font-size:16px;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:transparent;color:inherit">
  </div>
  <div class="ltable"><table class="stack"><thead><tr><th>Keyword</th><th>What it does</th><th>Learn more</th></tr></thead><tbody id="kwbody"></tbody></table></div>`;
  $$("#kwlangs button").forEach((b) => b.addEventListener("click", () => showKeywords(b.dataset.kl, $("#kwq").value)));
  $("#kwq").addEventListener("input", (e) => showKeywords(kwLang, e.target.value));
  showKeywords(LANG_IDS.includes(prefLang) ? prefLang : "py", "");
}
let kwLang = "py";
function showKeywords(l, q = "", scroll = false) {
  kwLang = l;
  const box = $("#kwq");
  if (box.value !== q) box.value = q;
  const ql = q.toLowerCase();
  $$("#kwlangs button").forEach((b) => b.classList.toggle("on", b.dataset.kl === l));
  const rows = A.keywords[l].filter(([k, d]) => !ql || k.toLowerCase().includes(ql) || d.toLowerCase().includes(ql));
  $("#kwbody").innerHTML = rows.map(([k, d, c]) => `<tr><td><code>${esc(k)}</code></td><td>${esc(d)}</td><td>${CON.has(c) ? `<a href="#c-${c}">${esc(CON.get(c).name)}</a>` : ""}</td></tr>`).join("") || `<tr><td colspan="3" class="na">No ${esc(langName(l))} keyword matches.</td></tr>`;
  if (scroll) $("#kwref").scrollIntoView();
}

/* =====================================================================
   GLOBAL SEARCH
   ===================================================================== */
const INDEX = [
  ...A.concepts.map((c) => ({ href: "#c-" + c.id, title: c.name, sub: c.par.t + " · " + CAT.get(c.cat).name, g: c.g, t: c.name.toLowerCase(), k: c.tasks.join(" | ").toLowerCase(), x: (c.what + " " + c.par.t + " " + c.par.d).toLowerCase() })),
  ...A.recipes.map((r) => ({ href: "#r-" + r.id, title: "Build: " + r.name, sub: "App recipe · " + r.blurb, g: r.g, t: r.name.toLowerCase() + " app build make create", k: r.parts.map((p) => p.n).join(" ").toLowerCase(), x: r.blurb.toLowerCase() })),
  ...Object.entries(A.keywords).flatMap(([l, arr]) => arr.map(([k, d]) => ({ href: "#k-" + l + "-" + k, title: k + " (" + langName(l) + " keyword)", sub: d, g: "tag", t: k.toLowerCase(), k: "keyword " + langName(l).toLowerCase(), x: d.toLowerCase() }))),
  ...A.stdlib.map(([job, c, m]) => ({ href: CON.has(c) ? "#c-" + c : "#languages", title: job + ": which module?", sub: LANG_IDS.map((l) => langName(l) + " " + m[l]).join(" · "), g: "toolbox", t: job.toLowerCase(), k: "module library standard " + Object.values(m).join(" ").toLowerCase(), x: "" })),
  ...A.languages.map((l) => ({ href: "#languages", title: l.name, sub: "Language · " + l.best, g: "terminal", t: l.name.toLowerCase(), k: l.libs.toLowerCase(), x: l.parallel.toLowerCase() }))
];
const STOP = new Set("how do i a an the to in my of for with and is can what make use using on it".split(" "));
function search(q) {
  const words = q.toLowerCase().split(/[^a-z0-9#+.]+/).filter((w) => w && !STOP.has(w));
  if (!words.length) return [];
  return INDEX.map((e) => {
    let s = 0, hit = 0;
    for (const w of words) {
      const stem = w.length > 4 ? w.replace(/(ing|es|s|ed)$/, "") : w;
      let ws = 0;
      if (e.t.includes(stem)) ws += 6;
      if (e.k.includes(stem)) ws += 4;
      if (e.x.includes(stem)) ws += 1;
      if (ws) hit++;
      s += ws;
    }
    if (e.k.includes(q.toLowerCase().trim())) s += 10;
    return { e, s: hit === words.length ? s : hit >= Math.ceil(words.length / 2) ? s / 3 : 0 };
  }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 10).map((r) => r.e);
}
{
  const q = $("#q"), res = $("#res");
  let items = [], sel = -1;
  const draw = () => {
    res.innerHTML = items.length ? items.map((e, i) => `<a href="${e.href}" class="${i === sel ? "sel" : ""}" role="option">${G(e.g)}<span>${esc(e.title)}<small>${esc(e.sub.length > 90 ? e.sub.slice(0, 89) + "…" : e.sub)}</small></span></a>`).join("")
      : `<a href="#concepts"><span></span><span>No direct match<small>Browse the concept library instead</small></span></a>`;
    res.classList.toggle("on", !!q.value.trim());
  };
  q.addEventListener("input", () => { items = search(q.value); sel = items.length ? 0 : -1; draw(); });
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
    else if (e.key === "Enter" && items[sel]) { location.hash = items[sel].href; q.value = ""; res.classList.remove("on"); q.blur(); }
    else if (e.key === "Escape") { q.value = ""; res.classList.remove("on"); }
  });
  res.addEventListener("click", () => { q.value = ""; res.classList.remove("on"); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) res.classList.remove("on"); });
}

route();
window.__appReady = true;
}
