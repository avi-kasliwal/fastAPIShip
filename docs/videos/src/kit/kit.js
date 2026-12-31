// Drawing helpers shared by all videos. Colours match the learning document.
const INK = "#1c1c1c", SOFT = "#666", RULE = "#d0d0d0", ACCENT = "#0b5cad";
const SANS = "-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, 'SF Mono', Menlo, monospace";

// ---- timing ----
const cue = (id) => {
  const c = CUES.find((c) => c.id === id);
  if (!c) throw new Error("no line called " + id);
  return c;
};
// the second when a share (0 to 1) of a spoken line has passed
const at = (id, share = 0) => {
  const c = cue(id);
  return c.start + (c.end - c.start) * share;
};
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
// the second when a word of a line is said. nth: 0 for the first time it appears
const word = (id, text, nth = 0) => {
  const w = cue(id).words.filter((w) => w.text.replace(/[.,?!]$/, "") === text)[nth];
  if (!w) throw new Error(`no word "${text}" in line ${id}`);
  return w.start;
};
// goes from 0 to 1, starting at second `from`
const go = (t, from, length = 0.5) => ease((t - from) / length);
// 1 between two moments, with a soft start and end
const during = (t, from, to, soft = 0.3) => go(t, from, soft) * (1 - go(t, to, soft));
// like go, but with a more even speed: for things that travel
const glide = (t, from, length) => { const x = clamp((t - from) / length); return x * x * (3 - 2 * x); };
const mix = (a, b, x) => a + (b - a) * x;

// ---- drawing ----
// Smaller text cannot be read on a phone.
const SMALLEST = 42;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const n = (x) => +x.toFixed(2);
const group = (opacity, ...parts) =>
  opacity <= 0.001 ? "" : `<g opacity="${n(opacity)}">${parts.join("")}</g>`;
const text = (x, y, s, o = {}) =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${o.size ?? 40}" font-family="${o.mono ? MONO : SANS}"` +
  ` font-weight="${o.weight ?? 400}" fill="${o.color ?? INK}" text-anchor="${o.anchor ?? "start"}"` +
  ` xml:space="preserve">${esc(s)}</text>`;
const rect = (x, y, w, h, o = {}) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.r ?? 8}"` +
  ` fill="${o.fill ?? "#fff"}" stroke="${o.color ?? INK}" stroke-width="${n(o.width ?? 3)}"/>`;
const dot = (x, y, r, o = {}) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${o.fill ?? ACCENT}"` +
  ` stroke="${o.color ?? "none"}" stroke-width="${o.width ?? 0}"/>`;
const line = (x1, y1, x2, y2, o = {}) =>
  `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" fill="none" stroke="${o.color ?? INK}"` +
  ` stroke-width="${o.width ?? 3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""} stroke-linecap="round"/>`;
// a line that draws itself, from its start to its end
const grow = (x, x1, y1, x2, y2, o = {}) =>
  x <= 0 ? "" : line(x1, y1, mix(x1, x2, x), mix(y1, y2, x), o);
// the width of a text in pixels
const pen = document.createElement("canvas").getContext("2d");
const wide = (s, o = {}) => {
  pen.font = `${o.weight ?? 400} ${o.size ?? 40}px ${o.mono ? MONO : SANS}`;
  return pen.measureText(s).width;
};
// remember every text that does not fit; the draft and the check report them
const misfits = new Set();
const fits = (s, room, o) => {
  if (wide(s, o) > room) misfits.add(`"${s}" is ${Math.round(wide(s, o))} wide, there is room for ${Math.round(room)}`);
};
// a labelled box. `on` (0 to 1) turns its border blue
const box = (x, y, w, h, title, sub, o = {}) => {
  const on = o.on ?? 0, cx = x + w / 2, cy = y + h / 2;
  fits(title, w - 30, { size: 56, weight: 600 });
  if (sub) fits(sub, w - 30, { size: 45 });
  return rect(x, y, w, h) +
    (on > 0.001 ? `<g opacity="${n(on)}">${rect(x, y, w, h, { color: ACCENT, width: 7 })}</g>` : "") +
    text(cx, sub ? cy - 4 : cy + 20, title, { size: 56, weight: 600, anchor: "middle" }) +
    (sub ? text(cx, cy + 48, sub, { size: 45, color: SOFT, anchor: "middle" }) : "");
};
const frame = (...parts) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" style="display:block">` +
  `<rect width="1920" height="1080" fill="#fff"/>${parts.join("")}</svg>`;

// an arrow with an open head. both: a head at each end
const arrow = (x1, y1, x2, y2, o = {}) => {
  const l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, v = (y2 - y1) / l;
  const head = (x, y, d) =>
    `<path d="M${n(x - d * u * 15 - v * 11)} ${n(y - d * v * 15 + u * 11)}L${n(x)} ${n(y)}` +
    `L${n(x - d * u * 15 + v * 11)} ${n(y - d * v * 15 - u * 11)}" fill="none" stroke="${o.color ?? INK}"` +
    ` stroke-width="${o.width ?? 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return line(x1 + u * 4, y1 + v * 4, x2 - u * 4, y2 - v * 4, o) + head(x2, y2, 1) + (o.both ? head(x1, y1, -1) : "");
};
// a check mark with a word. (x, y) is where the word starts
const tick = (x, y, label) =>
  `<path d="M${n(x - 44)} ${n(y - 12)}l12 13l22 -27" fill="none" stroke="${ACCENT}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
  text(x, y, label, { size: SMALLEST, color: ACCENT });
// a name with short grey lines under it, without a box. anchor: "start" or "end"
const note = (x, y, title, lines, o = {}) =>
  text(x, y, title, { size: 58, weight: 600, anchor: o.anchor, color: o.on > 0.5 ? ACCENT : INK }) +
  lines.map((s, k) => text(x, y + 60 + k * 54, s, { size: 46, color: SOFT, anchor: o.anchor })).join("");

// ---- larger parts ----
// A column of boxes with arrows between them. rows: [[title, sub], ...]
// draw(t, born, on): born(i) is the second box i appears, on(i) is 0 to 1
const column = (rows, o = {}) => {
  const { x = 620, w = 680, h = 138, gap = 54, top = 14 } = o;
  const y = (i) => top + i * (h + gap), mid = (i) => y(i) + h / 2;
  const draw = (t, born, on = () => 0) => rows.map(([title, sub], i) => {
    const o = go(t, born(i)), next = i + 1 < rows.length ? go(t, born(i + 1), 0.4) : 0;
    return group(next, arrow(x + w / 2, y(i) + h + 5, x + w / 2, y(i + 1) - 5, { both: true })) +
      group(o, `<g transform="translate(0 ${n((1 - o) * -24)})">${box(x, y(i), w, h, title, sub, { on: on(i) })}</g>`);
  }).join("");
  return { x, w, h, gap, y, mid, draw };
};
// Where something is that travels. stops: [[second, place], ...], a place is
// a number or [x, y]. It leaves for a stop at that second and rests there.
const MOVE = 0.8;
const travel = (t, stops) => {
  let p = stops[0][1];
  stops.forEach(([from, to], i) => {
    if (i === 0 || t < from) return;
    const a = stops[i - 1][1], q = glide(t, from, MOVE);
    p = Array.isArray(to) ? to.map((v, k) => mix(a[k], v, q)) : mix(a, to, q);
  });
  return p;
};
// the thing that travels, for example one request
const token = (x, y, size = 1) => dot(x, y, 17 * size);
const TRAIL = { color: ACCENT, width: 5 };
// A card that shows what the data looks like now. It grows with each row.
// heads: [[second, title, grey line, mono?], ...], the latest one is shown.
// rows: [[text, second], ...], second 0 = there from the start. New rows are
// blue for a moment.
const card = (t, x, y, w, heads, rows) => {
  const lh = 60, k = Math.max(heads.filter(([s]) => t >= s).length - 1, 0);
  const fresh = go(t, heads[k][0], 0.35), there = ([, s]) => (s === 0 ? 1 : go(t, s, 0.35));
  const head = ([, a, b, mono]) => {
    fits(a, w - 60, { size: 50, weight: 600, mono });
    return text(x + 30, y + 66, a, { size: 50, weight: 600, mono, color: ACCENT }) +
      text(x + 30, y + 120, b, { size: 44, color: SOFT });
  };
  return rect(x, y, w, 184 + rows.reduce((a, r) => a + there(r), 0) * lh) +
    (k > 0 ? group(1 - fresh * 2, head(heads[k - 1])) : "") + group(k > 0 ? fresh * 2 - 1 : 1, head(heads[k])) +
    line(x + 30, y + 146, x + w - 30, y + 146, { color: RULE, width: 2 }) +
    rows.map((r, i) => {
      fits(r[0], w - 60, { size: 44, mono: true });
      return group(there(r), text(x + 30, y + 204 + i * lh, r[0],
        { size: 44, mono: true, color: r[1] > 0 && t < r[1] + 2.2 ? ACCENT : INK }));
    }).join("");
};
// A piece of code. on: [[from, to, line], ...] marks a line (0 is the first)
// while the voice speaks about it. Returns 60 * lines + 48 pixels of height.
const code = (t, x, y, w, lines, on = []) =>
  rect(x, y, w, lines.length * 60 + 48, { fill: "#f6f6f6", color: RULE, width: 2 }) +
  on.map(([a, b, i]) => group(during(t, a, b),
    rect(x + 12, y + 24 + i * 60, w - 24, 60, { fill: "#dceafa", color: "none", width: 0, r: 6 }),
    rect(x + 12, y + 24 + i * 60, 7, 60, { fill: ACCENT, color: "none", width: 0, r: 3 }))).join("") +
  lines.map((s, i) => {
    fits(s, w - 64, { size: SMALLEST, mono: true });
    return text(x + 36, y + 68 + i * 60, s, { size: SMALLEST, mono: true });
  }).join("");
// A table. widths: of the columns. rows: [[second, cells, blue until?], ...]
const table = (t, x, y, widths, head, rows) => {
  const w = widths.reduce((a, b) => a + b, 0), left = (k) => x + widths.slice(0, k).reduce((a, b) => a + b, 0);
  const cells = (list, yy, o) => list.map((s, k) => {
    fits(s, widths[k] - 20, o);
    return text(left(k), yy, s, o);
  }).join("");
  return cells(head, y + 44, { size: 46, weight: 600 }) + line(x, y + 68, x + w, y + 68) +
    rows.map(([from, list, until = 0], i) => group(go(t, from, 0.4),
      cells(list, y + 124 + i * 76, { size: 44, mono: true, color: t < until ? ACCENT : INK }),
      line(x, y + 148 + i * 76, x + w, y + 148 + i * 76, { color: RULE, width: 2 }))).join("");
};
// A line of time that draws itself between two seconds of the video.
// marks: [[share of the line 0 to 1, label], ...], labels stand under it
const timeline = (t, x1, x2, y, from, to, marks) => {
  const q = clamp((t - from) / (to - from));
  return line(x1, y, x2, y, { color: RULE, width: 5 }) + (q > 0 ? line(x1, y, mix(x1, x2, q), y, TRAIL) + token(mix(x1, x2, q), y, q < 1 ? 1 : 0.6) : "") +
    marks.map(([share, label]) => group(go(t, from + share * (to - from), 0.3),
      dot(mix(x1, x2, share), y, 11), text(mix(x1, x2, share), y + 70, label, { size: 46, anchor: "middle" }))).join("");
};
// A bar for a length of time or a number. q: 0 to 1, how much of it is drawn
const bar = (x, y, w, q, o = {}) => q <= 0 ? "" : rect(x, y, w * clamp(q), o.h ?? 56, { fill: o.fill ?? ACCENT, color: "none", width: 0, r: 4 });
// Before and after in the same place: the first fades out, then the second in
const swap = (t, second, before, after) => {
  const q = go(t, second - 0.3, 0.6);
  return group(1 - q * 2, before) + group(q * 2 - 1, after);
};

// ---- captions ----
// Scenes must stay above y = 936. The space under it is for the captions.
const CAP = { size: 84, weight: 500, base: 1036 };
// One phrase at a time. The word being said gets a light blue box, a line
// under it and blue letters. Its size stays the same, so nothing moves.
function caption(t) {
  const i = PHRASES.findLastIndex((p) => t >= p[0].start - 0.08);
  if (i < 0) return "";
  const words = PHRASES[i], last = words[words.length - 1];
  if (t > last.end + 0.7) return "";
  const space = wide(" ", CAP), widths = words.map((w) => wide(w.text, CAP));
  let x = 960 - (widths.reduce((a, b) => a + b, 0) + space * (words.length - 1)) / 2;
  if (x < 40) throw new Error("caption too long: " + words.map((w) => w.text).join(" "));
  const now = t > last.end + 0.12 ? -1 : words.findLastIndex((w) => t >= w.start);
  return words.map((w, k) => {
    const at = x, on = k === now;
    x += widths[k] + space;
    return (on ? rect(at - 9, CAP.base - 80, widths[k] + 18, 108, { fill: "#dceafa", color: "none", width: 0, r: 10 }) +
        `<rect x="${n(at)}" y="${CAP.base + 14}" width="${n(widths[k])}" height="8" rx="4" fill="${ACCENT}"/>` : "") +
      text(at, CAP.base, w.text, { size: CAP.size, weight: CAP.weight, color: on ? ACCENT : INK });
  }).join("");
}
