#!/usr/bin/env python3
"""
Slice 2x2 RPG character/monster sprite sheets into clean 4x1 horizontal
transparent PNG sprite sheets ([IDLE | WINDUP | ATTACK | HIT]) with:
- Edge flood-fill chroma-key removal (green or magenta)
- Fringe anti-aliasing & color despill
- Common bottom-center foot alignment across all 4 frames
- Optional horizontal flip (e.g. if a monster sheet faced right instead of left)
"""
import os
import sys
from collections import deque
import numpy as np
from PIL import Image


def extract_clean_frame(cell_img: Image.Image, mode: str) -> Image.Image:
    arr = np.array(cell_img.convert("RGBA"), dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    if mode == "green":
        bg_score = g - np.maximum(r, b)
        is_bg_seed = (bg_score > 36) & (g > 105)
        is_soft_bg = (bg_score > 16) & (g > 72)
        pure_key = (bg_score > 92) & (g > 165)
    else:
        bg_score = np.minimum(r, b) - g
        is_bg_seed = (bg_score > 36) & (r > 105) & (b > 105)
        is_soft_bg = (bg_score > 16) & (r > 72) & (b > 72)
        pure_key = (bg_score > 92) & (r > 165) & (b > 165)

    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_bg_seed[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_seed[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_seed[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_seed[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_soft_bg[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    bg_mask = visited | pure_key
    alpha = np.where(bg_mask, 0.0, 255.0)

    fringe = np.zeros((h, w), dtype=bool)
    for dy in (-2, -1, 0, 1, 2):
        for dx in (-2, -1, 0, 1, 2):
            if dy == 0 and dx == 0:
                continue
            fringe |= np.roll(np.roll(bg_mask, dy, axis=0), dx, axis=1)
    fringe &= ~bg_mask

    if mode == "green":
        spill = np.clip((g - np.maximum(r, b)) / 90.0, 0.0, 1.0)
        alpha = np.where(fringe, 255.0 * np.clip(1.0 - spill * 1.15, 0.0, 1.0), alpha)
        arr[:, :, 1] = np.where(fringe, np.minimum(g, np.maximum(r, b) * 1.02), g)
    else:
        spill = np.clip((np.minimum(r, b) - g) / 90.0, 0.0, 1.0)
        alpha = np.where(fringe, 255.0 * np.clip(1.0 - spill * 1.15, 0.0, 1.0), alpha)
        limit = g + 20.0
        arr[:, :, 0] = np.where(fringe & (spill > 0.15), np.minimum(r, limit + (r - limit) * 0.4), r)
        arr[:, :, 2] = np.where(fringe & (spill > 0.15), np.minimum(b, limit + (b - limit) * 0.4), b)

    arr[:, :, 3] = np.clip(alpha, 0, 255)
    out = Image.fromarray(arr.astype(np.uint8))
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    return out


def slice_2x2_to_4x1(src_path: str, dst_path: str, mode: str, flip_x: bool = False, frame_size: int = 384):
    img = Image.open(src_path)
    w, h = img.size
    hw, hh = w // 2, h // 2
    # Quadrant order: TL=Idle, TR=Windup, BL=Attack, BR=Hit
    boxes = [
        (0, 0, hw, hh),
        (hw, 0, w, hh),
        (0, hh, hw, h),
        (hw, hh, w, h),
    ]
    frames = []
    max_dim = 1
    for box in boxes:
        cell = img.crop(box)
        if flip_x:
            cell = cell.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        clean = extract_clean_frame(cell, mode)
        frames.append(clean)
        max_dim = max(max_dim, clean.width, clean.height)

    # Scale all 4 frames by the same factor so character size stays consistent across poses
    pad = 12
    usable = frame_size - pad * 2
    scale = min(1.0, usable / float(max_dim))

    sheet = Image.new("RGBA", (frame_size * 4, frame_size), (0, 0, 0, 0))
    for i, fr in enumerate(frames):
        nw = max(1, int(round(fr.width * scale)))
        nh = max(1, int(round(fr.height * scale)))
        resized = fr.resize((nw, nh), Image.Resampling.LANCZOS)
        # Align bottom-center (feet anchored cleanly on y = frame_size - pad)
        ox = i * frame_size + (frame_size - nw) // 2
        oy = frame_size - pad - nh
        sheet.paste(resized, (ox, oy), resized)

    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    sheet.save(dst_path, "PNG", optimize=True)
    print(f"Saved 4x1 sprite sheet {dst_path}: {sheet.size}")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: slice_spritesheet.py <src> <dst> <green|magenta> [--flip]")
        sys.exit(1)
    slice_2x2_to_4x1(sys.argv[1], sys.argv[2], sys.argv[3], flip_x=("--flip" in sys.argv))
