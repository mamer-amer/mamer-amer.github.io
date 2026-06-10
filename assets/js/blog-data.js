/* ============================================================
   BLOG REGISTRY — Muhammad Amer
   ------------------------------------------------------------
   HOW TO ADD A NEW POST (no build step needed):
   1. Copy any object below as a template.
   2. Give it a unique `slug` (used in the URL: post.html?post=slug).
   3. Fill title, date, category, readTime, excerpt.
   4. `thumb` is an inline SVG shown on the card (640x336 viewBox).
   5. `content` is HTML. Use <h2>, <p>, <ul>, <pre><code>,
      and <figure class="figure">…<figcaption>…</figcaption></figure>
      for diagrams.
   6. Add the object to the END of BLOG_POSTS (or the start to
      feature it first). Save. Done — index and post page update
      automatically.
   ============================================================ */

window.BLOG_POSTS = [

/* ================= POST 1 ================= */
{
  slug: "event-driven-in-production",
  title: "Event-Driven Architecture in Production: What the Diagrams Don't Tell You",
  date: "May 2026",
  category: "System Design",
  readTime: "9 min",
  excerpt: "Fan-out looks clean on a whiteboard. Then duplicates arrive, ordering breaks, and a poison message stalls your queue. Here's what I learned running EventBridge + SQS pipelines at scale.",
  thumb: `<svg viewBox="0 0 640 336" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Event bus fan-out diagram">
    <rect width="640" height="336" fill="#0a1626"/>
    <g stroke="#1d3a5f" stroke-width="1"><path d="M0 56h640M0 112h640M0 168h640M0 224h640M0 280h640M80 0v336M160 0v336M240 0v336M320 0v336M400 0v336M480 0v336M560 0v336"/></g>
    <rect x="60" y="138" width="120" height="60" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="120" y="173" fill="#e7eef8" font-family="monospace" font-size="14" text-anchor="middle">Producer</text>
    <rect x="260" y="138" width="120" height="60" rx="10" fill="#112340" stroke="#ffb454" stroke-width="1.5"/>
    <text x="320" y="173" fill="#ffb454" font-family="monospace" font-size="14" text-anchor="middle">Event Bus</text>
    <rect x="470" y="48" width="120" height="50" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="530" y="78" fill="#e7eef8" font-family="monospace" font-size="13" text-anchor="middle">Queue A</text>
    <rect x="470" y="143" width="120" height="50" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="530" y="173" fill="#e7eef8" font-family="monospace" font-size="13" text-anchor="middle">Queue B</text>
    <rect x="470" y="238" width="120" height="50" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="530" y="268" fill="#e7eef8" font-family="monospace" font-size="13" text-anchor="middle">Queue C</text>
    <g stroke="#7dd3fc" stroke-width="1.5" fill="none">
      <path d="M180 168h80"/><path d="M380 168 470 73"/><path d="M380 168h90"/><path d="M380 168 470 263"/>
    </g>
    <circle cx="225" cy="168" r="5" fill="#ffb454"/><circle cx="430" cy="120" r="5" fill="#7dd3fc"/><circle cx="430" cy="218" r="5" fill="#7dd3fc"/>
  </svg>`,
  content: `
<p>Every event-driven architecture talk shows the same slide: a producer, a bus, three happy consumers. Arrows everywhere. Loose coupling! Infinite scale! What the slide never shows is the 2 a.m. page when a consumer has silently processed the same payment event twice.</p>
<p>I've spent years building event pipelines on AWS — EventBridge for routing, SQS for buffering, Lambda for processing — across e-learning, fintech, and SaaS platforms. This post is the list of things I wish the diagrams had told me.</p>

<h2>1. At-least-once delivery means at-least-twice eventually</h2>
<p>SQS standard queues guarantee <strong>at-least-once</strong> delivery. In practice that means duplicates are not an edge case — they are a certainty at scale. Network blips, visibility-timeout expiries, and consumer retries all manufacture duplicates for you.</p>
<p>The fix is never "deduplicate at the bus." The fix is <strong>idempotent consumers</strong>:</p>
<ul>
<li>Give every event a stable <code>eventId</code> at the producer.</li>
<li>Before processing, write that ID into an idempotency store (a Redis <code>SETNX</code> with TTL, or a unique-constrained DB column).</li>
<li>If the write fails because the key exists, acknowledge and walk away.</li>
</ul>
<pre><code>// Pseudocode: the cheapest insurance you will ever buy
boolean firstTime = redis.setIfAbsent("evt:" + event.id(), "1", Duration.ofHours(24));
if (!firstTime) { return; } // duplicate — already handled
process(event);</code></pre>

<h2>2. Ordering is a property you design, not a default you get</h2>
<p>Standard queues do not preserve order. FIFO queues do — within a <strong>message group</strong> — but they cap your throughput per group. The mental shift that helped me: stop asking "how do I keep global order?" and start asking "what is the smallest unit that actually needs order?" For a wallet, it's a single account. For a chat, it's a single room. Partition by that key (FIFO <code>MessageGroupId</code>) and let everything else be gloriously unordered.</p>

<figure class="figure">
<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Poison message and dead letter queue flow">
  <rect width="720" height="250" fill="#0a1626" rx="8"/>
  <rect x="40" y="95" width="140" height="60" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
  <text x="110" y="130" fill="#e7eef8" font-family="monospace" font-size="14" text-anchor="middle">Main Queue</text>
  <rect x="290" y="95" width="140" height="60" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
  <text x="360" y="124" fill="#e7eef8" font-family="monospace" font-size="14" text-anchor="middle">Consumer</text>
  <text x="360" y="142" fill="#5b6f8a" font-family="monospace" font-size="11" text-anchor="middle">retries x3</text>
  <rect x="530" y="30" width="150" height="56" rx="10" fill="#0d1b30" stroke="#6ee7a8"/>
  <text x="605" y="63" fill="#6ee7a8" font-family="monospace" font-size="13" text-anchor="middle">Processed ✓</text>
  <rect x="530" y="164" width="150" height="56" rx="10" fill="#241626" stroke="#ffb454" stroke-width="1.5"/>
  <text x="605" y="190" fill="#ffb454" font-family="monospace" font-size="13" text-anchor="middle">DLQ</text>
  <text x="605" y="207" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">alarm + replay tool</text>
  <g stroke="#7dd3fc" stroke-width="1.5" fill="none">
    <path d="M180 125h110"/><path d="M430 115 530 62"/>
  </g>
  <path d="M430 135 530 188" stroke="#ffb454" stroke-width="1.5" fill="none" stroke-dasharray="5 4"/>
  <text x="470" y="178" fill="#ffb454" font-family="monospace" font-size="11">maxReceive</text>
</svg>
<figcaption>Fig. 1 — Every queue gets a DLQ, an alarm, and a replay path. No exceptions.</figcaption>
</figure>

<h2>3. Poison messages will find you</h2>
<p>One malformed payload in a queue with infinite retries is a denial-of-service you built yourself. Three rules I now treat as non-negotiable:</p>
<ul>
<li><strong>Every queue has a DLQ</strong> with <code>maxReceiveCount</code> between 3 and 5.</li>
<li><strong>Every DLQ has an alarm.</strong> A silent DLQ is a data-loss incident on a delay timer.</li>
<li><strong>Every DLQ has a replay path.</strong> When the bug is fixed, you need a one-command way to drain it back into the main queue.</li>
</ul>

<h2>4. The schema is the contract — version it like one</h2>
<p>Once three teams consume your events, the payload is a public API. Renaming a field is a breaking change shipped over UDP. We adopted two rules: events are <strong>additive only</strong> (new optional fields are fine, removals and renames are not), and a <code>schemaVersion</code> field rides on every envelope so consumers can branch during migrations.</p>

<h2>5. Centralize the plumbing, not the logic</h2>
<p>On one platform we found near-identical publish/consume boilerplate copy-pasted across services — serialization, retries, tracing headers, error handling. Extracting it into a thin shared library eliminated roughly 70% of that redundant code and, more importantly, made behavior <em>uniform</em>: every event carried the same correlation ID, so a single trace could follow a request from API Gateway through three queues to a Lambda and into the database.</p>

<h2>The checklist</h2>
<ul>
<li>Idempotency key on every consumer</li>
<li>Order partitioned by the smallest key that needs it</li>
<li>DLQ + alarm + replay on every queue</li>
<li>Additive-only, versioned event schemas</li>
<li>One shared envelope: eventId, correlationId, schemaVersion, timestamp</li>
</ul>
<p>Event-driven systems are the best tool I know for decoupling teams and absorbing load spikes. They just charge you for it in operational discipline. Pay up front — it's cheaper than paying at 2 a.m.</p>
`
},

/* ================= POST 2 ================= */
{
  slug: "realtime-video-voice-scale",
  title: "Real-Time at Scale: Engineering Video Calls, Live Captions, and the Backpressure Problem",
  date: "April 2026",
  category: "Architecture",
  readTime: "8 min",
  excerpt: "Tripling daily call volume taught me that real-time systems fail differently: not with errors, but with lag. WebSockets, media pipelines, and AI captioning — and how to keep them honest.",
  thumb: `<svg viewBox="0 0 640 336" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Real-time pipeline">
    <rect width="640" height="336" fill="#0a1626"/>
    <g stroke="#1d3a5f" stroke-width="1"><path d="M0 84h640M0 168h640M0 252h640M128 0v336M256 0v336M384 0v336M512 0v336"/></g>
    <circle cx="110" cy="168" r="34" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="110" y="173" fill="#e7eef8" font-family="monospace" font-size="12" text-anchor="middle">mic</text>
    <rect x="220" y="138" width="130" height="60" rx="10" fill="#112340" stroke="#ffb454" stroke-width="1.5"/>
    <text x="285" y="173" fill="#ffb454" font-family="monospace" font-size="13" text-anchor="middle">Media SFU</text>
    <rect x="430" y="68" width="150" height="54" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="505" y="100" fill="#e7eef8" font-family="monospace" font-size="12" text-anchor="middle">Transcribe</text>
    <rect x="430" y="214" width="150" height="54" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="505" y="246" fill="#e7eef8" font-family="monospace" font-size="12" text-anchor="middle">Participants</text>
    <g stroke="#7dd3fc" stroke-width="1.5" fill="none">
      <path d="M144 168h76"/><path d="M350 168 430 95"/><path d="M350 168 430 241"/>
    </g>
    <g fill="#ffb454"><circle cx="185" cy="168" r="5"/><circle cx="390" cy="131" r="4"/><circle cx="390" cy="205" r="4"/></g>
    <text x="320" y="312" fill="#5b6f8a" font-family="monospace" font-size="11" text-anchor="middle">audio → captions → everyone, under 2s</text>
  </svg>`,
  content: `
<p>Request/response systems fail loudly: a 500, a timeout, a stack trace. Real-time systems fail <em>quietly</em>. The call connects, but audio arrives 4 seconds late. Captions render, but for the sentence before last. Nobody files a bug that says "latency"; they file one that says "it feels broken."</p>
<p>I spent two years building real-time video/voice and AI-captioning features for a distributed e-learning platform — the kind of work where a 75% performance improvement is the difference between a usable classroom and an empty one. Here is the architecture thinking that survived contact with production.</p>

<h2>Signaling and media are different problems</h2>
<p>The first mistake everyone makes is treating "the call" as one system. It's two:</p>
<ul>
<li><strong>Signaling</strong> — who's in the room, mute states, hand raises, chat. Low bandwidth, must be reliable. WebSockets are perfect here.</li>
<li><strong>Media</strong> — actual audio/video. High bandwidth, loss-tolerant, latency-critical. This belongs to a purpose-built media layer (we used AWS Chime SDK's SFU) — never your application servers.</li>
</ul>
<p>Keeping these planes separate means a signaling deploy can't drop media, and a media spike can't starve your app logic.</p>

<h2>WebSockets: the connection is state, and state is a liability</h2>
<p>HTTP load balancers can shuffle requests anywhere. A WebSocket pins a user to a box for minutes or hours. That changes your operations:</p>
<ul>
<li><strong>Heartbeats both ways.</strong> TCP keepalive is not enough; half-open connections look healthy while delivering nothing. Ping every 25–30s, kill on two missed pongs.</li>
<li><strong>Reconnect with jittered backoff + session resume.</strong> When a node dies, ten thousand clients reconnect at once. Without jitter you've built a self-inflicted thundering herd.</li>
<li><strong>Drain before deploy.</strong> Rolling restarts must stop accepting new sockets, then give existing ones a grace window to migrate.</li>
</ul>

<h2>Backpressure: the silent killer</h2>
<p>Every real-time pipeline has a fast producer and a slow consumer somewhere. Audio frames arrive every 20ms whether or not your captioning service is keeping up. If you buffer naively, the buffer becomes a time machine: users hear captions for things said 30 seconds ago, then the process OOMs.</p>
<p>The rule: <strong>for live data, drop is a feature.</strong> A bounded queue that discards the oldest frames keeps the system <em>current</em> at the cost of tiny gaps. For captions, current-but-gappy beats complete-but-late every single time.</p>

<figure class="figure">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bounded buffer with drop-oldest policy">
  <rect width="720" height="240" fill="#0a1626" rx="8"/>
  <text x="90" y="60" fill="#7dd3fc" font-family="monospace" font-size="13">producer</text>
  <text x="90" y="78" fill="#5b6f8a" font-family="monospace" font-size="11">50 fps</text>
  <g>
    <rect x="200" y="95" width="44" height="44" rx="6" fill="#112340" stroke="#ffb454"/>
    <rect x="252" y="95" width="44" height="44" rx="6" fill="#0d1b30" stroke="#7dd3fc"/>
    <rect x="304" y="95" width="44" height="44" rx="6" fill="#0d1b30" stroke="#7dd3fc"/>
    <rect x="356" y="95" width="44" height="44" rx="6" fill="#0d1b30" stroke="#7dd3fc"/>
    <rect x="408" y="95" width="44" height="44" rx="6" fill="#0d1b30" stroke="#7dd3fc"/>
  </g>
  <text x="326" y="165" fill="#93a6bf" font-family="monospace" font-size="11" text-anchor="middle">bounded ring buffer (cap = 5)</text>
  <path d="M222 88 222 60 180 60" stroke="#ffb454" stroke-width="1.4" fill="none" stroke-dasharray="4 4"/>
  <text x="240" y="52" fill="#ffb454" font-family="monospace" font-size="11">oldest dropped ↑</text>
  <text x="600" y="112" fill="#7dd3fc" font-family="monospace" font-size="13">consumer</text>
  <text x="600" y="130" fill="#5b6f8a" font-family="monospace" font-size="11">30 fps</text>
  <path d="M120 117h70" stroke="#7dd3fc" stroke-width="1.5"/>
  <path d="M462 117h110" stroke="#7dd3fc" stroke-width="1.5"/>
</svg>
<figcaption>Fig. 1 — When the consumer can't keep up, stay current: drop the oldest, never block the newest.</figcaption>
</figure>

<h2>The AI captioning pipeline</h2>
<p>Live captions + post-call summaries look like one feature but are two pipelines with opposite constraints:</p>
<ul>
<li><strong>Live path:</strong> audio → streaming speech-to-text (AWS Transcribe) → fan-out over WebSocket. Budget: under ~2 seconds end-to-end. Partial results render immediately and get corrected in place — users forgive corrections, not delays.</li>
<li><strong>Batch path:</strong> full recording → transcription → LLM summarization (AWS Bedrock) → async delivery via SQS. Budget: minutes. Accuracy wins over speed.</li>
</ul>
<p>Trying to serve both from one pipeline produces a system that's too slow for live and too sloppy for summaries. Split them at the source.</p>

<h2>Measure the thing users feel</h2>
<p>Server-side metrics said our system was healthy while bilingual users in low-connectivity regions said otherwise. Real User Monitoring (CloudWatch RUM) closed that gap: time-to-first-frame, caption lag, and reconnect counts <em>as experienced by the browser</em>. Within weeks of optimizing against those numbers instead of server p99s, error rates dropped by a third and call volume tripled. The lesson generalizes: in real-time systems, the only latency that matters is the one measured at the eyeball.</p>
`
},

/* ================= POST 3 ================= */
{
  slug: "saga-outbox-distributed-transactions",
  title: "Distributed Transactions Without Tears: The Saga and Outbox Patterns",
  date: "March 2026",
  category: "System Design",
  readTime: "10 min",
  excerpt: "Moving money between microservices means living without ACID across service boundaries. Sagas, compensations, and the transactional outbox — the patterns that kept a digital wallet honest.",
  thumb: `<svg viewBox="0 0 640 336" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Saga steps">
    <rect width="640" height="336" fill="#0a1626"/>
    <g stroke="#1d3a5f" stroke-width="1"><path d="M0 84h640M0 168h640M0 252h640M160 0v336M320 0v336M480 0v336"/></g>
    <rect x="50" y="120" width="130" height="56" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="115" y="153" fill="#e7eef8" font-family="monospace" font-size="12" text-anchor="middle">Debit A</text>
    <rect x="255" y="120" width="130" height="56" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="320" y="153" fill="#e7eef8" font-family="monospace" font-size="12" text-anchor="middle">Credit B</text>
    <rect x="460" y="120" width="130" height="56" rx="10" fill="#0d1b30" stroke="#6ee7a8"/>
    <text x="525" y="153" fill="#6ee7a8" font-family="monospace" font-size="12" text-anchor="middle">Notify ✓</text>
    <g stroke="#7dd3fc" stroke-width="1.5" fill="none"><path d="M180 148h75"/><path d="M385 148h75"/></g>
    <path d="M320 200 C 250 250, 180 250, 115 200" stroke="#ffb454" stroke-width="1.5" fill="none" stroke-dasharray="5 4"/>
    <text x="218" y="262" fill="#ffb454" font-family="monospace" font-size="11" text-anchor="middle">compensate: refund A</text>
  </svg>`,
  content: `
<p>In a monolith, moving money is one line: <code>@Transactional</code>. Debit here, credit there, commit. If anything fails, the database time-travels back for you.</p>
<p>Split the wallet, ledger, and notification logic into separate microservices, and that luxury evaporates. There is no <code>BEGIN TRANSACTION</code> that spans three databases and a message broker — not one you'd want to run in production, anyway. Two-phase commit exists, but it couples your availability to your slowest participant. What you use instead is a <strong>saga</strong>.</p>

<h2>Sagas: a transaction told as a story</h2>
<p>A saga breaks one logical transaction into a sequence of local transactions, each followed by an event. If step N fails, you don't roll back — you <strong>compensate</strong>: run explicit inverse operations for steps 1 through N−1.</p>
<ul>
<li>Debit sender's wallet → emit <code>FundsDebited</code></li>
<li>Credit receiver's wallet → emit <code>FundsCredited</code></li>
<li>Write ledger entry → emit <code>TransferRecorded</code></li>
<li><em>Failure at step 3?</em> → run compensations: reverse credit, refund debit, emit <code>TransferFailed</code></li>
</ul>
<p>Two coordination styles exist. <strong>Choreography</strong> (services react to each other's events) is simple for short flows but turns into a murder mystery beyond 3–4 steps — nobody can say where the transaction "is." <strong>Orchestration</strong> (a coordinator drives the steps via a state machine) adds a component but gives you one place to look. For money movement, I'll take the orchestrator every time: auditors and on-call engineers both love a state machine.</p>

<figure class="figure">
<svg viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Transactional outbox pattern">
  <rect width="720" height="300" fill="#0a1626" rx="8"/>
  <rect x="40" y="40" width="300" height="220" rx="12" fill="none" stroke="#1d3a5f" stroke-dasharray="6 5"/>
  <text x="190" y="30" fill="#5b6f8a" font-family="monospace" font-size="11" text-anchor="middle">one local DB transaction</text>
  <rect x="70" y="70" width="240" height="56" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
  <text x="190" y="103" fill="#e7eef8" font-family="monospace" font-size="13" text-anchor="middle">UPDATE wallet_balance</text>
  <rect x="70" y="170" width="240" height="56" rx="10" fill="#112340" stroke="#ffb454" stroke-width="1.5"/>
  <text x="190" y="196" fill="#ffb454" font-family="monospace" font-size="13" text-anchor="middle">INSERT INTO outbox</text>
  <text x="190" y="214" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">(eventId, payload, status)</text>
  <rect x="430" y="120" width="120" height="56" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
  <text x="490" y="146" fill="#e7eef8" font-family="monospace" font-size="12" text-anchor="middle">Relay</text>
  <text x="490" y="163" fill="#5b6f8a" font-family="monospace" font-size="10" text-anchor="middle">poll / CDC</text>
  <rect x="600" y="120" width="90" height="56" rx="10" fill="#0d1b30" stroke="#6ee7a8"/>
  <text x="645" y="153" fill="#6ee7a8" font-family="monospace" font-size="12" text-anchor="middle">Bus</text>
  <g stroke="#7dd3fc" stroke-width="1.5" fill="none"><path d="M340 150h90"/><path d="M550 148h50"/></g>
</svg>
<figcaption>Fig. 1 — The outbox: state change and event are committed atomically; a relay publishes after commit.</figcaption>
</figure>

<h2>The dual-write trap — and the outbox that fixes it</h2>
<p>Here's the bug that bites every team once. Your service updates the database <em>and</em> publishes an event:</p>
<pre><code>walletRepo.debit(accountId, amount);   // commits ✓
eventBus.publish(fundsDebited);        // network hiccup ✗</code></pre>
<p>The money moved, but the rest of the system never heard about it. Or the reverse: the event fires, the commit fails, and you've announced a debit that never happened. This is the <strong>dual-write problem</strong>, and no amount of try/catch fixes it, because two systems cannot be updated atomically over a network.</p>
<p>The <strong>transactional outbox</strong> solves it with humble SQL: write the event into an <code>outbox</code> table <em>inside the same local transaction</em> as the state change. A relay process (a poller, or CDC like Debezium) reads committed outbox rows and publishes them to the bus, marking them sent. Now the event exists if and only if the state change does. Combined with idempotent consumers downstream, you get effectively-exactly-once semantics out of at-least-once parts.</p>

<h2>Compensation is a product decision, not just code</h2>
<p>A compensating action is not an "undo" — time has passed, and the world may have changed. Refunding a debit is easy; un-sending a payout notification is not. Three lessons from running this in a wallet system:</p>
<ul>
<li><strong>Design compensations first.</strong> If a step has no sane inverse (an external payout, an email), it must be the <em>last</em> step of the saga — a pivot after which you only move forward with retries.</li>
<li><strong>Make every step idempotent and retryable.</strong> The orchestrator <em>will</em> redeliver commands; <code>transferId</code> + step name is your idempotency key.</li>
<li><strong>Surface saga state.</strong> A <code>PENDING / COMPLETED / COMPENSATED / STUCK</code> status per transfer turns 40-minute log archaeology into a one-query answer — for support, for finance, and for you.</li>
</ul>

<h2>Add bulkheads: this is where Resilience4j earns its keep</h2>
<p>Sagas handle <em>logical</em> failure; circuit breakers handle <em>infrastructure</em> failure. Wrap each cross-service call in a circuit breaker with sensible timeouts so a slow ledger service trips fast and fails the saga cleanly, instead of holding threads hostage until the whole wallet tier browns out. A saga that times out crisply and compensates is healthy. A saga that hangs is an outage.</p>
<p>The meta-lesson: in distributed systems, consistency isn't something you have — it's something you <em>operate</em>. Sagas, outboxes, and idempotency keys are the price of admission. Pay it deliberately.</p>
`
},

/* ================= POST 4 ================= */
{
  slug: "redis-caching-patterns",
  title: "Caching Without Lies: Redis Patterns That Survive Production Traffic",
  date: "February 2026",
  category: "Performance",
  readTime: "8 min",
  excerpt: "A cache that's wrong is worse than no cache at all. Cache-aside done right, stampede protection, TTL jitter, and the invalidation strategies that kept wallet balances honest under peak load.",
  thumb: `<svg viewBox="0 0 640 336" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cache aside flow">
    <rect width="640" height="336" fill="#0a1626"/>
    <g stroke="#1d3a5f" stroke-width="1"><path d="M0 84h640M0 168h640M0 252h640M160 0v336M320 0v336M480 0v336"/></g>
    <rect x="40" y="130" width="130" height="60" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="105" y="165" fill="#e7eef8" font-family="monospace" font-size="13" text-anchor="middle">Service</text>
    <rect x="255" y="50" width="130" height="60" rx="10" fill="#112340" stroke="#ffb454" stroke-width="1.5"/>
    <text x="320" y="79" fill="#ffb454" font-family="monospace" font-size="13" text-anchor="middle">Redis</text>
    <text x="320" y="96" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">~0.5ms</text>
    <rect x="255" y="216" width="130" height="60" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="320" y="245" fill="#e7eef8" font-family="monospace" font-size="13" text-anchor="middle">Postgres</text>
    <text x="320" y="262" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">~8ms</text>
    <g stroke="#7dd3fc" stroke-width="1.5" fill="none"><path d="M170 145 255 90"/><path d="M170 175 255 236"/></g>
    <text x="196" y="100" fill="#7dd3fc" font-family="monospace" font-size="11">1. hit?</text>
    <text x="186" y="230" fill="#7dd3fc" font-family="monospace" font-size="11">2. miss</text>
    <path d="M385 236 C 470 230, 470 110, 385 90" stroke="#6ee7a8" stroke-width="1.4" fill="none" stroke-dasharray="5 4"/>
    <text x="492" y="168" fill="#6ee7a8" font-family="monospace" font-size="11">3. backfill</text>
  </svg>`,
  content: `
<p>Caching has a reputation as the easy performance win, and the first week always confirms it: add Redis in front of Postgres, watch p99 fall off a cliff, collect compliments. The second month is where caching earns its place among the two hard problems — because a cache that serves stale wallet balances isn't a performance feature, it's a correctness bug with great latency.</p>
<p>These are the patterns that held up for me in payment and high-traffic SaaS systems.</p>

<h2>Cache-aside, with the order of operations that matters</h2>
<p>The workhorse pattern: read from cache; on miss, read DB and backfill. The subtlety is on the <strong>write</strong> path. The safe sequence is:</p>
<ol>
<li>Write the database (source of truth) first.</li>
<li><strong>Delete</strong> the cache key — don't update it.</li>
</ol>
<p>Why delete instead of set? Two concurrent writers can interleave their cache <code>SET</code>s in the wrong order and leave the <em>older</em> value cached forever. A delete can't be wrong — the worst case is one extra DB read. Cheap insurance.</p>

<h2>The stampede: when your cache expires into a crowd</h2>
<p>A hot key expires. In the next 50ms, two thousand requests miss simultaneously and all of them charge the database with the same query. Your cache just organized a DDoS against your own primary. Three defenses, in escalating order:</p>
<ul>
<li><strong>TTL jitter.</strong> Never give a fleet of keys the same TTL. <code>ttl = base + random(0, 10%)</code> stops synchronized expiry.</li>
<li><strong>Single-flight rebuild.</strong> On miss, take a short Redis lock (<code>SET key:lock NX PX 3000</code>). One request rebuilds; the rest serve the just-expired value or wait briefly.</li>
<li><strong>Soft TTL.</strong> Store <code>expiresAt</code> inside the value. Serve slightly-stale data instantly while one background task refreshes. Users get speed; the DB gets mercy.</li>
</ul>

<figure class="figure">
<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cache stampede vs single flight">
  <rect width="720" height="250" fill="#0a1626" rx="8"/>
  <text x="180" y="36" fill="#ffb454" font-family="monospace" font-size="12" text-anchor="middle">without lock</text>
  <g stroke="#ffb454" stroke-width="1.3" fill="none">
    <path d="M60 70 180 130"/><path d="M100 60 180 130"/><path d="M140 55 180 130"/><path d="M220 55 180 130"/><path d="M260 60 180 130"/><path d="M300 70 180 130"/>
  </g>
  <rect x="140" y="130" width="80" height="44" rx="8" fill="#241626" stroke="#ffb454"/>
  <text x="180" y="157" fill="#ffb454" font-family="monospace" font-size="11" text-anchor="middle">DB 🔥</text>
  <text x="540" y="36" fill="#6ee7a8" font-family="monospace" font-size="12" text-anchor="middle">single-flight</text>
  <g stroke="#5b6f8a" stroke-width="1.2" fill="none" stroke-dasharray="3 4">
    <path d="M430 70 540 110"/><path d="M470 60 540 110"/><path d="M610 60 540 110"/><path d="M650 70 540 110"/>
  </g>
  <path d="M540 55 540 130" stroke="#6ee7a8" stroke-width="1.6"/>
  <rect x="500" y="130" width="80" height="44" rx="8" fill="#0d1b30" stroke="#6ee7a8"/>
  <text x="540" y="157" fill="#6ee7a8" font-family="monospace" font-size="11" text-anchor="middle">DB ✓</text>
  <text x="540" y="205" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">one rebuilds, others wait/serve stale</text>
  <text x="180" y="205" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">every miss hits the primary</text>
</svg>
<figcaption>Fig. 1 — A hot-key expiry without single-flight protection is a self-inflicted load test.</figcaption>
</figure>

<h2>Decide per key: how stale is fatal?</h2>
<p>The single most useful exercise: classify every cached entity by its staleness budget.</p>
<ul>
<li><strong>Zero tolerance</strong> (wallet balance at the moment of a debit): don't trust the cache — re-read the DB inside the transaction. The cache serves <em>display</em> reads only.</li>
<li><strong>Seconds</strong> (session data, feature flags): cache-aside with short TTL is fine.</li>
<li><strong>Minutes+</strong> (product catalogs, exchange-rate displays, user profiles): soft TTL + background refresh; this is where caches shine.</li>
</ul>
<p>Most "Redis bugs" I've debugged were really classification bugs — a zero-tolerance read served from a minutes-tolerance pipeline.</p>

<h2>Operational guardrails</h2>
<ul>
<li><strong>Memory policy is a correctness decision.</strong> For a pure cache, set <code>maxmemory-policy allkeys-lru</code> and size headroom for spikes. If you also store sessions or locks in the same Redis, eviction can log users out — separate the instances.</li>
<li><strong>Namespace and version your keys.</strong> <code>wallet:v2:balance:{accountId}</code> lets you invalidate an entire schema generation by bumping <code>v2</code> → <code>v3</code> — no risky <code>FLUSH</code>, no scan-and-delete in production.</li>
<li><strong>Watch hit ratio per key family, not globally.</strong> A 95% overall hit rate can hide a 0% hit rate on your most expensive query.</li>
<li><strong>Fail open, briefly.</strong> If Redis is down, a circuit breaker should route reads to the DB with aggressive timeouts — a degraded-but-correct system beats a fast outage.</li>
</ul>
<p>Used with discipline, Redis took peak-load DB pressure off our wallet reads to the point where the primary barely noticed promotional spikes. Used casually, it manufactures the most confusing bugs you'll ever ship. The difference is never the tool — it's whether you wrote down, for every key, the answer to one question: <em>how stale is fatal?</em></p>
`
},

/* ================= POST 5 ================= */
{
  slug: "zero-downtime-migrations",
  title: "Zero-Downtime Database Migrations: The Expand → Migrate → Contract Playbook",
  date: "January 2026",
  category: "Engineering Practice",
  readTime: "7 min",
  excerpt: "Schema changes are deploys too — and the easiest way to take down a healthy system. The Liquibase discipline and the three-phase pattern behind shipping schema changes with zero downtime.",
  thumb: `<svg viewBox="0 0 640 336" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Expand migrate contract phases">
    <rect width="640" height="336" fill="#0a1626"/>
    <g stroke="#1d3a5f" stroke-width="1"><path d="M0 84h640M0 168h640M0 252h640M160 0v336M320 0v336M480 0v336"/></g>
    <rect x="50" y="130" width="150" height="70" rx="10" fill="#0d1b30" stroke="#6ee7a8"/>
    <text x="125" y="160" fill="#6ee7a8" font-family="monospace" font-size="13" text-anchor="middle">EXPAND</text>
    <text x="125" y="180" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">add, never break</text>
    <rect x="245" y="130" width="150" height="70" rx="10" fill="#112340" stroke="#ffb454" stroke-width="1.5"/>
    <text x="320" y="160" fill="#ffb454" font-family="monospace" font-size="13" text-anchor="middle">MIGRATE</text>
    <text x="320" y="180" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">dual-write, backfill</text>
    <rect x="440" y="130" width="150" height="70" rx="10" fill="#0d1b30" stroke="#7dd3fc"/>
    <text x="515" y="160" fill="#7dd3fc" font-family="monospace" font-size="13" text-anchor="middle">CONTRACT</text>
    <text x="515" y="180" fill="#93a6bf" font-family="monospace" font-size="10" text-anchor="middle">drop the old</text>
    <g stroke="#7dd3fc" stroke-width="1.5" fill="none"><path d="M200 165h45"/><path d="M395 165h45"/></g>
  </svg>`,
  content: `
<p>Application deploys get all the safety equipment — blue/green, canaries, instant rollback. Then the same team runs <code>ALTER TABLE</code> against the production database like it's a casual Tuesday. Schema changes <em>are</em> deploys, with one terrifying difference: there is no instant rollback for data.</p>
<p>After managing schema evolution with Liquibase across multiple environments and services for years, I've settled on a small set of rules that turn migrations from a held-breath event into a non-event.</p>

<h2>The core constraint: two app versions, one database</h2>
<p>During any rolling deploy, old code and new code run <em>simultaneously</em> against the same schema. So every migration must satisfy both. This single sentence generates the entire playbook:</p>
<ul>
<li>You can <strong>add</strong> a nullable column. The old code ignores it.</li>
<li>You cannot <strong>rename</strong> a column. Old code breaks instantly.</li>
<li>You cannot <strong>drop</strong> a column the old code still reads. Same crime.</li>
<li>You cannot add a <code>NOT NULL</code> column without a default — old code doesn't populate it.</li>
</ul>

<h2>Expand → Migrate → Contract</h2>
<p>Every "breaking" change decomposes into three boring, individually-safe releases. Renaming <code>users.fullname</code> to <code>display_name</code>:</p>
<ul>
<li><strong>Expand</strong> (release 1): add nullable <code>display_name</code>. App writes <em>both</em> columns, reads the old one.</li>
<li><strong>Migrate</strong> (between releases): backfill old → new in batches (more on batches below). Flip the app to read the new column, still writing both.</li>
<li><strong>Contract</strong> (release N, days or weeks later): stop writing the old column; once metrics confirm nothing reads it, drop it.</li>
</ul>
<p>Yes, it's three steps instead of one. It's also zero downtime instead of "scheduled maintenance window," and each step is independently reversible — which is the actual point.</p>

<h2>Liquibase discipline that pays rent</h2>
<ul>
<li><strong>Changesets are immutable.</strong> Once a changeset has run anywhere, never edit it — Liquibase checksums will (correctly) revolt. Fix forward with a new changeset.</li>
<li><strong>One logical change per changeset.</strong> Small changesets give precise failure points and clean <code>rollback</code> blocks.</li>
<li><strong>Write the rollback block when you write the change</strong>, not during the incident. For destructive steps where rollback is impossible, say so explicitly — that label changes how carefully the change gets reviewed.</li>
<li><strong>Pin order with the master changelog</strong> and let CI run migrations against a production-like snapshot on every PR. Schema drift between environments is how "works in staging" dies in prod.</li>
</ul>

<h2>The operations that lock — and how to dodge them</h2>
<p>Even an "additive" change can take a table lock and stall every write. On PostgreSQL:</p>
<ul>
<li><strong>Indexes:</strong> always <code>CREATE INDEX CONCURRENTLY</code> (outside a transaction). A plain create blocks writes for the whole build.</li>
<li><strong>Backfills:</strong> batch them — update 1,000–10,000 rows per transaction with pauses. A single million-row <code>UPDATE</code> bloats WAL, starves replicas, and holds locks.</li>
<li><strong>NOT NULL on existing columns:</strong> add a <code>CHECK (col IS NOT NULL) NOT VALID</code>, then <code>VALIDATE CONSTRAINT</code> separately — validation scans without blocking writes.</li>
</ul>
<pre><code>-- The patient way to add a constraint
ALTER TABLE wallets ADD CONSTRAINT bal_not_null
  CHECK (balance IS NOT NULL) NOT VALID;   -- instant
ALTER TABLE wallets VALIDATE CONSTRAINT bal_not_null;  -- scans, doesn't block</code></pre>

<h2>The mindset</h2>
<p>The teams that ship schema changes confidently aren't braver — they've just made every step small, compatible, and reversible. Treat the database like a service with two live clients (yesterday's code and today's), and "migration day" stops being a day at all. It's just another commit.</p>
`
},

];
