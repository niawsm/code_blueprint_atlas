/* "Start here" tab: what the atlas is, what each part is for, and how to use it.
   Exposes window.renderIntro(view, helpers). Counts are read live from ATLAS. */
window.renderIntro = function (view, { G, esc }) {
  const A = window.ATLAS;
  const kw = Object.values(A.keywords || {}).reduce((n, a) => n + a.length, 0);
  const parts = [
    { href: "#build", g: "blueprint", name: "Blueprint visualizer",
      one: "See your code as a building site.",
      what: "Paste or type code in Python, JavaScript, Java, C#, C++, Go or Rust (or pick one of " + A.samples.length + " sample apps). The atlas draws every piece as a real-world object: functions become machines, classes become blueprints, imports become toolboxes, web requests become a waiter, the database a warehouse clerk. Wires show who calls or uses whom.",
      how: ["Pick a sample or paste your own code into the editor.", "Press Play to watch the program get built line by line, with a sentence explaining each step. Use Back and Next to step manually, or drag the slider.", "Click any piece on the sheet to see its real-world parallel, the exact lines that created it, what it connects to, and a link to the concept behind it.", "Edit the code and the blueprint redraws as you type."] },
    { href: "#concepts", g: "book", name: "Concept library",
      one: A.concepts.length + " ideas, each with a real-world parallel and code.",
      what: "Every building block of software, from variables to end-to-end encryption, grouped into " + A.categories.length + " areas. Each concept has a plain explanation, an everyday analogy, the tasks it helps with ('Reach for this when you want to…'), working code in every language, the mistakes people commonly make, and links to related ideas.",
      how: ["Click a popular question chip, or browse an area in the left column.", "Filter by level (Beginner, Intermediate, Advanced) or type in the filter box.", "On a concept page, switch language tabs; the atlas remembers your favourite language everywhere.", "Use Copy on any code block, and follow Related concepts to keep learning."] },
    { href: "#recipes", g: "recipe", name: "App recipes",
      one: A.recipes.length + " complete builds, from a calculator to an antivirus.",
      what: "Pick what you want to make. Each recipe breaks the app into parts with real-world jobs, gives a numbered build order where every step links to the concepts you need, suggests libraries in each language, lists the security work that is easy to forget, and offers stretch goals.",
      how: ["Choose a recipe close to your idea (calculator, to-do, messaging, password manager, antivirus, security tool, weather, scraper, REST backend, game, file encryptor).", "Read 'The parts and their jobs' to understand the architecture before writing code.", "Follow the build steps in order; open each linked concept when you reach it.", "Press 'Open the starter code in the visualizer' to see a working version as a blueprint."] },
    { href: "#rosetta", g: "globe", name: "Language Rosetta",
      one: "The same idea in up to four languages, side by side.",
      what: "Like the Rosetta Stone, which carried one text in three scripts, this page lines up the same concepts across languages so you can translate what you already know. Great when switching languages or reading someone else's code.",
      how: ["Choose an area (for example Security & cryptography).", "Tick up to four languages to compare.", "Scan across a row to see how each language spells the same idea; click the concept name for the full explanation."] },
    { href: "#languages", g: "terminal", name: "Languages",
      one: "Personality, toolbox and every keyword of each language.",
      what: "A profile of each language (what it feels like, typing, memory model, where it runs, best uses, key libraries and rough speed, ease and safety ratings), a 'which language for which goal' table, a built-in toolbox listing the module for " + (A.stdlib || []).length + " everyday jobs in every language, and a complete reference of all " + kw + " reserved keywords.",
      how: ["Read the cards to pick a language for your project, or use the goal table.", "Click a 'Superpowers' chip to learn the feature a language is famous for.", "Use the toolbox table to find which module does a job (files, HTTP, hashing, dates…).", "Filter the keyword reference to look up any keyword you meet in code."] }
  ];
  const paths = [
    ["I am brand new to coding", "Start in the Concept library at Foundations, pick one language and stay with it. After a few concepts, open the Calculator sample in the visualizer and press Play.", "#concepts"],
    ["I want to build a specific app", "Open App recipes, pick the closest match, read its parts, then follow the build steps. Use the starter code in the visualizer to see the finished shape.", "#recipes"],
    ["I need to do one specific thing", "Type it into the search box at the top: 'hash a password', 'send an email', 'read a CSV', 'defer'. Results include concepts, recipes, modules and keywords.", null],
    ["I know one language and am learning another", "Use the Language Rosetta for side-by-side code, then the new language's Superpowers and keyword reference.", "#rosetta"],
    ["I want to understand existing code", "Paste it into the Blueprint visualizer. Click each piece to see what it is, what it talks to, and the concept that explains it.", "#build"],
    ["I am building something security-related", "Read Security & cryptography in the Concept library, then the Antivirus, Security tool, Password manager or File encryptor recipes. All security content is defensive.", "#concepts"]
  ];
  const zones = [
    ["toolbox", "Supplies", "What the program brings in or keeps on the shelf: imports (toolboxes), constants (sealed boxes), shared state (storage boxes)."],
    ["machine", "Workshop", "What the program does: functions and methods (machines), classes (blueprints), with their inner parts such as loops (conveyor belts), decisions (forks in the road) and error handling (safety nets)."],
    ["globe", "Outside world", "What the program talks to: the screen, files, the network, databases, encryption, the clock, other programs. Each has its own real-world stand-in."]
  ];
  view.innerHTML = `
  <section class="intro-hero">
    <div>
      <h2>Code Blueprint Atlas</h2>
      <p class="lede" style="font-size:18px;color:var(--ink)">A field guide and drafting table for building software. It explains how to make an app do what you want, from buttons and graphics to networking, data, encryption and security, and shows your code as a blueprint made of everyday things so you can see how every part fits.</p>
      <p class="lede">For beginners it is a patient teacher with analogies; for experienced developers it is a fast cross-language reference.</p>
      <div class="intro-stats">
        <div><b>${A.concepts.length}</b><span>concepts</span></div>
        <div><b>${A.recipes.length}</b><span>app recipes</span></div>
        <div><b>${A.languages.length}</b><span>languages</span></div>
        <div><b>${kw}</b><span>keywords explained</span></div>
      </div>
      <p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn pri" href="#build">Open the visualizer</a><a class="btn" href="#recipes">Pick an app to build</a></p>
    </div>
    <figure class="intro-map" aria-label="How the five parts fit together">
      ${parts.map((p, i) => `<a href="${p.href}" class="intro-node" style="--i:${i}">${G(p.g)}<b>${esc(p.name)}</b><span>${esc(p.one)}</span></a>`).join("")}
    </figure>
  </section>

  <h3 style="margin-top:40px">Where should I start?</h3>
  <div class="rgrid">${paths.map(([t, d, h]) => h
    ? `<a class="rc" href="${h}"><b style="font-size:20px">${esc(t)}</b><span>${esc(d)}</span></a>`
    : `<button class="rc" type="button" data-focus-search style="text-align:left;font:inherit;cursor:pointer"><b style="font-size:20px">${esc(t)}</b><span>${esc(d)}</span></button>`).join("")}</div>

  <h3 style="margin-top:40px">The five parts, and how to use each</h3>
  ${parts.map((p) => `<div class="intro-part">
    <div class="intro-part-head">${G(p.g)}<div><h4><a href="${p.href}">${esc(p.name)}</a></h4><p>${esc(p.what)}</p></div></div>
    <ol class="steps">${p.how.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol>
  </div>`).join("")}

  <h3 style="margin-top:40px">How to read a blueprint</h3>
  <p class="lede">The visualizer's sheet has three zones, read left to right like a factory floor.</p>
  <div class="cols2" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${zones.map(([g, t, d]) => `<div class="box"><h4 style="display:flex;gap:8px;align-items:center">${G(g)}${esc(t)}</h4><p style="margin:0">${esc(d)}</p></div>`).join("")}</div>
  <p class="lede" style="margin-top:12px">Solid wires mean 'calls or uses'; a highlighted piece was just built or is selected. The "Parallels key" under the visualizer lists every symbol.</p>

  <h3 style="margin-top:40px">Good to know</h3>
  <div class="box"><ul>
    <li><b>Search answers 'how do I…' questions</b> across concepts, recipes, modules and keywords. Use the arrow keys and Enter to pick a result.</li>
    <li><b>Your choices are remembered</b> in this browser: favourite language, last sample, your code in the editor and Rosetta languages. Nothing is sent anywhere.</li>
    <li><b>Every page has its own link</b>, so you can bookmark or share a concept, recipe or keyword.</li>
    <li><b>The visualizer reads code by pattern</b>, not with a real compiler, so very unusual code may be labelled imperfectly. It never runs your code.</li>
    <li><b>Snippets are short, focused examples.</b> Many assume the surrounding setup (imports, a database connection) and are meant to be adapted, not pasted whole.</li>
    <li><b>Security content is defensive.</b> Scanning examples use the harmless EICAR test file; port and network tools are for systems you own or are authorized to test.</li>
  </ul></div>`;
  view.querySelectorAll("[data-focus-search]").forEach((b) => b.addEventListener("click", () => { const q = document.getElementById("q"); if (q) { window.scrollTo(0, 0); q.focus(); } }));
};
