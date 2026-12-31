// value between keyframes [[second, value], …], straight lines
const keys = (t, k) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++)
    if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
};
// a piece of a lane from a to b, drawn up to p. work = solid bar, wait = dashed line
const work = (x0, y, a, b, p, fill = INK, h = 64) => p <= a ? "" : rect(x0 + a, y, Math.min(p, b) - a, h, { fill, color: fill, width: 0, r: 3 });
const idle = (x0, y, a, b, p, color = SOFT) => p <= a ? "" : line(x0 + a, y + 32, x0 + Math.min(p, b), y + 32, { dash: "4 12", width: 4, color });
const served = (x0, y, a, b, p) => { let s = ""; for (let i = a; i < b - 20; i += 150) s += work(x0, y, i, Math.min(i + 128, b), p); return s; };
const label = (y, s) => text(40, y + 48, s, { size: 50 });
const say = (x, y, s, o = {}) => text(x, y, s, { size: 42, color: SOFT, ...o });

// 1. many cores, one worker
function first(t) {
  const s = at("spark"), a = at("app");
  let out = "";
  const on = go(t, word("spark", "cores") - 0.1);
  for (let i = 0; i < 4; i++) {
    const y = 350 + i * 110, q = clamp((t - word("spark", "cores") - 0.1) / (2.6 + i * 0.35));
    out += group(on, rect(140, y, 640, 64, { fill: "none", color: RULE, r: 3 }), work(140, y, 0, 640, q * 640));
  }
  const R = (i) => 330 + i * 160;
  const from = word("app", "worker");
  const y = travel(t, [[0, 0], [from + 0.9, 1], [from + 2.0, 2], [at("wait") + 0.1, 1]]);
  const boxes = [0, 1, 2].map((i) => box(1230, R(i), 480, 118, "Request " + (i + 1), "", { on: clamp(1 - Math.abs(y - i) * 2.2) * go(t, from) })).join("");
  return group(go(t, word("spark", "Spark") - 0.1), text(460, 170, "Spark", { size: 58, weight: 600, anchor: "middle" })) +
    group(on, text(460, 240, "many cores", { size: 45, color: SOFT, anchor: "middle" })) + out +
    group(go(t, word("app", "FastAPI") - 0.1), text(1470, 170, "Your FastAPI app", { size: 58, weight: 600, anchor: "middle" }), boxes) +
    group(go(t, from - 0.1), text(1470, 240, "one worker", { size: 45, color: SOFT, anchor: "middle" }), line(1160, R(0) + 59, 1160, R(2) + 59, { color: RULE, width: 3 }), token(1160, R(0) + 59 + y * 160)) +
    group(go(t, word("wait", "wait") - 0.1), text(1470, 860, "waits for Postgres or Redis", { size: 45, color: ACCENT, anchor: "middle" }));
}

// 2. two requests, standing still and with await
const X2 = 290;
function two(t) {
  const p = keys(t, [[word("two", "works"), 0], [word("two", "waits"), 150], [word("two", "works", 1), 550], [cue("two").end, 700], [word("stand", "second"), 700], [cue("stand").end, 1400]]);
  const A = 130, B = 230, C = 560, D = 660;
  const still = during(t, word("stand", "stands"), word("stand", "second"));
  const top = group(go(t, word("two", "two") - 0.1), label(A, "Request 1"), label(B, "Request 2")) +
    group(go(t, word("stand", "stands") - 0.1), text(X2, 85, "Standing still", { size: 58, weight: 600 })) +
    work(X2, A, 0, 150, p) + idle(X2, A, 150, 550, p) + work(X2, A, 550, 700, p) +
    group(still, line(X2 + 150, A + 32, X2 + 550, A + 32, { color: ACCENT, width: 7 })) +
    group(go(t, word("two", "waits") - 0.1), say(X2 + 350, A + 6, "waits for Postgres", { anchor: "middle" })) +
    work(X2, B, 700, 850, p) + idle(X2, B, 850, 1250, p) + work(X2, B, 1250, 1400, p) +
    group(go(t, word("two", "works") - 0.2) * (1 - go(t, word("await", "await"))), token(X2 + p, mix(A, B, go(t, word("stand", "second") - 0.2, 0.6)) + 32));

  const w = word("await", "await"), hop1 = word("await", "go"), hop2 = at("early") + 0.2, hop3 = word("early", "both");
  const q = keys(t, [[w + 0.3, 0], [word("await", "Postgres"), 150], [hop1, 165], [at("share"), 200], [word("share", "first"), 300], [hop2, 550], [hop3, 700], [word("early", "earlier"), 850]]);
  const row = go(t, hop1, 0.6) - go(t, hop2, 0.6) + go(t, hop3, 0.6);
  const e = go(t, word("early", "earlier") - 0.1);
  const low = group(go(t, w - 0.1), text(X2, 515, "With await", { size: 58, weight: 600 }), label(C, "Request 1"), label(D, "Request 2")) +
    work(X2, C, 0, 150, q) + idle(X2, C, 150, 550, q) + work(X2, C, 550, 700, q) +
    group(go(t, word("await", "Postgres") - 0.1), say(X2 + 350, C + 6, "Postgres is working", { anchor: "middle" })) +
    work(X2, D, 165, 300, q) + idle(X2, D, 300, 700, q) + work(X2, D, 700, 850, q) +
    group(go(t, w), token(X2 + q, mix(C, D, row) + 32)) +
    group(e, line(X2 + 1400, B + 80, X2 + 1400, D + 64, { dash: "4 12", width: 4, color: SOFT }), arrow(X2 + 1385, D + 32, X2 + 885, D + 32, { color: ACCENT }), say(X2 + 1135, D + 5, "done earlier", { anchor: "middle", color: ACCENT }));
  return top + low;
}

// 3 and 5. the login, and the fix
const X3 = 420, U = 380, V = 560, W = 740, END = 1440;
function login(t) {
  const c = word("check", "bcrypt"), f = word("fix", "another"), fixed = go(t, f, 0.8);
  const p = keys(t, [[word("login", "First"), 0], [word("login", "asks"), 60], [at("free"), 130], [cue("free").end, 500], [c, 500], [cue("stuck").end + 0.4, END]]);
  const leave = go(t, at("free") + 0.2, 0.6) - go(t, c - 0.5, 0.6);
  const again = word("fix", "Then"), g = keys(t, [[again, 500], [cue("fix").end + 0.5, END]]);
  const back = go(t, again - 0.2, 0.7);
  const x = back > 0 ? mix(X3 + END, X3 + g, back) : X3 + p;
  const before = code(t, 40, 40, 1660, ["user = await self._get_by_email(email)", "...", "if not password_context.verify(password, user.password_hash):"],
    [[word("login", "asks"), c - 0.2, 0], [c, at("fix"), 2]]);
  const after = code(t, 40, 40, 1660, ["await run_in_threadpool(", "    password_context.verify, password, user.password_hash", ")"], [[f, again, 1], [word("fix", "await"), again, 0]]);
  return swap(t, at("fix") + 0.2, before, after) +
    group(go(t, word("login", "login") - 0.1), label(U, "This login")) +
    work(X3, U, 0, 60, p) + idle(X3, U, 60, 500, p) +
    group(go(t, word("login", "Postgres") - 0.1), say(X3 + 280, U - 16, "Postgres finds the user", { anchor: "middle" })) +
    // the calculation: on the worker, later on the other thread
    work(X3, mix(U, W, fixed), 500, END, p, t < f && t > c ? ACCENT : INK) +
    group(go(t, c - 0.1) * (1 - fixed), text(X3 + 970, U - 16, "bcrypt calculates", { size: 45, anchor: "middle" })) +
    group(fixed, text(X3 + 970, W - 16, "bcrypt calculates here", { size: 45, anchor: "middle" }), label(W, "Another thread")) +
    group(go(t, word("fix", "await")), idle(X3, U, 500, END, END), say(X3 + 970, U - 16, "await", { anchor: "middle", mono: true })) +
    group(go(t, word("free", "everybody") - 0.1), label(V, "Everybody else")) +
    served(X3, V, 130, 500, p) +
    group(go(t, word("stuck", "nobody") - 0.1) * (1 - back), idle(X3, V, 500, END, END), say(X3 + 970, V - 16, "nobody is served", { anchor: "middle" })) +
    served(X3, V, 520, END, g) +
    group(go(t, word("login", "First")), token(x, mix(mix(U, V, leave), V, back) + 32));
}

// 4. measured: one pixel is one millisecond
const X4 = 230;
function measured(t) {
  const T = [word("one", "takes"), word("five", "Five") + 0.3];
  const f = keys(t, [[T[1], 290], [word("five", "seconds"), 1450]]);
  const p = keys(t, [[T[0], 0], [word("one", "seconds"), 290]]);
  const dim = mix(1, 0.3, go(t, at("docs") + 0.2));
  const row = (i) => 40 + i * 68;
  let logins = "";
  for (let i = 0; i < 5; i++) {
    const shown = i ? go(t, word("five", "logins") - 0.3) : go(t, at("one"));
    logins += group(shown, text(40, row(i) + 38, "Login " + (i + 1), { size: 42 }),
      i ? line(X4, row(i) + 25, X4 + Math.min(f, i * 290), row(i) + 25, { dash: "4 12", width: 4, color: SOFT }) : "",
      work(X4, row(i), i * 290, i * 290 + 290, i ? f : p, (i ? f < i * 290 + 290 && f > i * 290 : p < 290) ? ACCENT : INK, 50));
  }
  logins += group(go(t, word("one", "seconds") - 0.1), text(X4 + 310, row(0) + 42, "0.29 s", { size: 50, weight: 600 }));
  logins += group(go(t, word("five", "seconds") - 0.1), text(X4 + 1470, row(4) + 42, "1.45 s", { size: 50, weight: 600 }));
  const d = keys(t, [[word("slow", "same"), 0], [word("slow", "ms"), 831]]);
  const ax = 850;
  const axis = [[0, "0"], [500, "0.5 s"], [1000, "1 s"], [1500, "1.5 s"]].map(([v, s]) => line(X4 + v, ax - 12, X4 + v, ax + 12, { color: SOFT, width: 3 }) + text(X4 + v, ax + 58, s, { size: 42, color: SOFT, anchor: "middle" })).join("");
  return group(dim, logins) +
    group(go(t, at("one")), line(X4, ax, X4 + 1500, ax, { color: RULE, width: 3 }), axis) +
    group(go(t, word("docs", "docs") - 0.1), text(X4, 490, "Opening the docs page", { size: 45 })) +
    group(go(t, word("docs", "ms") - 0.2), work(X4, 512, 0, 3, 3, ACCENT, 50), text(X4 + 23, 554, "3 ms", { size: 50, weight: 600 })) +
    group(go(t, word("slow", "three") - 0.1), text(X4, 670, "The same page during three logins", { size: 45 })) +
    work(X4, 692, 0, 831, d, ACCENT, 50) +
    group(go(t, word("slow", "ms") - 0.1), text(X4 + 851, 734, "831 ms", { size: 50, weight: 600 }));
}

// 6. the rule
function rule(t) {
  const a = word("rule", "Await"), b = word("rule", "It");
  const p = keys(t, [[a, 0], [b, END]]), q = keys(t, [[b, 0], [cue("rule").end + 0.3, END]]);
  const A = 150, B = 270, C = 600, D = 720;
  return group(go(t, at("rule") + 0.3), label(A, "This request"), label(B, "Everybody else"), label(C, "This request"), label(D, "Everybody else")) +
    group(go(t, word("rule", "wait") - 0.2), text(X3, 100, "While you wait", { size: 58, weight: 600 }), text(X3 + END, 100, "the worker is free", { size: 45, color: SOFT, anchor: "end" })) +
    work(X3, A, 0, 60, p) + idle(X3, A, 60, END - 60, p) + work(X3, A, END - 60, END, p) + served(X3, B, 60, END - 60, p) +
    group(go(t, word("rule", "calculate") - 0.3), text(X3, 550, "While you calculate", { size: 58, weight: 600 }), text(X3 + END, 550, "the worker is stuck", { size: 45, color: SOFT, anchor: "end" })) +
    work(X3, C, 0, END, q) + idle(X3, D, 0, END, q) +
    group(go(t, a) * (1 - go(t, b)), token(X3 + p, B + 32)) + group(go(t, b), token(X3 + q, C + 32));
}

window.scene = (t) => {
  const cut = [at("two"), at("login"), at("one"), at("right"), at("rule")].map((s) => s - 0.3);
  const part = (from, to, f) => (t < from || t > to + 0.4) ? "" : group(Math.min(from ? go(t, from + 0.2, 0.4) : 1, to < 1e8 ? 1 - go(t, to - 0.2, 0.4) : 1), f(t));
  return part(0, cut[0], first) + part(cut[0], cut[1], two) + part(cut[1], cut[2], login) +
    part(cut[2], cut[3], measured) + part(cut[3], cut[4], login) + part(cut[4], 1e9, rule);
};
