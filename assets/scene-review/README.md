# Pulse · Focus ring

![Three.js preview](preview.jpg)

Original Blender source and a self-contained glTF 2.0 binary for review. Only marker decoration changes. The separate guide, point data, picking and all instructions are unchanged.

- [Pulse.blend](Pulse.blend) — editable in Blender 5.3.1. Z up.
- [Pulse.glb](Pulse.glb) — Three.js, Y up, 120 triangles. No sidecar textures.
- Host reference: `body.js` on 10ffb451.

Visual marker only. Normal +Z with 1.55 inner and 1.95 outer radius in marker units. No change to point locations or guidance.

Verified by reopening the source and loading the export with Three.js GLTFLoader r160 offline.
The image is from that loader, not an app screenshot. No deployment or in-app performance claim.

The adjacent JavaScript is the offline runtime copy of this static mesh, with float positions, indexed triangles and compact normalized normals. Rebuild that copy after changing the source.
