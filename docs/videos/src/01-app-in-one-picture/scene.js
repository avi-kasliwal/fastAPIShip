// Video 1: the app in one picture. scene(t) returns the picture at second t.
const IDS = ["client", "router", "service", "session", "postgres"];
const layerBoxes = column([
  ["Client", "browser, or /docs"],
  ["Router", "speaks HTTP"],
  ["Service", "knows the business rules"],
  ["Session", "speaks SQL, one per request"],
  ["Postgres", "keeps the data"],
]);
const { x: X, w: W, h: H, gap: GAP, y, mid } = layerBoxes;

// ---------- part A: pipeline and backend ----------
const PX = 760, PW = 400;
// always the same "random" numbers, so every frame agrees
const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

function pipeline(t) {
  const wake = word("pipeline", "wakes"), move = word("pipeline", "moves") - 0.2, sleep = word("pipeline", "sleep");
  const awake = during(t, wake, sleep, 0.3);
  let rows = "";
  // a wide block of rows goes through the box, all at once
  for (let c = 0; c < 26; c++) for (let r = 0; r < 9; r++) {
    const p = (t - move - c * 0.03) / 1.5;
    if (p <= 0 || p >= 1) continue;
    const px = mix(120, 1800, ease(p) * 0.5 + p * 0.5);
    rows += dot(px, 172 + r * 22, 6);
  }
  return rows + rect(PX, 160, PW, 200, { color: awake > 0.5 ? ACCENT : INK, width: mix(3, 7, awake) }) +
    text(960, 250, "Pipeline", { size: 60, weight: 600, anchor: "middle" }) +
    group(awake, text(960, 312, "awake", { size: 50, color: ACCENT, anchor: "middle" })) +
    group(1 - awake, text(960, 312, "asleep", { size: 50, color: SOFT, anchor: "middle" })) +
    group(go(t, word("pipeline", "schedule") - 0.2), text(960, 118, "every night, on a schedule", { size: 50, color: SOFT, anchor: "middle" })) ;
}

const PEOPLE = [540, 610, 680, 750, 820];
function backend(t) {
  const from = at("backend"), alone = word("small", "request") - 0.2, many = word("many", "many");
  const stop = at("layers", 0.15);
  let s = "";
  const crowd = go(t, many - 0.2);
  const spots = [];
  for (let c = 0; c < 3; c++) PEOPLE.forEach((py, r) => {
    spots.push([330 - c * 95, py, 1]);
    spots.push([1590 + c * 95, py, -1]);
  });
  spots.forEach(([px, py], i) => {
    const first = i === 4;  // the person who is there before the crowd
    const o = first ? go(t, word("backend", "waits")) : crowd;
    s += group(o, dot(px, py, 20, { fill: "#fff", color: INK, width: 3 }));
  });
  const trip = (i, start, length) => {
    const p = (t - start) / length;
    if (p <= 0 || p >= 1) return;
    const [px, py, side] = spots[i];
    const edge = side > 0 ? PX : PX + PW;
    const q = p < 0.45 ? ease(p / 0.45) : p > 0.55 ? 1 - ease((p - 0.55) / 0.45) : 1;
    s += dot(mix(px + side * 36, edge, q), mix(py, 680 + (py - 680) * 0.5, q), 11);
  };
  trip(4, word("backend", "requests") - 0.1, 1.5);
  trip(4, alone, 1.6);
  for (let i = 0; i < 30; i++) for (let k = 0; k < 5; k++)
    trip(i, many + rnd(i) * 0.9 + k * 1.45, 1.35);
  const awake = go(t, word("backend", "awake") - 0.3);
  return group(1 - go(t, stop, 0.4), s) +
    group(1 - go(t, stop + 0.2, 0.4),
      text(960, 668, "Backend", { size: 60, weight: 600, anchor: "middle" }),
      group(awake, text(960, 732, "always awake", { size: 50, color: ACCENT, anchor: "middle" })));
}

function partA(t) {
  const leave = word("layers", "split") - 0.4, open = go(t, leave + 0.35, 0.9);
  // the backend box opens up, and becomes the frame around its three layers
  const frameOut = go(t, at("client") - 0.1, 0.6);
  const f = rect(mix(PX, X - 50, open), mix(580, y(1) - 28, open),
    mix(PW, W + 100, open), mix(200, 3 * H + 2 * GAP + 56, open),
    { color: ACCENT, width: 6 });
  const cut = [1, 2].map((i) => grow(go(t, word("layers", "layers") - 0.2 + i * 0.2, 0.6),
    X - 50, y(i) + H + GAP / 2, X + W + 50, y(i) + H + GAP / 2, { color: ACCENT, width: 4 })).join("");
  return group((1 - go(t, leave, 0.4)) * mix(1, 0.3, go(t, at("backend"), 0.5)),
    `<g transform="translate(0 ${n(210 * (1 - go(t, at("backend") - 0.4, 0.7)))})">${pipeline(t)}</g>`) +
    group(go(t, at("backend") - 0.1) * (1 - frameOut), f, cut, backend(t));
}

// ---------- part B: the layers and their helpers ----------
const layers = (t) => layerBoxes.draw(t, (i) => at(IDS[i]) - 0.1, (i) =>
  Math.max(during(t, at(IDS[i]), cue(IDS[i]).end + 0.15), visiting(t, i), pairs(t, i), named(t, i)));

function helper(t, id, side, cy, title, sub, targets, dim) {
  const from = word(id, { schemas: "Schemas", models: "Models", deps: "dependencies" }[id]);
  const o = go(t, from - 0.1);
  const on = during(t, from, cue(id).end + 0.15);
  const tx = side < 0 ? 40 : 1880, anchor = side < 0 ? "start" : "end";
  const lx = side < 0 ? X - 118 : X + W + 118, ex = side < 0 ? X - 8 : X + W + 8;
  const lines = targets.map((i, k) =>
    grow(go(t, from + 0.15 + k * 0.18, 0.5), lx, cy, ex, mid(i), { dash: "4 12", color: on > 0.5 ? ACCENT : SOFT, width: 4 })).join("");
  return group(o * dim, lines,
    note(tx, cy - 14, title, sub, { anchor, on }));
}

function helpers(t) {
  const start = at("request") - 0.2, end = at("rule") + 0.15;
  const away = go(t, start) * (1 - go(t, end));       // the right side makes room for the data
  const quiet = mix(1, 0.3, away);
  const checking = during(t, word("check", "data") - 0.2, cue("check").end + 0.3);
  return helper(t, "schemas", -1, mid(1), "Schemas", ["check data", "going in and out"], [1], Math.max(quiet, checking)) +
    helper(t, "models", -1, mid(3) - 60, "Models", ["describe the tables"], [2, 3], quiet) +
    helper(t, "deps", 1, mid(2), "Dependencies", ["build the parts and", "hand them over"], [1, 2, 3], 1 - away);
}

// ---------- part C: one request ----------
const DOWN = X + W - 34, UP = X + 34;
// where the request is: [second, layer]. It rests between two moves.
const stops = () => [
  [word("request", "shipment") - 0.2, 0], [at("check") - 0.2, 1], [at("rules") - 0.3, 2],
  [at("insert") - 0.3, 3], [word("insert", "Postgres") - 0.4, 4],
];
// up again: it leaves at "travels" and is at the client when "client" is said
const climbs = () => {
  const from = word("back", "travels"), step = (word("back", "client") - MOVE + 0.2 - from) / 3;
  return [0, 1, 2, 3].map((k) => [from + k * step, 3 - k]);
};

function place(t) {
  const down = stops(), climb = climbs();
  if (t < down[0][0]) return null;
  return t < climb[0][0] ? { p: travel(t, down), x: DOWN, up: false }
    : { p: travel(t, [[0, 4], ...climb]), x: UP, up: true };
}
const over = () => at("rule") - 0.3;
function visiting(t, i) {
  const w = place(t);
  return !w ? 0 : clamp(1 - Math.abs(w.p - i) * 2.2) * (1 - go(t, over()));
}

function traveller(t) {
  const w = place(t);
  if (!w) return "";
  const yy = mix(mid(0), mid(4), w.p / 4), c0 = climbs()[0][0];
  const back = go(t, c0 - 0.3, 0.3);  // it leaves the right side and starts again on the left
  const top = w.up ? mid(4) : mid(0);
  const trail = line(w.x, top, w.x, yy, TRAIL);
  const downTrail = w.up ? group(0.35, line(DOWN, mid(0), DOWN, mid(4), TRAIL)) : "";
  return group(go(t, stops()[0][0], 0.3) * (1 - go(t, over())), downTrail, trail,
    w.up ? token(UP, yy) : token(DOWN, yy, 1 - back) + token(UP, mid(4), back));
}

// the card on the right: what the data looks like at this moment
function data(t) {
  const show = go(t, word("request", "shipment")) * (1 - go(t, over()));
  return show <= 0 ? "" : group(show, card(t, 1342, 116, 546, [
    [word("request", "shipment") - 0.2, "POST /shipment/", "JSON from the client", true],
    [at("rules") - 0.2, "Shipment", "a Python object"],
    [word("insert", "INSERT") - 0.2, "INSERT", "INTO shipment", true],
    [climbs()[0][0], "Saved row", "read back"],
    [word("back", "JSON") - 0.2, "200 OK", "JSON for the client"],
  ], [
    ["content", 0], ["weight", 0], ["destination", 0], ["seller_id", word("rules", "adds")],
    ["status", word("rules", "status")], ["estimated_delivery", word("rules", "delivery")],
    ["deliver_partner_id", word("rules", "partner")],
    ["id", word("insert", "INSERT")], ["created_at", word("insert", "INSERT")],
  ]));
}

function checks(t) {
  const out = 1 - go(t, cue("check").end + 0.25);
  return group(go(t, word("check", "checked"), 0.3) * out, tick(X + 78, mid(1) - 12, "login")) +
    group(go(t, word("check", "data") + 0.2, 0.3) * out, tick(X + 78, mid(1) + 42, "data")) +
    group(go(t, word("insert", "saves") + 0.2, 0.3) * (1 - go(t, climbs()[0][0] - 0.4, 0.2)), tick(X + 78, mid(4) + 14, "saved"));
}

// ---------- part D: the one thing to remember ----------
// the blue border walks down the column, two neighbours at a time
function pairs(t, i) {
  const from = word("rule", "Each"), step = (cue("rule").end + 0.1 - from) / 4;
  let o = 0;
  for (let k = 0; k < 4; k++) if (i === k || i === k + 1)
    o = Math.max(o, during(t, from + k * step, from + (k + 1) * step - 0.05, 0.18));
  return o;
}
function named(t, i) {
  const last = cue("end").end;
  if (i === 1) return during(t, word("end", "router") - 0.1, word("end", "SQL") + 0.9);
  if (i === 3) return during(t, word("end", "session") - 0.1, last + 0.2);
  return 0;
}

window.scene = (t) => partA(t) + helpers(t) + layers(t) + checks(t) + traveller(t) + data(t);
