#!/usr/bin/env python3
"""DotWhyFolio (@dotwhyfolio) Studio CLI: scaffold Reels (9:16) & YouTube (16:9), sync audio, and render covers/thumbnails."""
import argparse
import os
import re
import shutil
import subprocess
import tempfile

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_local_lib = os.path.join(STUDIO, "lemo-opuscar")
LIB = os.environ.get("LEMO_OPUSCAR_HOME") or (
    _local_lib if os.path.isdir(_local_lib) else "/Users/sekharmaaram/lemo-opuscar"
)
NODE_PATH = os.environ.get("PATH", "")


def project_dir(slug, youtube=False):
    return os.path.join(STUDIO, "youtube" if youtube else "reels", slug)


def _symlink_shared(d, assets):
    for fname in assets:
        dst = os.path.join(d, "assets", fname)
        src = os.path.join(STUDIO, "shared", fname)
        if not os.path.exists(dst):
            try:
                os.symlink(os.path.relpath(src, os.path.dirname(dst)), dst)
            except OSError:
                shutil.copyfile(src, dst)


def _write_build_sh(d, out_mp4, size):
    build_sh = os.path.join(d, "build.sh")
    with open(build_sh, "w", newline="\n") as f:
        f.write(f"""#!/bin/sh
set -e
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${{LIB:-{LIB.replace(os.sep, "/")}}}
export LIB
cd "$LIB"
PY="$LIB/.venv/bin/python"
[ -f "$LIB/.venv/Scripts/python.exe" ] && PY="$LIB/.venv/Scripts/python.exe"
node core/render/events.mjs "$HERE" --size {size}
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size {size} --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/{out_mp4}" 30 0
""")
    os.chmod(build_sh, 0o755)


def cmd_init(args):
    d = project_dir(args.slug, youtube=False)
    for sub in ("assets", "out", "stills"):
        os.makedirs(os.path.join(d, sub), exist_ok=True)
    _symlink_shared(d, ("map_data.js", "india_states.js", "curio_ui.js"))
    shutil.copyfile(os.path.join(STUDIO, "shared", "mix_template.py"), os.path.join(d, "mix.py"))
    _write_build_sh(d, f"{args.slug}.mp4", "1080x1920")

    cfg = os.path.join(d, "cover_config.js")
    if not os.path.exists(cfg):
        with open(cfg, "w") as f:
            f.write("""window.COVER_CONFIG = {
  badge: "DOTWHYFOLIO  ·  NEW REEL",
  hudTiles: ["?", "?", ":", "?", "?"],
  hudSuffix: "WHY",
  title1: "టైటిల్ లైన్ 1",
  title2: "టైటిల్ లైన్ 2?",
  en: "SUBTITLE IN ENGLISH",
  pill: "పూర్తి వివరాలు రీల్ లో చూడండి!",
  lon: 81.5, lat: 21.5, spanLon: 34.0,
  pinLon: 82.5, pinLat: 25.44, meridianLon: null
};
""")
    print("Scaffolded Reel (9:16):", d)


def cmd_yt_init(args):
    d = project_dir(args.slug, youtube=True)
    for sub in ("assets", "out", "stills"):
        os.makedirs(os.path.join(d, sub), exist_ok=True)
    _symlink_shared(d, ("map_data.js", "india_states.js", "curio_ui.js", "yt_ui.js"))
    shutil.copyfile(os.path.join(STUDIO, "shared", "mix_template.py"), os.path.join(d, "mix.py"))
    _write_build_sh(d, f"{args.slug}_youtube.mp4", "1920x1080")

    cfg = os.path.join(d, "thumbnail_config.js")
    if not os.path.exists(cfg):
        with open(cfg, "w") as f:
            f.write("""window.THUMB_CONFIG = {
  badge: "DOTWHYFOLIO · EXPLAINED",
  leftTile: "BEFORE",
  rightTile: "NOW",
  title1: "టైటిల్ లైన్ 1...",
  title2: "కీ హైలైట్ లైన్!",
  title3: "ఎలా పని చేస్తుంది?",
  pill: "పూర్తి వివరాలు తెలుగులో!",
  lon: 80.5, lat: 21.5, spanLon: 32.0,
  pinLon: 78.48, pinLat: 17.38
};
""")

    meta = os.path.join(d, "youtube_metadata.txt")
    if not os.path.exists(meta):
        with open(meta, "w") as f:
            f.write("""# YouTube Metadata — DotWhyFolio (@dotwhyfolio)

## Title Options (< 65 chars ideal)
1. 
2. 

## Description
(Opening 2-line curiosity summary matching hook)

### Chapters
00:00 Hook

Follow DotWhyFolio (@dotwhyfolio) for clean visual explainers on how the world really works.

#DotWhyFolio
""")
    print("Scaffolded YouTube (16:9):", d)


def cmd_sync_audio(args):
    d = project_dir(args.slug, youtube=args.youtube)
    os.makedirs(os.path.join(d, "assets"), exist_ok=True)
    wav_out = os.path.join(d, "assets", "voiceover.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-i", args.audio, "-vn", "-acodec", "pcm_s16le", "-ar", "48000", "-ac", "1", wav_out],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav_out]
    ).decode().strip())
    res = subprocess.run(
        ["ffmpeg", "-i", wav_out, "-af", "silencedetect=noise=-34dB:d=0.22", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", res.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", res.stderr)]
    segs, cur = [], 0.0
    for s, e in zip(starts, ends):
        if s - cur > 0.1:
            segs.append((round(cur, 2), round(s, 2), round(e - s, 2)))
        cur = e
    if dur - cur > 0.1:
        segs.append((round(cur, 2), round(dur, 2), 0.0))

    print(f"Audio synced -> {wav_out} ({dur:.2f}s, {len(segs)} speech segments)")
    for i, (a, b, g) in enumerate(segs, 1):
        mark = "  <=== PARAGRAPH" if g >= 0.48 else ""
        print(f"  {i:3d}: {a:6.2f} -> {b:6.2f}  (dur={b-a:5.2f}s, gap={g:.2f}s){mark}")


def _render_static(html_name, cfg_name, out_name, size, slug, youtube=False):
    d = project_dir(slug, youtube=youtube)
    tmp = tempfile.mkdtemp(prefix=f"render_{slug}_{size}_")
    os.makedirs(os.path.join(tmp, "assets"), exist_ok=True)
    shutil.copyfile(os.path.join(STUDIO, "shared", html_name), os.path.join(tmp, "index.html"))
    for dep in ("map_data.js", "india_states.js"):
        src = os.path.join(STUDIO, "shared", dep)
        if os.path.exists(src):
            shutil.copyfile(src, os.path.join(tmp, "assets", dep))
    fonts_src = os.path.join(STUDIO, "shared", "fonts")
    if os.path.isdir(fonts_src):
        shutil.copytree(fonts_src, os.path.join(tmp, "fonts"), dirs_exist_ok=True)
    cfg = os.path.join(d, cfg_name)
    if os.path.exists(cfg):
        shutil.copyfile(cfg, os.path.join(tmp, cfg_name))
    env = os.environ.copy()
    env["PATH"] = NODE_PATH
    subprocess.run(
        ["node", "core/render/still.mjs", tmp, "0", "--size", size, "--out", d],
        cwd=LIB, env=env, check=True,
    )
    out_path = os.path.join(d, out_name)
    shutil.move(os.path.join(d, "t_0.jpg"), out_path)
    shutil.rmtree(tmp, ignore_errors=True)
    print("Rendered:", out_path)


def cmd_cover(args):
    _render_static("cover.html", "cover_config.js", f"cover_{args.slug}.jpg", "1080x1920", args.slug, youtube=False)


def cmd_thumb(args):
    _render_static("thumbnail.html", "thumbnail_config.js", f"thumbnail_{args.slug}.jpg", "1920x1080", args.slug, youtube=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    sp = p.add_subparsers(dest="cmd", required=True)
    p1 = sp.add_parser("init"); p1.add_argument("slug"); p1.set_defaults(fn=cmd_init)
    p1y = sp.add_parser("yt-init"); p1y.add_argument("slug"); p1y.set_defaults(fn=cmd_yt_init)
    p2 = sp.add_parser("sync-audio"); p2.add_argument("slug"); p2.add_argument("audio"); p2.add_argument("--youtube", action="store_true"); p2.set_defaults(fn=cmd_sync_audio)
    p3 = sp.add_parser("cover"); p3.add_argument("slug"); p3.set_defaults(fn=cmd_cover)
    p4 = sp.add_parser("thumb"); p4.add_argument("slug"); p4.set_defaults(fn=cmd_thumb)
    a = p.parse_args()
    a.fn(a)
