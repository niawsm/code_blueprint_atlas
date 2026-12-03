/* Merge the fill-in snippets into their concepts (never overwriting a snippet that exists),
   and mark topics whose code is the same whatever language you write in. */
(() => {
  const byId = new Map(ATLAS.concepts.map((c) => [c.id, c]));
  for (const [id, code] of Object.entries(ATLAS.fill || {})) {
    const c = byId.get(id);
    if (!c) { console.warn("fill: unknown concept", id); continue; }
    for (const [lang, snippet] of Object.entries(code)) if (!c.code[lang]) c.code[lang] = snippet;
  }
  const NEUTRAL = {
    packages: "Package managers are per language; their commands are in the Shell tab.",
    "compile-run": "Each language's build and run commands are in the Shell tab.",
    "clean-code": "Clean code is about habits, not syntax: the examples apply to every language.",
    accessibility: "Accessibility is built in HTML, ARIA and your UI toolkit's settings, the same whatever language drives it.",
    git: "Git works the same for every language.",
    "ci-cd": "Pipelines are YAML and shell; swap the test command for your language's.",
    deploy: "Deployment is commands and config, not language code.",
    "security-mindset": "A way of thinking, the same in every language.",
    "supply-chain": "Dependency hygiene uses each package manager's commands, shown in the Shell tab.",
    responsive: "Responsive design lives in HTML and CSS.",
    "css-layout": "Styling lives in CSS whatever language builds the page.",
    "threat-modeling": "A design exercise, the same in every language.",
    microservices: "An architecture choice; services can be written in any language.",
    containers: "Dockerfiles and docker commands are the same for every language.",
    linting: "Each language's linter and formatter command is listed in the Shell tab.",
    semver: "Versioning is git tags and package metadata, not language code.",
    distribution: "Each language's packaging command is listed in the Shell tab.",
    migrations: "Migrations are SQL plus your migration tool's command.",
    "api-design": "API design is about URLs, verbs and payloads, independent of the server language.",
    "least-privilege": "Least privilege is configured in the OS, database and container, not in app code.",
    dom: null
  };
  for (const [id, why] of Object.entries(NEUTRAL)) { const c = byId.get(id); if (c && why) c.neutral = why; }
})();
