"""Render the hero video (img/hero-video/hero-d.mp4, hero-m.mp4) from real job photos.

It should feel like someone walked through the finished terrace with a gimbal camera:
  * every photo gets a depth map (Depth Anything V2, ONNX, see depth() below),
  * each shot is a real 3D camera move (forward / sideways) – pixels are re-projected by their depth,
    so near steps slide past faster than the house behind them (parallax),
  * a slight, slow "handheld" sway + tiny roll on top,
  * soft cross-fades between shots; the end fades into the start so the video loops without a cut,
  * one gentle colour grade + vignette for all shots.
Only the real photos are used – nothing is generated or invented.

Setup: pip install opencv-python-headless numpy onnxruntime ; ffmpeg on PATH ;
       model: https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vits.onnx
Usage (repo root): python tools/hero_video.py photos_dir out_dir [d|m|dm] [path/to/depth_anything_v2_vits.onnx]
  photos_dir must contain the files named in SHOTS.
"""
import os
import subprocess
import sys

import cv2
import numpy as np

FPS = 30
XF = 1.0        # cross-fade seconds
OS = 1.24       # overscan: render bigger, crop the centre – warped borders never show
MODEL = sys.argv[4] if len(sys.argv) > 4 else os.path.expanduser("~/models/depth_anything_v2_vits.onnx")

# file, seconds, landscape crop box, portrait crop box (fractions x0,y0,x1,y1), camera move
#   dz = forward (scene units; near ground ≈ 1, house ≈ 3–6), dx/dy = sideways/up
SHOTS = [
    ("steps-low.jpg", 4.4, (0.00, 0.12, 1.00, 0.68), (0.05, 0.06, 0.95, 1.00), dict(dz=0.58, dx=0.10, dy=-0.03)),
    ("planter.jpg",   4.2, (0.00, 0.18, 1.00, 0.74), (0.06, 0.04, 0.94, 0.96), dict(dz=0.42, dx=0.20, dy=0.04)),
    ("terrace.jpg",   5.4, (0.00, 0.02, 1.00, 0.98), (0.28, 0.00, 0.80, 1.00), dict(dz=0.72, dx=0.16, dy=-0.04)),
    ("detail.jpg",    4.2, (0.00, 0.16, 1.00, 0.72), (0.08, 0.08, 0.92, 0.98), dict(dz=0.20, dx=-0.24, dy=0.00)),
]

_sess = None


def depth(im):
    """Depth Anything V2 (small) via onnxruntime. Returns 0..1, 1 = near. Averaged with the mirrored run."""
    global _sess
    import onnxruntime as ort
    if _sess is None:
        _sess = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"])
    name = _sess.get_inputs()[0].name
    h, w = im.shape[:2]
    x = cv2.resize(im, (518, 518), interpolation=cv2.INTER_CUBIC)[:, :, ::-1].astype(np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    a = _sess.run(None, {name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
    b = _sess.run(None, {name: x[:, ::-1].copy().transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()[:, ::-1]
    d = cv2.resize((a + b) / 2, (w, h), interpolation=cv2.INTER_CUBIC)
    lo, hi = np.percentile(d, [1, 99.5])
    return np.clip((d - lo) / (hi - lo), 0, 1)


def grade(img):
    f = img.astype(np.float32) / 255.0
    f = 0.03 + 0.95 * f
    f = f + 0.10 * (f - 0.5) * (1 - np.abs(2 * f - 1))
    lum = f.mean(axis=2, keepdims=True)
    shadow, light = np.clip(1 - lum * 2, 0, 1), np.clip(lum * 2 - 1, 0, 1)
    f[..., 0] += 0.018 * shadow[..., 0] - 0.012 * light[..., 0]
    f[..., 2] += -0.008 * shadow[..., 0] + 0.020 * light[..., 0]
    gray = f.mean(axis=2, keepdims=True)
    f = gray + (f - gray) * 0.92
    return np.clip(f * 255, 0, 255).astype(np.uint8)


def vignette(w, h, strength=0.22):
    y, x = np.ogrid[-1:1:h * 1j, -1:1:w * 1j]
    r = np.sqrt((x * 0.85) ** 2 + y ** 2)
    return (1 - strength * np.clip((r - 0.55) / 0.75, 0, 1) ** 1.6)[..., None].astype(np.float32)


def ease(t):  # gimbal-like: gentle start/end, steady middle
    return t - 0.16 * np.sin(2 * np.pi * t) / (2 * np.pi)


def shake(t, seed):
    """Slow, small hand/gimbal sway: (dx, dy in scene units, roll in degrees)."""
    r = np.random.default_rng(seed)
    p = r.uniform(0, 2 * np.pi, 6)
    sx = 0.0025 * (np.sin(2 * np.pi * 0.31 * t + p[0]) + 0.5 * np.sin(2 * np.pi * 0.73 * t + p[1]))
    sy = 0.002 * (np.sin(2 * np.pi * 0.27 * t + p[2]) + 0.5 * np.sin(2 * np.pi * 0.61 * t + p[3]))
    roll = 0.07 * (np.sin(2 * np.pi * 0.19 * t + p[4]) + 0.4 * np.sin(2 * np.pi * 0.53 * t + p[5]))
    return sx, sy, roll


def prepare(img, dep, box, W, H):
    """Crop the box to the output aspect (+ overscan) and scale image + depth to the render size."""
    h, w = img.shape[:2]
    x0, y0, x1, y1 = box[0] * w, box[1] * h, box[2] * w, box[3] * h
    cw, ch = x1 - x0, y1 - y0
    if cw / ch > W / H:
        nw = ch * W / H; x0 += (cw - nw) / 2; cw = nw
    else:
        nh = cw * H / W; y0 += (ch - nh) / 2; ch = nh
    Wb, Hb = int(round(W * OS)) // 2 * 2, int(round(H * OS)) // 2 * 2
    sl = (slice(int(y0), int(y0 + ch)), slice(int(x0), int(x0 + cw)))
    im = cv2.resize(img[sl], (Wb, Hb), interpolation=cv2.INTER_AREA)
    d = cv2.resize(dep[sl], (Wb, Hb), interpolation=cv2.INTER_LINEAR)
    d = cv2.GaussianBlur(d, (0, 0), max(Wb, Hb) / 260)      # smooth depth: no tearing at edges
    Z = 1.0 / (0.16 + 0.84 * d)                               # near ≈ 1, far ≈ 6
    return im, Z


def shot_frames(im, Z, secs, mv, W, H, seed):
    Hb, Wb = im.shape[:2]
    f = max(Wb, Hb) * 0.9
    cx, cy = Wb / 2, Hb / 2
    uu, vv = np.meshgrid(np.arange(Wb, dtype=np.float32), np.arange(Hb, dtype=np.float32))
    n = int(round(secs * FPS))
    ox, oy = (Wb - W) // 2, (Hb - H) // 2
    for i in range(n):
        t = ease(i / (n - 1))
        sx, sy, roll = shake(i / FPS, seed)
        dz, dx, dy = mv["dz"] * t, mv["dx"] * (t - 0.5) + sx, mv["dy"] * (t - 0.5) + sy
        Zt = Z
        for _ in range(3):  # backward warp: look the depth up at the target, refine
            k = (Zt - dz) / Zt
            mu = (cx + (uu - cx) * k + dx * f / Zt).astype(np.float32)
            mv_ = (cy + (vv - cy) * k + dy * f / Zt).astype(np.float32)
            Zt = cv2.remap(Z, mu, mv_, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        fr = cv2.remap(im, mu, mv_, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        R = cv2.getRotationMatrix2D((cx, cy), roll, 1.0)
        fr = cv2.warpAffine(fr, R, (Wb, Hb), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        yield fr[oy:oy + H, ox:ox + W]


def render(photos, out, W, H, portrait, cache):
    """Streams frames to ffmpeg (keeps only ~2 s of frames in memory)."""
    T = int(XF * FPS)
    vig = vignette(W, H)
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "slow", "-crf", "24" if W > H else "25", "-pix_fmt", "yuv420p",
           "-profile:v", "high", "-movflags", "+faststart", "-an", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    count = 0

    def emit(fr):
        nonlocal count
        fr = np.clip(fr.astype(np.float32) * vig, 0, 255).astype(np.uint8)
        if count == 0:
            cv2.imwrite(out.replace(".mp4", "-poster.jpg"), fr, [cv2.IMWRITE_JPEG_QUALITY, 82])
        p.stdin.write(fr.tobytes())
        count += 1

    def mix(a, b, k):
        w = (k + 1) / (T + 1)
        return cv2.addWeighted(a, 1 - w, b, w, 0)

    head, tail = [], []          # first T frames of the video (for the loop), last T frames of the previous shot
    for si, (fn, secs, lc, pc, mv) in enumerate(SHOTS):
        img, dep = cache[fn]
        im, Z = prepare(img, dep, pc if portrait else lc, W, H)
        n = int(round(secs * FPS))
        for i, fr in enumerate(shot_frames(im, Z, secs, mv, W, H, seed=si + 7)):
            if i < T:
                if si == 0:
                    head.append(fr)
                else:
                    emit(mix(tail[i], fr, i))
            elif i >= n - T:
                tail.append(fr)
            else:
                emit(fr)
        tail = tail[-T:]
    for k in range(T):           # loop seam: end fades into the very first frames
        emit(mix(tail[k], head[k], k))
    p.stdin.close()
    p.wait()
    print(out, round(count / FPS, 1), "s", os.path.getsize(out) // 1024, "KB")


if __name__ == "__main__":
    photos, out = sys.argv[1], sys.argv[2]
    which = sys.argv[3] if len(sys.argv) > 3 else "dm"
    os.makedirs(out, exist_ok=True)
    cache = {}
    for fn, *_ in SHOTS:
        im = cv2.imread(os.path.join(photos, fn))
        s = 2600 / max(im.shape[:2])
        if s < 1:
            im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        cache[fn] = (grade(im), depth(im))
        print("depth", fn)
    if "d" in which:
        render(photos, os.path.join(out, "hero-d.mp4"), 1920, 1080, False, cache)
    if "m" in which:
        render(photos, os.path.join(out, "hero-m.mp4"), 1080, 1920, True, cache)
