const H = 180, TOP = 250, LOW = 620, LANE = 525;
// name: x, y, w, function, what it gives
const N = {
  session: [40, TOP, 550, "get_session", "a session"],
  service: [677, TOP, 620, "get_shipment_service", "a ShipmentService"],
  end: [1385, TOP, 495, "submit_shipment", "POST /shipment/"],
  header: [40, LOW, 550, "oauth2_scheme_seller", "the token"],
  token: [677, LOW, 620, "get_seller_access_token", "the token's data"],
  seller: [1385, LOW, 495, "get_current_seller", "the Seller"],
};
const mx = (n) => N[n][0] + N[n][2] / 2, my = (n) => N[n][1] + H / 2, right = (n) => N[n][0] + N[n][2];
const E = {
  "session-service": [[right("session"), my("session")], [N.service[0], my("service")]],
  "service-end": [[right("service"), my("service")], [N.end[0], my("end")]],
  "header-token": [[right("header"), my("header")], [N.token[0], my("token")]],
  "token-seller": [[right("token"), my("token")], [N.seller[0], my("seller")]],
  "session-seller": [[mx("session"), TOP + H], [mx("session"), LANE], [1540, LANE], [1540, LOW]],
  "seller-end": [[1740, LOW], [1740, TOP + H]],
};

// a function of the graph: waiting is grey, running is blue, finished is black
const node = ([x, y, w, name, sub], { on = 0, done = 1, title } = {}) =>
  rect(x, y, w, H, { fill: "#fff", color: RULE, width: 3 }) +
  group(done, rect(x, y, w, H, { fill: "none", color: INK, width: 3 })) +
  group(on, rect(x, y, w, H, { fill: "none", color: ACCENT, width: 7 })) +
  (title || text(x + w / 2, y + 80, name, { size: 42, weight: 600, mono: true, anchor: "middle" })) +
  text(x + w / 2, y + 140, sub, { size: 45, color: SOFT, anchor: "middle" });

// the first q of a path, as lines, and the point where it ends
const walk = (pts, q) => {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = q * len.reduce((a, b) => a + b, 0), out = [], end = pts[0];
  for (let i = 0; i < len.length && left > 0; i++) {
    const s = Math.min(1, left / len[i]), a = pts[i], b = pts[i + 1];
    end = [mix(a[0], b[0], s), mix(a[1], b[1], s)];
    out.push([a, end]); left -= len[i];
  }
  return { out, end };
};
const edge = (pts, color) => {
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  return pts.slice(1, -1).map((p, i) => line(pts[i][0], pts[i][1], p[0], p[1], { color, width: 3 })).join("") +
    arrow(a[0], a[1], b[0], b[1], { color });
};

const A = { a: [300, 200, 560, "extract_orders", "a task"], b: [300, 540, 560, "extract_customers", "a task"], c: [1120, 370, 480, "daily_report", "the last task"] };

window.scene = (t) => {
  // 1. Airflow
  const toCode = at("code") - 0.5, toGraph = at("last") - 0.5;
  const runs = word("order", "Airflow");
  const pa = glide(t, runs + 0.5, 0.8), pb = glide(t, runs + 1.6, 0.8);
  const ea = [[860, 290], [1120, 430]], eb = [[860, 630], [1120, 490]];
  const sent = (pts, q, end) => {
    // the dot stops just before the box, so that it never covers a name
    const [c, d] = pts.slice(-2), far = Math.hypot(d[0] - c[0], d[1] - c[1]), s = 1 - 20 / far;
    const w = walk([...pts.slice(0, -1), [mix(c[0], d[0], s), mix(c[1], d[1], s)]], q);
    return group(q > 0 ? 1 - go(t, end) : 0, ...w.out.map(([a, b]) => line(a[0], a[1], b[0], b[1], TRAIL)), token(w.end[0], w.end[1]));
  };
  const airflow = group(go(t, at("dag")) * (1 - go(t, toCode, 0.4)),
    group(go(t, word("order", "needs") - 0.1), edge(ea, INK), edge(eb, INK)),
    group(go(t, word("dag", "before") - 0.1), node(A.a, { on: during(t, runs, runs + 0.5) }), node(A.b, { on: during(t, runs + 1.1, runs + 1.6) })),
    node(A.c, { on: Math.max(during(t, word("dag", "last"), word("dag", "before")), go(t, runs + 2.4)) }),
    sent(ea, pa, toCode), sent(eb, pb, toCode));

  // 2. the function that asks
  const service = word("needs", "service"), seller = word("needs", "seller"), dep = word("depends", "names") - 0.3;
  const asks = group(go(t, toCode + 0.3) * (1 - go(t, toGraph, 0.4)),
    code(t, 390, 60, 1140, ['@router.post("/")', "async def submit_shipment(", "    data: ShipmentCreate,", "    service: ServiceDep,", "    seller: SellerDep,", ") -> Shipment:", "    return await service.add(data, seller)"],
      [[word("code", "data") - 0.1, service - 0.1, 2], [service - 0.1, seller - 0.1, 3], [seller - 0.1, at("asks"), 4],
       [at("asks") + 0.1, word("asks", "only"), 3], [word("asks", "only"), dep, 4]]),
    group(go(t, dep),
      code(t, 40, 600, 930, ["ServiceDep = Annotated[", "    ShipmentService,", "    Depends(get_shipment_service),", "]"], [[word("depends", "Depends") - 0.1, toGraph, 2]]),
      code(t, 995, 600, 885, ["SellerDep = Annotated[", "    Seller,", "    Depends(get_current_seller),", "]"], [[word("depends", "Depends") - 0.1, toGraph, 2]])));

  // 3. the graph: found from right to left, then run from left to right
  const born = {
    end: word("last", "endpoint") - 0.1, service: word("service", "get_shipment_service") - 0.1, session: word("service", "session") - 0.1,
    seller: word("seller", "get_current_seller") - 0.1, token: word("seller", "token") - 0.1, header: word("header", "header") - 0.1,
  };
  const drawn = {
    "service-end": born.service, "session-service": born.session, "seller-end": born.seller, "token-seller": born.token,
    "session-seller": word("seller", "session") - 0.1, "header-token": born.header,
  };
  const ready = word("ready", "function") - 0.1;
  const start = { // second at which each function runs
    session: word("r1", "get_session") - 0.1, service: word("r2", "service") - 0.1, header: word("r3", "takes") - 0.1,
    token: word("r4", "checks") - 0.1, seller: word("once", "share") - 0.1, end: ready,
  };
  const stop = { session: at("r2"), service: at("r3"), header: at("r4") - 0.3, token: at("r5"), seller: at("ready") + 0.3, end: at("change") - 0.2 };
  const both = word("ready", "both") - 0.2, share = word("once", "again") + 0.5;
  const moves = { // when a result travels, how long, and when its blue line goes
    "session-service": [at("r2"), 0.8, at("r3")],
    "header-token": [at("r4") - 0.5, 0.8, at("r5")],
    "token-seller": [at("r5"), 0.8, both],
    "session-seller": [share, 2.2, both],
    "service-end": [both, 0.8, at("change")],
    "seller-end": [both, 0.8, at("change")],
  };
  const focus = {
    end: during(t, born.end, born.service), service: during(t, born.service, born.session), session: Math.max(during(t, born.session, at("seller")), during(t, word("seller", "session"), at("header"))),
    seller: during(t, born.seller, born.token), token: during(t, born.token, word("seller", "session")), header: during(t, born.header, at("run")),
  };
  const recipe = word("change", "partner") - 0.1, swapAt = word("test", "swap") - 0.1, back = at("rule") - 0.4;
  const inTest = go(t, swapAt) * (1 - go(t, back));
  const late = {
    service: during(t, recipe, at("test") - 0.2), session: Math.max(during(t, at("once"), share + 0.6), during(t, swapAt, back)),
  };
  const ORDER = ["session", "service", "header", "token", "seller", "end"];
  // at the end the whole order once more, box by box
  const again = (i) => i === 5 ? go(t, at("end") + 2.5) : during(t, at("end") + i * 0.5, at("end") + i * 0.5 + 0.5, 0.2);
  const calm = 1 - 0.7 * during(t, recipe, at("test") - 0.2);
  const calmEnd = 1 - 0.7 * during(t, recipe, at("notice"));
  const graph = group(go(t, toGraph + 0.2),
    ...Object.keys(E).map((k) => group(go(t, drawn[k]) * calm, edge(E[k], RULE), group(go(t, moves[k][0] + moves[k][1]), edge(E[k], INK)))),
    ...ORDER.map((k, i) => {
      const [x, y, w, name] = N[k];
      const title = k === "session" ? group(1 - inTest, text(x + w / 2, y + 80, name, { size: 42, weight: 600, mono: true, anchor: "middle" })) +
        group(inTest, text(x + w / 2, y + 80, "get_test_session", { size: 42, weight: 600, mono: true, color: ACCENT, anchor: "middle" })) : "";
      return group(go(t, born[k]) * (k === "service" ? 1 : k === "end" ? calmEnd : calm),
        node(N[k], { on: Math.max(focus[k], during(t, start[k], stop[k]), late[k] || 0, again(i)), done: go(t, start[k]), title }),
        group(go(t, start[k]), text(x + 4, y - 22, String(i + 1), { size: 50, weight: 600, color: ACCENT })));
    }),
    ...Object.keys(E).map((k) => sent(E[k], glide(t, moves[k][0], moves[k][1]), moves[k][2])),
    // the test session reaches both sides
    ...["session-service", "session-seller"].map((k) => sent(E[k], glide(t, swapAt + 0.8, 2), back)),
    group(during(t, recipe, at("test") - 0.2),
      text(mx("service"), 130, "+ DeliveryPartnerService", { size: 45, weight: 600, mono: true, color: ACCENT, anchor: "middle" }),
      line(mx("service"), 155, mx("service"), TOP - 8, { dash: "4 12", width: 4, color: SOFT })));

  return airflow + asks + graph;
};
