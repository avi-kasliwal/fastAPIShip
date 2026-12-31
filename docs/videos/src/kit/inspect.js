// Look at the whole scene, ten times a second, and report what is wrong.
function inspectScene(shows) {
  const stage = document.getElementById("stage"), STEP = 0.1, LONG = 3;
  const wrong = new Map(), seen = new Map();
  const problem = (t, what) => {
    const w = wrong.get(what) ?? wrong.set(what, { from: t, times: 0 }).get(what);
    w.times += 1;
  };
  const strength = (el) => {
    let o = 1;
    for (; el && el !== stage; el = el.parentElement) o *= +(el.getAttribute("opacity") ?? 1);
    return o;
  };
  const meet = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  let last = "", since = 0, still = [0, 0];
  for (let t = 0; t < TOTAL; t += STEP) {
    const svg = window.scene(t);
    if (svg !== last) { last = svg; since = t; }
    if (t - since > still[0]) still = [t - since, since];
    stage.innerHTML = frame(svg);
    const texts = [], lines = [];
    for (const el of stage.querySelectorAll("text, circle, path, svg > rect ~ rect, g rect")) {
      const o = strength(el);
      if (o < 0.5) continue;
      const r = el.getBoundingClientRect(), words = el.textContent;
      const b = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      const name = el.tagName === "text" ? `"${words}"` : `a ${el.tagName}`;
      if (el.tagName === "text") {
        const size = +el.getAttribute("font-size") * el.getCTM().a;
        if (size < SMALLEST - 0.5) problem(t, `text smaller than ${SMALLEST}: ${name} (${Math.round(size)})`);
        if (!seen.has(words)) seen.set(words, t);
        // only the letters, without the empty space over and under them
        b.top += r.height * 0.24; b.bottom -= r.height * 0.24;
        if (o > 0.7) texts.push([b, name]);
      } else {
        const half = el.getAttribute("stroke") === "none" ? 0 : +(el.getAttribute("stroke-width") ?? 0) / 2;
        b.left -= half; b.right += half; b.top -= half; b.bottom += half;
        // a filled box hides what was painted before it
        if (el.tagName === "rect" && o > 0.9 && el.getAttribute("fill") !== "none")
          for (let i = lines.length - 1; i >= 0; i--) {
            const c = lines[i][1];
            if (c.left >= b.left && c.right <= b.right && c.top >= b.top && c.bottom <= b.bottom) lines.splice(i, 1);
          }
        if (o > 0.7) lines.push([el, b, half]);
      }
      if (b.bottom > 936) problem(t, `${name} enters the caption area (down to ${Math.round(b.bottom)})`);
      if (b.left < 30 || b.right > 1890 || b.top < 10) problem(t, `${name} is too close to the edge`);
    }
    texts.forEach(([b, name], i) => {
      for (const [c, other] of texts.slice(i + 1)) if (meet(b, c)) problem(t, `${name} is over ${other}`);
      for (const [el, c, half] of lines) {
        if (!meet(b, c)) continue;
        if (el.tagName === "circle") problem(t, `a dot is over ${name}`);
        else if (el.tagName === "rect") {
          const inside = c.left <= b.left && c.right >= b.right && c.top <= b.top && c.bottom >= b.bottom;
          if (half && !inside) problem(t, `a box edge crosses ${name}`);
        } else {
          const m = el.getCTM(), length = el.getTotalLength();
          for (let d = 0; d <= length; d += 8) {
            const p = el.getPointAtLength(d).matrixTransform(m);
            if (p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom) { problem(t, `a line crosses ${name}`); break; }
          }
        }
      }
    });
  }
  PHRASES.forEach((p) => caption(p[0].start));  // stops when one is too long
  const layout = [...wrong].filter(([, w]) => w.times >= LONG)
    .map(([what, w]) => `${w.from.toFixed(1)} s: ${what}`).concat([...misfits]);
  const named = shows.map(([id, said, shown]) => {
    const when = word(id, said), t = seen.get(shown);
    return t === undefined ? `"${shown}" is never shown`
      : t < when - 0.8 || t > when + 0.6 ? `"${shown}" shows at ${t.toFixed(1)} s, but "${said}" is said at ${when.toFixed(1)} s` : null;
  }).filter(Boolean);
  return { layout, named, still };
}
