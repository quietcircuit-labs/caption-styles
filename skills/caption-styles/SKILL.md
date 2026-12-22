---
name: caption-styles
description: Add animated word-by-word captions to a video in one of 50 styles, such as karaoke, neon, typewriter or comic. Use when someone wants captions, subtitles or on-screen lyrics on a video, a see-through caption clip for a video editor, or a styled .ass file.
---

# Caption a video

One command does it. It needs Node 18.3 or newer, Git and FFmpeg.

```sh
npx -y github:quietcircuit-labs/caption-styles <words> --style <style> --video <video>
```

1. **Get the words.** Use the `.srt`, `.vtt` or word-timed `.json` the user has. If they have none, transcribe the video with a tool that times every word, such as `whisper talk.mp4 --word_timestamps True --output_format json`. If nobody speaks and they told you what to write, use `--text "the words"` instead of a file.
2. **Pick a style.** Use the one they name. Otherwise choose from the table, and tell them which one you chose.
3. **Run it.** It saves `<video>.<style>.mp4` next to the video and leaves the original alone.
4. **Look at it.** Save a frame while someone is speaking, with `ffmpeg -ss 3 -i <result> -frames:v 1 frame.png`, and open it. If the captions cover a face or other text, move them with `--y` (0 is the top, 1 is the bottom). If they are too big, use `--scale 0.8`.

## Which style

| The video | Good picks |
| --- | --- |
| Someone talking, a tutorial, an interview | `highlight-pill` `masked-rise` `soft-box` `underline-draw` `side-bar` |
| Loud and fast: sport, sales, reactions | `big-pop` `slam` `word-stack` `comic-bang` `anime-impact` |
| Music and lyrics | `karaoke-fill` `lyric-scroll` `bouncing-ball` `wave` |
| Funny, or for children | `speech-bubble` `bubblegum` `gravity-drop` `rainbow` `text-message` |
| Scary or secret | `nightmare` `redacted` `ransom-note` `glitch` |
| A trailer, a story, a luxury product | `movie-trailer` `gold-foil` `editorial` `blur-in` `spotlight` |
| Games, tech, retro | `terminal` `arcade` `decode` `vhs` `synthwave` |

`--list` prints all 50, each with a short description.

## Other results

- **For a video editor:** use `--overlay` instead of `--video` for a see-through `.mov`. It needs FFmpeg 7 or newer.
- **Just the captions:** leave out both for an `.ass` file with its fonts inside.
- **No video to measure:** add `--size 1920x1080`. The default is 1080x1920.

## If it fails

- *Built without libass* on a Mac: run `brew install ffmpeg-full`, then put `$(brew --prefix ffmpeg-full)/bin` first on the PATH.
- *Could not find ffmpeg:* set the `FFMPEG` environment variable to its full path.
