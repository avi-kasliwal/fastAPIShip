// Three pictures: (1) pieces leave main.py, (2) signup and login move up, (3) one reason, one place.
const BLOCK = { w: 620, h: 100 };

// one piece of code; it can move, so it takes its place as [x, y]
const piece = (x, y, name, right, on, o = {}) => {
  const w = o.w || BLOCK.w;
  return rect(x, y, w, BLOCK.h, { fill: "#fff", color: on > 0.5 ? ACCENT : INK, width: on > 0.5 ? 7 : 3, r: 8 }) +
    text(x + 28, y + 66, name, { size: 50, weight: 600 }) + (right || "");
};
const side = (x, y, s, q, o = {}) => group(q, text(x + (o.w || BLOCK.w) - 28, y + 65, s, { size: 45, color: o.color || SOFT, anchor: "end" }));
const sheet = (x, y, w, h, title, sub = "") =>
  rect(x, y, w, h, { fill: "#fff", color: INK, width: 3, r: 8 }) + (title ? text(x + 30, y + 66, title, { size: 50, weight: 600, mono: true }) : "") + sub;

// The same border in short pieces, used while a block slides over it: the draft check
// only knows that an edge is hidden when the block covers that whole edge.
const PART = 24;
const cut = (x1, y1, x2, y2) => {
  const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / PART), px = (i) => mix(x1, x2, i / n), py = (i) => mix(y1, y2, i / n);
  return Array.from({ length: n }, (_, i) => line(px(i), py(i), px(i + 1), py(i + 1), { color: INK, width: 3 })).join("");
};
const open_ = (x, y, w, h, title) => cut(x, y, x + w, y) + cut(x + w, y, x + w, y + h) + cut(x, y + h, x + w, y + h) + cut(x, y, x, y + h) +
  text(x + 30, y + 66, title, { size: 50, weight: 600, mono: true });

/* ---- 0. the folders of today ---- */
const TREE = ["main.py", "api/routers/", "api/schemas/", "api/services/", "api/dependencies.py", "database/models.py", "migrations/"];
const folders = (t) => {
  const from = at("today") + 0.1, gone = at("one") - 0.5;
  return TREE.map((s, i) => {
    // on "one by one" they light up in turn
    const lit = word("nobody", "come") + i * 0.42;
    const on = during(t, lit, lit + 0.45, 0.15);
    const y = 130 + i * 110;
    return group(go(t, from + i * 0.28) * (1 - go(t, gone, 0.4)),
      line(700, y - 72, 700, y + 22, { color: on > 0.5 ? ACCENT : RULE, width: on > 0.5 ? 7 : 3 }),
      text(740, y, s, { size: 56, weight: 600, mono: true, color: on > 0.5 ? ACCENT : INK }));
  }).join("");
};

/* ---- 1. main.py gets smaller ---- */
const M = { x: 70, y: 80, w: 700 };
const slot = (i) => M.y + 110 + i * 124;                       // places inside main.py
const T = { x: 1150, w: 700, h: 236, y: (i) => 80 + i * 276 }; // router, service, database
const first = (t) => {
  const show = go(t, at("one") - 0.1) * (1 - go(t, at("login") - 0.5, 0.4));
  if (show <= 0) return "";
  const tStore = word("store", "moved"), tHttp = word("layers", "moved", 0), tRules = word("layers", "moved", 1);
  const start = at("held");
  const born = [word("one", "everything") - 0.1, word("held", "HTTP") - 0.1, word("held", "rules") - 0.1, word("held", "data") - 0.1];
  const add = word("memory", "add"), restart = word("memory", "restart"), lost = word("memory", "gone");

  // height of main.py follows what is still inside
  const h = 110 + 4 * 124 + 6 - 124 * (go(t, tStore + 0.3, 0.8) + go(t, tHttp + 0.3, 0.8) + go(t, tRules + 0.3, 0.8));
  const move = (i, target, when) => { const q = glide(t, when, 0.9); return [mix(M.x + 40, T.x + 40, q), mix(slot(i), T.y(target) + 110, q)]; };
  const http = move(1, 0, tHttp), rules = move(2, 1, tRules), data = move(3, 2, tStore);
  const X = M.x + 40;
  const mixOn = during(t, word("mixed", "HTTP"), at("layers"));
  const onHttp = Math.max(during(t, born[1], born[2]), mixOn, during(t, tHttp - 0.2, tHttp + 1.4));
  const onRules = Math.max(during(t, born[2], born[3]), during(t, word("mixed", "rules"), at("layers")), during(t, tRules - 0.2, tRules + 1.4));
  const onData = Math.max(during(t, born[3], born[3] + 1.2), during(t, add, at("store")), during(t, tStore - 0.2, tStore + 1.4));

  const lines = group(go(t, word("one", "161") - 0.1) * (1 - go(t, tStore - 0.2)), text(M.x + M.w - 30, M.y + 65, "161 lines", { size: 45, color: SOFT, anchor: "end" })) +
    group(go(t, word("small", "25") - 0.1), text(M.x + M.w - 30, M.y + 65, "25 lines", { size: 45, weight: 600, color: ACCENT, anchor: "end" }));

  const seven = go(t, word("fine", "seven") - 0.1) * (1 - go(t, add - 0.1, 0.25));
  const eight = go(t, add + 0.1, 0.25) * (1 - go(t, lost - 0.15, 0.25));
  const again = go(t, lost + 0.05, 0.25) * (1 - go(t, tStore - 0.3, 0.3));
  const dataText = side(data[0], data[1], "7 shipments", Math.max(seven, again)) + side(data[0], data[1], "8 shipments", eight, { color: ACCENT }) +
    side(data[0], data[1], "kept on disk", go(t, tStore + 1.0));

  // the restart: a line runs along under main.py
  const by = slot(4) + 70;
  const boot = group(during(t, restart - 0.1, at("store") - 0.1), grow(glide(t, restart, 0.9), M.x, by, M.x + M.w, by, { color: ACCENT, width: 7 }),
    text(M.x, by + 66, "restart", { size: 50, weight: 600, color: ACCENT }));

  const home = (i, when, title) => group(go(t, when), sheet(T.x, T.y(i), T.w, T.h, "", title));
  const name = (i, s, o = {}) => text(T.x + 30, T.y(i) + 72, s, { size: 56, weight: 600, ...o });
  const file = (i, s) => text(T.x + T.w - 30, T.y(i) + 70, s, { size: 42, color: SOFT, mono: true, anchor: "end" });
  const grown = word("store", "folder") - 0.1;

  return group(show,
    sheet(M.x, M.y, M.w, h, "main.py", lines),
    home(0, word("layers", "router") - 0.1, name(0, "Router") + file(0, "api/router.py")),
    home(1, word("layers", "service") - 0.1, name(1, "Service") + file(1, "api/services/")),
    home(2, word("store", "database.py") - 0.1, swap(t, grown, name(2, "database.py", { size: 50, mono: true }), name(2, "database/", { size: 50, mono: true }))),
    group(go(t, born[0]), piece(X, slot(0), "start the app", "", during(t, at("small"), word("small", "25")))),
    group(go(t, born[3]), piece(data[0], data[1], "data", dataText, onData)),
    group(go(t, born[2]), piece(rules[0], rules[1], "rules", "", onRules)),
    group(go(t, born[1]), piece(http[0], http[1], "HTTP", "", onHttp)),
    boot);
};

/* ---- 2. two real examples ---- */
const S = { x: 70, y: 530, w: 640 }, P = { x: 1110, y: 530, w: 740 }, U = { x: 640, y: 40, w: 640 };
const second = (t) => {
  const show = go(t, at("login") - 0.1) * (1 - go(t, at("url") - 0.5, 0.4));
  if (show <= 0) return "";
  const tUp = word("up", "moved"), copy = word("copy", "copy");
  const names = ["signup", "login"];
  const sellerIn = word("login", "SellerService") - 0.1, partnerIn = word("partners", "partners") - 0.1;
  const small = go(t, tUp + 0.5, 0.8);
  const h = mix(360, 190, small);
  const place = (c, i) => [c.x + 40, c.y + 110 + i * 120];
  const fix = go(t, word("copy", "fix") - 0.1, 0.3) * (1 - go(t, tUp - 0.3, 0.3));
  const w = 560;

  const parts = names.map((n, i) => {
    const a = place(S, i), b = place(P, i), u = place(U, i);
    const c = glide(t, copy + i * 0.25, 0.9);
    const born = word("login", n) - 0.1;
    // right, then up between the two titles, then into the shared card
    const go1 = tUp + i * 0.25;
    const x = mix(mix(a[0], 530, glide(t, go1, 0.6)), u[0], glide(t, go1 + 1.0, 0.5)), y = mix(a[1], u[1], glide(t, go1 + 0.4, 0.9));
    const pw = P.w - 80, cx = b[0], cy = b[1], my = a[1] + 50, x1 = a[0] + w + 6, x2 = b[0] - 22;
    const on = Math.max(during(t, born, born + 1.4), during(t, tUp - 0.2, tUp + 2), i === 1 ? fix : 0);
    // empty places on the partner side: the same two things are needed
    const need = go(t, word("partners", "needed") + i * 0.35) * (1 - go(t, tUp - 0.2, 0.4));
    const hole = `<g>${line(b[0], b[1], b[0] + pw, b[1], { dash: "4 12", width: 4, color: SOFT })}${line(b[0], b[1] + 100, b[0] + pw, b[1] + 100, { dash: "4 12", width: 4, color: SOFT })}${line(b[0], b[1], b[0], b[1] + 100, { dash: "4 12", width: 4, color: SOFT })}${line(b[0] + pw, b[1], b[0] + pw, b[1] + 100, { dash: "4 12", width: 4, color: SOFT })}</g>`;
    const mark = (px, py, bw, k) => i === 1 ? side(px, py, "fix", k, { w: bw, color: ACCENT }) : "";
    const twin = t > copy ? group(during(t, copy, copy + 1.5 + i * 0.25), line(x1, my, mix(x1, x2, c), my, TRAIL), token(mix(x1, x2, c), my)) +
      group(go(t, copy + 0.8 + i * 0.25) * (1 - go(t, tUp - 0.2, 0.4)), piece(cx, cy, n, mark(cx, cy, pw, go(t, word("copy", "twice") - 0.2, 0.3)), during(t, copy, copy + 1.4) || (i === 1 ? go(t, word("copy", "twice") - 0.2, 0.3) : 0), { w: pw })) : "";
    return group(need, hole) + twin + group(go(t, born), piece(x, y, n, mark(x, y, w, fix), on, { w }));
  }).join("");

  const uses = word("up", "both") - 0.1;
  const same = during(t, word("two", "two"), word("two", "same") + 0.9);
  const under = (c, s) => group(go(t, tUp + 1.3), text(c.x + 30, c.y + 142, s, { size: 45, color: SOFT }));
  const beam = (x, from) => group(go(t, from, 0.3), arrow(x, S.y - 8, x, U.y + 368, { color: same > 0.5 ? ACCENT : INK }));
  // what each one asks for goes up to the shared code
  const ride = (x, from) => { const q = glide(t, from, 0.9); return group(during(t, from, from + 0.9, 0.15), token(x, mix(S.y - 20, U.y + 392, q))); };
  const flying = t > tUp - 0.1 && t < tUp + 2.2 ? open_ : sheet;
  return group(show,
    // the box comes first, so the picture is not empty; its name comes with the word
    t < sellerIn + 0.8 ? group(go(t, word("login", "accounts") - 0.1), rect(S.x, S.y, S.w, h)) : "",
    group(go(t, sellerIn), flying(S.x, S.y, S.w, h, "SellerService"), under(S, "59 lines before, 21 now")),
    group(go(t, partnerIn), sheet(P.x, P.y, P.w, h, "DeliveryPartnerService"), under(P, "and only its own extra rules")),
    group(go(t, word("up", "UserService") - 0.1), flying(U.x, U.y, U.w, 360, "UserService")),
    beam(675, uses), beam(1245, uses + 0.4), parts,
    ride(675, word("two", "two")), ride(1245, word("two", "two")),
    ride(675, word("two", "same") - 0.2), ride(1245, word("two", "same") - 0.2));
};

/* ---- 3. one reason, one place ---- */
const R = [["a URL", "Router", "url"], ["how a partner is chosen", "Service", "choose"], ["how login works", "UserService", "sign"]];
const third = (t) => {
  const show = go(t, at("url") - 0.1);
  if (show <= 0) return "";
  const y = (i) => 170 + i * 250, H = 170, x2 = 1180;
  const says = [word("url", "URL"), word("choose", "rule"), word("sign", "login")];
  const lands = [word("url", "router"), word("choose", "service"), word("sign", "once")];
  const all = go(t, at("rule"));
  const together = word("rule", "together");
  const rows = R.map(([why, where], i) => {
    const next = i < 2 ? says[i + 1] - 0.3 : at("rule");
    const q = Math.max(glide(t, lands[i] - 0.9, 0.9) * (t < together - 0.1 ? 1 : 0), glide(t, together, 1.0));
    const busy = Math.max(during(t, lands[i] - 0.1, next), during(t, together + 0.9, together + 60));
    const strong = mix(0.3, 1, Math.max(during(t, says[i] - 0.1, next), all));
    const my = y(i) + H / 2, x1 = 70 + wide(why, { size: 58, weight: 600 }) + 50;
    return group(go(t, says[i] - 0.1) * strong,
      text(70, my + 20, why, { size: 58, weight: 600 })) +
      group(go(t, lands[i] - 1.0) * strong,
        line(x1, my, x2 - 6, my, { color: RULE, width: 3 }),
        q > 0 ? line(x1, my, mix(x1, x2 - 30, q), my, TRAIL) : "",
        token(mix(x1, x2 - 30, q), my)) +
      group(go(t, says[i] - 0.1 + 0.2) * strong, box(x2, y(i), 660, H, where, "", { on: busy }));
  }).join("");
  const cut = word("split", "Split");
  const lines = [0, 1].map((i) => grow(glide(t, cut + i * 0.5, 1.1), 70, y(i) + H + 40, 1840, y(i) + H + 40, { dash: "4 12", width: 4, color: SOFT })).join("");
  return group(show, text(70, 100, "If this changes", { size: 50, color: SOFT }), text(x2, 100, "change only this", { size: 50, color: SOFT }), rows, lines);
};

window.scene = (t) => folders(t) + first(t) + second(t) + third(t);
