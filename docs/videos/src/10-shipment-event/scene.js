// Video 10: shipment event. The same box travels twice: once with a status column, once with an event table.
(() => {  // own scope, so names cannot clash with the kit
const ST = [250, 620, 990], LY = 170;               // the three stops of the box
const CX = 1190, CY = 24, CW = 600, SY = CY + 189 + 120;   // the card, and its status row
const TX = 100, TY = 548, WS = [320, 300, 260, 490, 320], TW = 1690;
const rowMid = (i) => TY + 110 + 76 * i;
const LEFT = 62, RIGHT = 1840;
const colX = (c) => TX + WS.slice(0, c).reduce((a, b) => a + b, 0);

// a dot that runs along a line with corners, with its trail
function run(t, from, length, pts) {
  const q = glide(t, from, length);
  if (t < from || t > from + length + 0.7) return "";
  const lens = pts.slice(1).map((p, i) => Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1]));
  let left = q * lens.reduce((a, b) => a + b, 0), s = "", x = pts[0][0], y = pts[0][1];
  lens.forEach((l, i) => {
    if (left <= 0) return;
    const k = Math.min(1, left / l), [ax, ay] = pts[i];
    x = mix(ax, pts[i + 1][0], k); y = mix(ay, pts[i + 1][1], k);
    s += line(ax, ay, x, y, TRAIL); left -= l;
  });
  return group(1 - go(t, from + length + 0.2, 0.4), s, token(x, y));
}

// ---------- the journey of the box ----------
const NAMES = [["order comes in", "Monday"], ["box leaves", "Tuesday"], ["box arrives", "Thursday"]];
const first = () => [word("placed", "Monday"), word("transit", "leaves"), word("arrived", "arrives")];
const second = () => [word("one", "order"), word("two", "leaves"), word("three", "arrives")];
function journey(t) {
  const a = first(), b = second(), again = word("table", "again") - 0.5;
  const x = travel(t, [[0, ST[0]], [a[1] - 0.5, ST[1]], [a[2] - 0.5, ST[2]], [again, ST[0]], [b[1] - 0.5, ST[1]], [b[2] - 0.5, ST[2]]]);
  const quiet = 1 - 0.7 * during(t, at("gone"), at("table") - 0.2) - 0.7 * go(t, at("answer"));
  const stops = NAMES.map(([s, day], i) => {
    const on = during(t, a[i], a[i] + 1.6) + during(t, b[i], b[i] + 1.6);
    return group(go(t, a[i] - 0.1), dot(ST[i], LY, 9, { fill: INK }),
      text(ST[i], 70, s, { size: 48, weight: 600, anchor: "middle", color: on > 0.5 ? ACCENT : INK }),
      text(ST[i], 124, day, { size: 45, color: SOFT, anchor: "middle" }));
  }).join("");
  return group(go(t, a[0] - 0.2) * quiet, line(ST[0], LY, ST[2], LY, { color: RULE, width: 3 }), stops,
    rect(x - 24, LY - 24, 48, 48, { fill: "#fff", color: ACCENT, width: 7, r: 4 }));
}

// ---------- the shipment row ----------
const value = (s, y, o = {}) => text(CX + 30 + 26.5 * 8, y, s, { size: 44, mono: true, ...o });
const back = () => word("prop", "status") - 0.4;
const read = () => word("prop", "reads") - 0.1;
const written = () => [word("placed", "placed"), word("transit", "in_transit"), word("arrived", "delivered")];
function shipment(t) {
  const w = written(), away = at("table") - 0.1, b = back(), arrive = read() + 1.5;
  const show = go(t, word("row", "shipment") - 0.1) * (1 - go(t, away)) + go(t, b);
  if (show <= 0) return "";
  const base = SY + 15;
  let vals = "";
  if (t < b) ["placed", "in_transit", "delivered"].forEach((s, i) => {
    const out = i < 2 ? w[i + 1] : 1e6;
    // the old value falls out of the row and is gone
    const fall = glide(t, out - 0.1, 1.1);
    vals += group(go(t, w[i] - 0.05, 0.3) * (1 - go(t, out + 0.35, 0.7)),
      value(s, base + fall * 130, { color: t > out ? SOFT : during(t, w[i], w[i] + 1.4) > 0.5 ? ACCENT : INK }));
  });
  else vals = group(go(t, arrive - 0.1, 0.3), value("delivered", base, { color: ACCENT, weight: 600 }));
  const removed = word("prop", "removed") - 0.1, again = read() + 0.2;
  const show2 = (sub, status) => card(t, CX, CY, CW, [[0, "shipment", sub]],
    [["id: 7f3a", 0], ["content: books", 0], ["status:", status]]);
  // the column leaves the card, and later the status comes back, read from the events
  return group(show, t < b ? show2("one row for each box", word("row", "status") - 0.1)
      : swap(t, removed, show2("one row for each box", 0), show2("status is now a property", again)), vals,
    group(go(t, again + 0.4), rect(CX + 14, SY - 32, CW - 28, 62, { fill: "none", color: SOFT, width: 3 }).replace("<rect", '<rect stroke-dasharray="4 12"')));
}
function writes(t) {
  return written().map((s, i) => run(t, s - 1.05, 0.95, [[ST[i], LY + 24], [ST[i], SY], [CX, SY]])).join("");
}

// ---------- the questions ----------
function questions(t) {
  const q1 = word("ask", "When") - 0.1, q2 = word("ask", "where") - 0.1, end = at("table") - 0.2;
  const none = word("gone", "cannot");
  const q = (from, y, s) => group(go(t, from), text(TX, y, s, { size: 58, weight: 600 }),
    grow(go(t, from + 0.3, 0.8), 720, y - 18, 1160, y - 18, { dash: "4 12", width: 4, color: SOFT }),
    group(go(t, none + (y > 650 ? 0.35 : 0)), text(1190, y, "no answer", { size: 58, color: SOFT })));
  return group(1 - go(t, end), q(q1, 570, "When did it leave?"), q(q2, 710, "Where was it?"));
}

// ---------- the event table ----------
const born = () => [word("one", "row"), word("two", "row"), word("three", "more")];
function events(t) {
  const from = word("table", "shipment_event") - 0.1, r = born();
  if (t < from) return "";
  const rows = [["7f3a", "placed", "11001", "order received", "Mon 09:10"],
    ["7f3a", "in_transit", "11005", "scanned at 11005", "Tue 14:32"],
    ["7f3a", "delivered", "11020", "handed over", "Thu 11:05"]];
  return group(go(t, from), text(TX, TY - 26, "shipment_event", { size: 50, weight: 600, mono: true }),
    table(t, TX, TY, WS, ["shipment_id", "status", "location", "description", "created_at"],
      rows.map((c, i) => [r[i] - 0.1, c, r[i] + 1.6])));
}
const frame = (o, x, y, w, h) => group(o, rect(x - 14, y, w, h, { fill: "none", color: ACCENT, width: 7 }));
function marks(t) {
  const r = born();
  let s = r.map((b, i) => run(t, b - 1.15, 1.05,
    [[ST[i], LY + 24], [ST[i], 440], [LEFT, 440], [LEFT, rowMid(i)]])).join("");
  // the four values of an event, one after the other
  [["status", 1], ["location", 2], ["description", 3], ["time", 4]].forEach(([w, c]) => {
    const a = word("one", w) - 0.1;
    s += frame(during(t, a, a + 0.6, 0.2), colX(c), rowMid(0) - 36, WS[c], 72);
  });
  const end = cue("answer").end + 0.2;
  s += frame(during(t, word("answer", "Tuesday") - 0.1, end), colX(4), rowMid(1) - 36, WS[4], 72);
  s += frame(during(t, word("answer", "where") - 0.1, end), colX(2), rowMid(1) - 36, WS[2], 72);
  // the status is read from the newest row
  const path = [[TX + TW - 14, rowMid(2)], [RIGHT, rowMid(2)], [RIGHT, SY], [CX + CW, SY]];
  s += run(t, read(), 1.4, path) + run(t, word("rule", "read"), 1.2, path);
  const o = at("order") - 0.2, n = word("order", "by");
  s += frame(during(t, read() - 0.3, o), TX, rowMid(2) - 36, TW, 72);
  s += frame(during(t, n - 0.1, cue("order").end + 0.2), colX(4), TY, WS[4], 72 * 4 + 12);
  // the log grows row by row, and the last one is the state now
  const k = word("know", "append"), l = word("know", "current");
  [0, 1, 2].forEach((i) => { s += frame(during(t, k + i * 0.45, k + i * 0.45 + 0.4, 0.15), TX, rowMid(i) - 36, TW, 72); });
  s += frame(during(t, l - 0.1, cue("know").end + 0.3), TX, rowMid(2) - 36, TW, 72);
  s += frame(go(t, word("rule", "newest") - 0.6), TX, rowMid(2) - 36, TW, 72);
  return s;
}

window.scene = (t) => journey(t) + shipment(t) + writes(t) + questions(t) + events(t) + marks(t);
})();
