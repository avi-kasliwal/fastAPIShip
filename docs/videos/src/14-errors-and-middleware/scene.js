// Errors and middleware: layers around all endpoints. scene(t) returns the picture at second t.
const spot = (x, y, size) => size > 0.02 ? token(x, y, size) : "";  // size 0 would leave a speck
const between = (a, b, q) => a.map((v, i) => mix(v, b[i], q));
// frames: [x, y, w, h] wide (around three endpoints), tall (one request), short (around the router only)
const M = { wide: [40, 190, 1840, 620], tall: [40, 190, 1060, 735], short: [40, 190, 1060, 470], lx: [100, 240] };
const E = { wide: [90, 330, 1740, 430], tall: [100, 320, 940, 565], short: [100, 320, 940, 308], lx: [150, 240] };
const BX = 160, BW = 820, DOWN = BX + BW - 40, UP = BX + 40;
const Y = [74, 255, 385, 525, 765];          // client, middleware, error handler, router, service
const RX = 1180, RW = 700;                   // the right side

const toTall = (t) => go(t, at("follow") - 0.7, 0.8) * (1 - go(t, at("rule") - 0.3, 0.8));
const toShort = (t) => go(t, word("nohttp", "nothing") - 0.4, 0.8);
const inTall = (t) => go(t, at("follow") - 0.1) * (1 - go(t, at("rule") - 0.4, 0.4));
const inWide = (t) => 1 - go(t, at("follow") - 0.8, 0.4) + go(t, at("rule") + 0.3);
// parts that the background task does not need
const quiet = (t) => mix(1, 0.3, go(t, word("none", "no") - 0.1) * (1 - go(t, at("rule") - 0.3)));

// ---------- one request on its way ----------
const down1 = () => [[0, 0], [word("clock", "middleware") - 0.6, 1], [word("past", "handler") - 0.6, 2],
  [word("past", "router") - 0.6, 3], [word("past", "service") - 0.6, 4]];
const up1 = () => [[0, 4], [word("back", "answer") - 0.1, 3], [word("back", "way") - 0.1, 2],
  [word("stamp", "middleware") - 0.6, 1], [word("stamp", "answer") - 0.1, 0]];
const down2 = () => { const a = word("next", "shipment") - 0.2, b = word("raise", "service") - 0.7, s = (b - a) / 3;
  return [[0, 0], [a, 1], [a + s, 2], [a + 2 * s, 3], [b, 4]]; };
const up2 = () => [[0, 4], [word("up", "travels") - 0.2, 3], [word("catch", "handler") - 0.7, 2],
  [word("too", "middleware") - 0.6, 1], [cue("too").end - 0.4, 0]];
const trips = () => [
  { from: word("follow", "request") - 0.2, to: at("next") - 0.5, down: down1(), up: up1() },
  { from: word("next", "request") - 0.2, to: at("said") + 0.2, down: down2(), up: up2(), fails: word("catch", "turns") },
];
const yAt = (p) => { const i = Math.min(3, Math.floor(p)); return mix(Y[i], Y[i + 1], p - i); };

function visiting(t, i) {
  let o = 0;
  for (const r of trips()) {
    if (t < r.from || t > r.to + 0.4) continue;
    const p = t < r.up[1][0] ? travel(t, r.down) : travel(t, r.up);
    o = Math.max(o, clamp(1 - Math.abs(p - i) * 2.2) * go(t, r.from) * (1 - go(t, r.to, 0.4)));
  }
  return o;
}
function traveller(t) {
  return trips().map((r) => {
    if (t < r.from || t > r.to + 0.4) return "";
    const turn = r.up[1][0], back = go(t, turn - 0.3, 0.3), dy = yAt(travel(t, r.down)), uy = yAt(travel(t, r.up));
    let s = group(mix(1, 0.35, back), line(DOWN, Y[0], DOWN, dy, TRAIL)) + spot(DOWN, dy, 1 - back);
    if (r.fails) {
      // an error is an open dot with a dashed way. From the handler on it is a normal answer again.
      const solid = go(t, r.fails, 0.4);
      s += group(back, line(UP, Y[4], UP, Math.max(uy, Y[2]), { dash: "4 12", width: 4, color: SOFT }));
      if (uy < Y[2]) s += line(UP, Y[2], UP, uy, TRAIL);
      s += group(back * (1 - solid), dot(UP, uy, 17, { fill: "#fff", color: INK, width: 5 })) + spot(UP, uy, solid);
    } else s += group(back, line(UP, Y[4], UP, uy, TRAIL)) + spot(UP, uy, back);
    return group(go(t, r.from, 0.3) * (1 - go(t, r.to, 0.4)), s);
  }).join("");
}

// ---------- the two layers ----------
function layer(t, L, id, said, i, title, sub) {
  const q = toTall(t), [x, y, w, h] = between(L.wide, between(L.tall, L.short, toShort(t)), q);
  const last = i === 1 ? "layer" : "around";
  const on = Math.max(during(t, word(id, said) - 0.1, cue(id).end + 0.1), visiting(t, i),
    i === 2 ? during(t, word("said", "layer"), cue("said").end) : 0,
    during(t, word("rule", last) - 0.1, cue("rule").end + 0.2));
  const lx = mix(L.lx[0], L.lx[1], q), shown = go(t, word(id, said) - 0.1);
  return group(quiet(t),
    group(go(t, word("out", "layer") - 0.1 + (i - 1) * 0.3), rect(x, y, w, h, { fill: "none", color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) })),
    group(shown, text(lx, y + 58, title, { size: 52, weight: 600 })),
    group(go(t, word("out", "out") + 0.8), text(lx, y + 112, sub, { size: 45, color: SOFT })));
}

// ---------- three endpoints, with the same work in each ----------
const ENDS = ["GET /shipment/", "POST /shipment/", "DELETE /shipment/"];
const EX = (k) => 160 + k * 550, EW = 500;
function endpoints(t) {
  const out = go(t, word("out", "take") - 0.1, 0.8), top = mix(250, 480, out), h = mix(400, 230, out);
  const lift = word("out", "take"), gone = 1 - go(t, word("out", "take") - 0.2, 0.3);
  const first = word("copies", "write") - 0.1, second = word("copies", "change") - 0.1;
  return group(inWide(t), ENDS.map((name, k) => {
    const cx = EX(k) + EW / 2;
    const touched = Math.max(during(t, first + k * 0.45, first + k * 0.45 + 0.5, 0.15), during(t, second + k * 0.5, second + k * 0.5 + 0.55, 0.15));
    const row = (word1, s, dy, L) => {
      // the row leaves the box as a dot, beside the boxes, up to its layer
      const lane = EX(k) + EW + 25, y0 = 235 + dy, y = mix(y0, L.wide[1] + 80, glide(t, lift, 0.9)), on = Math.max(during(t, word1 - 0.1, word1 + 1.1), touched);
      return group(go(t, word1 - 0.1 + k * 0.12) * gone, text(cx, 250 + dy, s, { size: 45, color: on > 0.5 ? ACCENT : INK, anchor: "middle" })) +
        group(during(t, lift - 0.1, lift + 1.3, 0.25), line(lane, y0, lane, y, TRAIL), token(lane, y));
    };
    const own = Math.max(during(t, word("own", "own") - 0.1, cue("own").end), during(t, word("end", "endpoint") + k * 0.4, cue("end").end + 0.6));
    return group(go(t, word("own", "endpoints") - 0.1 + k * 0.15),
      rect(EX(k), top, EW, h, { color: own > 0.5 ? ACCENT : INK, width: mix(3, 7, own) }),
      text(cx, top + 80, name, { size: 44, weight: 600, mono: true, anchor: "middle" })) +
      group(go(t, word("own", "own") - 0.1), text(cx, top + mix(160, 165, out), "its own work", { size: 45, color: SOFT, anchor: "middle" })) +
      row(word("same", "Measure"), "measure the time", 245, M) + row(word("same", "Handle"), "handle errors", 325, E);
  }).join(""));
}
// at the end, requests go to every endpoint, through the same two layers
function many(t) {
  const from = word("rule", "belongs") - 0.2;
  return ENDS.map((_, k) => {
    let s = "";
    const a = EX(k) + EW - 50, b = a - 80;
    for (let r = 0; r < 4; r++) {
      const at0 = from + k * 0.5 + r * 2.6, p = travel(t, [[0, 0], [at0, 1], [at0 + 1.2, 2]]);
      if (t < at0 || t > at0 + 2.3) continue;
      s += group(go(t, at0, 0.2) * (1 - go(t, at0 + 2.0, 0.3)), p <= 1
        ? line(a, 90, a, mix(90, 462, p), TRAIL) + token(a, mix(90, 462, p))
        : line(b, 462, b, mix(462, 90, p - 1), TRAIL) + token(b, mix(462, 90, p - 1)));
    }
    return s;
  }).join("");
}

// ---------- client, router, service, task ----------
function boxes(t) {
  const service = Math.max(visiting(t, 4), during(t, at("said"), word("said", "layer") - 0.2), during(t, at("nohttp"), cue("nohttp").end),
    during(t, word("task", "use"), at("rule") - 0.5));
  return group(inTall(t),
    group(quiet(t), box(BX, 14, BW, 120, "Client", "", { on: visiting(t, 0) }), arrow(570, 140, 570, 184),
      box(BX, 450, BW, 150, "Router", "your endpoint", { on: visiting(t, 3) }), arrow(570, 606, 570, 684)),
    box(BX, 690, BW, 150, "Service", "knows the business rules", { on: service }));
}
function task(t) {
  const use = word("task", "use") - 0.2, p = travel(t, [[0, 0], [use, 1], [use + 1.6, 0], [use + 3.2, 1], [use + 4.8, 0]]);
  return group(go(t, word("task", "Celery") - 0.1) * inTall(t),
    line(1240, 765, 988, 765, { dash: "4 12", width: 4, color: SOFT }),
    box(1240, 690, 600, 150, "Celery task", "runs in the background", { on: during(t, word("task", "Celery"), use + 0.4) }),
    group(go(t, use - 0.2, 0.3), token(mix(1214, 1006, p), 765)));
}

// ---------- the right side ----------
function clock(t) {
  const a = word("clock", "starts") - 0.1, b = word("stamp", "stops"), q = clamp((t - a) / (b - a));
  return group(go(t, a) * (1 - go(t, at("next") - 0.4)),
    text(RX, 420, "await call_next(request)", { size: 44, mono: true }),
    bar(RX, 450, RW, q, { h: 34 }),
    text(RX, 545, "start", { size: 45, color: SOFT }),
    group(go(t, b - 0.1), text(RX + RW, 545, "stop", { size: 45, color: SOFT, anchor: "end" })));
}
function right(t) {
  const c1 = word("follow", "request") - 0.1, c2 = word("next", "request") - 0.1, leave = at("nohttp") - 0.2;
  const side = { dash: "4 12", width: 4, color: SOFT };
  return group(go(t, c1) * (1 - go(t, at("next") - 0.4)), card(t, RX, 14, RW,
      [[c1, "GET /shipment/", "one request", true], [word("back", "answer") - 0.1, "200 OK", "the shipment, as JSON"]],
      [["X-Process-Time: 0.021", word("stamp", "writes")]])) +
    clock(t) +
    group(go(t, c2) * (1 - go(t, leave)), card(t, RX, 14, RW,
      [[c2, "GET /shipment/", "an id that does not exist", true], [word("catch", "answer") - 0.4, "404 Not Found", "a normal answer"]],
      [['"detail": "Not found"', word("catch", "answer") - 0.2], ["X-Process-Time: 0.004", word("too", "time") - 0.1]])) +
    group(go(t, word("catch", "reads") - 0.2) * (1 - go(t, leave)), line(1048, 459, RX - 8, 459, side),
      code(t, RX, 345, RW, ["class NotFound(AppError):", "    status_code = 404", '    detail = "Not found"'],
        [[word("catch", "status") - 0.1, word("catch", "turns"), 1], [word("catch", "turns"), cue("catch").end, 2]])) +
    group(go(t, word("raise", "raises") - 0.1) * (1 - go(t, leave)), line(BX + BW + 8, 765, RX - 8, 765, side),
      code(t, RX, 711, RW, ["raise NotFound()"], [[word("raise", "raises"), cue("raise").end, 0], [word("said", "said"), word("said", "layer") - 0.2, 0]]));
}

window.scene = (t) => layer(t, M, "mw", "middleware", 1, "Middleware", "measures the time") +
  layer(t, E, "eh", "handler", 2, "Error handler", "catches errors") +
  endpoints(t) + many(t) + boxes(t) + task(t) + right(t) + traveller(t);
