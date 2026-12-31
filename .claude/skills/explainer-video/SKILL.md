---
name: explainer-video
description: Make one short narrated explainer video (1 to 3 minutes, animated diagram, word-by-word captions) for one section of docs/backend-for-data-engineers.html and place it in the page. Use when asked to make, remake or continue the videos of the learning document.
---

# Explainer video

Input: the `id` of a heading in `docs/backend-for-data-engineers.html`. One id, one video.
All commands run in `docs/videos/src`. The voice, the captions and the rendering run on this Mac. Never send the text to an online service.

## Steps

1. `./run progress.py next` takes the next open section and prints its folder. For a given id: `./run progress.py take ID`. If the folder has files already, continue there.
2. Read only that section of the page (`grep -n 'id="ID"'`, then read up to the next heading of the same level) and the project files it names. Sections with an id that starts with `r-` describe the course's final repo, which is not here: use what the section says.
3. Write down the one idea to remember, then the story in 4 to 7 passages that lead to it.
4. Write `script.json`, then `scene.js` (below).
5. `./run build.py NAME --draft` (2 s, or 25 s when words changed). Fix the listed problems, then look at the one contact sheet. For a closer look: `--draft 12.5,40`.
6. `./run build.py NAME` (about 1 minute), then `./run check.py NAME`. Look at its sheet once. Everything must pass.
7. `./run place.py ID`, then `./run progress.py done ID`.

Look at two or three images in total. The draft already finds small text, overlaps, late boxes and long stillness.
Do not read the kit code or other videos' folders; what you need is here. `01-app-in-one-picture` is a finished example, if something stays unclear.

## Content

- The viewer is a data engineer who learns backend. Compare with things they know (pipelines, dbt, Airflow, bridge tables) when the section does.
- Simple English. Short sentences, one fact in each, spoken style. No jokes, no "welcome", no "in this video".
- Say only what the section and the code support. Example values on cards are fine when they are ordinary (books, 2 kg), but data must keep the real field names, and an answer must not hide fields that the point depends on. Quote measured numbers exactly, with what was measured.
- Start with the problem or with something known. Then one connected story, and end with "If you remember one thing, remember this." and the one idea.
- A section with several ideas is still one story: take the two to four that matter most, link them, and leave details to the text.
- Show what text cannot: something travels, waits, grows, is compared, or happens at the same time. Do not animate a list of sentences.
- The length follows the content. Usually 60 to 150 seconds, about 2.5 words per second.

## script.json

```json
{
  "about": "one request, step by step. A shipment goes down to the database and the answer comes back.",
  "voice": "af_heart", "speed": 0.93, "lead": 0.5, "poster_at": -0.3,
  "sounds": {"Twilio": {"say": "twˈɪliˌO"}},
  "passages": [
    {"pause": 0.7, "lines": [
      {"id": "ask", "text": "A seller sends one request.", "shows": {"seller": "Client"}},
      {"id": "wait", "text": "The service asks Postgres, and waits.", "shows": {"service": "Service", "Postgres": "Postgres"}}
    ]},
    {"pause": 1.8, "lines": [{"id": "rule", "text": "If you remember one thing, remember this. Waiting is not working."}]}
  ]
}
```

- Keep `voice`, `speed` and `lead` as above. `about` describes the video for blind users: start in lower case, two sentences.
- A passage is spoken in one breath and stays under about 60 words. A line is one step of the picture; ids are your own.
- `pause` after a passage: 0.7 normal, 1.0 before a new part, 1.8 at the end.
- Marks allowed: `. , ? !` only. Each line ends with one of `. ? !`. A comma gives a short pause and is a place where captions can break.
- `shows`: word said → text in the picture that must appear at that moment (0.8 s before to 0.6 s after). It looks for the first place where that text appears, so do not use the same text twice. Give the whole text of that element, not a part of it (`"status: placed"`, not `"placed"`). Mark every box, card title or label when it is first named, at least three.
- `poster_at`: second of the still picture in the page; below zero counts from the end. The last picture should be complete and make sense alone. The contact sheet does not show it: to see it, open the `.jpg` after the build.

**Pronunciation.** `kit/sounds.json` has the words the engine says wrong, for example JSON, Postgres, async, Pydantic, Redis, pytest, OAuth, bcrypt, uv, 2cents, useQuery, 401, 422. Celery, JWT, CORS, UUID, API, SMS, URL, Docker, Compose, Depends and await are right without help. The draft prints `guessed:` for words that the engine does not know: read the sounds, and correct them in `sounds` of your own script. `say` = sounds (A as in day, I = eye, O = oh, W = ow, ʤ = j, ʧ = ch, ˈ before the stressed vowel). `words` = other words to speak, best for code names: `{"response_model": {"words": "response model"}}`. `heard` = letters as they sound, only when the timing check is wrong for that word. The caption always shows what `text` says. The check prints `heard alone`: how a second model hears the difficult words. It spells badly (POSTGRASS is fine), but a different word there means a wrong sound. Then try another word before it, or change the sentence. Other numbers need a `sounds` entry of your own, for example `"142": {"words": "one hundred forty two"}`; write 5000 without a comma in the narration, the picture may show 5,000. `"SQLAlchemy": {"words": "SQL alchemy"}` sounds right.

## scene.js

Defines `window.scene = (t) => "svg…"`: the whole picture at second `t`, 1920 × 1080. It must depend on `t` only (no random, no state). Never write times as numbers: take them from the voice. Names of the kit are taken and must not be declared again (`frame`, `pen`, `fits`, `misfits`, `esc`, `n`, `ease`, `caption`, `CAP`, `MOVE` and all functions below): the error is then only "window.scene is not a function". Do not draw empty strings: the draft reports them as too close to the edge. An indented code line in `shows` needs its leading spaces. Between two scenes, never leave the picture empty for more than a second: bring in the first box while the voice introduces the topic; its name can come with the word. `rect` is filled white: draw a frame before its contents, or give it `fill: "none"`.

```js
const L = column([["Client", "sends JSON"], ["Service", "knows the rules"], ["Postgres", "keeps the data"]], { top: 80, gap: 110 });
const born = (i) => [at("ask"), word("wait", "service"), word("wait", "Postgres")][i] - 0.1;
const X = L.x + L.w - 34;
window.scene = (t) => {
  const p = travel(t, [[0, 0], [word("wait", "service"), 1], [word("wait", "waits") - 0.4, 2]]);
  const y = mix(L.mid(0), L.mid(2), p / 2);
  return L.draw(t, born, (i) => clamp(1 - Math.abs(p - i) * 2.2)) +
    group(go(t, at("ask") + 0.4), line(X, L.mid(0), X, y, TRAIL), token(X, y));
};
```

**Time**: `at(id, share = 0)` second in a line · `cue(id).start/.end` · `word(id, "text", nth = 0)` second a word is said, without its punctuation · `go(t, from, length = 0.5)` 0→1, eased · `during(t, from, to, soft = 0.3)` 1 in between · `glide(t, from, length)` 0→1 for travel · `mix(a, b, q)` · `clamp(q)`

**Shapes** (all return strings; join with `+`): `group(opacity, ...parts)` · `text(x, y, s, {size, weight, color, mono, anchor: "start|middle|end"})`, y is the baseline · `rect(x, y, w, h, {fill, color, width, r})` · `dot(x, y, r, {fill, color, width})` · `line(x1, y1, x2, y2, {color, width, dash})` · `grow(q, x1, y1, x2, y2, o)` a line that draws itself · `arrow(x1, y1, x2, y2, {both, color, dash})` · `box(x, y, w, h, title, sub, {on})` · `note(x, y, title, [lines], {on, anchor})` label without a box · `tick(x, y, label)` a check mark with a word (not a mark on an axis) · `wide(s, {size, weight, mono})` width in pixels

**Parts**
- `column(rows, {x = 620, w = 680, h = 138, gap = 54, top = 14})` → `{x, w, h, y(i), mid(i), draw(t, born, on)}`: boxes with arrows between them. Five fill the height exactly.
- `travel(t, [[second, place], …])`: place of something that moves; a place is a number or `[x, y]`. It leaves at that second and arrives 0.8 s later. `token(x, y, size = 1)` draws it, `TRAIL` is the style for the line behind it.
- `card(t, x, y, w, heads, rows)`: what the data looks like now. heads `[[second, title, grey line, mono?]]`, rows `[[text, second]]`, 0 = from the start. Height 184 + 60 per row; the middle of row i is at y + 189 + 60 × i; rows hold (w - 60) / 26.5 letters, so 17 at w 520 and 21 at w 620. It is visible from the start: wrap it in `group(go(t, …), card(…))` to let it appear.
- `code(t, x, y, w, lines, [[from, to, line]])`: code, with the spoken line marked; line 0 is the first, and several can be marked at once. Height 48 + 60 per line, 25 px per letter. At most 8 lines. No empty lines: the draft reports them as too close to the edge.
- `table(t, x, y, widths, head, [[second, cells, blueUntil?]])`: 148 high plus 76 per row.
- `timeline(t, x1, x2, y, from, to, [[share, label]])`, `bar(x, y, w, q, {fill, h})`: for things that take time. Draw lengths to scale. In `timeline`, y is the line, and `from`/`to` are the seconds of the video in which it draws itself. In `bar`, (x, y) is the top left corner, w the full width, and q how much of it is drawn.
- For smaller boxes with code names (a graph of functions), use `rect` with a mono 44 title, weight 600, and a grey 42 line. A step that has not run yet is grey (`RULE` border), the running one is blue, a finished one is ink.
- `swap(t, second, before, after)`: before and after in the same place.

## Style

- White background. Colours only `INK` (#1c1c1c), `SOFT` (#666, second lines), `RULE` (#d0d0d0, thin lines), `ACCENT` (#0b5cad). Blue means "this is being talked about now" or "this moves". Everything else is ink and grey. For something wrong use words and a dashed line, not red.
- System sans font; `mono` only for code, columns and HTTP lines. Box titles 56, labels 58, card titles 50, second lines 45, code 42. **Nothing smaller than 42.**
- Lines are 3 px, busy boxes 7 px blue (`on`), dashed helper lines `{dash: "4 12", width: 4, color: SOFT}`, corners 8.
- The scene stays between x 40 and 1880, y 14 and 930. Below that are the captions, which are drawn for you.
- A part appears when it is named (fade in 0.5 s, start 0.1 s before the word) and stays in its place. Parts that are not needed now fade to 0.3 or leave. Aim for at most 7 things at full strength; a closing picture of the whole may have more.
- Boxes stay still; data travels between them: one dot (radius 17) with a trail, 0.8 s for each move, and it rests while the voice explains. It must not pass over text, so put labels above or below its path. A request goes down on the right side of the boxes and the answer comes back up on the left side.
- Something should move at least every 5 seconds (7 is the limit), and only what the voice speaks about.
- Avoid: icons, emoji, shadows, gradients, bouncing, zooming, spinning, slides with bullet points, full sentences that repeat the voice, a title card.
- Keep the same names and order as the document: Client, Router, Service, Session, Postgres from top to bottom.

## Rules for a batch

- Finish one video completely (built, checked, placed, marked done) before you start another. The tokens can end at any time, and a finished video counts.
- Touch only your own video folder. Do not edit `kit/`, other videos or anything else in the page. If the kit lacks something, draw it in your `scene.js` and say so in your report, together with the `sounds` you added.
- At most two agents at the same time. Rendering waits for its turn by itself; the list and the page are safe to update together.
- No commits. No changes to `pyproject.toml`, `uv.lock` or `.gitignore`. `progress.py done` removes the work files.
- Report in a few lines: id, length, the one idea, the check result, words whose sound a person should listen to, and what was missing in the kit.

**Test build**, which changes nothing in the real page: keep the video folder anywhere, use its path as NAME with `--out DIR` for `build.py` and `check.py`, then `./run place.py ID --folder PATH --out DIR --page COPY.html`. Leave out `progress.py`.
