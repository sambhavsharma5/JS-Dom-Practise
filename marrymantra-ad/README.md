# MarryMantra venue ad (9:16, 18 s, 30 fps)

Remotion 4 project. Picture and sound are both driven by `src/TIMING.ts`.

```
npm i
npm run studio          # preview
npm run render          # out/marrymantra-ad.mp4 (segments -> bloom -> -14 LUFS master)
npm run qa              # 12 stills, safe-zone overlay, frozen-frame / jump / loudness report
FRAMES=93-230 npm run render   # re-render only the segments touching those frames
ONLY=audio npm run render      # sound only, ~15 s
```

`scripts/render.mjs` uses `CHROME_BIN` or `/opt/pw-browsers` when present, otherwise Remotion downloads its own browser. `ffmpeg` must be on the PATH.

## Media is not in this repo

The repo is public, so `public/` is git-ignored: plates come from a private library and the sound effects are licensed. Put them back like this:

| Path | What |
| --- | --- |
| `public/plates/couple.mp4` | 1080x1920, 30 fps, 108+ frames |
| `public/plates/courtyard.mp4` | 1080x1920, 30 fps, 175+ frames |
| `public/plates/court_blur.mp4` | the same clip, `gblur=sigma=17` |
| `public/baked/*` | output of `tools/bake_textures.py` and `tools/bake_garlands.py` |
| `public/audio/*` | output of `tools/prep_audio.py`, then `tools/splice_bed.py` |

The `tools/` scripts read source files from `$WORK` (default `./work/`): `plates/`, `aud/`, `sfx/`, `models/`.

## Swapping in a generated couple clip

Replace `public/plates/couple.mp4` with any 1080x1920 30 fps clip of at least 108 frames, then `FRAMES=0-99 npm run render`. Nothing else changes.

## Layout

- `src/TIMING.ts` beats, scene windows, voice-over placement
- `src/theme.ts` colour, type, springs per material, easings
- `src/lib/motion.ts` camera breath, impact shake, petal flutter
- `src/components/` paper slips and stamps, 3D drum odometer, petals, type masks, motion blur, film finish
- `src/scenes/` one file per scene
- `src/AudioTimeline.tsx` every cue is tied to a `TIMING` constant
