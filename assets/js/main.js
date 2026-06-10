/* ============================================================
   MUHAMMAD AMER — PORTFOLIO
   main.js: living architecture diagram, terminal typing,
   scroll reveals, animated metrics, blog index renderer.
   ============================================================ */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Living architecture diagram (hero canvas) ---------- */
(function systemDiagram() {
  const canvas = document.getElementById("systemCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W, H, dpr;

  // Microservice topology — the systems Muhammad actually builds
  const NODES = [
    { id: "client",  label: "Client",       x: .08, y: .30 },
    { id: "gw",      label: "API Gateway",  x: .24, y: .42 },
    { id: "auth",    label: "Auth · JWT",   x: .42, y: .20 },
    { id: "wallet",  label: "Wallet Svc",   x: .46, y: .52 },
    { id: "ledger",  label: "Ledger Svc",   x: .66, y: .38 },
    { id: "bus",     label: "EventBridge",  x: .62, y: .68 },
    { id: "sqs",     label: "SQS Queue",    x: .80, y: .58 },
    { id: "lambda",  label: "λ Processor",  x: .90, y: .40 },
    { id: "redis",   label: "Redis Cache",  x: .30, y: .72 },
    { id: "pg",      label: "PostgreSQL",   x: .82, y: .80 },
  ];
  const EDGES = [
    ["client","gw"], ["gw","auth"], ["gw","wallet"], ["wallet","ledger"],
    ["wallet","bus"], ["bus","sqs"], ["sqs","lambda"], ["lambda","pg"],
    ["wallet","redis"], ["ledger","bus"], ["gw","redis"], ["ledger","pg"],
  ];

  let packets = [];
  const mouse = { x: -999, y: -999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function nodePos(n) {
    // Shift topology right on wide screens so it lives behind/beside the text
    const xMin = W > 900 ? 0.52 : 0.05;
    const x = (xMin + n.x * (0.98 - xMin)) * W;
    const y = (0.12 + n.y * 0.78) * H;
    // gentle parallax toward cursor
    const dx = (mouse.x - W / 2) * 0.012, dy = (mouse.y - H / 2) * 0.012;
    return { x: x + dx, y: y + dy };
  }

  function spawnPacket() {
    const e = EDGES[Math.floor(Math.random() * EDGES.length)];
    const rev = Math.random() < 0.3;
    packets.push({
      from: rev ? e[1] : e[0], to: rev ? e[0] : e[1],
      t: 0, speed: 0.004 + Math.random() * 0.007,
      hot: Math.random() < 0.18, // amber "hot path" packets
    });
    if (packets.length > 26) packets.shift();
  }

  function find(id) { return NODES.find(n => n.id === id); }

  let last = 0, spawnAcc = 0;
  function frame(ts) {
    const dt = Math.min(ts - last, 50); last = ts;
    ctx.clearRect(0, 0, W, H);

    // edges
    ctx.lineWidth = 1;
    for (const [a, b] of EDGES) {
      const pa = nodePos(find(a)), pb = nodePos(find(b));
      ctx.strokeStyle = "rgba(125,211,252,0.16)";
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    }

    // packets
    if (!reduceMotion) {
      spawnAcc += dt;
      if (spawnAcc > 260) { spawnPacket(); spawnAcc = 0; }
      for (const p of packets) {
        p.t += p.speed * (dt / 16.7);
        if (p.t > 1) { p.t = 1; }
        const pa = nodePos(find(p.from)), pb = nodePos(find(p.to));
        const x = pa.x + (pb.x - pa.x) * p.t, y = pa.y + (pb.y - pa.y) * p.t;
        const c = p.hot ? "255,180,84" : "125,211,252";
        const g = ctx.createRadialGradient(x, y, 0, x, y, 7);
        g.addColorStop(0, `rgba(${c},0.95)`); g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      }
      packets = packets.filter(p => p.t < 1);
    }

    // nodes
    for (const n of NODES) {
      const p = nodePos(n);
      const near = Math.hypot(mouse.x - p.x, mouse.y - p.y) < 70;
      // node body
      ctx.fillStyle = near ? "rgba(255,180,84,0.16)" : "rgba(13,27,48,0.9)";
      ctx.strokeStyle = near ? "rgba(255,180,84,0.9)" : "rgba(125,211,252,0.45)";
      ctx.lineWidth = near ? 1.6 : 1;
      const w = 11;
      ctx.beginPath(); ctx.arc(p.x, p.y, w, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // inner dot
      ctx.fillStyle = near ? "#ffb454" : "#7dd3fc";
      ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
      // label
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillStyle = near ? "rgba(255,180,84,0.95)" : "rgba(147,166,191,0.78)";
      ctx.textAlign = "center";
      ctx.fillText(n.label, p.x, p.y + 28);
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  canvas.parentElement.addEventListener("mousemove", e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("mouseleave", () => { mouse.x = -999; mouse.y = -999; });

  resize();
  if (reduceMotion) { last = performance.now(); frame(performance.now()); }
  else requestAnimationFrame(t => { last = t; frame(t); });
})();

/* ---------- 2. Terminal typing ---------- */
(function terminal() {
  const el = document.getElementById("termText");
  if (!el) return;
  const lines = [
    "deploying microservices… 5/5 healthy ✓",
    "p99 latency: 42ms  ·  error rate: 0.01%",
    "java · spring boot · aws · event-driven",
    "7+ yrs in production. zero-downtime mindset.",
  ];
  if (reduceMotion) { el.textContent = lines[0]; return; }
  let li = 0, ci = 0, deleting = false;
  function tick() {
    const line = lines[li];
    if (!deleting) {
      ci++;
      el.textContent = line.slice(0, ci);
      if (ci === line.length) { deleting = true; return setTimeout(tick, 2200); }
      setTimeout(tick, 34 + Math.random() * 40);
    } else {
      ci -= 3;
      if (ci <= 0) { ci = 0; deleting = false; li = (li + 1) % lines.length; }
      el.textContent = line.slice(0, Math.max(ci, 0));
      setTimeout(tick, 14);
    }
  }
  tick();
})();

/* ---------- 3. Scroll reveals ---------- */
(function reveals() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    els.forEach(e => e.classList.add("in")); return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach(e => io.observe(e));
})();

/* ---------- 4. Animated counters ---------- */
(function counters() {
  const nums = document.querySelectorAll("[data-count]");
  if (!nums.length) return;
  const animate = el => {
    const target = parseFloat(el.dataset.count);
    if (reduceMotion) { el.firstChild.nodeValue = target; return; }
    const dur = 1400, start = performance.now();
    function step(t) {
      const k = Math.min((t - start) / dur, 1);
      const ease = 1 - Math.pow(1 - k, 3);
      el.firstChild.nodeValue = Math.round(target * ease);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
  }), { threshold: 0.5 });
  nums.forEach(n => io.observe(n));
})();

/* ---------- 5. Nav: progress bar + mobile toggle ---------- */
(function nav() {
  const bar = document.getElementById("scrollProgress");
  if (bar) window.addEventListener("scroll", () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + "%";
  }, { passive: true });
  const t = document.getElementById("navToggle"), links = document.querySelector(".nav-links");
  if (t && links) {
    t.addEventListener("click", () => links.classList.toggle("open"));
    links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));
  }
})();

/* ---------- 6. Blog index renderer ---------- */
(function blogIndex() {
  const grid = document.getElementById("blogGrid");
  if (!grid || !window.BLOG_POSTS) return;
  grid.innerHTML = window.BLOG_POSTS.map(p => `
    <a class="post-card reveal" href="post.html?post=${p.slug}">
      <div class="thumb">${p.thumb}</div>
      <div class="pad">
        <div class="meta">${p.category} · ${p.date} · ${p.readTime}</div>
        <h3>${p.title}</h3>
        <p>${p.excerpt}</p>
        <span class="read">read post →</span>
      </div>
    </a>`).join("");
  // re-observe new reveal nodes
  const els = grid.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.08 });
  els.forEach(e => io.observe(e));
})();

/* ---------- 7. Blog post renderer (post.html) ---------- */
(function blogPost() {
  const mount = document.getElementById("postMount");
  if (!mount || !window.BLOG_POSTS) return;
  const slug = new URLSearchParams(location.search).get("post");
  const idx = window.BLOG_POSTS.findIndex(p => p.slug === slug);
  const post = window.BLOG_POSTS[idx];
  if (!post) {
    mount.innerHTML = `<a class="back" href="index.html#blog">← all posts</a>
      <h1>Post not found</h1><p class="pmeta">This post does not exist yet. Head back to the blog.</p>`;
    return;
  }
  document.title = post.title + " — Muhammad Amer";
  const prev = window.BLOG_POSTS[idx - 1], next = window.BLOG_POSTS[idx + 1];
  mount.innerHTML = `
    <a class="back" href="index.html#blog">← all posts</a>
    <h1>${post.title}</h1>
    <div class="pmeta">by <span class="author">Muhammad Amer</span> · ${post.date} · ${post.readTime} · ${post.category}</div>
    <div class="post-body">${post.content}</div>
    <div class="post-nav">
      <span>${prev ? `<a href="post.html?post=${prev.slug}">← ${prev.title}</a>` : ""}</span>
      <span>${next ? `<a href="post.html?post=${next.slug}">${next.title} →</a>` : ""}</span>
    </div>`;
})();
