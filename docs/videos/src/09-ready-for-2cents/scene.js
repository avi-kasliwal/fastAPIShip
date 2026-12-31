// "show me my transactions": three questions for one query, then the build order

// ---------- part A: one row by id, or a list ----------
const STACK = 900, OUT = 1480, BARS = 12;
function lane(t, y, title, sub, table, answer, o) {
  let s = group(go(t, o.box), box(60, y - 90, 600, 180, title, undefined, { on: o.on }),
    group(go(t, o.ask), text(360, y + 150, sub, { size: 45, color: SOFT, anchor: "middle" })));
  let rows = "", out = "";
  for (let i = 0; i < BARS; i++) {
    const ry = y - 140 + i * 24, hit = o.pick(i) ? go(t, o.go + 0.9, 0.3) : 0;
    rows += rect(STACK, ry, 300, 14, { fill: RULE, color: RULE, width: 0, r: 3 }) +
      group(hit, rect(STACK, ry, 300, 14, { fill: ACCENT, color: ACCENT, width: 0, r: 3 }));
    if (o.pick(i)) {
      const q = glide(t, o.go + 1.2 + (o.many ? i * 0.07 : 0), 0.8), to = o.many ? ry : y - 7;
      out += group(q > 0 ? 1 : 0, rect(mix(STACK, OUT, q), mix(ry, to, q), 300, 14, { fill: ACCENT, color: ACCENT, width: 0, r: 3 }));
    }
  }
  s += group(go(t, o.ask), text(STACK + 150, y - 172, table, { size: 42, color: SOFT, mono: true, anchor: "middle" }), rows);
  s += group(go(t, o.go), line(680, y, mix(680, 880, glide(t, o.go, 0.8)), y, TRAIL)) + out;
  s += group(during(t, o.go - 0.1, o.go + 1.1, 0.15), token(mix(680, 880, glide(t, o.go, 0.8)), y));
  return s + group(go(t, o.said), text(OUT + 150, y - 172, answer, { size: 58, weight: 600, anchor: "middle" }));
}
function partA(t) {
  const leave = 1 - go(t, cue("ask3").start - 0.6);
  if (leave <= 0) return "";
  return group(leave,
    lane(t, 240, "fastAPIShip", "one shipment, by id", "shipment", "one row", {
      box: word("one", "fastAPIShip") - 0.1, ask: word("one", "fastAPIShip") + 0.3, go: word("one", "gets") - 0.3,
      said: word("one", "row") - 0.1, pick: (i) => i === 4, on: during(t, at("one"), cue("one").end) }),
    lane(t, 700, "2cents", "“show me my transactions”", "transaction", "a list", {
      box: word("ready", "2cents") - 0.1, ask: word("ask", "Show") - 0.1, go: word("list", "request") - 0.2, many: true,
      said: word("list", "list") - 0.1, pick: () => true, on: 1 - during(t, at("one"), cue("one").end) }));
}

// ---------- part B: the query, the three questions, the rows ----------
const typed = (t, s, from) => s.slice(0, Math.round(s.length * clamp((t - from) / 0.45))) || " ";
const partB = (t) => go(t, at("ask3") - 0.2) * (1 - go(t, at("small") - 0.7));

function query(t) {
  const w = word("filter", "filter") - 0.3, end = at("answer");
  const lines = ["select(Transaction)",
    typed(t, "  .where(Transaction.user_id == user.id)", w),
    typed(t, "  .order_by(Transaction.spent_at.desc())", word("limit", "sorts") - 0.1),
    typed(t, "  .limit(limit)", word("limit", "limit") - 0.3),
    typed(t, "  .offset(offset)", word("offset", "offset") - 0.3)];
  const marks = [[word("limit", "sorts") - 0.1, word("limit", "stops"), 2], [word("limit", "stops"), cue("limit").end, 3],
    [at("offset"), cue("offset").end, 4], [w, cue("yours").end, 1],
    [word("answer", "One"), word("answer", "only") - 0.1, 3], [word("answer", "only") - 0.1, word("answer", "exact") - 0.2, 1]];
  const sums = ["# rupees as float",
    typed(t, "0.1 + 0.2 = 0.30000000000000004", word("error", "tiny") - 0.4), " ",
    typed(t, "# whole paise as int", word("whole", "whole") - 0.3),
    typed(t, "10 + 20 = 30", word("whole", "exactly") - 0.4)];
  const sumMarks = [[word("error", "tiny") - 0.4, cue("error").end, 1], [word("whole", "exactly") - 0.4, cue("whole").end + 0.3, 4]];
  const money = go(t, word("money", "float") - 0.3) * (1 - go(t, end - 0.3));
  return group(1 - money, code(t, 40, 14, 1080, lines, marks)) + group(money, code(t, 40, 14, 1080, sums, sumMarks));
}

const Q = [["How many rows?", "a limit"], ["Whose rows?", "the owner"], ["How is money stored?", "whole paise"]];
function questions(t) {
  const born = [word("ask3", "many"), word("ask3", "Whose"), word("ask3", "money")];
  const busy = [[at("grow"), cue("offset").end], [at("login"), cue("yours").end], [at("money"), cue("whole").end]];
  const solved = [word("limit", "limit") + 0.5, word("filter", "user") + 0.4, word("whole", "integer") + 0.2];
  const again = [word("answer", "One"), word("answer", "only"), word("answer", "exact")];
  return Q.map(([q, a], i) => {
    const y = 62 + i * 122, on = Math.max(during(t, ...busy[i]), during(t, again[i] - 0.1, i < 2 ? again[i + 1] - 0.1 : cue("answer").end + 0.4));
    const title = (color) => text(1200, y, q, { size: 50, weight: 600, color });
    let s = group(go(t, born[i] - 0.1, 0.4), group(1 - on, title(INK)), group(on, title(ACCENT)));
    if (i === 1) s += group(during(t, word("login", "who") - 0.1, solved[1] - 0.3),
      text(1200, y + 54, "you are 7c1e…", { size: 42, color: SOFT }));
    return s + group(go(t, solved[i], 0.4), tick(1218, y + 54, a));
  }).join("");
}

// every small line is one row, every column holds 50 of them
function pages(t) {
  const out = 1 - go(t, at("login") - 0.3);
  if (t < at("ask3") || out <= 0) return "";
  const from = word("grow", "First") + 0.2, to = cue("grow").end + 0.2, cols = 20;
  const cut = go(t, word("limit", "stops")), step = glide(t, word("offset", "jumps") - 0.1, 0.8);
  const col = (x, color, q, o) => q <= 0 ? "" :
    `<line x1="${x + 37}" y1="470" x2="${x + 37}" y2="${470 + 450 * q}" stroke="${color}" stroke-width="74" stroke-dasharray="5 4" opacity="${o}"/>`;
  let s = "";
  for (let i = 0; i < cols; i++) s += col(50 + i * 92, "#8a8a8a", clamp((t - from) / (to - from) * cols - i), 1 - 0.65 * cut);
  const bx = 50 + 92 * step;
  s += group(cut, rect(bx - 5, 463, 84, 462, { fill: "#fff", color: ACCENT, width: 5 }), col(bx, ACCENT, 1, 1));
  s += group(go(t, from) * (1 - cut), text(50, 440, "each line is one transaction", { size: 42, color: SOFT }));
  s += group(cut * (1 - go(t, at("offset"), 0.3)), text(50, 440, "newest 50", { size: 45, weight: 600, color: ACCENT }));
  s += group(go(t, word("offset", "next") - 0.1), text(142, 440, "next 50", { size: 45, weight: 600, color: ACCENT }));
  return group(out, s);
}

const COLS = [70, 420, 830, 1330];
const ROWS = [["7c1e…", "food", "25000", "2026-12-30 14:05+00"], ["b94a…", "rent", "1800000", "2026-12-30 09:30+00"],
  ["7c1e…", "travel", "12050", "2026-12-29 18:20+00"], ["d20f…", "food", "8000", "2026-12-28 13:10+00"],
  ["7c1e…", "books", "45000", "2026-12-27 11:45+00"]];
function rowsTable(t) {
  const here = go(t, at("login") + 0.1);
  if (here <= 0) return "";
  const gone = go(t, at("yours") - 0.1, 0.5), up = glide(t, at("yours") + 0.4, 0.8);
  const mine = go(t, word("mixed", "your") - 0.1), others = during(t, word("mixed", "rows", 1) - 0.1, cue("mixed").end + 0.2);
  const cash = Math.max(during(t, word("money", "money") - 0.1, cue("whole").end + 0.4), during(t, word("answer", "exact") - 0.1, cue("answer").end + 0.6));
  const m = { size: 42, mono: true };
  let s = ["user_id", "category", "amount_paise", "spent_at"].map((h, i) => text(COLS[i], 450, h, { ...m, weight: 600 })).join("") +
    line(50, 480, 1870, 480, { color: INK });
  let left = 0;
  ROWS.forEach((r, i) => {
    const own = r[0] === "7c1e…", y = mix(i, own ? left++ : i, up) * 86 + 538;
    const o = own ? mix(1, 0.3, others) : 1 - gone;
    s += group(o, r.map((c, k) => k === 0 && own
      ? group(1 - mine, text(COLS[0], y, c, m)) + group(mine, text(COLS[0], y, c, { ...m, color: ACCENT, weight: 600 }))
      : text(COLS[k], y, c, m)).join(""), line(50, y + 28, 1870, y + 28, { color: RULE }));
  });
  s += group(cash, rect(808, 400, 350, 346, { fill: "none", color: ACCENT, width: 7 }));
  return group(here, s);
}

// ---------- part C: the build order ----------
const STEPS = [["Skeleton", "", "Alembic builds an empty database"], ["One table: transactions", "with a limit and whole paise", "the tests pass"],
  ["Users and login", "with the owner in every query", "user A cannot see user B's rows"], ["Monthly summary", "", "totals match your sum by hand"],
  ["Two real pages", "", "you record today's spending"], ["Put it online", "", "you use it for a week"]];
function steps(t) {
  const here = go(t, at("small") - 0.1);
  if (here <= 0) return "";
  const y = (i) => 150 + i * 146, x = 100;
  const born = [word("s1", "skeleton"), word("s2", "table"), word("s3", "users"), word("later", "summary"), word("later", "pages"), word("later", "online")];
  const done = [word("s1", "empty"), cue("s2").end + 0.1, word("s3", "cannot"), born[3] + 0.5, born[4] + 0.5, born[5] + 0.5];
  const extra = [0, word("s2", "limit"), at("s3", 0.45)];
  // at the end the dot walks the whole way once more
  const r = word("rule", "Take"), rEnd = cue("rule").end;
  const p = t < r - 0.9
    ? travel(t, [[0, 0], [born[1] - 0.7, 1], [born[2] - 0.7, 2], [born[3] - 0.3, 3], [born[4] - 0.5, 4], [born[5] - 0.5, 5]])
    : t < r - 0.1 ? 5 : clamp((t - r) / (rEnd - r)) * 5;
  const walk = t >= r - 0.1;
  let s = line(x, y(0), x, y(5), { color: RULE });
  s += group(go(t, word("small", "working") - 0.4), text(960, 62, "Done when", { size: 50, weight: 600, color: SOFT }));
  STEPS.forEach(([title, sub, end], i) => {
    const on = walk ? clamp(1 - Math.abs(p - i) * 1.6) * (1 - go(t, rEnd + 0.1)) : clamp(1 - Math.abs(p - i) * 2) * (1 - go(t, cue("later").end + 0.3));
    const name = (color) => text(170, y(i) + 18, title, { size: 56, weight: 600, color });
    s += group(go(t, at("small") + 0.3 + i * 0.25), dot(x, y(i), 11, { fill: "#fff", color: INK, width: 4 }));
    s += group(go(t, born[i] - 0.1), group(1 - on, name(INK)), group(on, name(ACCENT)));
    if (sub) s += group(go(t, extra[i] - 0.1), text(170, y(i) + 72, sub, { size: 42, color: SOFT }));
    s += group(go(t, done[i] - 0.1), tick(978, y(i) + 16, end));
  });
  s += group(go(t, born[0] - 0.4) * (1 - during(t, r - 0.7, r - 0.05, 0.25)), token(x, mix(y(0), y(5), p / 5)));
  return group(here, s);
}

window.scene = (t) => partA(t) + group(partB(t), query(t), questions(t), pages(t), rowsTable(t)) + steps(t);
