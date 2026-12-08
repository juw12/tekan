"""Build assets/body.bin from the MakeHuman base mesh (CC0).

Source: https://github.com/makehumancommunity/makehuman  makehuman/data/3dobjs/base.obj
Keeps the body and the two eyeballs, drops every helper and joint group,
scales to metres with the soles at y = 0, and writes:

  assets/body.bin   uint16 positions (quantised to the bounding box), then uint16 triangle indices
  assets/body.json  counts, bounding box, and the index range of the eyes

Usage: python tools/build_mesh.py path/to/base.obj
"""
import json
import sys
from pathlib import Path

import numpy as np

KEEP_GROUPS = ("body", "helper-l-eye", "helper-r-eye")
SCALE = 0.1  # MakeHuman units are decimetres


def read_obj(path):
    vertices = []
    faces = {name: [] for name in KEEP_GROUPS}
    group = None
    for line in Path(path).read_text(encoding="utf-8", errors="replace").splitlines():
        if line.startswith("v "):
            vertices.append([float(value) for value in line.split()[1:4]])
        elif line.startswith("g "):
            group = line.split(maxsplit=1)[1].strip()
        elif line.startswith("f ") and group in faces:
            faces[group].append([int(token.split("/")[0]) - 1 for token in line.split()[1:]])
    return np.array(vertices, dtype=np.float64), faces


def triangulate(polygons):
    triangles = []
    for polygon in polygons:
        for k in range(1, len(polygon) - 1):
            triangles.append([polygon[0], polygon[k], polygon[k + 1]])
    return np.array(triangles, dtype=np.int64)


def build(obj_path, out_dir):
    vertices, faces = read_obj(obj_path)
    body = triangulate(faces["body"])
    eyes = triangulate(faces["helper-l-eye"] + faces["helper-r-eye"])
    triangles = np.vstack([body, eyes])

    used = np.unique(triangles)
    remap = -np.ones(len(vertices), dtype=np.int64)
    remap[used] = np.arange(len(used))
    positions = vertices[used] * SCALE
    triangles = remap[triangles]

    body_used = np.unique(remap[body])
    positions[:, 1] -= positions[body_used, 1].min()

    lo = positions.min(axis=0)
    hi = positions.max(axis=0)
    quantised = np.round((positions - lo) / (hi - lo) * 65535).astype("<u2")
    if len(positions) >= 65536:
        raise SystemExit("too many vertices for uint16 indices")

    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    blob = quantised.tobytes() + triangles.astype("<u2").tobytes()
    (out_dir / "body.bin").write_bytes(blob)
    meta = {
        "source": "MakeHuman base mesh, CC0",
        "vertices": int(len(positions)),
        "triangles": int(len(triangles)),
        "bodyTriangles": int(len(body)),
        "min": [round(float(value), 6) for value in lo],
        "max": [round(float(value), 6) for value in hi],
    }
    (out_dir / "body.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    np.savez(out_dir.parent / "tools" / "body_cache.npz", positions=positions, triangles=triangles, body_triangles=len(body))
    return meta


if __name__ == "__main__":
    source = sys.argv[1] if len(sys.argv) > 1 else "../raw/base.obj"
    root = Path(__file__).resolve().parent.parent
    print(json.dumps(build(source, root / "assets"), indent=2))
