// Video 7: the life of one login token. scene(t) returns the picture at second t.
const CL = { x: 160, y: 40, w: 520, h: 150 }, AP = { x: 60, y: 370, w: 1080, h: 250 };
const RE = { x: 60, y: 730, w: 520, h: 185 }, PG = { x: 660, y: 730, w: 480, h: 185 };
const DOWN = 620, UP = 225, KX = 1250, KW = 630;
const P = { client: [DOWN, 115], app: [DOWN, 495], redis: [545, 822], pg: [695, 822], out: [UP, 385], back: [UP, 115] };
const max = Math.max;

// a dot that visits stops, with a trail behind it
function trip(t, stops, end) {
  const o = go(t, stops[0][0] - 0.1, 0.3) * (1 - go(t, end, 0.3));
  if (o <= 0) return "";
  const p = travel(t, stops), seen = stops.filter((s, k) => k + 1 < stops.length && t >= stops[k + 1][0]).map((s) => s[1]);
  const pts = [...(seen.length ? seen : [stops[0][1]]), p];
  let s = "";
  for (let k = 1; k < pts.length; k++) s += line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], TRAIL);
  return group(o, s, token(p[0], p[1]));
}
// a request goes down; its answer comes up on the other side
const down = (t, s, end) => trip(t, [[s - 0.4, P.client], [s, P.app]], end);
const up = (t, s, end) => trip(t, [[s - 0.3, P.out], [s, P.back]], end);
const label = (t, from, to, a, b) => group(during(t, from, to, 0.25),
  text(710, 258, a, { size: 42, mono: true, color: ACCENT }), text(710, 318, b, { size: 45, color: SOFT }));

const T = () => ({
  s1: at("stranger") - 0.1, s2: at("forgot") + 0.1, s3: word("forgot", "later") - 0.2,
  login: word("login", "login") - 0.4, made: word("login", "token") - 0.2, give: word("sign", "gives") - 0.2,
  bad: at("wrong") - 0.5, no: word("wrong", "401") - 0.4,
  call: word("carry", "every") - 0.3, ask: word("verify", "asks") - 0.1, free: at("load") - 0.1,
  pg: word("load", "loads"), pgBack: word("load", "call") - 0.7, ok: word("load", "goes") - 0.1,
  logout: word("block", "logout") - 0.4, write: word("block", "jti") - 0.1, wrote: word("block", "blocked") + 0.1,
  again: word("again", "comes") - 0.4, look: at("stop") - 0.1, found: word("stop", "list") - 0.2, no2: word("stop", "401") - 0.5,
  end: at("rule") - 0.2,
});

function boxes(t, k) {
  const r1 = word("rule", "user"), r2 = word("rule2", "app"), r3 = word("rule2", "remembers");
  const mid = (b, title, on, o, extra, extraY = 72) => group(o, rect(b.x, b.y, b.w, b.h, { color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }),
    text(b.x + b.w / 2, b.y + extraY, title, { size: 56, weight: 600, anchor: "middle" }), extra);
  const sub = (b, y, s, o = {}) => text(b.x + b.w / 2, b.y + y, s, { size: 45, color: SOFT, anchor: "middle", ...o });
  const clientOn = max(during(t, k.give, at("keep")), during(t, at("carry"), k.call), during(t, r1, cue("rule").end + 0.2));
  const appOn = max(during(t, k.s1 + 0.6, k.s1 + 1.8), during(t, k.s3 + 0.6, at("login") - 0.2), during(t, k.login + 0.8, k.give),
    during(t, word("secret", "only"), cue("secret").end + 0.2), during(t, at("verify"), k.ask), during(t, k.pgBack + 0.5, k.ok),
    during(t, k.again + 0.8, k.look), during(t, r2, r3 - 0.1));
  const redisOn = max(during(t, k.ask + 0.4, k.free), during(t, k.write + 0.4, cue("block").end + 0.2), during(t, k.look + 0.4, k.no2),
    during(t, at("fast"), word("fast", "not")), during(t, r3, cue("rule2").end + 0.1));
  const pgOn = during(t, k.pg + 0.4, k.pgBack);
  const pgO = go(t, word("load", "Postgres") - 0.5) * mix(1, 0.3, go(t, at("problem"))) ;
  const asks = max(during(t, word("stranger", "stranger") - 0.2, k.s2 + 0.3, 0.25), during(t, k.s3 + 0.5, at("login") - 0.1, 0.25));
  return mid(CL, "Client", clientOn, go(t, 0.2), swap(t, k.give + 0.7, sub(CL, 126, "a seller"), sub(CL, 126, "has the token"))) +
    group(go(t, 0.5), rect(AP.x, AP.y, AP.w, AP.h, { color: appOn > 0.5 ? ACCENT : INK, width: mix(3, 7, appOn) }),
      text(90, 445, "App", { size: 56, weight: 600 })) +
    group(asks, text(720, 512, "Who is this?", { size: 50, color: ACCENT })) +
    group(go(t, word("sign", "JWT_SECRET") - 0.2), text(90, 512, "has JWT_SECRET", { size: 45,
      color: during(t, word("sign", "JWT_SECRET") - 0.2, k.give) + during(t, word("secret", "JWT_SECRET"), cue("secret").end + 0.2) > 0.5 ? ACCENT : SOFT })) +
    mid(RE, "Redis", redisOn, go(t, word("verify", "Redis") - 0.3), sub(RE, 118, "blocked tokens") +
      group(go(t, k.write + 0.7), sub(RE, 168, "5ba703d4c9f7…", { size: 42, mono: true, color: redisOn > 0.5 ? ACCENT : INK })), 62) +
    mid(PG, "Postgres", pgOn, pgO, sub(PG, 140, "seller"), 82);
}

function checks(t, k) {
  const slot = (from, to, y, s, good = true) => group(during(t, from, to, 0.25),
    good ? tick(720, y, s) : text(720, y, s, { size: 50, weight: 600, color: ACCENT }));
  const e1 = at("problem") - 0.1, e2 = k.end;
  return slot(word("login", "password") - 0.1, k.give + 0.6, 512, "password") +
    slot(word("wrong", "match") - 0.1, at("secret") + 0.2, 512, "wrong signature", false) +
    slot(word("verify", "signature") - 0.1, e1, 440, "signature") + slot(word("verify", "date") - 0.1, e1, 508, "date") +
    slot(k.free + 0.4, e1, 576, "not blocked") +
    slot(word("again", "signature"), e2, 440, "signature") + slot(word("again", "date"), e2, 508, "date") +
    slot(k.found, e2, 576, "blocked", false) + slot(word("rule2", "signature") - 0.1, 9999, 508, "signature");
}

function ticket(t, k) {
  const born = go(t, k.made);
  const lit = (a, b) => during(t, a, b, 0.2) > 0.5 ? ACCENT : INK;
  const w = (s, n = 0) => word("inside", s, n);
  const row = (y, key, val, o, c) => group(o, text(KX + 30, y, key, { size: 42, mono: true, color: c }), val);
  const v = (y, s, c, o = {}) => text(KX + 280, y, s, { size: 42, mono: true, color: c, ...o });
  const fake = during(t, word("change", "another") - 0.1, at("carry") - 0.3, 0.25), bad = during(t, word("wrong", "match") - 0.4, at("carry") - 0.3, 0.25);
  const cu = lit(w("name") - 0.1, w("Then")), ce = lit(w("exp") - 0.1, w("And")) === ACCENT ? ACCENT : lit(word("problem", "valid"), cue("problem").end);
  const ci = lit(w("id") - 0.1, w("Then"));
  const cj = lit(w("jti") - 0.1, cue("inside").end + 0.2) === ACCENT || lit(k.write, cue("block").end) === ACCENT || lit(k.look, k.no2) === ACCENT ? ACCENT : INK;
  const cs = lit(word("sign", "signs"), at("keep"));
  const join = go(t, k.give + 0.7);
  return grow(join, CL.x + CL.w + 8, 115, KX - 8, 115, { dash: "4 12", width: 4, color: SOFT }) +
    group(born, rect(KX, 40, KW, 520, { color: INK }),
      text(KX + 30, 108, "Token", { size: 50, weight: 600 }), text(KX + 30, 168, "made at login", { size: 45, color: SOFT }),
      line(KX, 200, KX + KW, 200, { color: RULE, width: 3 }), line(KX, 470, KX + KW, 470, { color: RULE, width: 3 })) +
    row(260, "user.name", v(260, '"A"', cu), go(t, w("name") - 0.2), cu) +
    row(320, "user.id", group(1 - fake, v(320, "d7167c41-05c…", ci)) + group(fake, v(320, "a90be2f7-31d…", ACCENT)), go(t, w("id") - 0.2), fake > 0.5 ? ACCENT : ci) +
    row(380, "exp", v(380, "1798780723", ce), go(t, w("exp") - 0.2), ce) +
    row(440, "jti", v(440, "5ba703d4c9f7…", cj), go(t, w("jti") - 0.2), cj) +
    row(532, "signature", group(1 - bad, v(532, "Qk9x2LrT7vWc…", cs)) + group(bad, text(KX + 280, 532, "does not match", { size: 45, weight: 600, color: ACCENT })),
      go(t, word("sign", "signs") - 0.1), bad > 0.5 ? ACCENT : cs);
}

function notes(t, k) {
  const n = (from, to, title, lines) => group(during(t, from, to, 0.3), note(KX, 680, title, lines, { on: 0 }));
  return n(word("read", "signed") - 0.1, at("change") - 0.1, "Signed, not hidden", ["anybody can read it"]) +
    n(word("secret", "only") - 0.2, at("carry") - 0.2, "Only the app can sign", ["it has the secret"]) +
    n(word("problem", "valid") - 0.2, at("again") - 0.3, "Valid for one day", ["you cannot take it back"]) +
    n(word("fast", "memory") - 0.3, k.end, "The list is in memory", ["every call asks this list"]);
}

window.scene = (t) => {
  const k = T();
  const e1 = k.pgBack + 0.9;
  return boxes(t, k) + ticket(t, k) + notes(t, k) + checks(t, k) +
    down(t, k.s1, k.s2 - 0.3) + down(t, k.s2, k.s3 - 0.5) + down(t, k.s3, at("login") - 0.4) +
    down(t, k.login, k.give - 0.2) + label(t, k.login, k.give - 0.3, "POST /seller/login", "email and password") +
    up(t, k.give, at("keep") + 0.4) + label(t, k.give, at("inside") - 0.2, "200 OK", "access_token") +
    down(t, k.bad, k.no - 0.1) + label(t, k.bad, k.no - 0.1, "POST /shipment/", "with a changed token") +
    up(t, k.no, at("secret") - 0.1) + label(t, k.no + 0.2, at("secret") + 0.4, "401", "Invalid access token") +
    trip(t, [[k.call - 0.4, P.client], [k.call, P.app], [k.ask, P.redis], [k.free, P.app], [k.pg, P.pg], [k.pgBack, P.app]], e1) +
    label(t, k.call, e1, "POST /shipment/", "with the token") +
    trip(t, [[k.logout - 0.4, P.client], [k.logout, P.app], [k.write, P.redis]], cue("block").end + 0.4) +
    label(t, k.logout, cue("block").end + 0.4, "POST /seller/logout", "with the token") +
    trip(t, [[k.again - 0.4, P.client], [k.again, P.app], [k.look, P.redis], [k.found, P.app]], k.no2) +
    label(t, k.again, k.no2, "POST /shipment/", "with the same token") +
    up(t, k.no2, at("fast")) + label(t, k.no2 + 0.2, at("fast"), "401", "Invalid access token");
};
