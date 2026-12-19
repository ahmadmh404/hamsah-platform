"""Generates a tiny placeholder asset kit + narration so the renderer can be tested without TTS or art.
Real kit: illustrated backgrounds and transparent character sprites (see docs/backend/v2-story-pipeline.md)."""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

out = Path(sys.argv[1]); (out / "kit/backgrounds").mkdir(parents=True, exist_ok=True)
(out / "kit/characters").mkdir(parents=True, exist_ok=True); (out / "audio").mkdir(exist_ok=True)

W, H = 1920, 1080
palettes = [("#F3D9C4", "#E8B98F"), ("#D8E6DC", "#9DBFAE"), ("#F1E4D0", "#D9C09A"), ("#CFE0E8", "#93B7C8")]
for i, (a, b) in enumerate(palettes):
    im = Image.new("RGB", (W, H), a); d = ImageDraw.Draw(im)
    d.rectangle([0, int(H * 0.7), W, H], fill=b)                       # floor
    d.ellipse([W * 0.7, H * 0.08, W * 0.7 + 220, H * 0.08 + 220], fill="#FFF3C9")  # sun / lamp
    for k in range(5):                                                   # soft shapes
        d.rounded_rectangle([200 + k * 330, 620, 360 + k * 330, 780], 30, fill=b)
    im.save(out / f"kit/backgrounds/bg{i}.png")

for name, col in (("bear_calm", "#8B5E3C"), ("bear_upset", "#7A4F31")):
    s = Image.new("RGBA", (600, 700), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
    d.ellipse([100, 250, 500, 690], fill=col); d.ellipse([140, 60, 460, 380], fill=col)
    d.ellipse([130, 40, 230, 140], fill=col); d.ellipse([370, 40, 470, 140], fill=col)
    eye = 18 if name == "bear_calm" else 10
    d.ellipse([230, 200, 230 + eye, 200 + eye], fill="#222"); d.ellipse([350, 200, 350 + eye, 200 + eye], fill="#222")
    s.save(out / f"kit/characters/{name}.png")

# 8 scenes of narration stand-ins: speech-like tone bursts of realistic length (13-17 s each)
scenes, lens = [], [14, 15, 13, 16, 15, 14, 17, 13]
for i, L in enumerate(lens):
    wav = out / f"audio/s{i}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i",
                    f"sine=frequency={180 + 15 * i}:duration={L}", "-af", "tremolo=f=3.5:d=0.8,volume=0.5", str(wav)], check=True)
    scenes.append({
        "id": f"s{i}",
        "background": f"kit/backgrounds/bg{i % 4}.png",
        "characters": [{"sprite": "kit/characters/" + ("bear_upset" if i in (2, 3) else "bear_calm") + ".png",
                        "x": 0.5, "y": 0.92, "height": 0.62}],
        "motion": ["zoom_in", "pan_right", "zoom_out", "pan_left"][i % 4],
        "narration": {"text": f"مشهد تجريبي رقم {i + 1}.", "audio": f"audio/s{i}.wav"},
    })
json.dump({"manifestVersion": 1, "storyId": "demo", "locale": "ar", "width": 1280, "height": 720, "fps": 25,
           "leadSeconds": 0.6, "tailSeconds": 1.2, "crossfadeSeconds": 0.7, "scenes": scenes},
          open(out / "manifest.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("demo kit written to", out)
