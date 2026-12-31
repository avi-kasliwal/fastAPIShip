// Video 16: React. Data on the left, a function in the middle, the screen on the right.
// These three places stay the same in every part; only what is inside changes.
const LX = 40, LW = 500, BX = 740, BW = 420, SX = 1360, SW = 520;
const TOP = 150, HIGH = 440, BOT = TOP + HIGH, MIDY = 370, ROWS = [250, 370, 490], LOW = 830;
const GOODS = ["books", "shoes", "lamps"];

// one of several things in the same place: [second, svg]. The old one leaves before the new one comes.
const turns = (t, list) => list.map(([s, svg], k) => {
  const next = list[k + 1];
  return group(go(t, s, 0.3) * (next ? 1 - go(t, next[0] - 0.3, 0.3) : 1), svg);
}).join("");

// a dot with a trail along a path of points
function hop(t, s, pts, length = MOVE, stay = 0.5) {
  const o = go(t, s - 0.15, 0.15) * (1 - go(t, s + length + stay, 0.3));
  if (o <= 0) return "";
  const sizes = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = glide(t, s, length) * sizes.reduce((a, b) => a + b, 0), s1 = "", px = pts[0];
  for (let i = 0; i < sizes.length && left > 0; i++) {
    const q = Math.min(1, left / sizes[i]), a = pts[i], b = pts[i + 1];
    px = [mix(a[0], b[0], q), mix(a[1], b[1], q)];
    s1 += line(a[0], a[1], px[0], px[1], TRAIL);
    left -= sizes[i];
  }
  return group(o, s1, token(px[0], px[1]));
}
const IN = [[LX + LW + 17, MIDY], [BX - 17, MIDY]], OUT = [[BX + BW + 17, MIDY], [SX - 17, MIDY]];
const TOSTATE = [[1620, BOT + 17], [1620, LOW], [290, LOW], [290, BOT + 17]];

// ---------- when things happen ----------
const S = {
  view: () => word("table", "view") - 0.2, slots: () => at("page") - 0.1,
  comp: () => word("comp", "component") - 0.1, form: () => at("form") - 0.1,
  click: () => word("choose", "transit") - 0.2, back: () => word("choose", "changes") - 0.5,
  api: () => at("from") - 0.1, close: () => at("cents") - 0.2,
};
// every run of the function: [the input leaves, the output leaves]
const runs = () => [
  [word("books", "books") - 0.1, word("books", "card") - 0.2],
  [word("more", "function") - 0.3, word("more", "shoes") - 0.7],
  [word("more", "then") - 0.4, word("more", "lamps") - 0.1],
  [word("again", "React") - 0.1, word("again", "draws") - 0.2],
  [word("load", "data") + 0.1, word("load", "says") - 0.5],
  [word("redraw", "React") - 0.4, word("redraw", "draws") + 0.4],
  [word("end", "data") - 0.1, word("end", "draws") - 0.1],
];
const done = (k) => runs()[k][1] + MOVE;     // the output is on the screen
const stateNew = () => S.back() + 1.3;
const dataNew = () => word("json", "arrives") + 0.4;
const lastNew = () => word("end", "change") - 0.1;

// ---------- left: the data ----------
const mono = (y, s, o = {}) => text(LX + 40, y + 15, s, { size: 42, mono: true, ...o });
function row(t, i, status, on) {
  const color = on > 0.5 ? ACCENT : INK;
  return mono(ROWS[i], GOODS[i], { color }) + text(LX + LW - 40, ROWS[i] + 15, status, { size: 42, mono: true, color, anchor: "end" });
}
function left(t) {
  const r = runs(), born = go(t, word("table", "table") - 0.2);
  const busy = (k) => during(t, r[k][0] - 0.1, done(k) + 0.3);
  const changed = word("table", "change") + 0.5;
  const three = during(t, at("page") + 0.4, cue("page").end);
  const rows = row(t, 0, "placed", Math.max(busy(0), three)) + row(t, 1, "placed", Math.max(busy(1), three)) +
    turns(t, [[0, row(t, 2, "placed", 0)], [changed, row(t, 2, "delivered", Math.max(during(t, changed, cue("table").end + 0.4), busy(2), three))]]);
  const state = turns(t, [
    [word("form", "status") - 0.1, mono(320, "status", { color: SOFT }) + mono(400, "placed", { size: 50 })],
    [stateNew(), mono(320, "status", { color: SOFT }) + mono(400, "in_transit", { size: 50, color: t < done(3) + 0.4 ? ACCENT : INK })],
  ]);
  const nowOn = t < done(5) + 0.4 || (t > word("nobody", "new") - 0.2) ? ACCENT : INK;
  const query = turns(t, [
    [word("load", "data") - 0.2, mono(310, "isLoading: true") + mono(430, "data: undefined")],
    [dataNew(), mono(310, "isLoading: false", { color: nowOn }) + mono(430, "data: 3 shipments", { color: nowOn })],
  ]);
  const last = turns(t, [[0, row(t, 0, "placed", 0)], [lastNew(), row(t, 0, "delivered", 1)]]) +
    row(t, 1, "placed", 0) + row(t, 2, "delivered", 0);
  const title = (s) => text(LX, 112, s, { size: 56, weight: 600 });
  const on = Math.max(during(t, stateNew() - 0.1, r[3][0] + 0.6), during(t, word("state", "state") - 0.1, cue("state").end + 0.2),
    during(t, dataNew() - 0.1, r[5][0] + 0.6), during(t, word("nobody", "new") - 0.2, cue("nobody").end + 0.2),
    during(t, lastNew(), r[6][0] + 0.6));
  return group(born,
    rect(LX, TOP, LW, HIGH, { color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }),
    turns(t, [[0, title("Table")], [word("same", "data") - 0.1, title("Data")], [word("state", "state") - 0.1, title("State")],
      [S.api(), title("Data")]]),
    turns(t, [[0, rows], [S.form(), state], [S.api(), query], [S.close(), last]]));
}

// ---------- middle: the function ----------
function middle(t) {
  const r = runs(), born = go(t, S.comp());
  const on = Math.max(...r.map(([a, b]) => during(t, a + 0.6, b + 0.3)),
    during(t, word("func", "function") - 0.1, cue("func").end), during(t, word("nobody", "same") - 0.1, word("nobody", "function") + 0.6));
  const name = (s, code, sub) => text(BX + BW / 2, MIDY - 4, s, { size: code ? 48 : 56, mono: !!code, weight: 600, anchor: "middle" }) +
    text(BX + BW / 2, MIDY + 58, sub, { size: 45, color: SOFT, anchor: "middle" });
  const first = group(go(t, word("comp", "ShipmentCard") - 0.1), text(BX + BW / 2, MIDY - 4, "ShipmentCard", { size: 48, mono: true, weight: 600, anchor: "middle" })) +
    text(BX + BW / 2, MIDY + 58, "a component", { size: 45, color: SOFT, anchor: "middle" });
  const label = during(t, word("func", "function") - 0.1, at("props") - 0.1);
  const props = Math.max(go(t, word("props", "props") - 0.1) * (1 - go(t, S.form() - 0.3, 0.3)), go(t, word("cents", "props") - 0.1));
  const direct = go(t, word("table", "table")) * (1 - go(t, S.comp() - 0.4, 0.4));
  return group(direct, arrow(LX + LW + 12, MIDY, SX - 12, MIDY)) +
    group(born, arrow(LX + LW + 12, MIDY, BX - 12, MIDY), arrow(BX + BW + 12, MIDY, SX - 12, MIDY),
      rect(BX, MIDY - 90, BW, 180, { fill: "#fff", color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }),
      turns(t, [[0, first], [S.form(), name("Form", 0, "a component")], [S.api(), name("Page", 0, "a component")], [S.close(), name("Component", 0, "a function")]])) +
    group(label, text(BX + BW / 2, 530, "returns a piece", { size: 45, color: ACCENT, anchor: "middle" }), text(BX + BW / 2, 586, "of the screen", { size: 45, color: ACCENT, anchor: "middle" })) +
    group(props, text(640, 335, "props", { size: 48, mono: true, anchor: "middle", color: during(t, word("props", "props"), cue("props").end) > 0.5 ? ACCENT : INK }));
}

// ---------- right: the screen ----------
const slot = (i, o) => rect(SX + 40, ROWS[i] - 46, SW - 80, 92, o);
const cardOf = (i, status, on) => slot(i, { color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }) +
  text(SX + 68, ROWS[i] + 15, GOODS[i][0].toUpperCase() + GOODS[i].slice(1), { size: 45, weight: 600 }) +
  text(SX + SW - 68, ROWS[i] + 15, status, { size: 42, color: SOFT, anchor: "end" });
const fresh = (t, s) => during(t, s, s + 1.2);

function right(t) {
  const count = (y, name, v, on) => text(SX + 40, y + 15, name, { size: 42, mono: true, color: on ? ACCENT : INK }) +
    text(SX + SW - 40, y + 15, v, { size: 42, mono: true, color: on ? ACCENT : INK, anchor: "end" });
  const seen = S.view() + 1.1, blue = t < seen + 1.6;
  const view = turns(t, [[0, count(ROWS[0], "placed", "3")], [seen, count(ROWS[0], "placed", "2", blue) + count(ROWS[1], "delivered", "1", blue)]]);
  const cards = [0, 1, 2].map((i) => group(1 - go(t, done(i)), slot(i, { color: RULE, width: 3 })) +
    group(go(t, done(i) - 0.05, 0.3), cardOf(i, i === 2 ? "delivered" : "placed", fresh(t, done(i))))).join("");
  const picked = (k) => t >= done(3) ? k === 1 : k === 0;
  const form = ["placed", "in_transit", "out_for_delivery", "delivered"].map((s, k) => {
    const on = k === 1 ? Math.max(during(t, S.click(), S.back() + 0.2), fresh(t, done(3))) : 0, y = 217 + k * 102;
    return rect(SX + 14, y - 42, SW - 28, 84, { color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }) +
      dot(SX + 48, y, 16, { fill: "#fff", color: INK, width: 3 }) + (picked(k) ? dot(SX + 48, y, 9, { fill: INK }) : "") +
      text(SX + 78, y + 15, s, { size: 42, mono: true });
  }).join("");
  const page = turns(t, [
    [done(4), text(SX + SW / 2, MIDY + 15, "Loading...", { size: 50, anchor: "middle", color: t < done(4) + 1.2 ? ACCENT : INK })],
    [done(5), [0, 1, 2].map((i) => cardOf(i, i === 2 ? "delivered" : "placed", fresh(t, done(5)))).join("")],
  ]);
  const last = turns(t, [[0, cardOf(0, "placed", 0)], [done(6), cardOf(0, "delivered", 1)]]) + cardOf(1, "placed", 0) + cardOf(2, "delivered", 0);
  const title = (s) => text(SX, 112, s, { size: 56, weight: 600 });
  return group(go(t, at("know") - 0.3), rect(SX, TOP, SW, HIGH, { color: INK, width: 3 }),
    group(go(t, word("know", "views") - 0.2), turns(t, [[0, title("View")], [word("same", "screen") - 0.1, title("Screen")]])),
    turns(t, [[0, view], [S.slots(), cards], [S.form(), form], [S.api(), page], [S.close(), last]]));
}

// ---------- below: the click, the API, 2cents ----------
function below(t) {
  const never = during(t, word("never", "finds") - 0.2, S.api() - 0.4);
  const api = go(t, word("from", "API") - 0.1) * (1 - go(t, S.close() - 0.3, 0.4));
  const apiOn = during(t, word("ask", "asks") + 0.7, word("json", "JSON"));
  const ticks = go(t, word("cents", "2cents") - 0.1) * (1 - go(t, at("end") + 0.2));
  return group(during(t, word("choose", "click") - 0.2, at("again") + 0.4), text(950, LOW - 30, "the click", { size: 45, color: SOFT, anchor: "middle" })) +
    group(never, text(1285, 716, "find it, change it", { size: 50, color: SOFT, anchor: "middle" }),
      ...[[950, MIDY + 102, 950, 740], [950, 740, 1620, 740], [1620, 740, 1620, BOT + 12]].map(([a, b, c, d], i) =>
        grow(go(t, word("never", "finds") + i * 0.4, 0.4), a, b, c, d, { dash: "4 12", width: 4, color: SOFT })),
      group(go(t, word("never", "changes") - 0.2), text(1285, 802, "code you do not write", { size: 45, anchor: "middle" }))) +
    group(api, box(BX, 755, BW, 150, "API", "", { on: apiOn }),
      group(go(t, word("ask", "asks") - 0.1), arrow(950, MIDY + 102, 950, 743), text(985, 640, "request", { size: 45, color: SOFT })),
      group(go(t, word("json", "JSON") - 0.1), line(BX - 12, LOW, 290, LOW, { width: 3 }), arrow(290, LOW, 290, BOT + 12), text(515, LOW - 28, "JSON", { size: 45, color: SOFT, anchor: "middle" }))) +
    group(ticks, text(330, 780, "In 2cents", { size: 58, weight: 600 }),
      group(go(t, word("cents", "components") - 0.1), tick(700, 780, "components")),
      group(go(t, word("cents", "props") - 0.1), tick(1090, 780, "props")),
      group(go(t, word("cents", "state") - 0.1), tick(1340, 780, "state")));
}

function dots(t) {
  return hop(t, S.view(), [IN[0], OUT[1]], 1.1) +
    runs().map(([a, b], k) => hop(t, a, IN, MOVE, 0.2) + hop(t, b, OUT, MOVE, 0.3)).join("") +
    hop(t, S.back(), TOSTATE, 1.3, 0.3) +
    hop(t, word("ask", "asks"), [[950, MIDY + 107], [950, 738]], MOVE, 0.6) +
    hop(t, word("json", "JSON") - 0.2, [[BX - 17, LOW], [290, LOW], [290, BOT + 17]], Math.max(MOVE, dataNew() - word("json", "JSON") + 0.2), 0.3);
}

window.scene = (t) => left(t) + right(t) + middle(t) + below(t) + dots(t);
