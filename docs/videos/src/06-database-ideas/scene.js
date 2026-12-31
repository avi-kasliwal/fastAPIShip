// Video 6: the session stands between your code and Postgres. scene(t) returns the picture at second t.
const ZX = 40, ZW = 1160;                                    // the three zones, top to bottom
const SERVICE = [14, 176], SESSION = [280, 260], PG = [630, 270];
const CH = 144, CX = [70, 600], CW = [480, 570], PATH = [450, 850];  // chips, and where the dot travels
const TOP = 30, MID = 376, LOW = 738;                         // top of the chips in each zone

const b4 = (id, w, nth = 0) => word(id, w, nth) - 0.1;
const say = (t, id) => during(t, at(id), cue(id).end);

function zone(t, [y, h], from, title, sub, on = 0) {
  return group(go(t, from),
    rect(ZX, y, ZW, h, { color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }),
    text(70, y + 66, title, { size: 56, weight: 600 }), sub);
}
// one piece of data. "loose" has a dashed border: not permanent
function chip(x, y, w, title, sub, { on = 0, loose = 0, mono = false, monoSub = false } = {}) {
  const c = on > 0.5 ? ACCENT : INK;
  return `<rect x="${x}" y="${y}" width="${w}" height="${CH}" rx="8" fill="#fff" stroke="${c}" stroke-width="3"${loose > 0.5 ? ' stroke-dasharray="4 12"' : ""}/>` +
    text(x + 26, y + 60, title, { size: mono ? 42 : 48, weight: 600, mono }) +
    (Array.isArray(sub) ? sub.join("") : text(x + 26, y + 116, sub, { size: monoSub ? 42 : 45, color: SOFT, mono: monoSub }));
}
const sub = (x, y, s, o = {}) => text(x + 26, y + 116, s, { size: 45, color: SOFT, ...o });
// one move between two chips: the dot goes, and the trail stays
function hop(t, from, x, y0, y1) {
  const y = mix(y0, y1, glide(t, from, 0.8));
  return group(go(t, from, 0.2), line(x, y0, x, y, TRAIL)) +
    group(go(t, from, 0.2) * (1 - go(t, from + 1.1, 0.3)), token(x, y));
}
const label = (x, y, s, o = {}) => text(x, y, s, { size: 48, weight: 600, mono: true, ...o });

// ---------- when each part of the story starts ----------
const B = () => at("two") - 0.3, C = () => at("risk") - 0.3, D = () => at("once") - 0.3, E = () => at("more") - 0.3, F = () => at("rule") - 0.3;
const part = (t, a, b) => go(t, a, 0.4) * (1 - go(t, b - 0.25, 0.3));

// ---------- the zones and the other people ----------
function zones(t) {
  const lead = (s, o) => group(o, text(330, SESSION[0] + 64, s, { size: 45, color: SOFT }));
  const staging = go(t, b4("stage", "staging")) * (1 - part(t, b4("two", "same") - 0.3, C()));
  const onS = Math.max(during(t, b4("ses", "session"), cue("stage").end), during(t, b4("two", "same"), cue("knows").end), during(t, b4("fill", "session"), b4("fill", "fills")),
    during(t, b4("why", "session"), cue("why").end), say(t, "risk"), say(t, "more"), during(t, b4("rule", "session"), word("rule", "commit") - 0.2));
  const onP = Math.max(during(t, b4("py", "Postgres"), cue("py").end), during(t, b4("flush", "Postgres"), word("flush", "other") - 0.2));
  const svc = (1 - part(t, B(), C())) * mix(1, 0.3, part(t, E(), F()));
  return group(svc, zone(t, SERVICE, b4("make", "service"), "Service", text(70, SERVICE[0] + 126, "your code", { size: 45, color: SOFT }), during(t, at("make"), cue("make").end))) +
    zone(t, SESSION, b4("ses", "session"), "Session", lead("a staging area", staging) + lead("shared by both", part(t, b4("two", "same"), C())), onS) +
    zone(t, PG, b4("py", "Postgres"), "Postgres", "", onP);
}

// what somebody outside this request can see. steps: [[second, words, visible?]]
function people(t) {
  const steps = [
    [b4("flush", "cannot"), "cannot see it yet", 0], [b4("commit", "can"), "can see it", 1],
    [B(), "", 0], [word("fill", "row") + 0.6, "", 0], [C(), "", 0], [b4("half", "half"), "can see half", 1],
    [D(), "", 0], [word("both", "saved") - 0.1, "can see both", 1], [F(), "can see it", 1],
  ];
  const now = steps.filter((s) => t >= s[0]).pop();
  const o = go(t, b4("flush", "people")) * (1 - 0.7 * part(t, B(), C())) * (1 - part(t, E(), F()));
  if (o <= 0) return "";
  const seen = now ? now[2] : 0, since = now ? now[0] : 0, q = seen ? glide(t, since, 0.6) : 0;
  return group(o,
    seen ? arrow(1200, 802, 1392, 802, {}) + group(1 - go(t, since + 0.7, 0.3), token(mix(1217, 1370, q), 802)) : line(1200, 802, 1392, 802, { dash: "4 12", width: 4, color: SOFT }),
    rect(1400, 733, 480, 138, { color: seen && t < since + 1.6 ? ACCENT : INK, width: seen && t < since + 1.6 ? 7 : 3 }),
    text(1640, now && now[1] ? 793 : 820, "Other people", { size: 56, weight: 600, anchor: "middle" }),
    now && now[1] ? group(go(t, since, 0.3), text(1640, 849, now[1], { size: 45, color: SOFT, anchor: "middle" })) : "");
}

// ---------- A: add, flush, commit (and again in the last picture) ----------
function partA(t) {
  const add = b4("add", "add"), fl = b4("flush", "flush"), sql = b4("flush", "goes"), co = b4("commit", "commit"), perm = b4("commit", "permanent");
  const last = go(t, F(), 0.4), o = Math.max(1 - go(t, B() - 0.25, 0.3), last);
  if (o <= 0) return "";
  const x = CX[1], w = CW[1];
  const again = last > 0 ? hop(t, b4("rule", "works"), PATH[1], TOP + CH, MID) + hop(t, b4("rule", "commit"), PATH[1], MID + CH, LOW) : "";
  const naming = (id, w) => during(t, b4(id, w), cue(id).end);
  return group(o,
    group(go(t, b4("make", "shipment")), chip(x, TOP, w, "Shipment", [group(go(t, b4("py", "Python")), sub(x, TOP, "a Python object"))], { on: during(t, b4("make", "shipment"), cue("make").end) })),
    hop(t, add + 0.1, PATH[1], TOP + CH, MID),
    group(go(t, add), label(890, 252, "add", { color: naming("add", "add") > 0.5 ? ACCENT : INK })),
    group(go(t, add + 0.8), chip(x, MID, w, "Shipment", [
      group(go(t, b4("add", "watches")) * (1 - go(t, sql + 0.6, 0.3)), sub(x, MID, "watched, not sent")),
      group(go(t, sql + 0.7, 0.3), sub(x, MID, "sent"))])),
    group(go(t, fl), label(380, 602, "flush", { color: Math.max(naming("flush", "flush"), naming("auto", "flush")) > 0.5 ? ACCENT : INK })),
    group(go(t, b4("auto", "SQLAlchemy")), text(545, 602, "done for you", { size: 45, color: SOFT })),
    hop(t, sql, PATH[1], MID + CH, LOW),
    group(go(t, sql + 0.8), chip(x, LOW, w, "Shipment row", [
      group(1 - go(t, perm - 0.2, 0.2), sub(x, LOW, "not permanent")), group(go(t, perm, 0.3), sub(x, LOW, "permanent"))], { loose: t < co + 0.7 ? 1 : 0, on: during(t, co + 0.7, cue("commit").end) })),
    group(go(t, co), label(890, 602, "commit", { color: Math.max(naming("commit", "commit"), during(t, b4("rule", "commit"), 1e6)) > 0.5 ? ACCENT : INK })),
    group(during(t, co, co + 1.3, 0.2), token(PATH[1], mix(MID + CH, LOW, glide(t, co, 0.8)))), again);
}

// ---------- B: two services, one session, and the column that fills itself ----------
function partB(t) {
  const o = part(t, B(), C());
  if (o <= 0) return "";
  const two = b4("two", "two"), both = b4("two", "services"), same = b4("two", "same");
  const put = b4("list", "puts"), inList = b4("list", "list"), never = b4("list", "deliver_partner_id"), fills = b4("fill", "fills"), write = b4("fill", "writes");
  const shared = during(t, b4("why", "shared") - 0.3, cue("why").end);
  const link = { color: Math.max(during(t, same, cue("two").end), shared) > 0.5 ? ACCENT : SOFT, width: 5 };
  const svc = (x, w, s, from) => group(go(t, from), rect(x, 22, w, 130, { color: shared > 0.5 ? ACCENT : INK, width: mix(3, 7, shared) }),
    text(x + w / 2, 101, s, { size: 42, weight: 600, mono: true, anchor: "middle" }));
  const seen = during(t, b4("fill", "sees"), fills), X2 = 530, W2 = 660;
  // the shipment with its foreign key column
  const column2 = (y, title, value, on) => chip(X2, y, W2, title, [
    text(X2 + 26, y + 116, "deliver_partner_id", { size: 42, mono: true, color: SOFT }), value], { on });
  const value = (y, s, o = {}) => text(X2 + W2 - 26, y + 116, s, { size: 42, anchor: "end", ...o });
  return group(o,
    svc(40, 460, "ShipmentService", two), svc(560, 640, "DeliveryPartnerService", both),
    grow(go(t, same), 270, 156, 270, 276, link), grow(go(t, same + 0.15), 880, 156, 880, 276, link),
    group(go(t, put - 0.4), code(t, 1290, 14, 590, ["partner.shipments", "  .append(shipment)"], [[put - 0.3, cue("list").end, 0], [put - 0.3, cue("list").end, 1]])),
    group(go(t, b4("knows", "partner")), chip(60, MID, 445, "DeliveryPartner", [
      group(1 - go(t, inList - 0.2, 0.2), sub(60, MID, "its shipments")),
      group(go(t, inList, 0.3), sub(60, MID, "its shipments + 1"))], { on: Math.max(during(t, b4("knows", "partner"), cue("knows").end), during(t, inList, inList + 1), seen) })),
    group(go(t, put), column2(MID, "Shipment", group(go(t, never), swap(t, fills, value(MID, "not set"), value(MID, "filled in", { color: ACCENT, weight: 600 }))),
      Math.max(during(t, never, cue("list").end), during(t, fills, write)))),
    hop(t, write, PATH[1], MID + CH, LOW),
    group(go(t, write + 0.8), column2(LOW, "Shipment row", value(LOW, "filled in", { color: ACCENT, weight: 600 }), 0)));
}

// ---------- C and D: two commits, or one ----------
const calls = (t, x, rows) => rows.map(([s, y, from, on]) =>
  group(go(t, from), text(x, y, s, { size: 42, mono: true, weight: on > 0.5 ? 700 : 400, color: on > 0.5 ? ACCENT : INK }))).join("");
const account = (i, y, sub, o) => chip(CX[i], y, 480, i ? "Account B" : "Account A", sub, o);

function partC(t) {
  const o = part(t, C(), D());
  if (o <= 0) return "";
  const fn = b4("each", "_create"), second = b4("each", "two"), tr = b4("each", "transactions");
  const acc = b4("money", "accounts"), first = b4("money", "first"), saved = b4("money", "saved"), then = b4("money", "Then"), fails = b4("money", "fails");
  const y = mix(MID + CH, 600, glide(t, then + 0.2, 0.7));
  return group(o,
    calls(t, 480, [["_create(account_a)", 84, fn, Math.max(during(t, fn, second), during(t, first, then))], ["_create(account_b)", 150, second, Math.max(during(t, second, cue("each").end), during(t, then, cue("money").end))]]),
    group(go(t, tr), text(1280, 128, "two transactions", { size: 58, weight: 600 })),
    group(go(t, acc), account(0, MID, "minus 50")), group(go(t, acc + 0.25), account(1, MID, "plus 50")),
    hop(t, saved - 0.8, PATH[0], MID + CH, LOW),
    group(go(t, first), label(490, 602, "commit")),
    group(go(t, saved), account(0, LOW, "saved", { on: Math.max(during(t, saved, saved + 1), say(t, "half")) })),
    group(go(t, then + 0.2, 0.2), line(PATH[1], MID + CH, PATH[1], y, TRAIL), group(1 - go(t, fails + 0.3), token(PATH[1], y))),
    group(go(t, fails), line(PATH[1], 640, PATH[1], LOW - 6, { dash: "4 12", width: 4, color: SOFT }), text(890, 602, "failed", { size: 48, weight: 600 }),
      account(1, LOW, "missing", { loose: 1 })));
}
function partD(t) {
  const o = part(t, D(), E());
  if (o <= 0) return "";
  const a = b4("once", "add"), c = b4("once", "commit"), k = b4("once", "once"), both = b4("both", "both");
  const go2 = Math.max(k + 0.2, both - 0.7);
  return group(o,
    calls(t, 480, [["add(account_a)", 66, a, during(t, a, c)], ["add(account_b)", 118, a + 0.3, during(t, a, c)], ["commit()", 170, c, during(t, c, cue("both").end)]]),
    group(go(t, k), text(1280, 128, "one transaction", { size: 58, weight: 600 })),
    group(go(t, a + 0.1), account(0, MID, "minus 50")), group(go(t, a + 0.4), account(1, MID, "plus 50")),
    group(go(t, c), label(650, 602, "commit", { anchor: "middle" })),
    hop(t, go2, PATH[0], MID + CH, LOW), hop(t, go2, PATH[1], MID + CH, LOW),
    group(go(t, go2 + 0.8, 0.3), account(0, LOW, "saved", { on: during(t, go2 + 0.8, go2 + 2) }), account(1, LOW, "saved", { on: during(t, go2 + 0.8, go2 + 2) })));
}

// ---------- E: one seller brings all shipments along ----------
function partE(t) {
  const o = part(t, E(), F());
  if (o <= 0) return "";
  const one = b4("load", "seller"), all = b4("load", "all"), lazy = b4("models", "models"), own = b4("own", "limit");
  const few = b4("few", "Creating"), who = b4("few", "seller"), seven = b4("few", "7"), five = b4("many", "5000"), big = b4("many", "142");
  // many rows, one after the other, on the way up
  let rows = "";
  for (let i = 0; i < 40; i++) {
    const p = (t - all - i * 0.07) / 0.8;
    if (p > 0 && p < 1) rows += dot(910 + (i * 5 % 8) * 32, mix(LOW, MID + CH, p), 9);
  }
  const scale = 410 / 142, run = (from, ms) => clamp((t - from) / (1.3 * ms / 142)); // both bars grow at the same speed
  const X = 1280;
  return group(o,
    group(go(t, E() + 0.3), chip(CX[0], LOW, CW[0], "seller", "table", { mono: true }), chip(CX[1], LOW, CW[1], "shipment", "table", { mono: true })),
    group(go(t, one, 0.2), line(PATH[0], LOW, PATH[0], mix(LOW, MID + CH, glide(t, one, 0.8)), TRAIL)),
    group(during(t, one, one + 1.1, 0.2), token(PATH[0], mix(LOW, MID + CH, glide(t, one, 0.8)))),
    group(go(t, one), chip(CX[0], MID, CW[0], "Seller", "one row", { on: during(t, one, all) })),
    rows,
    group(go(t, all), chip(CX[1], MID, CW[1], "all shipments", "of this seller", { on: during(t, all, cue("load").end + 0.6) })),
    group(go(t, lazy), text(485, 602, 'lazy="selectin"', { size: 42, mono: true, color: during(t, lazy, cue("models").end) > 0.5 ? ACCENT : INK })),
    group(go(t, few), text(X, 90, "Creating one shipment", { size: 54, weight: 600 })),
    group(go(t, who), text(X, 152, "seller and partner have", { size: 45, color: SOFT })),
    group(go(t, who + 0.3), text(X, 262, "almost no shipments", { size: 45 })),
    bar(X, 286, 7 * scale, run(seven, 7)), group(go(t, seven), text(X + 7 * scale + 24, 332, "7 ms", { size: 50, weight: 600 })),
    group(go(t, five), text(X, 442, "about 5,000 shipments", { size: 45 })),
    bar(X, 466, 410, run(big - 0.3, 142)), group(go(t, big), text(X + 434, 512, "142 ms", { size: 45, weight: 600 })),
    group(go(t, b4("own", "own")), text(X, 780, "your own query, with", { size: 45, color: SOFT })),
    group(go(t, own), text(X, 846, "a limit or a count", { size: 58, weight: 600 })));
}

window.scene = (t) => zones(t) + partA(t) + partB(t) + partC(t) + partD(t) + partE(t) + people(t);
