# Make a caption style

A style is one small file in `styles/`. You describe the look, draw one page of words at a time, and the engine handles timing, line breaks, measuring and the `.ass` format.

You need Node 20 and FFmpeg 7, or newer. There is nothing else to install.

```js
// styles/my-style.js
import { ease, tween } from '../lib/index.js';

export default {
  name: 'My Style',
  group: 'Playful',                      // Everyday, Loud, Effects, Retro, Playful or Cinematic
  about: 'One short sentence that says what it does.',
  sample: 'the words shown in the preview',   // 4 to 8 words, ideally funny
  scene: 'night',                        // preview background, any name from tools/scenes
  perPage: 3,                            // most words on screen at once
  base: { font: 'Anton', size: 140, color: '#ffffff', outline: 8 },

  draw(page, c) {
    for (const word of c.layout(page.words)) {
      c.text(word, {
        from: word.start, to: page.end,
        ...tween({ scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1 }, { ms: 200, curve: ease.back }),
      });
    }
  },
};
```

See it, then check it:

```sh
node tools/preview.mjs my-style --sheet    # 12 frames in .cache/my-style.png
node tools/preview.mjs my-style            # the animation, previews/my-style.webp
STYLE=my-style node --test test/styles.test.mjs
```

In PowerShell, set the variable first: `$env:STYLE = 'my-style'`. If FFmpeg is not on your PATH, set `FFMPEG` to its full path.

## Settings

| Field | Meaning | Default |
| --- | --- | --- |
| `perPage` | Most words on screen at once | 4 |
| `maxChars` | Most characters on screen at once | 24 |
| `case` | `'upper'` or `'lower'` | as typed |
| `punctuation` | `'drop'` removes trailing `. , ; :` | kept |
| `hold` | Seconds a page stays after its last word | 0.35 |
| `pace` | Speed of the preview's speech. 0.8 is slower | 1 |
| `fonts` | Extra font names, if you use more than `base.font` | |
| `base` | The normal look: any property from the table below | white, size 96 |

If a style needs to see every page at once, such as a scrolling list, write `drawAll(pages, c)` instead of `draw(page, c)`.

## Time and place

Times are in seconds. Sizes and positions are in pixels on a video 1080 wide, and x and y are always the **centre**, measured to the middle of the capital letters.

- `page`: `words`, `start`, `end`, `index`, `last`, `text`
- a word: `text`, `start`, `end`, and `until`, the moment the next word begins
- `c.x`, `c.y`: the middle of the caption area. `c.W`, `c.H`: the video. `c.maxWidth`: the widest a line should be

## Drawing

| Call | What it does |
| --- | --- |
| `c.layout(words, { size, gap, lineHeight, maxWidth, align })` | Places words on centred lines and shrinks them to fit. Each word gains `x`, `y`, `w`, `size` and `line`. The list has `width`, `height`, `top`, `bottom`, `left`, `right`, `size` and `lines`. |
| `c.letters(word)` | Splits a placed word into letters you can move separately. |
| `c.text(what, { from, to, ... })` | Draws a word, a letter or a string. |
| `c.shape(shape, { from, to, x, y, color, ... })` | Draws a shape. |
| `c.play(what, { from, to, ms, curve, ... }, p => ({ ... }))` | Animates anything for `ms`, then holds. `p` goes from 0 to 1. Return any properties, including `x`, `y` and `shape`. Use it for movement and morphing. `fade: [in, out]` works here too. |
| `c.frames(from, to)` | Loops over video frames: `for (const f of c.frames(a, b))` gives `f.from`, `f.to`, `f.t`, `f.p`. For things that never stop moving. |
| `c.gradient(what, { colors, from, to })` | Fills text with a colour ramp. |
| `c.glow(what, { color, radius, from, to })` | Soft light. Draw the text on a higher `layer`. |
| `c.measure(text, { font, size })`, `c.fit(text, width, { font, max })` | Width of text, and the size that makes text a given width. |
| `c.random(...seed)` | Repeatable random numbers: `const r = c.random(page.index); r(-5, 5)`. Never use `Math.random()`. |

`tween(from, to, { ms, delay, curve })` animates properties without extra events. Spread it into `c.text`. Use it for scale, opacity, colour, blur and rotation, and `c.play` when `x` or `y` changes. Curves are `ease.linear`, `in`, `out`, `inOut`, `back`, `spring` and `bounce`.

Shapes: `rect(w, h)`, `roundRect(w, h, r)`, `circle(r)`, `ellipse(rx, ry)`, `star(points, outer, inner)`, `polygon([[x, y], ...])` and `strip(w, h, { top, bottom })` for wavy or torn edges. To place a shape by its own 0,0 point instead of its centre, spread `...shape.pin(x, y)`. As a mask, use `clip: shape.at(x, y)` to show only what is inside it, or `hide: shape.at(x, y)` for the opposite. A plain box is `clip: [left, top, right, bottom]`.

## Properties

These work in `c.text`, `c.shape`, `tween` and `base`.

| | |
| --- | --- |
| Place | `x`, `y`, `layer` (higher is in front), `align: 'left' \| 'center' \| 'right'` |
| Text | `font`, `size`, `spacing` |
| Colour | `color`, `outlineColor`, `shadowColor` |
| Opacity, 0 to 1 | `opacity`, `textOpacity`, `outlineOpacity`, `shadowOpacity` |
| Edges | `outline`, `shadow`, `shadowX`, `shadowY`, `blur` |
| Transform | `scale`, `scaleX`, `scaleY` (1 is normal), `rotate`, `rotateX`, `rotateY` in degrees, `skewX` |
| Mask | `clip`, `hide` |
| Fade | `fade: [in, out]` in milliseconds |

`fade` and shape masks cannot go inside a `tween`; a plain box `clip` can. A misspelled property throws an error, so typos never fail silently.

## Before you open a pull request

- The words are easy to read at phone size, in one glance.
- Every word appears when it is spoken, not before the page does.
- It looks right with one short word and with one very long word.
- It is clearly different from the styles that are already here.
- Tests pass: `node --test`
- You ran `node tools/build.mjs`, which updates the `.ass` file and the README. Your picture shows up in the README once the style is merged.

New fonts must be free to redistribute (OFL or Apache 2.0). Add the `.ttf` to `fonts/` and its licence to `fonts/licenses/`.
