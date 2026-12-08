"""Mesh helpers for placing acupoints: ray casting and a small software renderer.

Body frame (metres): +y up, +z the way the figure faces, +x the figure's left side.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
_cache = np.load(ROOT / "tools" / "body_cache.npz")
P = _cache["positions"]
T = _cache["triangles"][: int(_cache["body_triangles"])]  # body only, no eyeballs
A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
E1, E2 = B - A, C - A
FACE_NORMALS = np.cross(E1, E2)
FACE_NORMALS /= np.linalg.norm(FACE_NORMALS, axis=1, keepdims=True) + 1e-12


def unit(vector):
    vector = np.asarray(vector, dtype=float)
    return vector / np.linalg.norm(vector)


def cast(origin, direction):
    """First hit of a ray on the body. Returns (point, outward normal, distance) or None."""
    origin = np.asarray(origin, dtype=float)
    direction = unit(direction)
    pvec = np.cross(direction, E2)
    det = np.einsum("ij,ij->i", E1, pvec)
    ok = np.abs(det) > 1e-12
    inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0)
    tvec = origin - A
    u = np.einsum("ij,ij->i", tvec, pvec) * inv
    qvec = np.cross(tvec, E1)
    v = np.einsum("j,ij->i", direction, qvec) * inv
    t = np.einsum("ij,ij->i", E2, qvec) * inv
    edge = 1e-7  # a ray on the midline runs exactly along triangle edges
    hit = ok & (u >= -edge) & (v >= -edge) & (u + v <= 1 + edge) & (t > 1e-6)
    if not hit.any():
        return None
    index = np.where(hit)[0][np.argmin(t[hit])]
    normal = FACE_NORMALS[index]
    if np.dot(normal, direction) > 0:
        normal = -normal
    return origin + direction * t[index], normal, float(t[index])


def nearest_surface_distance(point):
    """Distance from a point to the closest mesh vertex (a cheap upper bound on surface distance)."""
    return float(np.min(np.linalg.norm(P - np.asarray(point), axis=1)))


def render(center, view_from, half_size=0.12, size=420, markers=(), up=(0, 1, 0), grid=0.0, clip_x=None):
    """Orthographic shaded picture looking from `view_from` (a direction pointing at the camera)."""
    forward = -unit(view_from)
    right = unit(np.cross(forward, up))
    true_up = np.cross(right, forward)
    center = np.asarray(center, dtype=float)

    def project(points):
        rel = np.atleast_2d(points) - center
        px = (rel @ right / half_size * 0.5 + 0.5) * size
        py = (0.5 - rel @ true_up / half_size * 0.5) * size
        depth = rel @ forward
        return px, py, depth

    ax, ay, az = project(A)
    bx, by, bz = project(B)
    cx, cy, cz = project(C)
    shade = np.clip(-(FACE_NORMALS @ forward), 0, 1)
    facing = (FACE_NORMALS @ forward) < 0
    min_x = np.floor(np.minimum(np.minimum(ax, bx), cx)).astype(int)
    max_x = np.ceil(np.maximum(np.maximum(ax, bx), cx)).astype(int)
    min_y = np.floor(np.minimum(np.minimum(ay, by), cy)).astype(int)
    max_y = np.ceil(np.maximum(np.maximum(ay, by), cy)).astype(int)
    visible = facing & (max_x >= 0) & (min_x < size) & (max_y >= 0) & (min_y < size)
    if clip_x is not None:
        visible &= (A[:, 0] + B[:, 0] + C[:, 0]) / 3 > clip_x

    zbuffer = np.full((size, size), np.inf)
    image = np.full((size, size, 3), 244, dtype=np.uint8)
    for i in np.where(visible)[0]:
        x0, x1 = max(min_x[i], 0), min(max_x[i], size - 1)
        y0, y1 = max(min_y[i], 0), min(max_y[i], size - 1)
        if x1 < x0 or y1 < y0:
            continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        denominator = (by[i] - cy[i]) * (ax[i] - cx[i]) + (cx[i] - bx[i]) * (ay[i] - cy[i])
        if abs(denominator) < 1e-12:
            continue
        w0 = ((by[i] - cy[i]) * (xs - cx[i]) + (cx[i] - bx[i]) * (ys - cy[i])) / denominator
        w1 = ((cy[i] - ay[i]) * (xs - cx[i]) + (ax[i] - cx[i]) * (ys - cy[i])) / denominator
        w2 = 1 - w0 - w1
        inside = (w0 >= -1e-3) & (w1 >= -1e-3) & (w2 >= -1e-3)
        depth = w0 * az[i] + w1 * bz[i] + w2 * cz[i]
        region = zbuffer[y0 : y1 + 1, x0 : x1 + 1]
        closer = inside & (depth < region)
        region[closer] = depth[closer]
        tone = int(70 + 150 * shade[i])
        image[y0 : y1 + 1, x0 : x1 + 1][closer] = (tone, int(tone * 0.93), int(tone * 0.85))

    picture = Image.fromarray(image)
    draw = ImageDraw.Draw(picture)
    if grid:
        # Lines every `grid` metres, labelled in centimetres of the body axis they follow (axis-aligned views).
        for axis_vector, horizontal in ((right, True), (true_up, False)):
            axis = int(np.argmax(np.abs(axis_vector)))
            sign = np.sign(axis_vector[axis])
            low = center[axis] - half_size
            first = np.ceil(low / grid) * grid
            for value in np.arange(first, center[axis] + half_size, grid):
                offset = (value - center[axis]) * sign
                pixel = (offset / half_size * 0.5 + 0.5) * size
                label = f"{'xyz'[axis]}{value * 100:.0f}"
                if horizontal:
                    draw.line([pixel, 0, pixel, size], fill=(120, 150, 200), width=1)
                    draw.text((pixel + 2, 2), label, fill=(20, 60, 140))
                else:
                    pixel = size - pixel
                    draw.line([0, pixel, size, pixel], fill=(120, 150, 200), width=1)
                    draw.text((2, pixel + 1), label, fill=(20, 60, 140))
    for label, point in markers:
        px, py, depth = project(point)
        px, py = float(px[0]), float(py[0])
        ix, iy = int(np.clip(px, 0, size - 1)), int(np.clip(py, 0, size - 1))
        hidden = depth[0] > zbuffer[iy, ix] + 0.004
        colour = (60, 110, 220) if hidden else (215, 40, 30)
        draw.ellipse([px - 4, py - 4, px + 4, py + 4], fill=colour, outline=(255, 255, 255))
        draw.text((px + 6, py - 6), label, fill=(0, 0, 0))
    return picture


def sheet(pictures, columns=4):
    """Lay pictures on one sheet."""
    width, height = pictures[0].size
    rows = (len(pictures) + columns - 1) // columns
    board = Image.new("RGB", (columns * width, rows * height), (255, 255, 255))
    for index, picture in enumerate(pictures):
        board.paste(picture, ((index % columns) * width, (index // columns) * height))
    return board
