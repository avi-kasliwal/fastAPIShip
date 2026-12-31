// Video 17: from the laptop to a server. One picture for "packing", one for the four containers.
const dashed = (x, y, w, h, o = { dash: "4 12", width: 4, color: SOFT }) =>
  line(x, y, x + w, y, o) + line(x + w, y, x + w, y + h, o) + line(x + w, y + h, x, y + h, o) + line(x, y + h, x, y, o);

// ---------- part A: two computers ----------
const STACK = ["The app", "Python", "Packages"], SY = [270, 440, 610];
const STEP_X = 980;  // from the left computer to the right one
const piece = (x, i, on) => rect(x + 130, SY[i], 560, 140, { fill: "#fff", color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }) +
  text(x + 410, SY[i] + 88, STACK[i], { size: 56, weight: 600, anchor: "middle" });
const computer = (x, name) => rect(x, 100, 820, 780, { color: RULE, width: 3 }) +
  text(x, 70, name, { size: 56, weight: 600 });

function packing(t) {
  const born = [word("run", "app"), word("run", "Python"), word("run", "packages")].map((s) => s - 0.1);
  const packed = [word("pack", "app"), word("pack", "Python"), word("pack", "packages")];
  const wrap = go(t, word("pack", "image") - 0.7, 0.8);
  const fly = word("copy", "computer") - 0.3, q = glide(t, fly, 1.1);
  const name = word("copy", "container") - 0.1, live = go(t, word("copy", "running") - 0.1);
  let s = group(go(t, at("run")), computer(60, "Your laptop")) +
    group(go(t, word("other", "another") - 0.1), computer(60 + STEP_X, "Another computer"));
  s += group(wrap, rect(150, 240, 640, 540, { color: q > 0 ? INK : ACCENT, width: 6 }));
  STACK.forEach((_, i) => {
    const on = Math.max(during(t, born[i], born[i] + 0.8), during(t, packed[i] - 0.1, packed[i] + 0.7));
    s += group(go(t, born[i]), piece(60, i, on));
    s += group(go(t, word("other", "missing") - 0.5 + i * 0.2) * (1 - go(t, fly + 0.9, 0.3)), dashed(60 + STEP_X + 130, SY[i], 560, 140));
  });
  s += group(go(t, word("pack", "image") - 0.1), text(150, 210, "Image", { size: 58, weight: 600 }));
  if (q > 0) {  // a dot carries the image over, then the copy is there
    const x = mix(790, 1130, q), here = go(t, fly + 1.1, 0.5);
    s += group(1 - here, line(790, 510, x, 510, TRAIL), token(x, 510)) +
      group(here, rect(1130, 240, 640, 540, { fill: "#fff", color: ACCENT, width: mix(5, 9, live) }),
        STACK.map((_, i) => piece(60 + STEP_X, i, 0)).join(""));
  }
  return s + group(go(t, name), text(1130, 210, "Container", { size: 58, weight: 600, color: ACCENT })) +
    group(live, text(1770, 210, "a running copy", { size: 45, color: SOFT, anchor: "end" }));
}

// ---------- part B: the four containers ----------
const LX = 550, LW = 440, RX = 1190, RW = 646, BH = 140, TOP = 130, LOW = 390;
const BOXES = {
  celery: [LX, TOP, LW, "runs the worker"], api: [LX, LOW, LW, "runs FastAPI"],
  redis: [RX, TOP, RW, "queue, blocked tokens, codes"], db: [RX, LOW, RW, "runs Postgres"],
};
const TM = TOP + BH / 2, LM = LOW + BH / 2, VX = RX + RW / 2, VY = 620;
const partB = () => at("four") - 0.1;

const bornOf = { api: () => word("api", "API"), celery: () => word("celery", "Celery"), db: () => word("stores", "Postgres"), redis: () => word("stores", "Redis") };
const talk = {
  api: (t) => Math.max(during(t, at("api"), cue("api").end), during(t, word("find", "API") - 0.1, word("find", "find") + 0.4)),
  celery: (t) => during(t, word("celery", "Celery"), cue("celery").end),
  redis: (t) => during(t, word("stores", "Redis"), cue("stores").end + 0.2),
  db: (t) => Math.max(during(t, word("stores", "Postgres"), word("stores", "Redis") - 0.2), during(t, word("find", "name"), cue("find").end + 0.2),
    during(t, at("old"), word("old", "goes")), during(t, word("fresh", "new"), cue("fresh").end)),
};
const gone = () => word("old", "goes") - 0.1, back = () => word("fresh", "new") - 0.2;

// at the end every container is replaced once, one after the other
function renewed(t, i) {
  const from = word("rule", "container") + i * 0.45;
  return 1 - during(t, from, from + 0.75, 0.3);
}

function containers(t) {
  const focus = go(t, at("old")) * (1 - go(t, at("deploy") - 0.1));
  return ["api", "celery", "db", "redis"].map((k, i) => {
    const [x, y, w, sub] = BOXES[k];
    const slot = group(go(t, word("four", "four") - 0.2 + i * 0.15), dashed(x, y, w, BH));
    let o = go(t, bornOf[k]() - 0.1) * renewed(t, i), dx = 0, s = sub;
    if (k === "db" && t >= gone()) {
      if (t < back()) { const q = go(t, gone(), 0.9); o *= 1 - q; dx = 60 * q; }
      else { const q = go(t, back(), 0.8); o *= q; dx = -60 * (1 - q); if (t < at("deploy")) s = "new container"; }
    }
    const dim = k === "db" ? 1 : mix(1, 0.3, focus);
    return group(dim, o < 0.98 ? slot : "", group(o, rect(x + dx, y, w, BH, { fill: "#fff", color: "#fff" }), box(x + dx, y, w, BH, k, s, { on: talk[k](t) })));
  }).join("");
}

function frameB(t) {
  const on = during(t, word("deploy", "computer") - 0.2, cue("deploy").end + 0.2);
  return group(go(t, partB()), rect(510, 95, 1366, 825, { color: on > 0.5 ? ACCENT : RULE, width: mix(3, 7, on) })) +
    group(go(t, word("four", "Compose") - 0.1), text(510, 68, "Compose", { size: 56, weight: 600 })) +
    group(go(t, word("deploy", "computer") - 0.1), text(790, 68, "on a computer that is always on", { size: 50, color: on > 0.5 ? ACCENT : SOFT }));
}

function image(t) {
  const out = 1 - go(t, at("old") - 0.1), second = word("celery", "image") - 0.5;
  const a = at("api"), pa = glide(t, a, 0.9), pc = glide(t, second, 0.9);
  const run = (q, y) => q <= 0 ? "" : line(290, 330, mix(290, LX - 8, q), mix(330, y, q), TRAIL) + (q < 1 ? token(mix(290, LX - 8, q), mix(330, y, q)) : "");
  return group(out, group(go(t, at("api") - 0.5),
    run(pa, LM), run(pc, TM),
    rect(40, 260, 250, 140, { fill: "#fff", color: INK, width: 3 })),
    group(go(t, at("api") - 0.5), swap(t, word("celery", "same") - 0.1,
      text(165, 346, "Image", { size: 50, weight: 600, anchor: "middle" }),
      text(165, 344, "Same image", { size: 43, weight: 600, anchor: "middle", color: ACCENT }))),
    group(go(t, word("celery", "different") - 0.1), text(LX, 330, "other start command", { size: 45, color: SOFT })));
}

// the API finds the database by its name
function finding(t) {
  const from = word("find", "name") - 0.1, out = 1 - go(t, at("ask") - 0.2);
  const q = glide(t, word("find", "db") - 0.6, 0.8);
  const dim = mix(1, 0.3, go(t, at("old")) * (1 - go(t, at("deploy"))));
  return group(out * dim, group(go(t, from), text(LX, 592, "POSTGRES_SERVER: db", { size: 42, mono: true }))) +
    group(dim * go(t, word("find", "db") - 0.6, 0.2), line(LX + LW, LM, mix(LX + LW, RX, q), LM, TRAIL),
      group(1 - go(t, at("old")), token(mix(LX + LW, RX, q), LM)));
}

// ---------- the volume ----------
const ROWS = ["books    2 kg    placed", "shoes    1 kg    placed"];
function volume(t) {
  const born = word("vol", "volume") - 0.1;
  const on = Math.max(during(t, born, cue("vol").end), during(t, word("fresh", "volume") - 0.2, cue("fresh").end), go(t, word("rule", "data") - 0.1));
  const plug = go(t, word("fresh", "opens") - 0.1, 0.6);
  const read = word("fresh", "every") - 0.2;
  const away = go(t, at("deploy") - 0.1);
  const [px, py] = travel(t, [[0, [VX, VY + 30]], [read, [VX, LM + 70]]]);
  return group(go(t, born),
    rect(RX, VY, RW, 285, { fill: "#fff", color: on > 0.5 ? ACCENT : INK, width: mix(3, 7, on) }),
    text(RX + 36, VY + 68, "Volume", { size: 56, weight: 600 }),
    text(RX + 36, VY + 130, "content  weight  status", { size: 42, mono: true, color: SOFT }),
    ROWS.map((r, i) => text(RX + 36, VY + 190 + i * 60, r, { size: 42, mono: true })).join("")) +
    group(plug, grow(plug, VX, VY, VX, LOW + BH, TRAIL)) +
    (t > read - 0.3 ? group(go(t, read - 0.3, 0.3) * (1 - away), token(px, mix(VY, LOW + BH, clamp((VY + 30 - py) / (VY + 30 - LM - 70))))) : "");
}

// ---------- part C: always on, new questions ----------
function online(t) {
  const out = 1 - go(t, at("rule") - 0.1), born = at("deploy") + 0.3;
  const q1 = glide(t, word("deploy", "always") - 0.1, 0.9);
  const g = word("gate", "door") - 0.1, dimQ = mix(1, 0.3, go(t, at("gate")));
  const ask = (w, x, y, s, o = {}) => {
    const from = word("ask", w), on = during(t, from - 0.1, from + 1.6);
    return group(go(t, from - 0.1) * dimQ, text(x, y, s, { size: 56, weight: 600, color: on > 0.4 ? ACCENT : INK, ...o }));
  };
  const back = word("ask", "backup"), door = go(t, g) * mix(1, 0.3, go(t, word("gate", "not") - 0.1));
  // with a door: the request stops there, then goes on. Without it: straight to the API.
  const p = t < g ? mix(290, LX, q1)
    : t < word("gate", "2cents") ? travel(t, [[0, 290], [g + 0.3, 390]])
    : travel(t, [[0, 390], [word("gate", "one", 1) - 0.4, LX]]);
  return group(go(t, born), box(40, LOW, 250, BH, "Client", "a person", { on: 0 })) +
    group(go(t, born + 0.3), line(290, LM, LX, LM, { color: RULE, width: 3 })) + group(out,
    ask("secrets", LX, 600, "Secrets?"),
    ask("migrations", RX, 350, "Migrations?"),
    group(1 - go(t, at("gate")), ask("HTTPS", 400, 430, "HTTPS?", { anchor: "middle", size: 50 })),
    group(go(t, back) * dimQ, grow(go(t, back, 0.6), 820, 745, RX - 8, 745, { dash: "4 12", color: SOFT, width: 4 })),
    ask("backup", LX, 765, "Backup?"),
    group(go(t, word("ask", "restore") - 0.3) * dimQ, text(LX, 830, "ever restored?", { size: 45, color: SOFT })),
    group(door, dashed(370, LOW - 20, 40, BH + 40)),
    group(go(t, word("gate", "gateway") - 0.1) * mix(1, 0.3, go(t, word("gate", "not") - 0.1)),
      text(375, 630, "API gateway", { size: 43, weight: 600, anchor: "middle" })),
    group(go(t, word("deploy", "always") - 0.3, 0.2), token(p, LM)));
}

window.scene = (t) => {
  const cut = partB();
  return (t < cut + 0.1 ? group(1 - go(t, cut - 0.5, 0.5), packing(t)) : "") +
    (t > cut ? frameB(t) + image(t) + containers(t) + finding(t) + online(t) + volume(t) : "");
};
