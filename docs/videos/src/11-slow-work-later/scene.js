// Slow work later: one email of two seconds, sent in three ways.
// Top: who talks to whom. Bottom: the same two seconds on one timeline, drawn to scale.
const BW = 300, BY = 40, BH = 190, RAIL = 198, UNDER = 288;
const NAMES = [["User", "signs up"], ["API", "your app"], ["Queue", "in Redis"], ["Worker", "own process"], ["Mail server", "other company"]];
const bx = (i) => 40 + i * 385, cx = (i) => bx(i) + BW / 2;
const USER = cx(0), API = cx(1), QUEUE = cx(2), WORKER = cx(3), MAIL = cx(4);

const dashed = (x, y, w, h) => { const o = { dash: "4 12", width: 4, color: SOFT };
  return line(x, y, x + w, y, o) + line(x + w, y, x + w, y + h, o) + line(x + w, y + h, x, y + h, o) + line(x, y + h, x, y, o); };
// off: 1 = stopped
const actor = (i, o, on, off = 0) => o <= 0 ? "" : group(o,
  group(1 - off, rect(bx(i), BY, BW, BH, { color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) })),
  group(off, dashed(bx(i), BY, BW, BH)),
  group(1 - 0.6 * off, text(cx(i), BY + 64, NAMES[i][0], { size: 50, weight: 600, anchor: "middle" }),
    text(cx(i), BY + 118, NAMES[i][1], { size: 42, color: SOFT, anchor: "middle" })));
const under = (o, x, s, color = SOFT) => o <= 0 ? "" : group(o, text(x, UNDER, s, { size: 42, color, anchor: "middle" }));

// a dot that lives from second a to b; its trail starts at its first place
const mover = (t, a, b, stops) => {
  const o = during(t, a, b, 0.25); if (o <= 0) return "";
  const x = travel(t, stops), from = stops[0][1];
  return group(o, Math.abs(x - from) > 4 ? line(from, RAIL, x, RAIL, TRAIL) : "", token(x, RAIL));
};

// ---------- the timeline ----------
const T0 = 540, SEC = 400, RX = 1440, LH = 56, ROWS = [402, 577, 752];
const WAYS = [["Inside the request", "send, then answer", 2.05, 0, "user waits 2.05 s", "the user", "sees an error"],
  ["BackgroundTasks", "answer, then send", 0.002, 0.002, "user waits 0.002 s", "the email", "is lost"],
  ["Celery", "queue, then answer", 0.08, 0.08, "user waits 0.08 s", "the email waits,", "and is sent later"]];
const S = {
  name: [word("one", "inside"), word("two", "BackgroundTasks"), word("three", "Celery")],
  wait: [word("spin", "talks"), word("first", "waits"), word("ms", "waits")],
  waitLong: [cue("spin").end - word("spin", "talks"), 0.3, 0.5],
  mail: [word("spin", "talks"), word("after", "sent"), word("worker", "sends")],
  mailLong: [cue("spin").end - word("spin", "talks"), 2.2, 2.2],
  result: [word("stop1", "error"), word("lost", "lost"), word("back", "sent")],
};
const ruleWait = word("rule", "waits"), ruleMail = word("rule", "email");
const linear = (t, a, len) => clamp((t - a) / len);

function way(t, i) {
  const [name, sub, wait, start, waits, r1, r2] = WAYS[i], y = ROWS[i], y2 = y + LH + 8;
  const a = go(t, S.name[i] - 0.1); if (a <= 0) return "";
  const qw = linear(t, S.wait[i] - 0.1, S.waitLong[i]), qm = linear(t, S.mail[i] - 0.1, S.mailLong[i]);
  const ww = Math.max(5, wait * SEC), mx = T0 + Math.max(start * SEC, i ? 5 : 0), mw = 2 * SEC;
  const liveW = during(t, S.wait[i] - 0.1, S.wait[i] + S.waitLong[i] + 1.2) + during(t, ruleWait - 0.1, ruleMail - 0.2);
  const liveM = (i ? during(t, S.mail[i] - 0.1, S.mail[i] + S.mailLong[i]) : 0) + go(t, ruleMail - 0.1);
  const inside = i === 0;
  let s = text(60, y + 44, name, { size: 48, weight: 600 }) + text(60, y + 102, sub, { size: 42, color: SOFT });
  if (qw > 0) s += rect(T0, y, Math.max(3, ww * qw), LH, { fill: liveW > 0.5 ? ACCENT : INK, color: liveW > 0.5 ? ACCENT : INK, width: 0, r: 0 });
  // the label of the long bar stands in the bar, so it comes when the bar is long enough
  const wl = inside ? go(t, word("spin", "user") - 0.1) : go(t, S.wait[i] - 0.1);
  s += group(wl, text(inside ? T0 + 24 : T0 + ww + 20, y + 42, waits, { size: 42, color: inside ? "#fff" : liveW > 0.5 ? ACCENT : INK }));
  // in the test of way 2 the email is never sent, so its bar is only an outline then
  const never = i === 1 ? during(t, word("stop2", "stopped") - 0.1, at("three")) : 0;
  s += group(never, dashed(mx, y2, mw, LH));
  let m = "";
  if (qm > 0) m += rect(mx, y2, Math.max(3, mw * qm), LH, { color: liveM > 0.5 ? ACCENT : INK, width: liveM > 0.5 ? 7 : 3, r: 0 });
  m += group(clamp(qm * 3 - 1.4), text(mx + 24, y2 + 42, "email is sent, 2 s", { size: 42, color: SOFT }));
  s += group(1 - never, m) + group(never, text(mx + 24, y2 + 42, "never sent", { size: 42, color: SOFT }));
  s += group(go(t, S.result[i] - 0.1), text(RX, y + 44, r1, { size: 45 }), text(RX, y + 102, r2, { size: 45, weight: 600 }));
  return group(a, s);
}
function lanes(t) {
  const axis = go(t, word("slow", "two") - 0.1);
  let s = group(axis, grow(linear(t, word("slow", "two") - 0.1, 1.6), T0, 384, T0 + 2.1 * SEC, 384, { color: SOFT, width: 3 }),
    [0, 1, 2].map((k) => group(go(t, word("slow", "two") + k * 0.7), line(T0 + k * SEC, 374, T0 + k * SEC, 394, { color: SOFT, width: 3 }),
      text(T0 + k * SEC, 362, k + " s", { size: 42, color: SOFT, anchor: "middle" }))).join(""));
  s += group(go(t, word("stop1", "stops") - 0.1), text(RX, 362, "If the app stops", { size: 42, color: SOFT }));
  const end = go(t, at("rule"));
  // an older way steps back while the next one is explained
  [0, 1, 2].forEach((i) => {
    const back = i < 2 ? go(t, S.name[i + 1] - 0.2) : 0;
    const again = i === 1 ? during(t, word("price", "BackgroundTasks") - 0.1, at("order")) : 0;
    s += group(mix(1, 0.35, back * (1 - Math.max(i === 1 ? end : 0, again))), way(t, i));
  });
  return s;
}

// ---------- the order: save first, then send ----------
const step = (x, y, s, on, broken = 0) => group(1 - broken, rect(x, y, 440, 130, { color: on > 0.5 ? ACCENT : INK, width: on > 0.5 ? 7 : 3 })) +
  group(broken, dashed(x, y, 440, 130)) + text(x + 220, y + 82, s, { size: 48, weight: 600, anchor: "middle" });
function order(t) {
  const X1 = 400, X2 = 960, X3 = 1460, YA = 420, YB = 690;
  const q = word("order", "queue"), sv = word("order", "saves"), f = word("fail", "fails"), c = word("fail", "customer");
  const b1 = word("better", "save"), b2 = word("better", "send"), no = word("better", "No");
  const link = (g, y) => group(g, arrow(X1 + 452, y + 65, X2 - 12, y + 65));
  return group(go(t, word("order", "course") - 0.1), text(60, YA + 82, "The course", { size: 50, weight: 600 })) +
    group(go(t, q - 0.1), step(X1, YA, "queue the email", during(t, q - 0.1, sv - 0.1) + during(t, c - 0.1, at("better")))) +
    link(go(t, sv - 0.5), YA) +
    group(go(t, sv - 0.1), step(X2, YA, "save the event", during(t, sv - 0.1, f - 0.1), go(t, f - 0.1))) +
    group(go(t, f - 0.1), text(X2 + 220, YA + 190, "fails", { size: 45, color: SOFT, anchor: "middle" })) +
    group(go(t, c - 0.1), text(X3, YA + 56, "the email is", { size: 45 }), text(X3, YA + 112, "sent anyway", { size: 45, weight: 600 })) +
    group(go(t, b1 - 0.1), text(60, YB + 82, "Better", { size: 50, weight: 600 }), step(X1, YB, "save the event", during(t, b1 - 0.1, b2 - 0.1))) +
    link(go(t, b2 - 0.5), YB) +
    group(go(t, b2 - 0.1), step(X2, YB, "queue the email", go(t, b2 - 0.1))) +
    group(go(t, no - 0.1), text(X3, YB + 56, "no save,", { size: 45 }), text(X3, YB + 112, "no email", { size: 45, weight: 600 }));
}

// ---------- the top row ----------
function people(t) {
  const end = at("rule"), ask1 = word("signup", "signs"), call0 = word("mail", "call");
  const talk = word("spin", "talks"), stop1 = word("stop1", "stops");
  const ask2 = at("two", 0.45), ans2 = word("first", "answers"), send2 = word("after", "sent"), off2 = word("stop2", "stopped"), gone = word("lost", "Nothing");
  const ask3 = at("three", 0.02), put = word("three", "puts"), ans3 = word("three", "answers"), take = word("worker", "takes"), send3 = word("worker", "sends");
  const off3 = word("stop3", "stop"), offW = word("stop3", "worker"), back = word("back", "came"), sent = word("back", "sent");
  const sched = word("airflow", "scheduler"), job = word("airflow", "job");
  const offApi = during(t, stop1, at("two") - 0.3) + during(t, off2, at("three") - 0.3) + during(t, off3, at("price"));
  const offWorker = during(t, offW, back);
  const waits = during(t, talk, stop1 - 0.2);
  const on = [waits + during(t, ruleWait - 0.1, ruleMail - 0.2),
    during(t, ask1 + 0.7, call0) + during(t, talk, talk + 1) + during(t, ask2 + 0.7, ans2 + 0.4) + during(t, ask3 + 0.7, put + 0.6) + during(t, sched - 0.3, job - 0.6),
    during(t, put + 0.7, take) + during(t, word("stop3", "message"), back),
    during(t, take + 0.7, send3 + 0.3) + during(t, job - 0.5, at("stop3") - 0.2) + during(t, back + 0.2, sent + 0.2),
    during(t, talk + 0.7, word("down", "down")) + during(t, send2 + 0.7, at("stop2")) + during(t, send3 + 0.7, at("airflow")) + during(t, sent + 0.7, at("price"))];
  const born = [word("signup", "user"), word("signup", "API"), word("three", "queue"), word("worker", "worker"), word("mail", "mail")];
  const lost = during(t, gone - 0.1, at("three") - 0.4);
  const mailDown = during(t, word("down", "down"), at("stop1"));
  let s = "";
  // the first question
  s += mover(t, ask1, at("one"), [[0, USER], [ask1 + 0.2, API], [call0, MAIL]]);
  // way 1: the request stays open until the mail server is done
  s += mover(t, at("one") + 0.3, stop1, [[0, USER], [word("one", "request") - 0.3, API], [talk, MAIL]]);
  // way 2: the answer goes back first, the email leaves after it
  s += mover(t, ask2 - 0.3, ans2, [[0, USER], [ask2, API]]) + mover(t, ans2 - 0.2, send2 - 0.2, [[0, API], [ans2, USER]]);
  s += mover(t, send2 - 0.4, at("stop2"), [[0, API], [send2, MAIL]]);
  // the test: the email never leaves the API
  s += mover(t, at("stop2") + 0.2, gone, [[0, API]]) + group(lost, dot(API, RAIL, 17, { fill: "#fff", color: SOFT, width: 3 }));
  // way 3
  s += mover(t, ask3 - 0.2, put, [[0, USER], [ask3 + 0.1, API]]) + mover(t, ans3 - 0.3, at("worker"), [[0, API], [ans3, USER]]);
  s += mover(t, put - 0.1, at("airflow"), [[0, API], [Math.max(put, word("three", "message")), QUEUE], [take, WORKER], [send3, MAIL]]);
  s += mover(t, word("airflow", "scheduler") - 0.7, at("stop3") + 99, [[0, API], [sched - 0.3, QUEUE], [sent - 0.7, WORKER], [sent + 0.2, MAIL]]) ;
  s = group(1, s);
  let b = "";
  [0, 1, 2, 3, 4].forEach((i) => { b += actor(i, go(t, born[i] - 0.1), clamp(on[i]), i === 1 ? clamp(offApi) : i === 3 ? offWorker : i === 4 ? mailDown : 0); });
  b += under(waits, USER, "waits", ACCENT) + under(during(t, ans2 + 0.7, at("three") - 0.3) + during(t, ans3 + 0.7, at("price")), USER, "has the answer");
  b += under(during(t, stop1 + 0.4, at("two") - 0.3), USER, "error");
  b += under(clamp(offApi), API, "stopped") + under(offWorker, WORKER, "stopped") + under(mailDown, MAIL, "down");
  b += under(during(t, sched - 0.1, at("stop3") - 0.1), API, "like the scheduler", ACCENT) + under(during(t, job - 0.1, at("stop3") - 0.1), WORKER, "does the job", ACCENT);
  b += under(during(t, word("stop3", "safe") - 0.1, back), QUEUE, "safe", ACCENT);
  b += under(go(t, word("rule", "save") - 0.1), API, "save first, then send", ACCENT);
  return b + s;
}

window.scene = (t) => {
  const mid = during(t, at("order"), at("rule") - 0.1, 0.4);
  return group(mix(1, 0.3, mid), people(t)) + (mid < 1 ? group(1 - mid, lanes(t)) : "") + (mid > 0 ? group(mid, order(t)) : "");
};
