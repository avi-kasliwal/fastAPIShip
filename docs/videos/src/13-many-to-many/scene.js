// Video 13: a table in the middle connects shipments and tags. scene(t) returns the picture at second t.
const LX = 40, MX = 640, RX = 1440;              // left edge of the three tables
const LW = [110, 230], MW = [320, 210], RW = [110, 290];
const LR = LX + 340, MR = MX + 530;              // right edge of the left and the middle table
const HEAD = 72, ROW = 76, TOP = 90;
const b4 = (id, w, nth = 0) => word(id, w, nth) - 0.1;
const part = (t, a, b) => go(t, a, 0.4) * (1 - go(t, b - 0.3, 0.3));
const mid = (Y, i) => Y + TOP + HEAD + ROW * (i + 0.5);

// a table with its name on top. rows: [[opacity, cells, blue 0..1]], tall: number of rows that fit
function grid(Y, x, widths, name, head, rows, { on = 0, tall = rows.length } = {}) {
  const w = widths.reduce((a, b) => a + b, 0), y = Y + TOP;
  const put = (cells, base, o) => { let cx = x; return cells.map((c, i) => { const s = text(cx + 22, base, c, { size: 42, mono: true, ...o }); cx += widths[i]; return s; }).join(""); };
  return text(x, Y + 62, name, { size: 48, weight: 600, mono: true }) +
    rect(x, y, w, HEAD + ROW * tall, { color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }) +
    put(head, y + 50, { color: SOFT }) +
    rows.map(([o, cells, blue = 0], i) => o <= 0 ? "" : group(o,
      line(x, y + HEAD + ROW * i, x + w, y + HEAD + ROW * i, { color: RULE, width: 3 }),
      put(cells, y + HEAD + ROW * i + 53, { color: blue > 0.5 ? ACCENT : INK, weight: blue > 0.5 ? 600 : 400 }))).join("");
}
// a dot goes from a to b, its line stays
function hop(t, from, a, b, keep = 1, blue = 1) {
  if (t < from) return "";
  const q = glide(t, from, 0.8), x = mix(a[0], b[0], q), y = mix(a[1], b[1], q);
  return group(keep, line(a[0], a[1], x, y, blue > 0.5 ? TRAIL : { color: INK, width: 3 })) +
    group(go(t, from, 0.15) * (1 - go(t, from + 1, 0.3)), token(x, y));
}

// ---------- when each part of the story starts ----------
const B = at("bridge") - 0.2, C = at("py") - 0.3, D = at("cents") - 0.3, E = at("rule") - 0.3;
const CODE = 570;
const place = (t) => t >= E ? 0 : mix(190, 0, glide(t, C + 0.1, 0.9));   // the tables move up to make room for the code

// ---------- 1: one column is not enough ----------
function problem(t, Y) {
  const o = 1 - go(t, B, 0.4);
  if (o <= 0) return "";
  const cell = LR + 200, t0 = [word("need", "fragile") + 0.3, b4("many", "fragile"), b4("many", "many")];
  const stop = b4("full", "second"), many = 1 - go(t, at("one"), 0.4);
  const vals = t0.map((s, i) => group(go(t, s + 0.7, 0.2), text(LR + 22, mid(Y, i) + 15, "t1", { size: 42, mono: true, weight: 600, color: i === 0 && t > at("one") ? ACCENT : INK })));
  const col = go(t, b4("need", "two"));
  const focus = during(t, b4("one", "foreign"), cue("full").end);
  const q = glide(t, stop, 0.8), ex = mix(RX, 860, q), ey = mix(mid(Y, 1), mid(Y, 0) + 22, q);
  return group(o,
    group(col, rect(LR, Y + TOP, 200, HEAD + ROW * 3, { color: focus > 0.5 ? ACCENT : INK, width: mix(3, 7, focus) }),
      text(LR + 22, Y + TOP + 50, "tag_id", { size: 42, mono: true, color: focus > 0.5 ? ACCENT : SOFT })),
    ...vals,
    ...t0.map((s, i) => hop(t, s, [RX, mid(Y, 0)], [cell, mid(Y, i)], i === 0 ? 1 : many, 1 - go(t, s + 1.4, 0.1))),
    t < stop ? "" : line(RX, mid(Y, 1), ex, ey, { dash: "4 12", width: 4, color: SOFT }) + token(ex, ey) +
      group(go(t, stop + 0.2, 0.3), text(860, mid(Y, 1) + 60, "no place", { size: 45, color: SOFT, anchor: "middle" })));
}

// ---------- 2 and 3: the table in the middle ----------
const LINKS = [[0, 0], [0, 1], [1, 0], [1, 1]];   // [shipment, tag] of each row
const S = ["s1", "s2", "s3"], T = ["t1", "t2"];
function middle(t, Y) {
  const o = go(t, b4("bridge", "bridge"));
  if (o <= 0) return "";
  const end = t >= E, write = word("commit", "commit") + 0.5, again = b4("rule", "append") + 0.2;
  const from = [at("row"), b4("two", "two"), b4("two", "one", 1), end ? again + 0.8 : write + 0.7];
  const same = during(t, at("twice"), cue("twice").end);
  const blue = [Math.max(during(t, at("row"), cue("row").end), same), during(t, from[1], cue("two").end), during(t, from[2], cue("two").end),
    end ? go(t, from[3], 0.2) : during(t, from[3], cue("commit").end + 0.5)];
  const tall = 3 + (end ? 1 : go(t, write, 0.5));
  const on = Math.max(during(t, b4("bridge", "middle"), cue("bridge").end), during(t, b4("tells", "table"), cue("tells").end), end ? during(t, b4("rule", "middle"), again) : 0);
  const rows = LINKS.map(([s, g], i) => [go(t, from[i] + 0.6, 0.3), [S[s], T[g]], blue[i]]);
  const links = LINKS.map(([s, g], i) => hop(t, from[i], [LR, mid(Y, s)], [MX, mid(Y, i)], 1, blue[i]) + hop(t, from[i], [RX, mid(Y, g)], [MR, mid(Y, i)], 1, blue[i]));
  return group(o, grid(Y, MX, MW, "shipment_tag", ["shipment_id", "tag_id"], rows, { on, tall }), ...links);
}
function key(t, Y) {
  const o = 1 - go(t, C, 0.3), y = Y + TOP + HEAD + ROW * 3 + 28;
  if (o <= 0 || t < at("pk")) return "";
  const q = glide(t, at("pk"), 0.9), from = b4("twice", "same"), gy = y + 160;
  const c = t < cue("pk").end + 0.3 ? ACCENT : INK;
  const up = mix(gy, y + 16, glide(t, from + 0.5, 0.8));
  return group(o,
    line(MX, y, mix(MX, MR, q), y, { color: c, width: 7 }),
    group(go(t, b4("pk", "primary")), text(MX, y + 62, "primary key", { size: 48, weight: 600 })),
    group(go(t, from),
      rect(MX, gy, 530, ROW, { color: "none", width: 0 }),
      line(MX, gy, MR, gy, { dash: "4 12", width: 4, color: SOFT }), line(MX, gy + ROW, MR, gy + ROW, { dash: "4 12", width: 4, color: SOFT }),
      line(MX, gy, MX, gy + ROW, { dash: "4 12", width: 4, color: SOFT }), line(MR, gy, MR, gy + ROW, { dash: "4 12", width: 4, color: SOFT }),
      text(MX + 22, gy + 53, "s1", { size: 42, mono: true }), text(MX + 342, gy + 53, "t1", { size: 42, mono: true })),
    t < from + 0.5 ? "" : line(MR - 60, gy, MR - 60, up, TRAIL) + token(MR - 60, up),
    group(go(t, b4("twice", "cannot")), text(MR + 40, gy + 53, "already there", { size: 48, weight: 600 })));
}

// ---------- 3: Python ----------
function python(t, Y) {
  const end = t >= E, o = end ? go(t, E, 0.5) : 1 - go(t, D - 0.1, 0.3);
  const rel = b4("py", "relationship"), app = b4("app", "append"), com = b4("commit", "commit");
  if (t < rel || o <= 0) return "";
  const link = b4("tells", "tells"), go2 = end ? b4("rule", "append") + 0.2 : com + 0.6;
  const base = Y + TOP + HEAD + ROW * 4 + 8, q = glide(t, go2, 0.8);
  const old = !end && t > app - 0.3 ? mix(1, 0.4, go(t, app - 0.3)) : end ? 0.4 : 1;
  const marks1 = end ? [] : [[b4("py", "link_model"), cue("tells").end, 2]];
  const marks2 = end ? [[b4("rule", "append"), cue("rule").end + 9, 0]] : [[app, com, 0], [com, cue("commit").end, 1]];
  return group(o,
    group(go(t, rel) * old, code(t, LX, CODE, 860, ["tags: list[Tag] = Relationship(", "    back_populates=\"shipments\",", "    link_model=ShipmentTag,", ")"], marks1)),
    end ? "" : group(1 - go(t, app - 0.3, 0.3), grow(glide(t, link, 0.8), 700, CODE - 6, 700, Y + TOP + HEAD + ROW * 3 + 8, TRAIL)),
    group(end ? 1 : go(t, app), code(t, 960, CODE, 800, end ? ["shipment.tags.append(tag)", "await session.commit()"] : ["shipment.tags.append(tag)", "await session.commit()"], marks2)),
    t < go2 ? "" : line(1100, CODE - 6, 1100, mix(CODE - 6, base, q), TRAIL) + token(1100, mix(CODE - 6, base, q)));
}

// ---------- 4: 2cents ----------
function cents(t) {
  const o = part(t, D, E), Y = 190, X = 1310;
  if (o <= 0) return "";
  const h = b4("cents", "holiday"), f = b4("cents", "office"), u = b4("user", "user_id");
  const own = during(t, u, cue("user").end + 0.5);
  const rows = [[go(t, h), ["t1", "holiday"]], [go(t, f), ["t2", "office"]]];
  return group(o,
    group(go(t, D + 0.1), grid(Y, MX, [400, 190], "transaction_tag", ["transaction_id", "tag_id"], [[go(t, h + 0.7), ["p1", "t1"]], [go(t, f + 0.7), ["p2", "t2"]]])),
    group(go(t, b4("cents", "transactions")), grid(Y, LX, [90, 250], "transaction", ["id", "category"], [[1, ["p1", "travel"]], [1, ["p2", "food"]]])),
    group(go(t, b4("cents", "tags")), grid(Y, X, [110, 230], "tag", ["id", "name"], rows)),
    ...[h, f].map((s, i) => hop(t, s + 0.1, [LR, mid(Y, i)], [MX, mid(Y, i)], 1, during(t, s, cue("cents").end)) + hop(t, s + 0.1, [X, mid(Y, i)], [MX + 590, mid(Y, i)], 1, during(t, s, cue("cents").end))),
    group(go(t, u), rect(X + 340, Y + TOP, 220, HEAD + ROW * 2, { color: own > 0.5 ? ACCENT : INK, width: mix(3, 7, own) }),
      text(X + 362, Y + TOP + 50, "user_id", { size: 42, mono: true, color: own > 0.5 ? ACCENT : SOFT }),
      ...[0, 1].map((i) => group(go(t, u + 0.5 + i * 0.4), text(X + 362, mid(Y, i) + 15, "u1", { size: 42, mono: true, color: own > 0.5 ? ACCENT : INK })))));
}

window.scene = (t) => {
  const Y = place(t), o = t >= E ? go(t, E, 0.5) : 1 - go(t, D - 0.1, 0.3);
  const ship = at("need") - 0.3, tag = b4("need", "tags");
  const s1 = during(t, b4("need", "books"), cue("need").end), fr = during(t, b4("need", "fragile"), cue("many").end), ex = Math.max(during(t, b4("need", "express"), cue("need").end), during(t, b4("full", "second"), cue("full").end));
  return (o <= 0 ? "" : group(o,
    group(go(t, ship), grid(Y, LX, LW, "shipment", ["id", "content"], [[go(t, b4("need", "books")), ["s1", "books"], s1], [go(t, at("many")), ["s2", "shoes"]], [go(t, at("many") + 0.2), ["s3", "lamps"]]])),
    group(go(t, tag), grid(Y, RX, RW, "tag", ["id", "name"], [[go(t, b4("need", "fragile")), ["t1", "fragile"], fr], [go(t, b4("need", "express")), ["t2", "express"], ex]])),
    problem(t, Y), middle(t, Y), key(t, Y))) + python(t, Y) + cents(t);
};
