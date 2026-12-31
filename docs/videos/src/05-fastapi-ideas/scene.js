// Part 1: the password goes to the service, and must not go further or back.
const L = column([["Client", "sends the sign up"], ["Service", "knows the rules"], ["Postgres", "keeps the data"]], { top: 80, gap: 140 });
const problem = (t) => {
  const born = (i) => [word("ask", "seller"), word("need", "app"), word("save", "saved") - 0.4][i] - 0.1;
  const X = L.x + L.w - 34, XL = L.x + 34, s = word("ask", "password") - 0.1;
  const y = travel(t, [[0, L.mid(0)], [word("need", "app"), L.mid(1)]]);
  const no = word("save", "saved") - 0.2, back = word("back", "come") - 0.2, dash = { dash: "4 12", width: 4, color: SOFT };
  return L.draw(t, born, (i) => clamp(1 - Math.abs(y - L.mid(i)) / 120)) +
    group(go(t, s), line(X, L.mid(0), X, y, TRAIL), token(X, y), text(X + 70, y + 14, "password", { size: 46, mono: true, color: ACCENT })) +
    group(go(t, no), text(X + 70, L.y(2) - 55, "not saved", { size: 58, weight: 600 })) +
    group(go(t, back), grow(go(t, back, 0.8), XL, L.y(1), XL, L.y(0) + L.h, dash),
      text(L.x - 30, L.y(1) - 52, "not sent back", { size: 58, weight: 600, anchor: "end" }));
};

// Part 2: where each input comes from.
const inputs = (t) => {
  const rows = [
    ["the URL", "id: UUID", word("url", "id"), word("url", "URL")],
    ["the JSON body", "seller: SellerCreate", word("body", "model"), word("body", "JSON")],
    ["another function", "Depends(...)", word("dep", "Depends"), word("dep", "another")],
  ];
  const w1 = 560, x1 = 120, x2 = 1100, w2 = 680, h = 150, ours = at("ours");
  return group(during(t, at("types"), at("create") - 0.3),
    group(go(t, word("types", "find") - 0.1), text(x1, 130, "where the value is", { size: 45, color: SOFT })),
    group(go(t, word("types", "parameter") - 0.1), text(x2, 130, "your parameter", { size: 45, color: SOFT }))) +
    rows.map(([from, param, a, b], i) => {
      const y = 190 + i * 230, m = y + h / 2, q = glide(t, b + 0.3, 0.8);
      const on = during(t, a - 0.1, b + 1.6) + (i === 1 ? go(t, ours) : 0), dim = i === 1 ? 1 : 1 - 0.7 * go(t, ours);
      const edge = (k) => ({ color: k > 0.5 ? ACCENT : INK, width: 3 + 4 * clamp(k) });
      const again = i === 1 && t > ours ? glide(t, word("ours", "body") - 0.3, 0.8) : q;
      return group(dim,
        group(go(t, word("types", "parameter") + i * 0.5), rect(x2, y, w2, h, edge(on)), text(x2 + w2 / 2, m + 16, param, { size: 46, weight: 600, mono: true, anchor: "middle" })),
        group(go(t, b - 0.1), rect(x1, y, w1, h, edge(on)), text(x1 + w1 / 2, m + 19, from, { size: 56, weight: 600, anchor: "middle" })),
        group(go(t, b + 0.2, 0.3), line(x1 + w1, m, mix(x1 + w1, x2, q), m, { color: RULE, width: 5 }), token(mix(x1 + w1, x2, again), m)));
    }).join("");
};

// Part 3 to 6: three shapes, and a door on each side of the app.
const W = 430, A = 40, B = 745, C = 1450, Y = 240, D1 = 550, D2 = 1370;
const rowY = (i) => Y + 189 + i * 60;
const door = (t, s, x, label) => group(go(t, s - 0.1),
  text(x, Y - 40, label, { size: 50, weight: 600, anchor: "middle" }),
  line(x, Y, x, 780, { dash: "4 12", width: 5, color: INK }));
// One field that goes from xa to xb and leaves a line.
const run = (t, s, xa, xb, y, len = 0.8) => {
  const x = mix(xa, xb, glide(t, s, len)), hot = 1 - go(t, s + len + 1.2);
  return group(go(t, s - 0.2, 0.2), line(xa, y, x, y, { color: RULE, width: 5 }), group(hot, line(xa, y, x, y, TRAIL), token(x, y, 0.8)),
    group(1 - hot, dot(x, y, 8, { fill: SOFT, color: SOFT })));
};
const shapes = (t) => {
  const c = word("create", "SellerCreate"), s = word("table", "Seller"), r = word("model", "SellerRead");
  const bad = word("bad", "email"), stop = word("bad", "stops"), code = word("bad", "422");
  const n = word("same", "Name"), e = word("same", "email"), p = word("hash", "password"), h = word("hash", "password_hash");
  const id = word("extra", "id"), d = word("extra", "date"), good = at("good");
  const out = word("full", "returns"), go2 = word("pass", "Name"), go3 = word("pass", "email");
  const badY = 700, by = travel(t, [[0, 375], [stop - 0.3, D1 - 26]]);
  return group(go(t, c - 0.1), card(t, A, Y, W, [[c - 0.5, "SellerCreate", "the client sends"]],
      [["name", word("fields", "name")], ["email", word("fields", "email")], ["password", word("fields", "password")]])) +
    door(t, word("door", "door"), D1, "door in") +
    // the bad email stops at the door
    group(during(t, bad - 0.1, good), text(A, badY + 15, "not-an-email", { size: 44, mono: true, color: ACCENT }),
      line(375, badY, by, badY, TRAIL), token(by, badY),
      group(go(t, code - 0.1), text(D1 + 30, badY + 20, "422", { size: 58, weight: 600 }))) +
    group(go(t, s - 0.1), card(t, B, Y, W, [[s - 0.5, "Seller", "checks nothing"], [good + 0.3, "Seller", "Postgres keeps"]],
      [["name", n + 0.6], ["email", e + 0.6], ["password_hash", h], ["id", id], ["created_at", d]])) +
    run(t, n - 0.2, A + W, B, rowY(0)) + run(t, e - 0.2, A + W, B, rowY(1)) +
    run(t, p, A + W, B, rowY(2), Math.max(h - p, 0.8)) +
    group(go(t, word("hash", "bcrypt") - 0.1), text((D1 + B) / 2, rowY(2) + 62, "bcrypt", { size: 44, mono: true, anchor: "middle" })) +
    door(t, word("model", "endpoint"), D2, "door out") +
    group(go(t, word("model", "response_model") - 0.1), text(1880, 860, "response_model=SellerRead", { size: 44, mono: true, anchor: "end" })) +
    group(go(t, r - 0.1), card(t, C, Y, W, [[r - 0.5, "SellerRead", "the client gets"]], [["name", go2 + 0.6], ["email", go3 + 0.6]])) +
    // the full row comes to the door, and only two fields go on
    [0, 1, 2, 3, 4].map((i) => {
      const y = rowY(i), a = out + i * 0.12, stay = D2 - 26, pass = [go2, go3][i];
      const x = pass ? travel(t, [[0, B + W], [a, stay], [pass - 0.2, C]]) : travel(t, [[0, B + W], [a, stay]]);
      const gone = pass ? 0 : go(t, word("strip", "removes"));
      const rest = pass ? go(t, pass + 1.8) : gone;
      return group(go(t, a - 0.2, 0.2), line(B + W, y, x, y, { color: RULE, width: 5, dash: gone > 0.5 ? "4 12" : undefined }),
        group(1 - rest, line(B + W, y, x, y, TRAIL), token(x, y, 0.8)),
        group(rest, dot(x, y, 8, { fill: SOFT, color: SOFT })));
    }).join("") + again(t);
};
// The closing words: one field goes in, one goes out, and the hash stops again.
const again = (t) => {
  const go1 = (s, end, xa, xb, y) => {
    const x = mix(xa, xb, glide(t, s, 0.9));
    return group(during(t, s, end, 0.2), line(xa, y, x, y, TRAIL), token(x, y, 0.8));
  };
  const a = word("rule", "shape") - 0.2, b = word("rule", "direction"), c = word("rule", "What");
  return go1(a, a + 2, A + W, B, rowY(0)) + go1(b, b + 2, B + W, C, rowY(0)) + go1(c + 0.3, 1e4, B + W, D2 - 26, rowY(2));
};

window.scene = (t) =>
  group(1 - go(t, at("types") - 0.3), problem(t)) +
  group(1 - go(t, at("create") - 0.3), inputs(t)) + shapes(t);
