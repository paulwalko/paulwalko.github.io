"use strict";
(function () {
  // Content. Keep it to what's already public on the resume, CV and blog.
  var FILES = [
    { name: "resume.pdf", href: "/Paul_Walko-Resume.pdf", type: "Resume, two pages" },
    { name: "cv.pdf", href: "/Paul_Walko-CV.pdf", type: "Full CV" },
    { name: "talks/foss4g-na-2026-meshtastic.pdf", href: "/talks/foss4g-na-2026-meshtastic.pdf", type: "Slides, FOSS4G NA 2026" }
  ];
  var POSTS = [
    ["2026-04-29", "/blog/2026-04-29_kubernetes_btrix.html", "IPv6 only Kubernetes on tailscale and finally a reasonable self-hosted photos solution"],
    ["2026-02-07", "/blog/2026-02-07_fosdem-part2.html", "Air Quality Monitoring at FOSDEM 2026: Part 2"],
    ["2026-01-25", "/blog/2026-01-25_fosdem-part1.html", "Air Quality Monitoring at FOSDEM 2026: Part 1"],
    ["2025-12-10", "/blog/2025-12-10-cave-chat.html", "AI Cave Chat"],
    ["2020-08-21", "/blog/2020-08-21_nn.html", "Writing a neural network to write a TROG article instead of writing a TROG article: A Proposal"],
    ["2020-08-20", "/blog/2020-08-20_trog_biking.html", "Building the Ultimate Cave Bike"]
  ];
  var FINDINGS = [
    { sev: "High", text: "Caver has only one light source", fix: "Fixed: now carries three" },
    { sev: "High", text: "Survey notes stored in a single muddy notebook", fix: "Fixed: backed up to Mergin Maps" },
    { sev: "Medium", text: "Cave entrance is open to the public internet", fix: "Closed with a reason: it's a cave" },
    { sev: "Medium", text: "Conference room is at 5,000 ppm CO2", fix: "Fixed: opened a window" }
  ];
  var SERVICES = {
    cavepedia: {
      name: "Cavepedia", desc: "Search and chat with old caving documents",
      about: "Semantic search and chat over decades of caving documents, built with the National Speleological Society.",
      facts: [["Search", "pgvector embeddings in Postgres"], ["Agent", "PydanticAI with a FastMCP server"], ["Access", "Auth0 roles"]],
      links: [["Source code", "https://github.com/cavepedia/cavepediav2"], ["Blog post", "/blog/2025-12-10-cave-chat.html"]]
    },
    airquality: {
      name: "Air Quality", desc: "CO2 sensor network at FOSDEM 2026",
      about: "A network of CO2, temperature and humidity sensors across 20+ rooms at FOSDEM 2026. Results were shared with FOSDEM staff to help plan ventilation.",
      facts: [["Network", "Meshtastic mesh and MQTT"], ["Storage", "Postgres"], ["Dashboards", "Grafana"]],
      links: [["Part 1", "/blog/2026-01-25_fosdem-part1.html"], ["Part 2", "/blog/2026-02-07_fosdem-part2.html"], ["Talk", "https://talks.osgeo.org/foss4g-na-2026/talk/JLTR3Q/"]],
      table: { title: "Some day 1 readings", head: ["Room", "CO2 (ppm, approx.)"], rows: [["CRA devroom", "5,000"], ["Virtualization devroom", "2,000"], ["GNU Radio stand", "2,000"], ["Grafana stand", "1,800"], ["Networking devroom", "1,500"]] }
    },
    mergin: {
      name: "Mergin Maps", desc: "Map data for caving expeditions",
      about: "A self-hosted Mergin Maps server, used on remote caving expeditions to manage map data.",
      facts: [["Used with", "QGIS"], ["Hosted by", "Me"]], links: [["maps.caving.dev", "https://maps.caving.dev"]]
    },
    kubernetes: {
      name: "Kubernetes", desc: "IPv6-only home cluster",
      about: "A multi-node, IPv6-only Kubernetes cluster that runs on Tailscale.",
      facts: [["Network", "IPv6 only, on Tailscale"], ["Runs", "Browsertrix, Forgejo, Immich, Nextcloud, RustFS"]],
      links: [["Blog post", "/blog/2026-04-29_kubernetes_btrix.html"]]
    },
    dolabra: {
      name: "Dolabra", desc: "Backend for the Outdoor Club at Virginia Tech",
      about: "The API and website behind the Outdoor Club at Virginia Tech.",
      facts: [["Backend", "Go and SQLite"], ["Sign-in", "OpenID Connect"], ["Payments", "Stripe"], ["Deployment", "Docker on AWS"]],
      links: [["Source code", "https://github.com/ocvt/dolabra"], ["ocvt.club", "https://ocvt.club/"]]
    },
    s3: { name: "S3", desc: "Resume, CV and slides", view: s3View },
    securityhub: { name: "Security Hub", desc: "10,000 findings, now 9 a month", view: hubView },
    logs: { name: "CloudWatch Logs", desc: "Blog posts", view: logsView },
    cloudshell: { name: "CloudShell", desc: "A small terminal", view: homeView, shell: true }
  };

  function $(id) { return document.getElementById(id); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  // Builds elements with text nodes only, so nothing typed on the page is ever parsed as HTML.
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "onclick") el.addEventListener("click", attrs[k]); else el.setAttribute(k, attrs[k]);
    });
    [].slice.call(arguments, 2).flat().forEach(function (c) { if (c !== null && c !== undefined) el.append(c); });
    return el;
  }
  function box(title) { return h("section", { "class": "box" }, h("h2", {}, title), [].slice.call(arguments, 1).flat()); }
  function table(head, rows, numCol) {
    function cls(i) { return i === numCol ? { "class": "num" } : {}; }
    return h("div", { "class": "scroll" }, h("table", {},
      h("thead", {}, h("tr", {}, head.map(function (t, i) { return h("th", Object.assign({ scope: "col" }, cls(i)), t); }))),
      h("tbody", {}, rows.map(function (r) { return h("tr", {}, r.map(function (c, i) { return h("td", cls(i), c); })); }))));
  }

  function homeView() {
    return [
      h("h1", {}, "Console Home"),
      h("p", { "class": "lede" }, "Hi, I'm Paul! This is my website, if it were a cloud console."),
      h("div", { "class": "cols" },
        box("Services", h("ul", { "class": "results" }, serviceItems(""))),
        h("div", {},
          box("About this account",
            h("p", {}, "I live in Denver and work in cloud security and DevOps, mostly in AWS. Outside of work, I explore and map caves."),
            h("a", { "class": "btn primary", href: "/Paul_Walko-Resume.pdf" }, "View resume")),
          box("Security findings to review",
            h("div", { "class": "stat" }, "9"), h("p", { "class": "stat-label" }, "a month, down from over 10,000"),
            h("a", { href: "#/securityhub" }, "Open Security Hub"))))
    ];
  }
  function projectView(s) {
    return [
      h("h1", {}, s.name), h("p", { "class": "lede" }, s.about),
      box("Details", h("dl", {}, s.facts.map(function (f) { return h("div", {}, h("dt", {}, f[0]), h("dd", {}, f[1])); }))),
      s.table ? box(s.table.title, table(s.table.head, s.table.rows, 1)) : null,
      box("Links", h("ul", {}, s.links.map(function (l) { return h("li", {}, h("a", { href: l[1] }, l[0])); })))
    ];
  }
  function s3View() {
    var rows = FILES.map(function (f) {
      var size = h("span", {}, "\u2013");
      fetch(f.href, { method: "HEAD" }).then(function (r) {
        var n = Number(r.headers.get("content-length"));
        if (r.ok && n) size.textContent = n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.round(n / 1e3) + " KB";
      }).catch(function () {});
      return [h("a", { href: f.href }, f.name), f.type, size, h("a", { "class": "btn", href: f.href, download: "", "aria-label": "Download " + f.name }, "Download")];
    });
    return [h("h1", {}, "paul-walko-public"), h("p", { "class": "lede" }, "A public bucket. Yes, on purpose."),
      box("Objects (" + FILES.length + ")", table(["Name", "Type", "Size", "Action"], rows, 2))];
  }
  function hubView() {
    var open = h("span", {}, String(FINDINGS.length));
    var rows = FINDINGS.map(function (f) {
      var sev = h("span", { "class": "sev " + f.sev.toLowerCase() }, f.sev), note = h("span", {}, "Open");
      var btn = h("button", { type: "button", "class": "btn", "aria-label": "Resolve: " + f.text, onclick: function () {
        sev.textContent = "Resolved"; sev.className = "sev done"; note.textContent = f.fix; btn.remove();
        open.textContent = String(Number(open.textContent) - 1);
      } }, "Resolve");
      return [sev, f.text, h("span", { role: "status" }, note), btn];
    });
    return [h("h1", {}, "Security Hub"), h("p", { "class": "lede" }, "The numbers are from my job. The findings in the table are just for fun."),
      h("div", { "class": "cols" },
        box("At the start", h("div", { "class": "stat" }, "10,000+"), h("div", { "class": "stat-label" }, "findings when we started SOC 2")),
        box("Now", h("div", { "class": "stat" }, "9"), h("div", { "class": "stat-label" }, "findings a month to review"))),
      box("How", h("ul", {}, h("li", {}, "System packages are updated on every build"), h("li", {}, "Old container images are limited"), h("li", {}, "Every finding is fixed or documented"))),
      h("section", { "class": "box" }, h("h2", {}, "Caving findings (", open, " open)"), table(["Severity", "Finding", "Status", "Action"], rows))];
  }
  function logsView() {
    return [h("h1", {}, "CloudWatch Logs"), h("p", { "class": "lede" }, "My blog, as a log group."),
      box("/paul/blog", table(["Date", "Message"], POSTS.map(function (p) { return [p[0], h("a", { href: p[1] }, p[2])]; })))];
  }

  function serviceItems(q) {
    q = q.trim().toLowerCase();
    function match(s) { return s.toLowerCase().indexOf(q) !== -1; }
    var items = Object.keys(SERVICES).filter(function (k) { return match(SERVICES[k].name + " " + SERVICES[k].desc); }).map(function (k) {
      return h("li", {}, h("a", { href: "#/" + k }, h("strong", {}, SERVICES[k].name), h("span", {}, SERVICES[k].desc)));
    });
    if (q) FILES.filter(function (f) { return match(f.name + " " + f.type); }).forEach(function (f) {
      items.push(h("li", {}, h("a", { href: f.href }, h("strong", {}, f.name), h("span", {}, f.type))));
    });
    return items.length ? items : [h("li", {}, "No matches")];
  }

  // Services panel and search
  var panel = $("services-panel"), search = $("search"), sbtn = $("services-btn");
  function showPanel(on) {
    panel.hidden = !on; sbtn.setAttribute("aria-expanded", String(on));
    if (on) panel.replaceChildren(h("ul", { "class": "results" }, serviceItems(search.value)));
  }
  sbtn.addEventListener("click", function () { var on = panel.hidden; search.value = ""; showPanel(on); });
  search.addEventListener("input", function () { showPanel(search.value.trim() !== ""); });
  search.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || panel.hidden) return;
    var first = panel.querySelector("a"); if (first) first.click();
  });
  panel.addEventListener("click", function (e) { if (e.target.closest("a")) { search.value = ""; showPanel(false); } });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { search.value = ""; showPanel(false); sbtn.focus(); }
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); search.focus(); }
  });
  document.addEventListener("click", function (e) { if (!panel.hidden && !e.target.closest("#services-panel, .topnav")) showPanel(false); });

  // Pages
  var first = true;
  function route() {
    if (location.hash === "#main") return;
    var key = location.hash.replace(/^#\/?/, ""), s = has(SERVICES, key) ? SERVICES[key] : null;
    var body = !s ? homeView() : s.view ? s.view() : projectView(s);
    var named = s && !s.shell;
    $("main").replaceChildren(
      h("nav", { "class": "crumbs", "aria-label": "Breadcrumbs" }, named ? [h("a", { href: "#/home" }, "Console Home"), " / " + s.name] : "Console Home"),
      ...body.filter(Boolean));
    document.title = (named ? s.name + " | " : "") + "Paul's Management Console";
    if (!first) { window.scrollTo(0, 0); $("main").focus({ preventScroll: true }); }
    first = false;
    if (s && s.shell) showShell(true);
  }
  window.addEventListener("hashchange", route);

  // CloudShell
  var shell = $("shell"), out = $("shell-out"), input = $("shell-in"), past = [], at = 0;
  function print(text, cls) { out.append(h("div", cls ? { "class": cls } : {}, text)); out.scrollTop = out.scrollHeight; }
  function showShell(on) {
    shell.hidden = !on; $("shell-btn").setAttribute("aria-expanded", String(on));
    if (on) { if (!out.childNodes.length) print("Welcome! Type \"help\" to see what works here."); input.focus(); }
    else { if (location.hash === "#/cloudshell") location.hash = "#/home"; $("shell-btn").focus(); }
  }
  $("shell-btn").addEventListener("click", function () { showShell(shell.hidden); });
  $("shell-close").addEventListener("click", function () { showShell(false); });
  out.addEventListener("click", function () { if (!String(getSelection())) input.focus(); });

  // Files are strings, or { href } for real downloads. Folders are { dir: {...} }.
  var root = { dir: { "about.txt": "I live in Denver and work in cloud security and DevOps, mostly in AWS.\nOutside of work, I explore and map caves.", projects: { dir: {} } } };
  FILES.forEach(function (f) {
    var parts = f.name.split("/"), name = parts.pop(), d = root.dir;
    parts.forEach(function (x) { if (!has(d, x)) d[x] = { dir: {} }; d = d[x].dir; });
    d[name] = { href: f.href };
  });
  Object.keys(SERVICES).filter(function (k) { return SERVICES[k].facts; }).forEach(function (k) {
    var s = SERVICES[k], d = { "about.txt": s.about + "\n\n" + s.facts.map(function (f) { return f[0] + ": " + f[1]; }).join("\n") };
    d["links.txt"] = s.links.map(function (l) { return l[0] + ": " + new URL(l[1], location.origin).href; }).join("\n");
    if (s.table) d["readings.txt"] = s.table.head.join(", ") + "\n" + s.table.rows.map(function (r) { return r[0] + ": " + r[1]; }).join("\n");
    root.dir.projects.dir[k] = { dir: d, service: k };
  });
  var cwd = [];
  function resolve(path) {
    var abs = /^(~|\/home\/paul)(\/|$)/.test(path), parts = abs ? [] : cwd.slice();
    if (!abs && path[0] === "/") return null;
    path.replace(/^(~|\/home\/paul)(?=\/|$)/, "").split("/").forEach(function (x) { if (x === "..") parts.pop(); else if (x && x !== ".") parts.push(x); });
    var node = root;
    for (var i = 0; i < parts.length; i++) { if (!node.dir || !has(node.dir, parts[i])) return null; node = node.dir[parts[i]]; }
    return { node: node, parts: parts };
  }
  function prompt() { return "paul:" + ["~"].concat(cwd).join("/") + "$"; }
  function listFiles() { return FILES.map(function (f) { return f.name; }).join("\n"); }
  function missing(cmd, path) { return cmd + ": " + path + ": No such file or directory"; }
  var COMMANDS = {
    help: function () { return "whoami             who this is\nls [folder]        list files\ncd [folder]        change folder\npwd                show the current folder\ncat <file>         read a file\nopen <name>        open a service, project or file\naws s3 ls          list files, the long way\naws sts get-caller-identity\nclear              clear the screen\nexit               close CloudShell\n\nTab completes names."; },
    whoami: function () { return "Paul Walko. Cloud security and DevOps by day, caves on the weekend."; },
    ls: function (a) {
      var path = a.filter(function (x) { return x[0] !== "-"; })[0] || ".", r = resolve(path);
      if (!r) return missing("ls", path);
      if (!r.node.dir) return path;
      return Object.keys(r.node.dir).sort().map(function (k) { return k + (r.node.dir[k].dir ? "/" : ""); }).join("\n");
    },
    pwd: function () { return ["/home/paul"].concat(cwd).join("/"); },
    cd: function (a) {
      var r = resolve(a[0] || "~");
      if (!r) return missing("cd", a[0]);
      if (!r.node.dir) return "cd: " + a[0] + ": Not a directory";
      cwd = r.parts; $("shell-form").querySelector("label").textContent = prompt();
    },
    cat: function (a) {
      if (!a[0]) return "Usage: cat <file>";
      var r = resolve(a[0]);
      if (!r) return missing("cat", a[0]);
      if (r.node.dir) return "cat: " + a[0] + ": Is a directory";
      return r.node.href ? a[0] + " is a PDF. Try \"open " + a[0] + "\"." : r.node;
    },
    open: function (a) {
      if (!a[0]) return "Usage: open <name>";
      var r = resolve(a[0]), key = r && r.node.service || a[0].toLowerCase();
      if (r && r.node.href) { location.href = r.node.href; return "Opening " + a[0]; }
      if (r && typeof r.node === "string") return r.node;
      if (has(SERVICES, key)) { location.hash = "#/" + key; setTimeout(function () { input.focus(); }, 0); return "Opening " + SERVICES[key].name; }
      return r ? "open: " + a[0] + " is a folder. Try \"ls " + a[0] + "\"." : missing("open", a[0]);
    },
    aws: function (a) {
      var c = a.join(" ");
      if (/^s3 ls\b/.test(c)) return listFiles();
      if (c === "sts get-caller-identity") return JSON.stringify({ UserId: "NS0M", Account: "paul.walko.org", Arn: "arn:paul:iam::denver:user/visitor" }, null, 2);
      return "An error occurred (AccessDenied): you are not authorized to perform that action. Nice try, though.";
    },
    sudo: function () { return "visitor is not in the sudoers file. DevOps has to approve that first."; },
    sl: function () { train(); },
    clear: function () { out.replaceChildren(); },
    exit: function () { showShell(false); }
  };
  var TRAIN = [
    "       o  O  o   O",
    "     o",
    "    _||_       _________",
    "   |    |_____|  []  [] |",
    " __|    |               |__",
    "|__________________________|",
    "//(+)==(+)==(+)=====(+)-(+)"
  ];
  function train() {
    var el = h("div", { "class": "train", "aria-hidden": "true" }), probe = h("span", {}, "0000000000"), len = 28;
    out.append(el); el.append(probe);
    var x = Math.ceil(out.clientWidth / (probe.getBoundingClientRect().width / 10)), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function draw() {
      el.textContent = TRAIN.map(function (l) { l = x % 4 < 2 ? l : l.replace(/\+/g, "x"); return x >= 0 ? " ".repeat(x) + l : l.slice(-x); }).join("\n");
    }
    if (still) { x = 0; draw(); out.scrollTop = out.scrollHeight; return; }
    draw(); out.scrollTop = out.scrollHeight;
    var timer = setInterval(function () {
      x--;
      if (x < -len || !el.isConnected) { clearInterval(timer); el.remove(); } else draw();
    }, 40);
  }
  function complete() {
    var m = /^(.*?)(\S*)$/.exec(input.value), word = m[2], slash = word.lastIndexOf("/") + 1, opts;
    if (!m[1].trim()) opts = Object.keys(COMMANDS).map(function (k) { return k + " "; });
    else { var r = resolve(word.slice(0, slash) || "."); if (!r || !r.node.dir) return; opts = Object.keys(r.node.dir).map(function (k) { return k + (r.node.dir[k].dir ? "/" : ""); }); }
    var stem = m[1].trim() ? word.slice(slash) : word;
    opts = opts.filter(function (o) { return o.indexOf(stem) === 0; });
    if (!stem || !opts.length) return;
    var same = opts.reduce(function (a, b) { while (b.indexOf(a) !== 0) a = a.slice(0, -1); return a; });
    if (same.length > stem.length) input.value += same.slice(stem.length); else if (opts.length > 1) print(opts.join("  "));
  }
  $("shell-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var line = input.value.trim(); input.value = "";
    if (!line) return;
    past.push(line); at = past.length; print(prompt() + " " + line, "cmd");
    var parts = line.split(/\s+/), name = parts[0].toLowerCase();
    var res = has(COMMANDS, name) ? COMMANDS[name](parts.slice(1)) : parts[0] + ": command not found. Try \"help\".";
    if (res) print(res);
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Tab" && !e.shiftKey && input.value.trim()) { e.preventDefault(); complete(); return; }
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = past[at] || "";
  });

  route();
})();
