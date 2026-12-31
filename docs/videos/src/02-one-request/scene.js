// Video 2: one request. Twelve steps on a rail, the function on the right, then the bad requests.
const STEPS = ["Find the function", "Open a session", "Build the service", "Read the token", "Check the token",
  "Load the seller", "Check the body", "Your function runs", "Build the row", "Pick a partner", "Save it", "Answer, clean up"];
const RX = 640, EDGE = 532;                       // the rail, and the border between "before" and "your function"
const my = (i) => 50 + i * 72 + (i > 6 ? 28 : 0); // middle of a row
const py = (p) => { const i = Math.min(10, Math.floor(p)); return mix(my(i), my(i + 1), p - i); };

// when each step is named; the dot arrives there at the same moment
const named = () => [word("find", "finds"), word("session", "session"), word("service", "builds"), word("read", "token"),
  word("check", "checks"), word("load", "loads"), word("body", "body"), word("run", "function"),
  word("work", "row"), word("work", "partner"), word("work", "saves"), at("answer")];

// ---------- the bad requests: [line, step where it stops, second it arrives, second of the answer] ----------
const runs = () => [
  ["none", 3, word("none", "stops"), word("none", "401"), "none", "2"],
  ["out", 4, word("out", "stops"), word("out", "401"), "logged out", "2"],
  ["heavy", 6, word("heavy", "stops"), word("heavy", "422"), "good", "100"],
  ["both", 3, word("both", "answer"), word("both", "401"), "none", "100"],
  ["full", 9, word("full", "free"), word("full", "406"), "good", "2"],
];
const badFrom = () => at("bad") - 0.2, ruleFrom = () => at("rule") - 0.2;
const long = (k) => 0.5 + k * 0.25;               // seconds on the way down

// where the dot is now: {p, x, o}
function dotAt(t) {
  if (t < badFrom()) {
    const n0 = named();
    return { p: travel(t, n0.map((s, i) => [i ? s - 0.6 : s - 0.6, i])), x: RX, o: go(t, n0[0] - 0.1, 0.3) * (1 - go(t, badFrom() - 0.4, 0.3)) };
  }
  if (t >= ruleFrom()) {
    const from = word("rule", "When");
    return { p: 7 * glide(t, from - 0.2, cue("rule").end - from), x: RX, o: go(t, from - 0.5, 0.3) };
  }
  let best = { p: 0, x: RX, o: 0 };
  runs().forEach(([id, k, there, answer]) => {
    const from = there - long(k);
    if (t < from - 0.4) return;
    best = { p: k * glide(t, from, long(k)), x: mix(RX, 730, go(t, answer - 0.6, 0.5)),
      o: go(t, from - 0.4, 0.3) * (1 - go(t, cue(id).end + 0.05, 0.3)) };
  });
  return best;
}

function rail(t) {
  const n0 = named(), d = dotAt(t), bad = t >= badFrom() && t < ruleFrom() + 0.1;
  const count = word("before", "seven") - 0.1;
  const all = go(t, word("run", "function") - 0.3);
  let s = grow(go(t, count, 0.9), RX, my(0), RX, my(6), { color: RULE, width: 3 }) +
    grow(go(t, word("run", "function") - 0.7, 0.9), RX, my(6), RX, my(11), { color: RULE, width: 3 });
  s += group(d.o, line(RX, my(0), RX, py(d.p), TRAIL));
  STEPS.forEach((label, i) => {
    const born = i < 7 ? go(t, count + i * 0.11, 0.3) : go(t, n0[i] - 0.1);
    const here = d.o * clamp(1 - Math.abs(d.p - i) * 2.2);
    // in the second part, the steps that a request does not reach stay pale
    const reach = go(t, badFrom()) * (1 - go(t, ruleFrom()));
    const far = bad ? clamp(d.p - i + 1) * d.o : 0;
    const o = mix(1, mix(0.35, 1, far), reach);
    const c = here > 0.5 ? ACCENT : INK, w = here > 0.5 ? 600 : 400;
    s += group(born * o,
      dot(RX, my(i), 9, { fill: "#fff", color: here > 0.5 ? ACCENT : INK, width: 3 }),
      text(84, my(i) + 17, String(i + 1), { size: 45, color: here > 0.5 ? ACCENT : SOFT, anchor: "end" }),
      group(go(t, n0[i] - 0.1), text(112, my(i) + 17, label, { size: 50, weight: w, color: c })));
  });
  // the border: above it FastAPI, below it your function
  s += grow(go(t, count + 0.8, 0.6), 40, EDGE, 700, EDGE, { dash: "4 12", width: 4, color: SOFT });
  s += grow(go(t, badFrom() + 0.2, 0.8), 700, EDGE, 1880, EDGE, { dash: "4 12", width: 4, color: SOFT });
  return s;
}
const mover = (t) => { const d = dotAt(t); return group(d.o, token(d.x, py(d.p))); };

// ---------- the function, and what is ready ----------
const CX = 746, CY = 24, CW = 1134, LY = (k) => CY + 24 + 60 * k + 30;
function theFunction(t) {
  const out = 1 - go(t, badFrom());
  if (out <= 0) return "";
  const marks = [
    [word("one", "one") - 0.2, word("before", "request"), 6],
    ...[2, 3, 4].map((k) => [word("who", "parameters") - 0.1, cue("who").end + 0.2, k]),
    [word("find", "method") - 0.2, cue("find").end + 0.1, 0],
    [word("params", "Data") - 0.1, word("params", "service") - 0.1, 2],
    [word("params", "service") - 0.1, word("params", "seller") - 0.1, 3],
    [word("params", "seller") - 0.1, cue("params").end + 0.3, 4],
    [word("service", "service") - 0.1, cue("service").end + 0.2, 3],
    [word("read", "seller") - 0.1, word("read", "FastAPI"), 4],
    [word("load", "seller") - 0.1, word("load", "This"), 4],
    [word("body", "becomes") - 0.1, cue("body").end + 0.1, 2],
    [word("run", "function") - 0.1, cue("work").end, 6],
  ];
  const ready = (s, k) => group(go(t, s, 0.3), tick(1560, LY(k) + 15, "ready"));
  return group(go(t, at("one") - 0.3) * out,
    code(t, CX, CY, CW, ['@router.post("/")', "async def submit_shipment(", "    data: ShipmentCreate,", "    service: ServiceDep,",
      "    seller: SellerDep,", ") -> Shipment:", "    return await service.add(data, seller)"], marks),
    ready(word("service", "ready") - 0.2, 3), ready(word("load", "Postgres"), 4), ready(word("body", "checked") - 0.2, 2));
}

// ---------- under the function: what this step looks at ----------
function detail(t) {
  const part = (id, from, to, ...x) => group(go(t, from) * (1 - go(t, to, 0.3)), ...x);
  const mono = (y, s) => text(790, y, s, { size: 42, mono: true });
  const w = (id, v) => word(id, v) - 0.1;
  return part("find", w("find", "method"), cue("find").end + 0.2, mono(640, "POST /shipment/")) +
    part("read", w("read", "header"), at("check") - 0.2, mono(640, "Authorization: Bearer ...")) +
    part("check", w("check", "signature"), at("load") - 0.3,
      tick(800, 640, "signature"), group(go(t, w("check", "expiry")), tick(800, 720, "expiry date")),
      group(go(t, w("check", "Redis") + 0.1), tick(800, 800, "not logged out"))) +
    part("load", w("load", "SQL"), at("body") - 0.2, mono(640, "SELECT ... FROM seller")) +
    part("body", w("body", "JSON"), at("run") - 0.1, mono(640, "content: at most 25 letters"),
      group(go(t, w("body", "ShipmentCreate")), mono(720, "weight: 0.5 to 25")),
      group(go(t, w("body", "every")), mono(800, "destination: a whole number")));
}

// ---------- the answers that leave the rail ----------
function exit(t, k, from, status, why, busy) {
  const c = busy > 0.5 ? ACCENT : INK;
  return grow(go(t, from - 0.6, 0.5), RX + 14, my(k), 740, my(k), { dash: "4 12", width: 4, color: busy > 0.5 ? ACCENT : SOFT }) +
    group(go(t, from - 0.1), text(765, my(k) + 16, status, { size: 45, mono: true, weight: 600, color: c }),
      text(865, my(k) + 16, why, { size: 45, color: c }));
}
function exits(t) {
  const r = runs(), on = (i) => during(t, r[i][3] - 0.1, cue(r[i][0]).end + 0.1);
  return exit(t, 11, word("answer", "200"), "200", "saved", during(t, word("answer", "200") - 0.1, cue("answer").end)) +
    exit(t, 3, r[0][3], "401", "no token", Math.max(on(0), on(3))) +
    exit(t, 4, r[1][3], "401", "token logged out", on(1)) +
    exit(t, 6, r[2][3], "422", "weight is 100", on(2)) +
    exit(t, 9, r[4][3], "406", "no partner is free", on(4));
}

// what the bad request carries
function carries(t) {
  const o = go(t, badFrom() + 0.3) * (1 - go(t, ruleFrom()));
  if (o <= 0) return "";
  const r = runs(), wide_ = 540, x = 1340;
  let now = 0;
  r.forEach(([id], i) => { if (t >= at(id) - 0.15) now = i; });
  const fresh = go(t, at(r[now][0]) - 0.15, 0.35);
  const odd = (v) => v === "none" || v === "logged out" || v === "100";
  const val = (y, v) => text(x + 220, y, v, { size: 42, mono: true, weight: odd(v) ? 600 : 400, color: odd(v) ? ACCENT : INK });
  return group(o, rect(x, 24, wide_, 262, { color: INK }),
    text(x + 30, 88, "POST /shipment/", { size: 42, mono: true, weight: 600 }),
    line(x, 118, x + wide_, 118),
    text(x + 30, 182, "token", { size: 42, mono: true, color: SOFT }), text(x + 30, 248, "weight", { size: 42, mono: true, color: SOFT }),
    group(fresh, val(182, r[now][4]), val(248, r[now][5])));
}

// ---------- the one thing to remember ----------
function closing(t) {
  return group(go(t, word("rule", "login") - 0.2), note(1880, 90, "Already checked", ["the login and the data"], { anchor: "end", on: during(t, word("rule", "login"), cue("rule").end + 0.2) })) +
    group(go(t, word("end", "one") - 0.2), code(t, CX, 556, 1040, ["return await service.add(data, seller)"], [[word("end", "one") - 0.1, cue("end").end + 9, 0]]));
}

window.scene = (t) => theFunction(t) + detail(t) + rail(t) + exits(t) + carries(t) + closing(t) + mover(t);
