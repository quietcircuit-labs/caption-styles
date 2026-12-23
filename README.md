# 50 caption styles for short videos

<p align="center"><a href="https://quietcircuit-labs.github.io/caption-styles/"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/hero.webp" width="100%" alt="Captions changing style with every line"></a></p>

Animated, word-by-word captions for TikTok, Reels and Shorts. Pick a style, run one command, done. No app, no account, no watermark.

**[Try all 50 with your own words →](https://quietcircuit-labs.github.io/caption-styles/)**

[Watch the 25-second demo](https://github.com/quietcircuit-labs/caption-styles/blob/main/previews/demo.mp4) · [Share image and post drafts](https://github.com/quietcircuit-labs/caption-styles/blob/main/SHARING.md)

```sh
npx caption-styles talk.srt --style neon-sign --video talk.mp4
```

That saves `talk.neon-sign.mp4`. You need [Node](https://nodejs.org) 18.3 or newer and [FFmpeg](https://ffmpeg.org/download.html).

> [!NOTE]
> **On a Mac**, the normal Homebrew `ffmpeg` can't draw captions. Run `brew install ffmpeg-full`, then `export PATH="$(brew --prefix ffmpeg-full)/bin:$PATH"`.

**Using a video editor?** Add `--overlay`. You get a see-through `.mov` to drop on top of your clip in Premiere, Resolve or Final Cut. If your editor shows a black box instead, burn the captions into the finished video.

**Just want the file?** Every preview links to its `.ass` file, fonts included, so it works on its own: `ffmpeg -i video.mp4 -vf "ass=neon-sign.ass" captioned.mp4`. To get that file with your own words in it, leave out `--video`.

**Working with Claude Code, Codex or Cursor?** Run `npx skills add quietcircuit-labs/caption-styles`, then ask for "neon captions on talk.mp4".

## The styles

<!-- styles:start -->

### Everyday

<table>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/highlight-pill.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/highlight-pill.webp" width="100%" alt="Highlight Pill captions"></a><br>
<b><code>highlight-pill</code></b><br>
<sub>A rounded pill glides from word to word.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/highlight-pill.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/highlight-pill.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/masked-rise.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/masked-rise.webp" width="100%" alt="Masked Rise captions"></a><br>
<b><code>masked-rise</code></b><br>
<sub>Words slide up from behind an invisible edge.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/masked-rise.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/masked-rise.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/karaoke-fill.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/karaoke-fill.webp" width="100%" alt="Karaoke Fill captions"></a><br>
<b><code>karaoke-fill</code></b><br>
<sub>Colour floods through each word as it is sung.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/karaoke-fill.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/karaoke-fill.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/one-word.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/one-word.webp" width="100%" alt="One Word captions"></a><br>
<b><code>one-word</code></b><br>
<sub>One big word at a time, with a springy landing.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/one-word.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/one-word.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/marker-swipe.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/marker-swipe.webp" width="100%" alt="Marker Swipe captions"></a><br>
<b><code>marker-swipe</code></b><br>
<sub>A fluorescent marker sweeps behind every spoken word.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/marker-swipe.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/marker-swipe.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/side-bar.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/side-bar.webp" width="100%" alt="Side Bar captions"></a><br>
<b><code>side-bar</code></b><br>
<sub>A coral rail anchors clean interview-style captions.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/side-bar.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/side-bar.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/clean-fade.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/clean-fade.webp" width="100%" alt="Clean Fade captions"></a><br>
<b><code>clean-fade</code></b><br>
<sub>The line waits faintly and each word lights up.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/clean-fade.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/clean-fade.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/underline-draw.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/underline-draw.webp" width="100%" alt="Underline Draw captions"></a><br>
<b><code>underline-draw</code></b><br>
<sub>A brush line draws itself under the word being said.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/underline-draw.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/underline-draw.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/soft-box.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/soft-box.webp" width="100%" alt="Soft Box captions"></a><br>
<b><code>soft-box</code></b><br>
<sub>A shaded box hugs each line while the words light up.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/soft-box.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/soft-box.js">code</a></sub>
</td>
</tr>
</table>

### Loud

<table>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/big-pop.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/big-pop.webp" width="100%" alt="Big Pop captions"></a><br>
<b><code>big-pop</code></b><br>
<sub>Heavy capitals. The spoken word jumps up in colour.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/big-pop.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/big-pop.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/slice.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/slice.webp" width="100%" alt="Slice captions"></a><br>
<b><code>slice</code></b><br>
<sub>A blade cuts each word in half and the halves snap back.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/slice.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/slice.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/slam.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/slam.webp" width="100%" alt="Slam captions"></a><br>
<b><code>slam</code></b><br>
<sub>Words crash into the screen and shake it.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/slam.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/slam.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/word-stack.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/word-stack.webp" width="100%" alt="Word Stack captions"></a><br>
<b><code>word-stack</code></b><br>
<sub>Words pile up into a poster, each stretched to fit.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/word-stack.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/word-stack.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/sticker.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/sticker.webp" width="100%" alt="Sticker captions"></a><br>
<b><code>sticker</code></b><br>
<sub>Colourful vinyl stickers slap down with a wobble.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/sticker.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/sticker.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/block-3d.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/block-3d.webp" width="100%" alt="Block 3D captions"></a><br>
<b><code>block-3d</code></b><br>
<sub>Chunky letters push out of the screen in full colour.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/block-3d.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/block-3d.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/comic-bang.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/comic-bang.webp" width="100%" alt="Comic Bang captions"></a><br>
<b><code>comic-bang</code></b><br>
<sub>Every word explodes out of a jagged comic burst.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/comic-bang.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/comic-bang.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/caution-tape.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/caution-tape.webp" width="100%" alt="Caution Tape captions"></a><br>
<b><code>caution-tape</code></b><br>
<sub>Hazard tape snaps across and gets stamped with words.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/caution-tape.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/caution-tape.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/anime-impact.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/anime-impact.webp" width="100%" alt="Anime Impact captions"></a><br>
<b><code>anime-impact</code></b><br>
<sub>Speed lines flash as slanted type slams into frame.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/anime-impact.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/anime-impact.js">code</a></sub>
</td>
</tr>
</table>

### Effects

<table>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/neon-sign.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/neon-sign.webp" width="100%" alt="Neon Sign captions"></a><br>
<b><code>neon-sign</code></b><br>
<sub>Glass tubes that flicker on, word by word.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/neon-sign.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/neon-sign.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/on-fire.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/on-fire.webp" width="100%" alt="On Fire captions"></a><br>
<b><code>on-fire</code></b><br>
<sub>Flames climb off the letters and throw sparks.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/on-fire.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/on-fire.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/laser-write.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/laser-write.webp" width="100%" alt="Laser Write captions"></a><br>
<b><code>laser-write</code></b><br>
<sub>A white-hot laser traces glowing hollow letter outlines.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/laser-write.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/laser-write.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/nightmare.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/nightmare.webp" width="100%" alt="Nightmare captions"></a><br>
<b><code>nightmare</code></b><br>
<sub>Blood-red letters that twitch, creep closer and drip.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/nightmare.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/nightmare.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/glitch.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/glitch.webp" width="100%" alt="Glitch captions"></a><br>
<b><code>glitch</code></b><br>
<sub>Words tear into slices, then settle with split colour.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/glitch.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/glitch.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/decode.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/decode.webp" width="100%" alt="Decode captions"></a><br>
<b><code>decode</code></b><br>
<sub>Scrambled characters lock into words, left to right.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/decode.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/decode.js">code</a></sub>
</td>
</tr>
</table>

### Retro

<table>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/ransom-note.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/ransom-note.webp" width="100%" alt="Ransom Note captions"></a><br>
<b><code>ransom-note</code></b><br>
<sub>Every letter cut from a different magazine.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/ransom-note.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/ransom-note.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/vhs.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/vhs.webp" width="100%" alt="VHS captions"></a><br>
<b><code>vhs</code></b><br>
<sub>Worn tape: colour bleed, smearing and a rolling tear.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/vhs.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/vhs.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/groovy.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/groovy.webp" width="100%" alt="Groovy captions"></a><br>
<b><code>groovy</code></b><br>
<sub>Seventies lettering that ripples out in warm rings.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/groovy.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/groovy.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/arcade.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/arcade.webp" width="100%" alt="Arcade captions"></a><br>
<b><code>arcade</code></b><br>
<sub>Chunky pixels, flashing colours and a cursor on every word.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/arcade.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/arcade.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/synthwave.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/synthwave.webp" width="100%" alt="Synthwave captions"></a><br>
<b><code>synthwave</code></b><br>
<sub>Chrome lettering in front of a rising striped sun.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/synthwave.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/synthwave.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/terminal.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/terminal.webp" width="100%" alt="Terminal captions"></a><br>
<b><code>terminal</code></b><br>
<sub>Glowing green text typed live into a command line.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/terminal.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/terminal.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/split-flap.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/split-flap.webp" width="100%" alt="Split-Flap captions"></a><br>
<b><code>split-flap</code></b><br>
<sub>A departure board flips its letters into place.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/split-flap.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/split-flap.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/label-maker.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/label-maker.webp" width="100%" alt="Label Maker captions"></a><br>
<b><code>label-maker</code></b><br>
<sub>Glossy plastic tape feeds out, punched letter by letter.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/label-maker.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/label-maker.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/typewriter.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/typewriter.webp" width="100%" alt="Typewriter captions"></a><br>
<b><code>typewriter</code></b><br>
<sub>Keys strike each letter onto a torn strip of paper.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/typewriter.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/typewriter.js">code</a></sub>
</td>
</tr>
</table>

### Playful

<table>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/water-fill.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/water-fill.webp" width="100%" alt="Water Fill captions"></a><br>
<b><code>water-fill</code></b><br>
<sub>Letters fill up like glasses, sloshing as they go.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/water-fill.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/water-fill.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/gravity-drop.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/gravity-drop.webp" width="100%" alt="Gravity Drop captions"></a><br>
<b><code>gravity-drop</code></b><br>
<sub>Letters rain down, bounce, then drop through the floor.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/gravity-drop.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/gravity-drop.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/speech-bubble.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/speech-bubble.webp" width="100%" alt="Speech Bubble captions"></a><br>
<b><code>speech-bubble</code></b><br>
<sub>A comic bubble springs open and fills up with words.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/speech-bubble.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/speech-bubble.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/chalk.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/chalk.webp" width="100%" alt="Chalk captions"></a><br>
<b><code>chalk</code></b><br>
<sub>Chalk lettering written live, gently wobbling.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/chalk.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/chalk.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/bubblegum.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/bubblegum.webp" width="100%" alt="Bubblegum captions"></a><br>
<b><code>bubblegum</code></b><br>
<sub>Shiny candy letters land with a squash and a stretch.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/bubblegum.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/bubblegum.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/bouncing-ball.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/bouncing-ball.webp" width="100%" alt="Bouncing Ball captions"></a><br>
<b><code>bouncing-ball</code></b><br>
<sub>A sing-along ball lands on every word right on time.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/bouncing-ball.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/bouncing-ball.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/rainbow.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/rainbow.webp" width="100%" alt="Rainbow captions"></a><br>
<b><code>rainbow</code></b><br>
<sub>Colours flow through the letters and each word hops.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/rainbow.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/rainbow.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/wave.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/wave.webp" width="100%" alt="Wave captions"></a><br>
<b><code>wave</code></b><br>
<sub>Letters surf a rolling wave and the spoken word crests.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/wave.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/wave.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/text-message.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/text-message.webp" width="100%" alt="Text Message captions"></a><br>
<b><code>text-message</code></b><br>
<sub>Captions arrive as chat bubbles, typing dots and all.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/text-message.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/text-message.js">code</a></sub>
</td>
</tr>
</table>

### Cinematic

<table>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/movie-trailer.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/movie-trailer.webp" width="100%" alt="Movie Trailer captions"></a><br>
<b><code>movie-trailer</code></b><br>
<sub>Wide capitals that drift apart over a streak of light.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/movie-trailer.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/movie-trailer.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/gold-foil.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/gold-foil.webp" width="100%" alt="Gold Foil captions"></a><br>
<b><code>gold-foil</code></b><br>
<sub>Brushed gold with a glint that sweeps across.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/gold-foil.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/gold-foil.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/lyric-scroll.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/lyric-scroll.webp" width="100%" alt="Lyric Scroll captions"></a><br>
<b><code>lyric-scroll</code></b><br>
<sub>Lyrics scroll up as you go, with the current line lit.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/lyric-scroll.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/lyric-scroll.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/spotlight.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/spotlight.webp" width="100%" alt="Spotlight captions"></a><br>
<b><code>spotlight</code></b><br>
<sub>A warm spotlight follows the voice from word to word.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/spotlight.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/spotlight.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/echo.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/echo.webp" width="100%" alt="Echo captions"></a><br>
<b><code>echo</code></b><br>
<sub>Outlined copies ripple up and down from each word.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/echo.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/echo.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/blur-in.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/blur-in.webp" width="100%" alt="Blur In captions"></a><br>
<b><code>blur-in</code></b><br>
<sub>Words drift into focus, then soften away.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/blur-in.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/blur-in.js">code</a></sub>
</td>
</tr>
<tr>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/editorial.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/editorial.webp" width="100%" alt="Editorial captions"></a><br>
<b><code>editorial</code></b><br>
<sub>Magazine type where one key word turns into italic.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/editorial.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/editorial.js">code</a></sub>
</td>
<td width="33%" align="center" valign="top">
<a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/redacted.ass"><img src="https://raw.githubusercontent.com/quietcircuit-labs/caption-styles/main/previews/redacted.webp" width="100%" alt="Redacted captions"></a><br>
<b><code>redacted</code></b><br>
<sub>Black bars slide away to reveal a leaked document.</sub><br>
<sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/ass/redacted.ass">.ass file</a> · <a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/styles/redacted.js">code</a></sub>
</td>
<td align="center"><b>Your style here</b><br><sub><a href="https://github.com/quietcircuit-labs/caption-styles/blob/main/CONTRIBUTING.md">Add one</a> in about 30 lines</sub></td>
</tr>
</table>

<!-- styles:end -->

## Getting the words

Any `.srt` or `.vtt` file works. For captions that land exactly on each word, use a transcriber that times every word:

| Tool | How |
| --- | --- |
| [Whisper](https://github.com/openai/whisper) | `whisper talk.mp4 --word_timestamps True --output_format json` |
| [whisper.cpp](https://github.com/ggml-org/whisper.cpp) | `whisper-cli -m model.bin -f talk.wav --max-len 1 --split-on-word --output-json` |
| WhisperX, Deepgram, AssemblyAI, ElevenLabs | Save the JSON they give you |

No timings? Use a `.txt` file or `--text "your words"`, and they appear at a natural speaking pace.

## Options

| Option | What it does |
| --- | --- |
| `--style`, `-s` | The look. `--list` shows them all |
| `--video`, `-v` | Burns the captions into this video |
| `--overlay` | Makes a see-through `.mov` for a video editor |
| `--out`, `-o` | Where to save the result |
| `--text`, `-t` | Words to use instead of a file |
| `--y` | How far down the captions sit, 0 to 1. The default is 0.7, or 0.74 if the video is not tall |
| `--scale` | 0.8 makes the captions smaller |
| `--size` | Frame size when there is no video, such as 1080x1920 |

Without `--video` or `--overlay` it saves an `.ass` file, which FFmpeg, mpv and VLC can play.

## From code

`npm install caption-styles` brings no other packages with it, and it runs in the browser too.

```js
import { readFile, writeFile } from 'node:fs/promises';
import { buildAss, parseWords } from 'caption-styles';
import { loadFonts, loadStyle } from 'caption-styles/node';

const style = await loadStyle('neon-sign');
const words = parseWords(await readFile('talk.srt', 'utf8')); // or your own [{ text, start, end }]
const ass = buildAss(style, words, { fonts: await loadFonts(style), width: 1080, height: 1920, embed: true });
await writeFile('talk.ass', ass);
```

## Make your own

A style is one small file: some settings and a function that draws a few words. [CONTRIBUTING.md](https://github.com/quietcircuit-labs/caption-styles/blob/main/CONTRIBUTING.md) shows the whole thing on one page, and new styles are welcome.

## Good to know

- Every style works on tall, square and wide videos, with one short word or one very long one.
- The fonts cover languages written in the Latin alphabet. Others are not supported yet.
- FFmpeg 7 or newer is best. Older ones can still burn captions into a video, but `--overlay` needs 7, and an `.ass` file with fonts inside needs 5.

## Licence

The code is [MIT](https://github.com/quietcircuit-labs/caption-styles/blob/main/LICENSE). The fonts are free to use and share under the OFL or Apache 2.0, see [fonts/licenses](https://github.com/quietcircuit-labs/caption-styles/tree/main/fonts/licenses). The web page draws captions with [JASSUB](https://github.com/ThaUnknown/jassub).
