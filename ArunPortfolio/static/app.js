const $ = (s) => document.querySelector(s),
  el = (id) => document.getElementById(id),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const link = (url, title) =>
  url
    ? '<a target="_blank" rel="noopener" href="' +
      esc(url) +
      '">' +
      esc(title) +
      " →</a>"
    : "";
const askBtn = (s = "", label = "Talk to JARVIS") =>
  '<button class="btn primary" data-ask="' +
  esc(s) +
  '">✦ &nbsp;' +
  label +
  "</button>";
const section = (id, k, title, body, cl = "") =>
  '<section id="' +
  id +
  '" class="' +
  cl +
  '"><div class=eyebrow>' +
  k +
  "</div><h2>" +
  esc(title) +
  "</h2>" +
  body +
  "</section>";
const tags = (s) =>
  '<div class="row tags">' +
  s
    .split(",")
    .map((x) => "<span>" + esc(x) + "</span>")
    .join("") +
  "</div>";
const nav = [
  "Home",
  "About",
  "Projects",
  "Skills",
  "Journey",
  "Achievements",
  "Contact",
];
const preview = location.search === "?preview";
let data, p, projects, gh;
async function start() {
  data = preview
    ? (await (await fetch("/admin/data")).json()).data
    : await (await fetch("/data")).json();
  p = data.profile;
  projects = data.projects;
  gh = "https://github.com/" + p.github;
  document.body.style.setProperty("--accent", p.accent);
  el("brand").textContent = p.name;
  $("nav").innerHTML = nav
    .map((n) => '<a href="/#' + n.toLowerCase() + '">' + n + "</a>")
    .join("");
  el("theme").onclick = () => {
    localStorage.light = document.body.classList.toggle("light");
  };
  document.body.classList.toggle("light", localStorage.light === "true");
  el("menu").onclick = () => $("nav").classList.toggle("open");
  $("nav").onclick = () => $("nav").classList.remove("open");
  const schema = document.createElement("script");
  schema.type = "application/ld+json";
  schema.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.name,
    sameAs: [gh, p.linkedin, p.salesforce, p.leetcode].filter(Boolean),
  });
  document.head.append(schema);
  render();
  setup();
}
function timeline(items) {
  return (
    "<div class=timeline>" +
    items
      .map(
        (x) =>
          "<div><time>" +
          esc(x.date || "") +
          "</time><h3>" +
          esc(x.title) +
          "</h3><p>" +
          esc(x.detail) +
          "</p></div>",
      )
      .join("") +
    "</div>"
  );
}
function project(x, i, detail = false) {
  let images = x.images.trim().split(/\s+/).filter(Boolean);
  let art = images.length
    ? '<img loading=lazy alt="' +
      esc(x.title) +
      ' screenshot" src="' +
      esc(images[0]) +
      '">'
    : '<img loading=lazy alt="" src="/static/' +
      (x.title === "AgriCloud"
        ? "field"
        : x.title === "Smart Vehicle"
          ? "auto"
          : "logo") +
      '.svg">';
  return (
    '<div class=project data-index="' + i + '"><div class=art><div class=art-bar><span>● ● ●</span><small>PROJECT PREVIEW</small></div>' +
    art +
    "</div><div class=project-copy><div class=eyebrow>" +
    esc(x.category) +
    "</div><h3>" +
    esc(x.title) +
    "</h3><p>" +
    esc(x.solution) +
    "</p>" +
    tags(x.stack) +
    "<div class=row>" +
    (detail ? "" : '<a class=btn href="/project/' + i + '">Case study →</a>') +
    link(x.repo, "GitHub") +
    link(x.demo, "Live demo") +
    "</div></div></div>" +
    (detail
      ? (images[0] === "/static/smart.jpg"
          ? '<small>Vehicle preview · <a href="https://sketchfab.com/3d-models/bmw-m4-competition-m-package-5c0a2dafb1ad408d9fc9eeef9aee531b">BMW M4 by SRT Performance</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>'
          : "") +
        "<div class=case-problem><div class=eyebrow>Problem statement</div><h2>" +
        esc(x.problem) +
        "</h2><h3>System architecture</h3>" +
        x.flow
          .split("|")
          .map(
            (v, j) =>
              "<details><summary>0" +
              (j + 1) +
              " · " +
              esc(v.split("::")[0]) +
              "</summary>" +
              esc(v.split("::")[1] || x.solution) +
              "</details>",
          )
          .join("") +
        "<p>" +
        esc(x.notes) +
        "</p></div>" +
        images
          .slice(1)
          .map(
            (url) =>
              '<a href="' +
              esc(url) +
              '"><img class=art alt="Application screenshot" src="' +
              esc(url) +
              '"></a>',
          )
          .join("") +
        askBtn("Explain " + x.title, "Ask JARVIS about " + esc(x.title))
      : "")
  );
}
const sorted = () =>
  projects
    .map((x, i) => ({ x, i }))
    .sort((a, b) => Number(b.x.featured) - Number(a.x.featured));
function render() {
  let hash = location.hash.slice(1),
    recruit = hash === "recruiter",
    judge = hash === "judge",
    i = Number(location.pathname.split("/")[2]);
  let main = $("main"),
    cv = '<a href="/resume.pdf" download>↓ &nbsp; Download résumé</a>',
    social = '<div class="profile-links">' + [
      [gh, "GitHub", "Code & repositories"],
      [p.linkedin, "LinkedIn", "Professional profile"],
      [p.salesforce, "Salesforce", "Trailblazer profile"],
      [p.leetcode, "LeetCode", "Coding practice"]
    ].filter(([url]) => url).map(([url, name, detail]) =>
      '<a href="' + esc(url) + '" target="_blank" rel="noopener"><strong>' + name + ' ↗</strong><small>' + detail + '</small></a>'
    ).join("") + '</div>';
  let work = sorted()
    .map(({ x, i }) => project(x, i, judge))
    .join("");
  let skills = data.skills
    .map((x) => "<h3>" + esc(x.group) + "</h3>" + tags(x.items))
    .join("");
  let journey = timeline(data.journey),
    awards = timeline(data.achievements);
  if (judge || recruit || projects[i]) {
    main.innerHTML =
      '<article class="' +
      (recruit ? "paper" : "") +
      '"><a href="/#projects">← Portfolio</a><h2>' +
      esc(judge ? "Judge view" : recruit ? p.name : projects[i].title) +
      "</h2>" +
      (recruit
        ? "<p>" +
          esc(p.about) +
          "</p><div class=row>" +
          social +
          cv +
          askBtn(
            "Summarize this candidate",
            "Ask JARVIS About This Candidate",
          ) +
          "</div><section>" +
          skills +
          "</section>" +
          work +
          journey +
          awards
        : judge
          ? askBtn("Compare the projects") + work
          : project(projects[i], i, true)) +
      "</article>";
    el("mode").value = judge
      ? "Hackathon judge"
      : recruit
        ? "Recruiter"
        : "Technical interviewer";
    scrollTo(0, 0);
    return;
  }
  const name = p.name.split(" ");
  main.innerHTML =
    "<section id=home><div class=copy><div class=eyebrow>" +
    esc(p.headline) +
    "</div><h1>" +
    esc(name[0]) +
    "<br><span>" +
    esc(name.slice(1).join(" ")) +
    ".</span></h1><div id=role>Full-stack developer</div><p>" +
    esc(p.intro) +
    "</p><div class=row>" +
    askBtn() +
    '<a class=btn href="#projects">Explore my work &nbsp; ↓</a></div><div class="row sub">' +
    cv +
    link(gh, "GitHub") +
    "</div><p>" +
    esc(p.availability) +
    "</p></div><div class=orb><canvas id=orb></canvas><span class=caption><span class=dot>●</span> &nbsp; JARVIS &nbsp; / &nbsp; AMBER 3D</span></div></section>" +
    section(
      "about",
      "01 / About",
      "Behind the code",
      "<div class=split><p>" +
        esc(p.about) +
        '</p><div class=row><a class=btn href="#recruiter">Recruiter express →</a><a class=btn href="#judge">Judge view →</a></div></div>',
      "paper",
    ) +
    section(
      "projects",
      "02 / Selected work",
      "Engineering projects",
      '<div class="row tags">' +
        [...new Set(["All", ...projects.map((x) => x.category)])]
          .map(
            (v, i) =>
              '<button class="' +
              (i ? "" : "selected") +
              '" data-filter="' +
              esc(v) +
              '">' +
              esc(v) +
              "</button>",
          )
          .join("") +
        " </div><div id=work>" +
        work +
        "</div>",
    ) +
    section(
      "skills",
      "03 / Skills",
      "Technology map",
      "<div class=split><div><div class=sky><canvas></canvas></div><div id=usage class=box>Choose a technology to see its project connections.</div></div><div>" +
        skills
          .replaceAll("<span>", "<button data-tech>")
          .replaceAll("</span>", "</button>") +
        "</div></div>",
    ) +
    section(
      "journey",
      "04 / Journey",
      "Education & experience",
      journey,
      "paper",
    ) +
    section(
      "achievements",
      "05 / Milestones",
      "Achievements",
      awards,
      "paper",
    ) +
    section(
      "github",
      "06 / GitHub",
      "Public repositories",
      "<div id=repos>Loading public activity…</div>" + link(gh, "Full profile"),
    ) +
    (data.sources.length
      ? section(
          "sources",
          "Documentation",
          "Project notes",
          timeline(data.sources),
        )
      : "") +
    section(
      "contact",
      "07 / Contact",
      "Let’s connect",
      "<div class=split><div class=row>" +
        social +
        cv +
        "</div><form id=message><label>Your email<input type=email name=email required maxlength=200></label><label>Message<textarea name=message required minlength=5 maxlength=2500></textarea></label><input hidden name=website><button class=primary>Send message →</button> <output></output></form></div>",
    );
  el("message").onsubmit = async (e) => {
    e.preventDefault();
    let f = e.target;
    try {
      let r = await post("/contact", Object.fromEntries(new FormData(f)));
      if (!r.ok) throw Error();
      f.reset();
      $("output").textContent = "Saved to Arun’s inbox.";
    } catch {
      $("output").textContent = "Could not send. Try again later.";
    }
  };
  draw();
  git();
  if (el(hash)) el(hash).scrollIntoView({ behavior: "instant" });
}
async function git() {
  let root = el("repos");
  try {
    let a = await (await fetch("/github")).json(),
      counts = {};
    for (let x of a)
      counts[x.language || "Unspecified"] =
        (counts[x.language || "Unspecified"] || 0) + 1;
    root.innerHTML =
      "<p>Primary languages by repository · " +
      esc(
        Object.entries(counts)
          .map((x) => x.join(" "))
          .join(" / "),
      ) +
      "</p><div class=grid>" +
      a
        .slice(0, 6)
        .map(
          (x) =>
            "<div class=box>" +
            link(x.url, x.name) +
            "<p>" +
            esc(x.description || x.language || "") +
            "</p>★ " +
            x.stars +
            " · " +
            esc(x.updated) +
            "</div>",
        )
        .join("") +
      "</div>";
  } catch {
    root.textContent = "GitHub activity is temporarily unavailable. ";
  }
}
const post = (path, obj) =>
  fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Portfolio": "1" },
    body: JSON.stringify(obj),
  });
let last = "",
  busy = false;
function openAI(prompt) {
  if (!el("assistant").open) el("assistant").showModal();
  el("q").focus();
  if (prompt && !busy) {
    el("q").value = prompt;
    el("ask").requestSubmit();
  }
}
function setup() {
  let pal = el("palette"),
    input = el("find"),
    chat = el("chat"),
    q = el("q"),
    state = el("status");
  let links = nav
    .concat(["Recruiter", "Judge", "GitHub"])
    .map((n) => [n, "/#" + n.toLowerCase()])
    .concat(
      projects.map((x, i) => [x.title + " · " + x.stack, "/project/" + i]),
      data.skills.map((x) => [x.items, "/#skills"]),
      ...["journey", "achievements", "sources"].map((k) =>
        data[k].map((x) => [x.title, "/#" + k]),
      ),
    );
  input.oninput = () =>
    (el("results").innerHTML =
      links
        .filter((x) => x[0].toLowerCase().includes(input.value.toLowerCase()))
        .map((x) => '<a href="' + x[1] + '">' + esc(x[0]) + "</a>")
        .join("") || "No matches");
  el("search").onclick = () => {
    input.oninput();
    pal.showModal();
    input.focus();
  };
  document.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      el("search").click();
    }
  };
  document.onclick = (e) => {
    let t = e.target.closest("button,a");
    if (!t) return;
    if (t.matches(".close") || t.matches("dialog a"))
      t.closest("dialog").close();
    if (t.hasAttribute("data-ask")) openAI(t.dataset.ask);
    if (t.hasAttribute("data-filter")) {
      document
        .querySelectorAll("[data-filter]")
        .forEach((b) => b.classList.toggle("selected", b === t));
      el("work").innerHTML = sorted()
        .filter(
          ({ x }) =>
            t.dataset.filter === "All" || x.category === t.dataset.filter,
        )
        .map(({ x, i }) => project(x, i))
        .join("");
    }
    if (t.hasAttribute("data-tech")) {
      let v = t.textContent;
      el("usage").innerHTML =
        "<h3>" +
        esc(v) +
        "</h3>" +
        projects
          .map((x, i) =>
            x.stack.split(", ").includes(v)
              ? '<p><a href="/project/' +
                i +
                '">' +
                esc(x.title) +
                " →</a><br>" +
                esc(x.stack) +
                "</p>"
              : "",
          )
          .join("");
      if (!el("usage").querySelector("p"))
        el("usage").append("Listed skill. No project example documented.");
      document
        .querySelectorAll("[data-tech]")
        .forEach((b) => b.classList.toggle("selected", b.textContent === v));
    }
  };
  el("expand").onclick = () => el("assistant").classList.toggle("full");
  el("mode").onchange = () => {
    last = "";
    chat.textContent =
      el("mode").value + " · Choose a question or type your own.";
  };
  el("suggest").innerHTML = [
    "Summarize the resume",
    "Compare projects",
    "Show skills",
  ]
    .map((x) => '<button data-ask="' + x + '">' + x + "</button>")
    .join("");
  chat.textContent =
    "Ask about " + p.name + "’s projects, skills or experience.";
  el("ask").onsubmit = async (e) => {
    e.preventDefault();
    if (busy || !q.value.trim()) return;
    busy = true;
    let question = q.value;
    q.value = "";
    state.textContent = "Thinking";
    let u = document.createElement("p"),
      a = document.createElement("div");
    u.textContent = question;
    chat.append(u, a);
    try {
      let r = await post("/ask", {
        question,
        history: last,
        mode: el("mode").value,
      });
      if (!r.ok) throw Error();
      let reader = r.body.pipeThrough(new TextDecoderStream()).getReader(),
        buf = "",
        answer = "";
      while (true) {
        let { done, value } = await reader.read();
        if (done) break;
        let lines = (buf + value).split("\n");
        buf = lines.pop();
        for (let l of lines) {
          let x = JSON.parse(l);
          if (x.text) {
            answer += x.text;
            a.append(x.text);
          }
          x.refs?.forEach((k, i) => {
            let b = document.createElement("a");
            b.href = k.startsWith("project/") ? "/" + k : "/#" + k;
            b.textContent =
              "[" +
              (i + 1) +
              "] " +
              (projects[k.split("/")[1]]?.title || k) +
              " →";
            a.append(b);
            let item = projects[k.split("/")[1]];
            if (item?.repo || item?.demo || k === "github") {
              let src = document.createElement("a");
              src.href = item?.repo || item?.demo || gh;
              src.textContent = item?.demo ? "Live demo →" : "GitHub →";
              a.append(src);
            }
          });
          chat.scrollTop = chat.scrollHeight;
        }
      }
      last = (last + " " + question + " " + answer).slice(-1700);
      if (el("speak").checked && el("assistant").open) {
        let speech = new SpeechSynthesisUtterance(answer);
        speech.onstart = () => (state.textContent = "Speaking");
        speech.onend = speech.onerror = () => (state.textContent = "Ready");
        speechSynthesis.speak(speech);
      }
    } catch {
      a.append("Unable to answer. Please try again later.");
    }
    busy = false;
    state.textContent = "Ready";
  };
  voice();
  let old = location.hash;
  window.onhashchange = () => {
    if (["#judge", "#recruiter"].some((h) => h === old || h === location.hash))
      render();
    old = location.hash;
  };
  window.onscroll = () => {
    let active = nav
      .filter((n) => el(n.toLowerCase())?.getBoundingClientRect().top < 160)
      .pop();
    document
      .querySelectorAll("nav a")
      .forEach((a) => a.classList.toggle("active", a.textContent === active));
  };
  window.onscroll();
}
function voice() {
  let R = window.SpeechRecognition || window.webkitSpeechRecognition,
    m = el("mic"),
    state = el("status"),
    rec,
    stream,
    ctx;
  if (!window.speechSynthesis) el("speak").disabled = true;
  if (!R || !navigator.mediaDevices) m.hidden = true;
  function stop() {
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close();
    ctx = null;
    state.textContent = "Ready";
    m.disabled = false;
  }
  el("assistant").onclose = () => {
    rec?.abort();
    window.speechSynthesis?.cancel();
    stop();
  };
  m.onclick = async () => {
    try {
      m.disabled = true;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!el("assistant").open) return stop();
      ctx = new AudioContext();
      let analyser = ctx.createAnalyser(),
        samples = new Uint8Array(128),
        g = el("wave").getContext("2d");
      ctx.createMediaStreamSource(stream).connect(analyser);
      function tick() {
        g.clearRect(0, 0, 130, 24);
        if (!ctx) return;
        analyser.getByteTimeDomainData(samples);
        g.fillStyle = "#70efff";
        samples.forEach((v, i) => g.fillRect(i, v / 4 - 20, 2, 2));
        requestAnimationFrame(tick);
      }
      tick();
      rec = new R();
      rec.lang = "en-IN";
      rec.onresult = (e) => (el("q").value = e.results[0][0].transcript);
      rec.onend = stop;
      rec.onerror = () =>
        (el("q").placeholder = "Voice unavailable. Type here");
      rec.start();
      state.textContent = "Listening";
    } catch {
      stop();
      state.textContent = "Type instead";
    }
  };
}
function draw() {
  const c = el("orb"),
    g = c.getContext("2d"),
    sky = $(".sky"),
    net = $(".sky canvas"),
    ng = net.getContext("2d");
  c.width = c.height = 1200;
  net.width = net.height = 800;
  const nodes = data.skills
    .flatMap((x) => x.items.split(", "))
    .map((v, i) => {
      let b = document.createElement("button");
      b.dataset.tech = "";
      b.textContent = v;
      sky.append(b);
      return b;
    });
  let mx = 0,
    my = 0,
    t = 0,
    prev = 0;
  c.onpointermove = (e) => {
    mx = e.offsetX / c.clientWidth - 0.5;
    my = e.offsetY / c.clientHeight - 0.5;
  };
  const tau = 2 * Math.PI,
    star = Array.from({ length: 480 }, () => [
      Math.random() * 1200,
      Math.random() * 1200,
      Math.random() * 2,
    ]);
  function glow(x, y, r, col) {
    let f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, col);
    f.addColorStop(1, "transparent");
    g.fillStyle = f;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function frame(now) {
    if (!c.isConnected) return;
    if (!reduce && innerWidth > 760) requestAnimationFrame(frame);
    if (now - prev < 43 && prev) return;
    prev = now;
    t = now * 0.00018;
    if (!now || c.getBoundingClientRect().bottom > 0) {
      g.clearRect(0, 0, 1200, 1200);
      g.save();
      g.fillStyle = "#ffcb8899";
      for (let [x, y, r] of star) g.fillRect(x, y, r, r);
      g.translate(600 + mx * 42, 590 + my * 42);
      glow(0, 0, 596, "#ff650099");
      glow(-165, -128, 390, "#ffad3377");
      glow(153, 96, 390, "#e95400aa");
      g.globalCompositeOperation = "lighter";
      for (let j = 0; j < 8; j++) {
        g.save();
        g.rotate(-0.44 + j * 0.013 + my * 0.2 + (j > 4 ? 1.14 : 0));
        let a = 495 + j * 11,
          b = 132 + j * 10;
        g.strokeStyle = j === 1 ? "#ffad40cc" : "#ff772266";
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(0, 0, a, b, 0, 0, tau);
        g.stroke();
        if (j % 2) {
          let x = a * Math.cos(t + j * 2),
            y = b * Math.sin(t + j * 2);
          glow(x, y, 28, "#ff9b30");
          glow(x, y, 9, "white");
        }
        g.restore();
      }
      let colors = ["#ffb348", "#ff9425", "#ff7914", "#f65b0b", "#ffca70"];
      for (let j = 0; j < 100; j += innerWidth < 760 ? 2 : 1) {
        let v = ((j + 0.5) * Math.PI) / 100,
          r = Math.sin(v),
          z = Math.cos(v);
        g.fillStyle = colors[Math.floor(j / 20)];
        for (let k = 0; k < 210; k += innerWidth < 760 ? 2 : 1) {
          let u = (k * tau) / 210 + t + mx,
            rad =
              354 +
              25 * Math.sin(4 * u + 6 * v + t * 3) * r +
              20 * Math.sin(9 * v + t * 4);
          let x = rad * r * Math.cos(u),
            y = rad * z,
            d = r * Math.sin(u),
            size = (innerWidth < 760 ? 3.5 : 1.9) + 1.25 * d;
          g.globalAlpha = 0.51 + 0.42 * d;
          g.fillRect(0.74 * x + 0.67 * y, 0.74 * y - 0.67 * x, size, size);
        }
      }
      g.globalAlpha = 1;
      for (let j = 0; j < 50; j++) {
        g.beginPath();
        g.strokeStyle = j < 25 ? "#ffbb4528" : "#ff620028";
        for (let k = 0; k <= 240; k++) {
          let u = (tau * k) / 240,
            r =
              312 +
              43 * Math.sin(3 * u + t * 3 + j * 0.035) +
              23 * Math.cos(5 * u - t + j * 0.05);
          g.lineTo(r * Math.cos(u), r * Math.sin(u));
        }
        g.stroke();
      }
      glow(0, 0, 195, "#e95808");
      glow(0, 0, 112, "#ff9b27");
      glow(0, 0, 56, "#fff1c4");
      g.restore();
    }
    if (
      sky.offsetWidth &&
      (!now ||
        (sky.getBoundingClientRect().top < innerHeight &&
          sky.getBoundingClientRect().bottom > 0))
    ) {
      ng.clearRect(0, 0, 800, 800);
      ng.strokeStyle = "#7194ff66";
      nodes.forEach((b, i) => {
        let a = i * 2.4 + t * 0.24,
          r = 37 * Math.sqrt((i + 1) / nodes.length),
          x = 50 + r * Math.cos(a),
          y = 50 + r * Math.sin(a);
        b.style.left = x + "%";
        b.style.top = y + "%";
        b.style.scale = 0.9 + 0.12 * Math.cos(a);
        ng.beginPath();
        ng.moveTo(400, 400);
        ng.lineTo(x * 8, y * 8);
        ng.stroke();
      });
    }
  }
  frame(0);
}
setInterval(() => {
  let r = el("role");
  if (r && !reduce)
    r.textContent = [
      "Full-stack developer",
      "Java programmer",
      "Python developer",
    ][Math.floor(Date.now() / 4500) % 3];
}, 4500);
start();
