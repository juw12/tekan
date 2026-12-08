"""Place every acupoint on the mesh surface and write points_geo.js.

Each point is a probe on the figure's LEFT side (+x) or on the midline: a ray is cast from outside the body
towards a target read off gridded pictures of the mesh (tools/geo.py), and the first hit is the point.
The app mirrors left-side points to the right side. Body frame: metres, +y up, +z front, +x figure's left.

Where the numbers come from (WHO Standard Acupuncture Point Locations in the Western Pacific Region, 2008,
proportional "cun" measured on this mesh):
  forearm: elbow crease to wrist crease = 12 cun; lower leg: knee eye (ST35) to lateral malleolus = 16 cun,
  medial malleolus tip to the lower border of the medial tibial condyle = 13 cun;
  abdomen: navel to the sternocostal angle = 8 cun, navel to the pubic symphysis = 5 cun,
  midline to the nipple line = 4 cun.

Usage: python tools/place_points.py           writes points_geo.js
       python tools/place_points.py --sheets  also writes tools/out/sheet_*.png to look at
"""
import json
import sys
from pathlib import Path

import numpy as np

import geo

ROOT = Path(__file__).resolve().parent.parent
FRONT, BACK, LEFT, RIGHT, TOP, BOTTOM = (0, 0, 1), (0, 0, -1), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)

# Forearm axis of the left arm, read off the mesh: wrist crease centre and elbow crease centre.
WRIST = np.array([0.427, 1.056, 0.177])
ELBOW = np.array([0.296, 1.185, 0.020])
FOREARM_CUN = np.linalg.norm(WRIST - ELBOW) / 12.0
ARM_AXIS = (ELBOW - WRIST) / np.linalg.norm(ELBOW - WRIST)  # from the wrist towards the elbow
# Across the wrist, pointing to the little-finger (ulnar) side, level with the ground.
ULNAR = geo.unit(np.cross(ARM_AXIS, (0, 1, 0)))


def forearm(cun_from_wrist, ulnar_offset=0.0):
    """A point inside the forearm: so many cun above the wrist crease, shifted towards the ulnar side."""
    return WRIST + ARM_AXIS * FOREARM_CUN * cun_from_wrist + ULNAR * ulnar_offset


# id: (kind, target, direction the ray comes FROM)
PROBES = {
    # head and neck
    "yintang": ("toward", (0.0, 1.566, 0.10), FRONT),
    "bl2": ("toward", (0.017, 1.567, 0.10), FRONT),
    "taiyang": ("toward", (0.05, 1.557, 0.088), LEFT),
    "li20": ("toward", (0.021, 1.508, 0.10), FRONT),
    "gv20": ("toward", (0.0, 1.60, 0.02), TOP),
    "gb20": ("toward", (0.034, 1.495, 0.02), BACK),
    "anmian": ("toward", (0.045, 1.503, 0.02), (0.85, 0.0, -0.5)),
    "gb21": ("toward", (0.095, 1.36, -0.012), TOP),
    # trunk
    "cv17": ("toward", (0.0, 1.19, 0.05), FRONT),
    "cv12": ("toward", (0.0, 1.08, 0.05), FRONT),
    "st25": ("toward", (0.043, 1.005, 0.05), FRONT),
    "cv6": ("toward", (0.0, 0.962, 0.05), FRONT),
    "bl23": ("toward", (0.032, 1.03, -0.03), BACK),
    # arm and hand
    "li11": ("toward", (0.315, 1.168, 0.035), (0.75, 0.25, 0.6)),
    "pc6": ("toward", tuple(forearm(2.0)), BOTTOM),
    "te6": ("toward", tuple(forearm(3.0)), TOP),
    "lu7": ("toward", tuple(forearm(1.5)), tuple(-ULNAR + np.array([0, 0.25, 0]))),
    "ht7": ("toward", tuple(forearm(0.0, 0.013)), BOTTOM),
    "li4": ("toward", (0.420, 1.03, 0.236), TOP),
    "si3": ("toward", (0.456, 1.016, 0.221), tuple(ULNAR + np.array([0, -0.15, 0]))),
    # leg and foot
    "st36": ("toward", (0.185, 0.367, 0.03), (0.45, 0.0, 0.89)),
    "bl40": ("toward", (0.155, 0.455, 0.0), BACK),
    "sp6": ("toward", (0.20, 0.162, 0.01), RIGHT),
    "ki3": ("toward", (0.21, 0.088, -0.02), RIGHT),
    "lr3": ("toward", (0.218, 0.05, 0.105), TOP),
    "ki1": ("toward", (0.233, 0.03, 0.087), BOTTOM),
}

# Starting the ray this far outside the target keeps it clear of the other limb.
REACH = {"sp6": 0.19, "ki3": 0.20, "lr3": 0.2, "pc6": 0.1, "ht7": 0.1, "te6": 0.1, "li4": 0.1, "si3": 0.1, "lu7": 0.1,
         "li11": 0.12, "ki1": 0.2, "st36": 0.15, "anmian": 0.15}


# Where each complaint is felt: a spot on the skin the "how it helps" line is drawn to. (target, ray comes FROM)
REGIONS = {
    "head": ((0.0, 1.585, 0.06), (0, 0.5, 0.87)),
    "eyes": ((0.0, 1.553, 0.10), FRONT),
    "nose": ((0.0, 1.52, 0.12), FRONT),
    "neck": ((0.0, 1.44, -0.02), BACK),
    "chest": ((0.0, 1.22, 0.05), FRONT),
    "stomach": ((0.0, 1.07, 0.05), FRONT),
    "lowerbelly": ((0.0, 0.93, 0.05), FRONT),
    "lowback": ((0.0, 1.02, -0.03), BACK),
    "whole": ((0.0, 1.13, 0.05), FRONT),
}


# Landmarks the "where it is" text measures from: (target, direction the ray comes FROM, reach).
# The app draws a ruler from the landmark to the point, with one tick per finger-width.
NAVEL = ((0.0, 1.005, 0.05), FRONT, 0.5)
ANKLE_BONE = ((0.20, 0.089, 0.0), RIGHT, 0.20)
GUIDES = {
    "pc6": (tuple(forearm(0.0)), BOTTOM, 0.1),
    "te6": (tuple(forearm(0.0)), TOP, 0.1),
    "lu7": (tuple(forearm(0.0)), tuple(-ULNAR + np.array([0, 0.25, 0])), 0.1),
    "st36": ((0.185, 0.44, 0.03), (0.45, 0.0, 0.89), 0.15),
    "sp6": ANKLE_BONE,
    "ki3": ANKLE_BONE,
    "cv12": NAVEL,
    "st25": NAVEL,
    "cv6": NAVEL,
    "bl23": ((0.0, 1.03, -0.03), BACK, 0.5),
}


def entry(point, normal):
    """Rounded for the file. On the midline the normal has no sideways part."""
    normal = np.array(normal, dtype=float)
    if abs(point[0]) < 1e-9:
        normal[0] = 0.0
        normal = geo.unit(normal)
    return {"p": [round(float(v), 4) for v in point], "n": [round(float(v), 3) + 0.0 for v in normal]}


def place_regions():
    placed = {}
    for name, (target, came_from) in REGIONS.items():
        target = np.asarray(target, dtype=float)
        came_from = geo.unit(came_from)
        hit = geo.cast(target + came_from * 0.5, -came_from)
        if hit is None:
            raise SystemExit(f"region {name}: the ray missed the body")
        point, normal, _ = hit
        placed[name] = entry(point, normal)
    return placed


def place_guides():
    placed = {}
    for name, (target, came_from, reach) in GUIDES.items():
        target = np.asarray(target, dtype=float)
        came_from = geo.unit(came_from)
        hit = geo.cast(target + came_from * reach, -came_from)
        if hit is None:
            raise SystemExit(f"guide {name}: the ray missed the body")
        point, normal, _ = hit
        placed[name] = entry(point, normal)
    return placed


def place():
    placed = {}
    for name, (kind, target, came_from) in PROBES.items():
        target = np.asarray(target, dtype=float)
        came_from = geo.unit(came_from)
        origin = target + came_from * REACH.get(name, 0.5)
        hit = geo.cast(origin, -came_from)
        if hit is None:
            raise SystemExit(f"{name}: the ray missed the body")
        point, normal, _ = hit
        placed[name] = entry(point, normal)
    return placed


def write_js(placed):
    lines = ["// Written by tools/place_points.py: where each point sits on the mesh (metres) and the surface normal there.",
             "// Left side of the figure (+x) or midline; the app mirrors left-side points to the right.",
             "export const POINT_GEO = {"]
    for name, geo_entry in placed.items():
        lines.append(f"  {name}: {json.dumps(geo_entry)},")
    lines.append("};")
    lines.append("")
    lines.append("// Where each complaint is felt, on the skin: the far end of the line drawn from a distal point.")
    lines.append("export const REGION_GEO = {")
    for name, geo_entry in place_regions().items():
        lines.append(f"  {name}: {json.dumps(geo_entry)},")
    lines.append("};")
    lines.append("")
    lines.append("// The landmark each measured point is found from: the ruler is drawn from here to the point.")
    lines.append("export const GUIDE_GEO = {")
    for name, geo_entry in place_guides().items():
        lines.append(f"  {name}: {json.dumps(geo_entry)},")
    lines.append("};")
    (ROOT / "points_geo.js").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


# Pictures to check the placement by eye: (file, centre, view, half size, grid, clip_x, up, points shown)
SHEETS = [
    ("head_front", (0, 1.54, 0.05), FRONT, 0.10, 0.02, None, (0, 1, 0), ["yintang", "bl2", "li20", "taiyang"]),
    ("head_left", (0, 1.54, 0.03), LEFT, 0.13, 0.02, None, (0, 1, 0), ["taiyang", "anmian", "gv20", "gb20"]),
    ("head_back", (0, 1.50, 0.0), (0.35, 0, -0.94), 0.14, 0, None, (0, 1, 0), ["gb20", "anmian", "gv20", "gb21"]),
    ("shoulder_top", (0.08, 1.40, 0.0), (0, 0.8, -0.6), 0.20, 0, None, (0, 1, 0), ["gb21", "gb20"]),
    ("trunk_front", (0, 1.08, 0.1), FRONT, 0.20, 0.05, None, (0, 1, 0), ["cv17", "cv12", "st25", "cv6"]),
    ("trunk_back", (0, 1.08, 0.0), BACK, 0.20, 0.05, None, (0, 1, 0), ["bl23"]),
    ("forearm_under", (0.38, 1.1, 0.16), BOTTOM, 0.12, 0.02, None, (0, 0, 1), ["pc6", "ht7", "lu7"]),
    ("forearm_top", (0.38, 1.1, 0.16), TOP, 0.12, 0.02, None, (0, 0, -1), ["te6", "li4", "si3", "li11", "lu7"]),
    ("hand_top", (0.43, 1.02, 0.25), (0.3, 1, 0.1), 0.07, 0, None, (0, 0, -1), ["li4", "si3"]),
    ("arm_left", (0.36, 1.12, 0.12), (0.8, 0.5, 0.3), 0.16, 0, None, (0, 1, 0), ["li11", "te6", "si3", "lu7", "li4"]),
    ("elbow_top", (0.31, 1.17, 0.03), (0.75, 0.25, 0.6), 0.12, 0, None, (0, 1, 0), ["li11", "te6"]),
    ("elbow_front", (0.30, 1.19, 0.03), FRONT, 0.12, 0.02, None, (0, 1, 0), ["li11"]),
    ("hand_ulnar", (0.45, 1.02, 0.22), (0.77, 0.0, -0.64), 0.07, 0, None, (0, 1, 0), ["si3", "ht7"]),
    ("leg_front", (0.18, 0.30, 0.03), (0.45, 0, 0.89), 0.22, 0, None, (0, 1, 0), ["st36"]),
    ("leg_back", (0.17, 0.36, 0.0), BACK, 0.18, 0.04, None, (0, 1, 0), ["bl40"]),
    ("leg_inner", (0.2, 0.16, 0.03), RIGHT, 0.17, 0.02, 0.0, (0, 1, 0), ["sp6", "ki3"]),
    ("foot_top", (0.225, 0.05, 0.08), (0.0, 1, 0.25), 0.13, 0, 0.0, (0, 0, -1), ["lr3"]),
    ("foot_sole", (0.225, 0.05, 0.08), BOTTOM, 0.13, 0.02, 0.0, (0, 0, 1), ["ki1"]),
]


def sheets(placed, only=None):
    out = ROOT / "tools" / "out"
    out.mkdir(exist_ok=True)
    guides = place_guides()
    pictures = []
    for name, centre, view, half, grid, clip_x, up, shown in SHEETS:
        if only and name not in only:
            continue
        markers = [(point, placed[point]["p"]) for point in shown]
        markers += [(f"{point}*", guides[point]["p"]) for point in shown if point in guides]
        picture = geo.render(centre, view, half, 400, markers=markers, up=up, grid=grid, clip_x=clip_x)
        picture.save(out / f"sheet_{name}.png")
        pictures.append(picture)
    return pictures


if __name__ == "__main__":
    result = place()
    write_js(result)
    print(f"placed {len(result)} points -> points_geo.js")
    if "--sheets" in sys.argv:
        sheets(result)
