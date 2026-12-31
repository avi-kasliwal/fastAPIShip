// A block that is on the stage from one second to another.
const stage = (t, from, to, ...parts) => group(Math.min(go(t, from), 1 - go(t, to, 0.4)), ...parts);
const show = (t, s, ...parts) => group(go(t, s - 0.1), ...parts);

// 1. dbt checks data, pytest checks code
const compare = (t) => {
  const row = (y, a, b, sa, sb) =>
    show(t, sa, box(140, y, 500, 190, a[0], a[1], { on: during(t, sa, sa + 1.2) })) +
    show(t, sb, line(640, y + 95, 1280, y + 95), box(1280, y, 500, 190, b[0], b[1], { on: during(t, sb, sb + 1.2) }));
  const mid = 960, q1 = word("unique", "every"), q2 = word("ask", "send"), q3 = word("ask", "get");
  const d1 = travel(t, [[0, 640], [q1, 1280], [cue("unique").end - 0.3, 640]]);
  const d2 = travel(t, [[0, 640], [q2, 1280], [q3, 640]]);
  return row(170, ["dbt test", "asks a question"], ["Your data", "tables and columns"], word("dbt", "dbt"), word("dbt", "data")) +
    show(t, q1, text(mid, 225, "is every id unique?", { size: 48, anchor: "middle" }), token(d1, 265)) +
    row(560, ["pytest test", "sends a request"], ["Your code", "the FastAPI app"], word("py", "pytest"), word("py", "code")) +
    show(t, q2, text(mid, 615, "if I send this", { size: 48, anchor: "middle" }), token(d2, 655)) +
    show(t, q3, text(mid, 730, "do I get that?", { size: 48, anchor: "middle" }));
};

// 2. the test itself
const testCode = (t) => {
  const s = word("one", "test"), k = word("nologin", "token"), e = word("expect", "log");
  return show(t, s, text(240, 280, "test_strangers_cannot_delete", { size: 50, mono: true, weight: 600 }),
    code(t, 240, 330, 960, [
      "reply = await client.delete(",
      '    "/shipment/",',
      '    params={"id": no_such_id})',
      "assert reply.status_code == 401",
    ], [[at("del"), cue("del").end, 0], [at("del"), cue("del").end, 1], [word("del", "shipment"), cue("nologin").end, 2], [at("expect"), cue("expect").end, 3]])) +
    show(t, k, line(1230, 504, 1330, 504, { dash: "4 12", width: 4, color: SOFT }), text(1360, 521, "no login token", { size: 52, weight: 600 })) +
    show(t, e, line(1230, 564, 1330, 564, { dash: "4 12", width: 4, color: SOFT }), text(1360, 581, "log in first", { size: 52, weight: 600 }));
};

// 3. the fixture on the left, the app on the right
const FX = 60, FW = 540, FY = [130, 400, 670], FH = 190;
const CX = 1260, CW = 610, TY = 20, AY = 370, DY = 740, H = 150;
const DOWN = CX + CW - 34, UP = CX + 34, RX = 680, RW = 460, ELBOW = RX + RW / 2;
const SWAP = word("instead", "get_test_session"), GONE = word("clean", "swap");
const fixture = (t) => {
  const seen = [word("shape", "Set"), word("shape", "yield"), word("shape", "clean")];
  const on = [
    Math.max(during(t, seen[0], seen[1]), during(t, at("tables"), cue("tables").end), during(t, at("swap"), cue("instead").end)),
    Math.max(during(t, seen[1], seen[2]), during(t, at("run"), cue("fail").end)),
    Math.max(during(t, seen[2], cue("shape").end + 0.2), during(t, word("clean", "cleans"), cue("clean").end)),
  ];
  const rows = [["Set up", "before the tests"], ["yield", "the tests run"], ["Clean up", "after the last test"]];
  return show(t, word("fix", "fixture"), text(FX, 88, "Fixture", { size: 58, weight: 600 })) +
    rows.map((r, i) => show(t, seen[i],
      i ? arrow(FX + FW / 2, FY[i - 1] + FH, FX + FW / 2, FY[i]) : "",
      box(FX, FY[i], FW, FH, r[0], r[1], { on: on[i] }))).join("");
};

const S = { size: 45, mono: true, anchor: "middle" };
const path = (t) => {
  // the request on its way down, then the answer on its way up
  const go1 = word("run", "sends"), go2 = word("pass", "nothing"), go3 = word("pass", "database") - 0.5;
  const back = word("back", "answer") - 0.9, up = back + 0.95;
  const y = travel(t, [[0, TY + 75], [go1, 268], [go2, AY + 75], [go3, DY + 75]]);
  const z = travel(t, [[0, DY + 75], [back, AY + 75], [up, TY + 75]]);
  const fade = 1 - 0.75 * go(t, at("clean"));
  return group(go(t, go1 - 0.4) * fade * (1 - 0.7 * go(t, back)), line(DOWN, TY + 75, DOWN, y, TRAIL), token(DOWN, y)) +
    group(go(t, back - 0.2, 0.3) * fade, line(UP, DY + 75, UP, z, TRAIL), token(UP, z));
};
const system = (t) => {
  const tdb = word("tables", "test"), app = word("app", "app"), gs = word("app", "get_session"), real = word("app", "real");
  const test = word("run", "test"), gate = word("gate", "login"), miss = word("why", "missing");
  const swapped = go(t, SWAP) * (1 - go(t, GONE));
  const quiet = 1 - 0.7 * go(t, at("six"));
  const busy = (a, b) => during(t, a, b);
  const q = go(t, gs, 0.8);
  const elbow = (o) => line(CX, AY + 75, ELBOW, AY + 75, o) + arrow(ELBOW, AY + 75, ELBOW, DY, o);
  return group(1 - 0.7 * go(t, at("rule")), show(t, tdb, box(CX, DY, CW, H, "Test database", "empty tables", { on: Math.max(busy(tdb, cue("tables").end), busy(word("pass", "database"), word("back", "answer"))) }))) +
    show(t, app, box(CX, AY, CW, H, "App", "delete endpoint", { on: Math.max(busy(app, gs), busy(word("pass", "app"), word("pass", "database")), busy(word("why", "app"), word("why", "missing"))) })) +
    group(quiet,
      group(q * (1 - swapped), elbow({})),
      group(swapped * 0.6, elbow({ dash: "4 12", color: SOFT })),
      group(q * (1 - 0.65 * swapped), text((ELBOW + CX) / 2 + 10, AY + 45, "get_session", S)),
      show(t, real, group(1 - 0.65 * swapped, box(RX, DY, RW, H, "Real database", "your shipments", { on: busy(real, cue("app").end + 0.3) })))) +
    group(swapped, arrow(CX + CW / 2, AY + H, CX + CW / 2, AY + H + 52), text(CX + CW / 2, 680, "get_test_session", { ...S, color: during(t, SWAP, cue("same").end) > 0.5 ? ACCENT : INK })) +
    group(go(t, word("swap", "dependency_overrides") - 0.1) * (1 - go(t, GONE)), text(CX + CW / 2, 622, "dependency_overrides", { ...S, size: 42, color: SOFT })) +
    show(t, test, box(CX, TY, CW, H, "Test", "no login token sent", { on: Math.max(busy(test, gate), busy(word("back", "404"), cue("fail").end)) })) +
    show(t, gate,
      line(CX, 268, CX + CW, 268, { dash: "4 12", width: 4, color: during(t, miss - 0.2, cue("why").end + 0.5) > 0.5 ? ACCENT : SOFT }),
      text(CX - 24, 283, "login check", { size: 48, weight: 600, anchor: "end" })) +
    show(t, miss, text(CX - 24, 341, "missing", { size: 45, color: SOFT, anchor: "end" })) +
    show(t, word("back", "404"), text(CX - 24, 160, "got 404", { size: 50, weight: 600, anchor: "end" })) +
    show(t, word("fail", "expected"), text(CX - 24, 92, "expected 401", { size: 50, color: SOFT, anchor: "end" }));
};

// 4. the six results take the place of the fixture
const results = (t) => {
  const five = word("six", "Five"), failed = word("six", "failed"), W = 160, G = 30;
  const cell = (i) => {
    const x = FX + (i % 3) * (W + G), y = 210 + Math.floor(i / 3) * (W + G), last = i === 5;
    const born = word("six", "Six") + i * 0.35, done = last ? failed : five + i * 0.12;
    const k = go(t, done, 0.4);
    return group(go(t, born), rect(x, y, W, W, last && k > 0.5 ? { dash: "4 12", color: ACCENT, width: 7 } : { color: k > 0.5 ? INK : RULE })) +
      group(k, last ? text(x + W / 2, y + 97, "404", { size: 50, weight: 600, anchor: "middle", color: ACCENT })
        : line(x + 48, y + 84, x + 70, y + 108, { width: 7 }) + line(x + 70, y + 108, x + 114, y + 54, { width: 7 }));
  };
  return show(t, word("six", "tests"), text(FX, 160, "Six tests", { size: 58, weight: 600 })) +
    [0, 1, 2, 3, 4, 5].map(cell).join("") +
    show(t, five, text(FX, 640, "5 passed", { size: 52 })) +
    show(t, failed, text(FX + FW, 640, "1 failed", { size: 52, weight: 600, anchor: "end" }));
};

window.scene = (t) => {
  const b = cue("ask").end + 0.5, c = cue("expect").end + 0.5, s = at("six") - 0.2;
  // in the closing picture the request and its answer run once more, past the missing check
  const r = word("rule", "sends"), back = word("rule", "answer") - 0.4;
  const y = travel(t, [[0, TY + 75], [r, 268], [r + 0.8, AY + 75]]);
  const z = travel(t, [[0, AY + 75], [back, TY + 75]]);
  return stage(t, -1, b, compare(t)) +
    stage(t, b + 0.2, c, testCode(t)) +
    stage(t, c + 0.2, s, fixture(t)) +
    group(go(t, c + 0.2), system(t), group(1 - go(t, at("rule")), path(t))) +
    group(go(t, r - 0.4), line(DOWN, TY + 75, DOWN, y, TRAIL), token(DOWN, y)) +
    group(go(t, back - 0.2, 0.3), line(UP, AY + 75, UP, z, TRAIL), token(UP, z)) +
    group(go(t, s + 0.2), results(t));
};
