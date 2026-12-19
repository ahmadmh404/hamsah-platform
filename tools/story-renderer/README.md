# story-renderer (prototype)

Turns a story manifest into `story.mp4`, `captions.vtt` and `qa.json` with ffmpeg 6 and Pillow. Proves the pipeline in `docs/backend/v2-story-pipeline.md`; it is not production code (no queue, no upload, placeholder art and narration).

```
python3 make_demo_kit.py <workdir>          # placeholder backgrounds, character poses, tone narration, manifest
python3 render_story.py <workdir> <outdir>  # compose frames, encode, run QA gates; exit 1 if a gate fails
```

Requires `ffmpeg`, `ffprobe`, Python 3 and Pillow. Captions are written as a separate WebVTT file so ffmpeg never has to shape Arabic text.
Measured on 2 CPUs: 126.5 s video in 24.9 s, 2.6 MB, all gates passed.
Manifest shape: see `make_demo_kit.py` (scenes with background, character sprites, motion, narration text and audio file).
