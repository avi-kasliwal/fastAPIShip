// Part 1: the reset link travels between the seller, the app and the mailbox.
const S = 506, A = 1414, TOP = 190, LOW = 790;
const tAsk = word("ask", "types"), tMail = word("ask", "sends"), tClick = word("click", "clicks") - 0.2;
const tPage = word("click", "answer"), tSend = word("send", "sends") - 0.2;
const hops = [
  [tAsk, S, TOP, A, TOP], [tMail, A, TOP, A, LOW], [tMail + 0.8, A, LOW, S, LOW],
  [tClick, S, LOW, S, TOP], [tClick + 0.8, S, TOP, A, TOP],
  [tPage + 0.5, A, TOP, S, TOP], [tSend, S, TOP, A, TOP],
];
const place1 = [[0, [S, TOP]], ...hops.map(([s, , , x, y]) => [s, [x, y]])];
const label = (t, from, to, s) => group(during(t, from, to), text(960, 150, s, { size: 50, anchor: "middle" }));
const tCard = word("token", "token") - 0.1, tBad = word("change", "id") - 0.1, tFit = word("check", "matches") - 0.1;
const tNo = word("change", "match") - 0.2;

function reset(t) {
  const [x, y] = travel(t, place1);
  const trails = hops.map(([s, x1, y1, x2, y2], i) => {
    const last = i === 1 ? s + 4 : i === 3 ? s + 2.4 : s + 3.2;
    return group(during(t, s - 0.01, last, 0.3), grow(glide(t, s, 0.8), x1, y1, x2, y2, TRAIL));
  }).join("");
  const appOn = during(t, tAsk + 0.7, tMail + 0.4) + during(t, word("know", "app"), cue("know").end) + during(t, at("check"), cue("check").end);
  const app = (sub) => box(1380, 110, 480, 160, "App", sub, { on: clamp(appOn) });
  const good = [["id: 3f2a…", word("inside", "id") - 0.1], ["signature: 9c41…", word("inside", "signature") - 0.1]];
  const heads = [[0, "Token in the link", "small and signed"], [word("read", "read") - 0.1, "Token in the link", "anybody can read it"],
    [tFit, "Token in the link", "signature matches"]];
  const cards = t < at("click") - 0.3
    ? swap(t, tBad, card(t, 640, 340, 640, heads, good),
        card(t, 640, 340, 640, [[0, "Changed token", "somebody wrote another id"], [tNo, "Changed token", "signature does not match"]],
          [["id: 77b0…", 0], ["signature: 9c41…", 0]]))
    : swap(t, at("click") - 0.2, card(t, 640, 340, 640, [[0, "Changed token", "signature does not match"]], [["id: 77b0…", 0], ["signature: 9c41…", 0]]),
        card(t, 640, 340, 640, heads, good));
  return trails +
    group(go(t, word("forgot", "seller") - 0.1), box(60, 110, 480, 160, "Seller", "in the browser", { on: during(t, at("click"), tClick + 1.2) })) +
    group(go(t, word("forgot", "app") - 0.1), swap(t, word("check", "saves") - 0.1, app("keeps only a hash"), app("keeps a new hash"))) +
    group(go(t, word("ask", "mailbox") - 0.1), box(60, 710, 480, 160, "Mailbox", "", { on: during(t, word("know", "somebody"), word("know", "app")) })) +
    group(go(t, word("owner", "owner") - 0.1), text(580, 860, "only the owner opens it", { size: 45, color: SOFT })) +
    group(go(t, tCard), cards) +
    label(t, word("ask", "email") - 0.1, tMail + 0.3, "email address") +
    label(t, word("know", "clicks") - 0.1, at("token"), "who clicks?") +
    label(t, tClick + 0.9, tPage + 0.4, "the link") +
    label(t, word("click", "page") - 0.1, tSend - 0.3, "web page with a form") +
    label(t, word("send", "password") - 0.1, at("weak"), "new password + token") +
    group(go(t, tAsk - 0.3), token(x, y));
}

// Part 2: one day, and the same link clicked three times.
const X1 = 170, X2 = 1770, share = [0.22, 0.52, 0.82], px = (q) => mix(X1, X2, q);
const c1 = [word("again", "once"), word("again", "again"), word("again", "again", 1)];
const c2 = [word("first", "works"), word("dead", "click"), word("dead", "stops")];
const tNew = word("first", "hash") - 0.1;
const run = (t, y, times, from) => {
  const p = travel(t, [[0, 0], ...times.map((s, i) => [s - 0.8, share[i]])]);
  return group(go(t, from), line(X1, y, px(p), y, TRAIL), token(px(p), y));
};
const mark = (t, y, i, s, good, when) => group(go(t, when),
  dot(px(share[i]), y, 13, good ? { fill: INK, color: INK, width: 3 } : { fill: "#fff", color: INK, width: 3 }),
  text(px(share[i]), y - 40, s, { size: 50, weight: 600, anchor: "middle", color: good ? INK : SOFT }));

function day(t) {
  const tLine = word("weak", "link"), dim = 1 - 0.7 * go(t, at("salt"));
  const top = text(X1, 90, "In the course", { size: 50, weight: 600 }) +
    timeline(t, X1, X2, 240, tLine, word("weak", "day"), [[0, "email sent"], [1, "one day"]]) +
    c1.map((s, i) => mark(t, 240, i, "works", true, s - 0.1)).join("") + run(t, 240, c1, tLine);
  const xs = X1 + wide("Salt", { size: 50, weight: 600 }) + 40, code1 = "password-reset";
  const xh = xs + wide(code1, { size: 45, mono: true }) + 30, m = px(share[0]);
  const saltRow = group(go(t, word("salt", "salt") - 0.1), text(X1, 460, "Salt", { size: 50, weight: 600 })) +
    group(go(t, word("salt", "reset") - 0.1), text(xs, 460, code1, { size: 45, mono: true })) +
    group(go(t, word("add", "hash") - 0.1), text(xh, 460, "+ current password hash", { size: 45, color: ACCENT }));
  const q = glide(t, tNew, 1);
  const hashRow = group(go(t, word("add", "current")),
      rect(X1, 520, m - X1 - 8, 90, { color: RULE }), text((X1 + m) / 2, 581, "old hash", { size: 50, anchor: "middle" })) +
    group(go(t, tNew), rect(m + 8, 520, (X2 - m - 8) * q, 90, { color: ACCENT, width: 7 }), text((m + X2) / 2, 581, "new hash", { size: 50, anchor: "middle" }));
  const low = group(go(t, word("add", "password")), line(X1, 800, X2, 800, { color: RULE }), text(X1, 870, "the same link", { size: 45, color: SOFT })) +
    mark(t, 800, 0, "works", true, c2[0] - 0.1) +
    mark(t, 800, 1, "no match", false, word("dead", "match") - 0.1) +
    mark(t, 800, 2, "no match", false, c2[2] - 0.1) + run(t, 800, c2, word("add", "password"));
  return group(go(t, word("weak", "course") - 0.1) * dim, top) + saltRow + hashRow + low;
}

// Part 3: three links, one check.
const Y = [80, 365, 650], H = 200;
const links = [["Email confirmation", "seller's id", "email is confirmed"], ["Password reset", "seller's id", "new password"], ["Review", "shipment's id", "1 to 5 stars"]];
const tBorn = [word("signup", "confirms") - 0.1, word("same", "trick") - 0.1, word("review", "review") - 0.1];
const tCheck = word("one", "check"), tEnd = word("rule", "proof") - 1;
function three(t) {
  const busy = tBorn.reduce((a, s) => a + during(t, s + 1, s + 2), during(t, tCheck, cue("one").end)) + during(t, tEnd + 0.4, tEnd + 1.4);
  return links.map(([name, id, result], i) => {
    const y = Y[i] + H / 2, s = tBorn[i];
    const x = travel(t, [[0, 650], [s + 0.6, 790], [s + 1.7, 1330]]);
    const x2 = travel(t, [[0, 650], [tCheck - 0.8, 790], [tEnd, 1330]]);
    const late = t > at("one") + 0.2, X = late ? x2 : x;
    return group(go(t, s), box(60, Y[i], 560, H, name, id, { on: during(t, s, s + 1.2) })) +
      group(go(t, s + 0.6), line(620, y, 756, y, { color: RULE }), line(1224, y, 1350, y, { color: RULE })) +
      group(go(t, s + 2), text(1380, y + 18, result, { size: 50, weight: 600 })) +
      group(go(t, s + 0.4) * (late ? go(t, at("one") + 0.2) : 1 - go(t, at("one") - 0.3)), line(620, y, X, y, TRAIL), token(X, y));
  }).join("") + group(go(t, at("same")), box(756, 80, 468, 770, "App", "checks the signature", { on: clamp(busy) }));
}

const cut1 = at("weak"), cut2 = at("same");
window.scene = (t) =>
  (t < cut1 + 0.4 ? group(1 - go(t, cut1 - 0.2), reset(t)) : "") +
  (t > cut1 - 0.1 && t < cut2 + 0.3 ? group(1 - go(t, cut2 - 0.3), day(t)) : "") +
  (t > cut2 - 0.2 ? three(t) : "");
