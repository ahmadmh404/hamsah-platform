#!/usr/bin/env python3
"""StoryManifest -> story.mp4 + captions.vtt + qa.json using only ffmpeg/ffprobe and Pillow.
Usage: render_story.py <workdir containing manifest.json> <outdir>
Pipeline stages implemented here: compose frames (S3), assemble video+audio+captions (S5), QA gates (S6)."""
import json, re, subprocess, sys, time
from pathlib import Path
from PIL import Image

MIN_S, MAX_S, MAX_MB = 120, 240, 40

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr[-1500:])
    return r

def duration(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]).stdout)

def compose(scene, root, out_png):
    """Deterministic compositing of kit assets: background + character sprites. No generated imagery."""
    bg = Image.open(root / scene["background"]).convert("RGBA")
    W, H = bg.size
    for c in scene["characters"]:
        sp = Image.open(root / c["sprite"]).convert("RGBA")
        h = int(H * c["height"]); w = int(sp.width * h / sp.height)
        sp = sp.resize((w, h), Image.LANCZOS)
        bg.alpha_composite(sp, (int(W * c["x"] - w / 2), int(H * c["y"] - h)))
    bg.convert("RGB").save(out_png)

def zoompan(motion, frames, w, h, fps):
    # slow, <= 15% scale change (design-system motion rule). Source frame is 1920x1080, output w x h.
    z = {"zoom_in": f"1+0.15*on/{frames}", "zoom_out": f"1.15-0.15*on/{frames}",
         "pan_left": "1.10", "pan_right": "1.10"}[motion]
    x = {"pan_right": f"(iw-iw/zoom)*on/{frames}", "pan_left": f"(iw-iw/zoom)*(1-on/{frames})"}.get(motion, "iw/2-iw/zoom/2")
    return f"zoompan=z='{z}':x='{x}':y='ih/2-ih/zoom/2':d={frames}:s={w}x{h}:fps={fps}"

def vtt_time(t):
    return f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}"

def main(work, out):
    work, out = Path(work), Path(out); out.mkdir(parents=True, exist_ok=True)
    m = json.load(open(work / "manifest.json", encoding="utf-8"))
    W, H, fps = m["width"], m["height"], m["fps"]
    lead, tail, xf = m["leadSeconds"], m["tailSeconds"], m["crossfadeSeconds"]
    t0 = time.time(); frames_dir = out / "frames"; frames_dir.mkdir(exist_ok=True)

    scenes, t = [], 0.0
    for i, s in enumerate(m["scenes"]):
        png = frames_dir / f"{i}.png"; compose(s, work, png)
        a = work / s["narration"]["audio"]; ad = duration(a)
        d = lead + ad + tail
        scenes.append({**s, "png": png, "audio": a, "dur": d, "start": t, "audio_dur": ad})
        t += d - xf
    total = t + xf

    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for s in scenes: cmd += ["-loop", "1", "-t", f"{s['dur']:.3f}", "-i", str(s["png"])]
    for s in scenes: cmd += ["-i", str(s["audio"])]
    n = len(scenes); fc = []
    for i, s in enumerate(scenes):
        frames = int(round(s["dur"] * fps))
        fc.append(f"[{i}:v]scale=2560:1440,setsar=1,{zoompan(s['motion'], frames, W, H, fps)},format=yuv420p[v{i}]")
    prev = "v0"; offset = 0.0
    for i in range(1, n):
        offset += scenes[i - 1]["dur"] - xf
        fc.append(f"[{prev}][v{i}]xfade=transition=fade:duration={xf}:offset={offset:.3f}[x{i}]"); prev = f"x{i}"
    for i, s in enumerate(scenes):
        ms = int((s["start"] + lead) * 1000)
        fc.append(f"[{n + i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{i}]")
    fc.append("".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,loudnorm=I=-18:TP=-2:LRA=7[aout]")
    cmd += ["-filter_complex", ";".join(fc), "-map", f"[{prev}]", "-map", "[aout]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p", "-r", str(fps),
            "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-t", f"{total:.3f}", str(out / "story.mp4")]
    run(cmd)
    render_s = time.time() - t0

    cues = ["WEBVTT", ""]
    for i, s in enumerate(scenes):
        a0 = s["start"] + lead
        cues += [str(i + 1), f"{vtt_time(a0)} --> {vtt_time(a0 + s['audio_dur'])}", s["narration"]["text"], ""]
    (out / "captions.vtt").write_text("\n".join(cues), encoding="utf-8")

    # ---- QA gates (S6) ----
    mp4 = out / "story.mp4"; dur = duration(mp4); mb = mp4.stat().st_size / 1e6
    black = run(["ffmpeg", "-i", str(mp4), "-vf", "blackdetect=d=0.5:pix_th=0.05", "-an", "-f", "null", "-"]).stderr.count("black_start")
    sil = run(["ffmpeg", "-i", str(mp4), "-af", "silencedetect=n=-45dB:d=4", "-vn", "-f", "null", "-"]).stderr
    long_silences = len(re.findall("silence_start", sil))
    ln = run(["ffmpeg", "-i", str(mp4), "-af", "loudnorm=print_format=json", "-vn", "-f", "null", "-"]).stderr
    lufs = float(re.search(r'"input_i"\s*:\s*"(-?[\d.]+)"', ln).group(1))
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(mp4)]).stdout)["streams"]
    vcodec = next(x for x in probe if x["codec_type"] == "video")
    qa = {"duration_s": round(dur, 1), "duration_ok": MIN_S <= dur <= MAX_S, "size_mb": round(mb, 1), "size_ok": mb <= MAX_MB,
          "black_segments": black, "silences_over_4s": long_silences, "loudness_lufs": lufs,
          "loudness_ok": -21 <= lufs <= -15, "codec": vcodec["codec_name"], "resolution": f"{vcodec['width']}x{vcodec['height']}",
          "render_seconds": round(render_s, 1), "realtime_factor": round(dur / render_s, 2)}
    qa["passed"] = all([qa["duration_ok"], qa["size_ok"], black == 0, long_silences == 0, qa["loudness_ok"]])
    json.dump(qa, open(out / "qa.json", "w"), indent=2); print(json.dumps(qa, indent=2))
    return 0 if qa["passed"] else 1

if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
