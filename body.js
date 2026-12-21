// The 3D body: the figure, the point markers, the pressing thumb and the line from a far point to where the
// complaint is felt. app.js tells it what to show; it knows nothing about complaints or languages.
import * as THREE from "./vendor/three.module.min.js";
import { makePulse } from './assets/scene-review/Pulse.js';
import { POINT_GEO, REGION_GEO, GUIDE_GEO } from "./points_geo.js";

const V3 = THREE.Vector3;
const FIELD_OF_VIEW = 30;
const HALF_TAN = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
const WORLD_UP = new V3(0, 1, 0);
const MARKER_PIXELS = 6;
const CLOSE_UP = 0.62; // metres from the point when the camera is on it
const PRESS_DEPTH = 0.007; // how far the skin gives, metres
const OWN_EYES = new V3(0, 1.56, 0.1);
const COLOURS = { body: 0xe9decb, eye: 0x30261f, point: 0xe2492d, link: 0x6fd0b3, thumb: 0xd39a78, nail: 0xf6e3d8 };

/** Where a point sits. side: "L" = the figure's left (+x), "R" = its right, "M" = midline. */
export function placeOf(id, side) {
  const geo = POINT_GEO[id];
  const sign = side === "R" ? -1 : 1;
  return {
    p: new V3(geo.p[0] * sign, geo.p[1], geo.p[2]),
    n: new V3(geo.n[0] * sign, geo.n[1], geo.n[2]).normalize(),
  };
}

function regionPlace(id) {
  const geo = REGION_GEO[id];
  return { p: new V3(...geo.p), n: new V3(...geo.n).normalize() };
}

async function loadGeometry() {
  const [meta, buffer] = await Promise.all([
    fetch("./assets/body.json").then((reply) => reply.json()),
    fetch("./assets/body.bin").then((reply) => reply.arrayBuffer()),
  ]);
  const packed = new Uint16Array(buffer, 0, meta.vertices * 3);
  const index = new Uint16Array(buffer, meta.vertices * 6, meta.triangles * 3);
  const positions = new Float32Array(meta.vertices * 3);
  for (let i = 0; i < packed.length; i++) {
    const axis = i % 3;
    positions[i] = meta.min[axis] + (packed[i] / 65535) * (meta.max[axis] - meta.min[axis]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.addGroup(0, meta.bodyTriangles * 3, 0);
  geometry.addGroup(meta.bodyTriangles * 3, (meta.triangles - meta.bodyTriangles) * 3, 1);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}

function glowTexture(inner, outer) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function smooth(value) {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped * clamped * (3 - 2 * clamped);
}

export async function createBody(canvas, labelLayer, options = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.02, 30);
  scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x57463a, 1.5));
  const headLight = new THREE.DirectionalLight(0xffffff, 2.1);
  headLight.position.set(-0.7, 0.9, 1.2);
  camera.add(headLight);
  camera.add(headLight.target);
  headLight.target.position.set(0, 0, -1);

  const geometry = await loadGeometry();
  const basePositions = geometry.attributes.position.array.slice();
  const baseNormals = geometry.attributes.normal.array.slice();
  const skin = new THREE.MeshStandardMaterial({ color: COLOURS.body, roughness: 0.62, metalness: 0.0 });
  const eyes = new THREE.MeshStandardMaterial({ color: COLOURS.eye, roughness: 0.3 });
  const figure = new THREE.Mesh(geometry, [skin, eyes]);
  scene.add(figure);
  // The same shape seen from both sides of the skin, for finding the far side of a hand.
  const probe = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const outside = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
  const raycaster = new THREE.Raycaster();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({
      map: glowTexture("rgba(255,236,208,0.16)", "rgba(255,236,208,0)"),
      transparent: true,
      depthWrite: false,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.0005, 0.05);
  scene.add(floor);

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
  let width = 1;
  let height = 1;

  // ---------- camera ----------
  const view = { target: new V3(0, 0.85, 0.06), theta: 0.4, phi: 1.45, radius: 4 };
  const goal = { target: view.target.clone(), theta: 0.4, phi: 1.45, radius: 4 };
  let lastAsked = null;
  let jumpNext = true;

  function overviewRadius() {
    const aspect = width / height;
    return Math.max(1.78 / (2 * HALF_TAN), 1.12 / (2 * HALF_TAN * aspect)) * 1.04;
  }

  function aim(target, direction, radius, instant) {
    goal.target.copy(target);
    goal.phi = Math.min(Math.PI - 0.12, Math.max(0.12, Math.acos(Math.max(-1, Math.min(1, direction.y)))));
    goal.theta = Math.atan2(direction.x, direction.z);
    goal.radius = radius;
    if (instant || reducedMotion) jumpNext = true;
  }

  function cameraPosition(state, into = new V3()) {
    const sine = Math.sin(state.phi);
    return into
      .set(sine * Math.sin(state.theta), Math.cos(state.phi), sine * Math.cos(state.theta))
      .multiplyScalar(state.radius)
      .add(state.target);
  }

  function clearSight(point, direction, distance) {
    // True when nothing of the body stands between a camera at that spot and the point.
    const from = point.clone().addScaledVector(direction, distance);
    raycaster.set(from, direction.clone().negate());
    raycaster.far = distance + 0.05;
    const hits = raycaster.intersectObject(outside, false);
    if (!hits.length || hits[0].distance < distance - 0.006) return false;
    // And the camera is not pushed up against another part of the body, which would fill the picture.
    for (let vertex = 0; vertex < basePositions.length; vertex += 15) {
      const dx = basePositions[vertex] - from.x;
      const dy = basePositions[vertex + 1] - from.y;
      const dz = basePositions[vertex + 2] - from.z;
      if (dx * dx + dy * dy + dz * dz < 0.3 * 0.3) return false;
    }
    return true;
  }

  function along(place, vector) {
    // The part of a direction that runs along the skin at a point.
    const flat = vector.clone().addScaledVector(place.n, -vector.dot(place.n));
    return flat.length() > 0.15 ? flat.normalize() : null;
  }

  function viewDirection(place) {
    // Look at the skin from an angle, so the press is seen going in. Where it can, the camera leans towards the
    // figure's own eyes: that is how you see the same spot on yourself.
    const side = new V3(Math.sign(place.p.x) || 1, 0, 0);
    const onHead = place.p.y > 1.45;
    const onTrunk = !onHead && Math.abs(place.p.x) < 0.12 && place.p.y > 0.8;
    const front = new V3(0, 0, 1);
    let wants = [OWN_EYES.clone().sub(place.p), WORLD_UP, front, side, new V3(0, 0, -1), new V3(0, -1, 0)];
    if (onHead) wants = Math.abs(place.p.x) < 0.01 ? [front, side, WORLD_UP] : [side, WORLD_UP, front, new V3(0, 0, -1)];
    if (onTrunk) wants = [WORLD_UP, side];
    if (place.p.y > 1.3 && !onHead) wants = [new V3(0, 0.4, -1), WORLD_UP]; // top of the shoulder: from behind
    for (const angle of onHead || onTrunk ? [0.5, 0.3] : [0.66, 0.4]) {
      for (const want of wants) {
        const lean = along(place, want);
        if (!lean) continue;
        const direction = place.n.clone().multiplyScalar(Math.cos(angle)).addScaledVector(lean, Math.sin(angle));
        if (clearSight(place.p, direction, CLOSE_UP)) return direction;
      }
    }
    return place.n.clone();
  }

  function overview({ back = false, instant = false } = {}) {
    const theta = back ? Math.PI - 0.42 : 0.42;
    const direction = new V3(Math.sin(1.47) * Math.sin(theta), Math.cos(1.47), Math.sin(1.47) * Math.cos(theta));
    lastAsked = () => aim(new V3(0, 0.85, 0.06), direction, overviewRadius(), false);
    aim(new V3(0, 0.85, 0.06), direction, overviewRadius(), instant);
  }

  /** Fit a set of points (and where the complaint is felt) in the picture. */
  function frame(ids, regionId, { back = false, instant = false } = {}) {
    const box = new THREE.Box3();
    for (const id of ids) {
      const left = placeOf(id, "L").p;
      box.expandByPoint(left);
      box.expandByPoint(new V3(-left.x, left.y, left.z));
    }
    if (regionId) box.expandByPoint(regionPlace(regionId).p);
    const centre = box.getCenter(new V3());
    const size = box.getSize(new V3());
    centre.x = 0;
    const span = Math.max(size.y + 0.5, (Math.max(size.x, size.z) + 0.5) / (width / height));
    const radius = Math.min(overviewRadius(), Math.max(1.5, span / (2 * HALF_TAN)));
    const theta = back ? Math.PI - 0.42 : 0.42;
    const direction = new V3(Math.sin(1.47) * Math.sin(theta), Math.cos(1.47), Math.sin(1.47) * Math.cos(theta));
    lastAsked = () => frame(ids, regionId, { back });
    aim(centre, direction, radius, instant);
  }

  function focus(id, side, { instant = false } = {}) {
    const place = placeOf(id, side);
    const direction = viewDirection(place);
    const radius = CLOSE_UP * Math.max(1, 0.85 / Math.min(1, width / height));
    lastAsked = () => aim(place.p, direction, radius, false);
    aim(place.p, direction, radius, instant);
    return direction;
  }

  /** Show a far point and the place the complaint is felt in one picture. */
  function frameLink(id, side, regionId, { instant = false } = {}) {
    const place = placeOf(id, side);
    const region = regionPlace(regionId);
    const middle = place.p.clone().add(region.p).multiplyScalar(0.5);
    const direction = place.n.clone().add(region.n);
    direction.y = Math.max(-0.2, Math.min(0.5, direction.y));
    direction.z += direction.z >= -0.3 ? 0.8 : -0.8;
    direction.x += Math.sign(place.p.x) * 0.25;
    direction.normalize();
    const span = place.p.distanceTo(region.p) + 0.35;
    const radius = Math.max(1.1, span / (2 * HALF_TAN * Math.min(1, width / height)));
    lastAsked = () => aim(middle, direction, radius, false);
    aim(middle, direction, radius, instant);
  }

  // ---------- markers ----------
  const markerGroup = new THREE.Group();
  scene.add(markerGroup);
  const dotGeometry = new THREE.SphereGeometry(1, 20, 14);
  const ringGeometry = new THREE.RingGeometry(1.55, 1.95, 40);
  // One shared, flat focus glyph. Keep the direction guide and picking geometry separate.
  const focusGeometry = makePulse(THREE);
  let markers = [];
  let active = null; // { id, side }

  function clearMarkers() {
    for (const marker of markers) {
      markerGroup.remove(marker.group);
      marker.core.material.dispose();
      marker.ghost.material.dispose();
      marker.ring.material.dispose();
      marker.label?.remove();
    }
    markers = [];
  }

  /** points: [{ id, side: "both" | "mid", label: text or "" }] */
  function setPoints(points) {
    clearMarkers();
    for (const point of points) {
      const sides = point.side === "mid" ? ["M"] : ["L", "R"];
      for (const side of sides) {
        const place = placeOf(point.id, side);
        const group = new THREE.Group();
        group.position.copy(place.p).addScaledVector(place.n, 0.0015);
        const core = new THREE.Mesh(dotGeometry, new THREE.MeshBasicMaterial({ color: COLOURS.point, transparent: true }));
        const ghost = new THREE.Mesh(
          dotGeometry,
          new THREE.MeshBasicMaterial({ color: COLOURS.point, transparent: true, opacity: 0.2, depthTest: false }),
        );
        ghost.renderOrder = 5;
        const ring = new THREE.Mesh(
          focusGeometry,
          new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
        );
        ring.quaternion.setFromUnitVectors(new V3(0, 0, 1), place.n);
        group.add(core, ghost, ring);
        markerGroup.add(group);
        let label = null;
        if (point.label && side !== "R" && labelLayer) {
          label = document.createElement("button");
          label.type = "button";
          label.className = "pt-label";
          label.dataset.point = point.id;
          label.innerHTML = `<span>${point.label}</span>`;
          label.addEventListener("click", () => options.onPick?.(point.id, side));
          labelLayer.append(label);
        }
        markers.push({ id: point.id, side, place, group, core, ghost, ring, label, phase: Math.random() * 6 });
      }
    }
  }

  function setActive(id, side) {
    active = id ? { id, side } : null;
  }

  // ---------- the pressing thumb and the dimple ----------
  // A thumb that fades out towards the hand it belongs to, so only the pressing end is drawn.
  const thumbMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, transparent: true, vertexColors: true });
  const nailMaterial = new THREE.MeshStandardMaterial({ color: COLOURS.nail, roughness: 0.25 });
  const FINGER_PROFILE = [
    [0, 0], [0.0034, 0.0006], [0.006, 0.0026], [0.0078, 0.006], [0.0087, 0.011], [0.009, 0.02], [0.0087, 0.027],
    [0.0094, 0.031], [0.0103, 0.04], [0.0108, 0.055], [0.011, 0.075], [0.011, 0.1],
  ].map(([radius, height]) => new THREE.Vector2(radius, height));
  const JOINT = 0.029;
  const BEND = 0.34;

  function fingerGeometry() {
    // Local +y runs from the tip back along the thumb, local +z is the nail side.
    const shape = new THREE.LatheGeometry(FINGER_PROFILE, 32);
    shape.scale(1, 1, 0.8);
    const positions = shape.attributes.position;
    const tint = new THREE.Color(COLOURS.thumb);
    const colours = new Float32Array(positions.count * 4);
    for (let i = 0; i < positions.count; i++) {
      const height = positions.getY(i);
      if (height > JOINT) {
        // Bend back at the joint, the way a thumb does when it presses.
        const beyond = height - JOINT;
        const depth = positions.getZ(i);
        positions.setY(i, JOINT + beyond * Math.cos(BEND) - depth * Math.sin(BEND));
        positions.setZ(i, depth * Math.cos(BEND) + beyond * Math.sin(BEND));
      }
      colours.set([tint.r, tint.g, tint.b, 1 - smooth((height - 0.04) / 0.055)], i * 4);
    }
    shape.setAttribute("color", new THREE.BufferAttribute(colours, 4));
    shape.computeVertexNormals();
    return shape;
  }

  function makeFinger() {
    const finger = new THREE.Group();
    const flesh = new THREE.Mesh(fingerGeometry(), thumbMaterial);
    const nail = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), nailMaterial);
    nail.scale.set(0.0061, 0.0074, 0.0013);
    nail.position.set(0, 0.0098, 0.0064);
    nail.rotation.x = -0.1;
    finger.add(flesh, nail);
    finger.visible = false;
    scene.add(finger);
    return finger;
  }

  const thumb = makeFinger();
  const finger = makeFinger();
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1, 48),
    new THREE.MeshBasicMaterial({ color: 0xfff1dc, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
  );
  ripple.visible = false;
  scene.add(ripple);

  let press = null; // { place, tangent, side2: { p, n } | null, technique, dimple: { index[], weight[] } }
  let pressDepth = 0;
  let appliedDepth = 0;

  function orient(object, axis, top) {
    // Local +y runs along the finger, local +z is its nail side.
    const y = axis.clone().normalize();
    const z = top.clone().addScaledVector(y, -top.dot(y)).normalize();
    const x = new V3().crossVectors(y, z);
    object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  }

  function restoreSkin() {
    if (!press?.dimple || appliedDepth === 0) return;
    const array = geometry.attributes.position.array;
    for (const vertex of press.dimple.index) {
      array[vertex * 3] = basePositions[vertex * 3];
      array[vertex * 3 + 1] = basePositions[vertex * 3 + 1];
      array[vertex * 3 + 2] = basePositions[vertex * 3 + 2];
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.normal.array.set(baseNormals);
    geometry.attributes.normal.needsUpdate = true;
    appliedDepth = 0;
  }

  function dimpleAround(place) {
    const index = [];
    const weight = [];
    const reach = 0.034;
    const spread = 0.013;
    for (let vertex = 0; vertex < basePositions.length / 3; vertex++) {
      const dx = basePositions[vertex * 3] - place.p.x;
      const dy = basePositions[vertex * 3 + 1] - place.p.y;
      const dz = basePositions[vertex * 3 + 2] - place.p.z;
      const distance = Math.hypot(dx, dy, dz);
      if (distance > reach) continue;
      const facing =
        baseNormals[vertex * 3] * place.n.x + baseNormals[vertex * 3 + 1] * place.n.y + baseNormals[vertex * 3 + 2] * place.n.z;
      if (facing < 0.25) continue;
      index.push(vertex);
      weight.push(Math.exp(-((distance / spread) ** 2)));
    }
    return { index, weight };
  }

  /** Put the thumb over a point (or take it away with null). technique: hold | circle | squeeze */
  function setThumb(id, side, technique, towards) {
    restoreSkin();
    press = null;
    pressDepth = 0;
    thumb.visible = finger.visible = ripple.visible = false;
    if (!id) return;
    const place = placeOf(id, side);
    // The finger comes in across the picture, from the side away from the body, so the press is seen side on.
    const lookFrom = towards || viewDirection(place);
    const tangent = new V3().crossVectors(lookFrom, place.n);
    if (tangent.length() < 0.1) tangent.crossVectors(place.n, Math.abs(place.n.y) > 0.9 ? new V3(0, 0, 1) : WORLD_UP);
    tangent.normalize();
    const outwards = Math.abs(place.p.x) > 0.02 ? Math.sign(place.p.x) * tangent.x : tangent.x;
    if (outwards < 0) tangent.negate();
    let side2 = null;
    if (technique === "squeeze") {
      raycaster.set(place.p.clone().addScaledVector(place.n, -0.003), place.n.clone().negate());
      raycaster.far = 0.05;
      const hit = raycaster.intersectObject(probe, false)[0];
      if (hit) side2 = { p: hit.point.clone(), n: place.n.clone().negate() };
    }
    press = { place, tangent, side2, technique, dimple: dimpleAround(place) };
    orient(thumb, place.n.clone().multiplyScalar(0.62).addScaledVector(tangent, 0.78), place.n);
    thumb.visible = true;
    if (side2) {
      orient(finger, side2.n.clone().multiplyScalar(0.5).addScaledVector(tangent, 0.86), side2.n);
      finger.visible = true;
    }
    ripple.position.copy(place.p).addScaledVector(place.n, 0.002);
    ripple.quaternion.setFromUnitVectors(new V3(0, 0, 1), place.n);
    ripple.visible = true;
    pressAt(0, 0);
  }

  /** depth 0..1 = how hard the thumb presses; angle = where it is on its small circle (circle technique). */
  function pressAt(depth, angle) {
    if (!press) return;
    pressDepth = depth;
    const { place, tangent, side2 } = press;
    const lift = 0.0045 + (1 - depth) * 0.013 - depth * PRESS_DEPTH;
    const position = place.p.clone().addScaledVector(place.n, lift).addScaledVector(tangent, -0.004);
    if (press.technique === "circle") {
      const across = new V3().crossVectors(place.n, tangent);
      position.addScaledVector(tangent, Math.cos(angle) * 0.0045 * depth).addScaledVector(across, Math.sin(angle) * 0.0045 * depth);
    }
    thumb.position.copy(position);
    if (side2) finger.position.copy(side2.p).addScaledVector(side2.n, 0.0045 + (1 - depth) * 0.011 - depth * 0.003).addScaledVector(tangent, -0.004);
  }

  function applyDimple() {
    if (!press || Math.abs(pressDepth - appliedDepth) < 0.004) return;
    const array = geometry.attributes.position.array;
    const { index, weight } = press.dimple;
    const push = pressDepth * PRESS_DEPTH;
    for (let i = 0; i < index.length; i++) {
      const vertex = index[i];
      array[vertex * 3] = basePositions[vertex * 3] - press.place.n.x * push * weight[i];
      array[vertex * 3 + 1] = basePositions[vertex * 3 + 1] - press.place.n.y * push * weight[i];
      array[vertex * 3 + 2] = basePositions[vertex * 3 + 2] - press.place.n.z * push * weight[i];
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    appliedDepth = pressDepth;
  }

  // ---------- the line from a far point to where the complaint is felt ----------
  const linkGroup = new THREE.Group();
  scene.add(linkGroup);
  const linkMaterial = new THREE.MeshBasicMaterial({ color: COLOURS.link, transparent: true, opacity: 0.95 });
  const regionGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture("rgba(111,208,179,0.85)", "rgba(111,208,179,0)"),
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  regionGlow.visible = false;
  regionGlow.renderOrder = 4;
  scene.add(regionGlow);
  let link = null; // { dots: Mesh[], points: V3[] }
  let regionSize = 0.15;
  let regionLabel = null;
  let regionAt = null;

  function setRegion(regionId, text) {
    regionLabel?.remove();
    regionLabel = null;
    regionGlow.visible = false;
    regionAt = null;
    if (!regionId) return;
    const region = regionPlace(regionId);
    regionAt = region;
    regionSize = regionId === "whole" ? 0.5 : 0.17;
    regionGlow.position.copy(region.p).addScaledVector(region.n, 0.015);
    regionGlow.visible = true;
    if (text && labelLayer) {
      regionLabel = document.createElement("span");
      regionLabel.className = "rg-label";
      regionLabel.textContent = text;
      labelLayer.append(regionLabel);
    }
  }

  function setLink(id, side, regionId) {
    for (const dot of link?.dots || []) linkGroup.remove(dot);
    link = null;
    if (!id || !regionId) return;
    const place = placeOf(id, side);
    const region = regionPlace(regionId);
    const middle = place.p.clone().add(region.p).multiplyScalar(0.5);
    const outward = place.n.clone().add(region.n).add(new V3(Math.sign(place.p.x) * 0.6, 0.2, 0.5)).normalize();
    const distance = place.p.distanceTo(region.p);
    const control = middle.addScaledVector(outward, 0.14 + distance * 0.32);
    const curve = new THREE.QuadraticBezierCurve3(
      place.p.clone().addScaledVector(place.n, 0.006),
      control,
      region.p.clone().addScaledVector(region.n, 0.006),
    );
    const count = Math.max(14, Math.min(46, Math.round(distance / 0.028)));
    const points = curve.getSpacedPoints(count);
    const dots = points.map((point) => {
      const dot = new THREE.Mesh(dotGeometry, linkMaterial);
      dot.position.copy(point);
      linkGroup.add(dot);
      return dot;
    });
    link = { dots, points };
  }

  // ---------- the ruler from a landmark (wrist crease, navel, ankle bone) to the point ----------
  const guideGroup = new THREE.Group();
  scene.add(guideGroup);
  const guideMaterial = new THREE.MeshBasicMaterial({ color: 0xfff4e4, transparent: true, opacity: 0.95, depthTest: false });
  const guideRingMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff4e4, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide,
  });
  let guide = null; // { dots: [{ mesh, at, size }], from: V3, label }

  /** Draw the ruler for a measured point. ticks = finger-widths between the landmark and the point (0 = none). */
  function setGuide(id, side, text = "", ticks = 0) {
    for (const child of [...guideGroup.children]) guideGroup.remove(child);
    guide?.label?.remove();
    guide = null;
    const geo = id && GUIDE_GEO[id];
    if (!geo) return;
    const sign = side === "R" ? -1 : 1;
    const from = new V3(geo.p[0] * sign, geo.p[1], geo.p[2]);
    const normal = new V3(geo.n[0] * sign, geo.n[1], geo.n[2]).normalize();
    const to = placeOf(id, side).p;
    const steps = Math.max(6, Math.round(from.distanceTo(to) / 0.004));
    const dots = [];
    for (let index = 1; index < steps; index++) {
      const along = index / steps;
      const mesh = new THREE.Mesh(dotGeometry, guideMaterial);
      mesh.position.lerpVectors(from, to, along);
      mesh.renderOrder = 6;
      guideGroup.add(mesh);
      dots.push({ mesh, size: 1.1 });
    }
    // One short bar across the ruler at every finger-width.
    for (let tick = 1; tick < ticks; tick++) {
      const mesh = new THREE.Mesh(dotGeometry, guideMaterial);
      mesh.position.lerpVectors(from, to, tick / ticks);
      mesh.renderOrder = 6;
      guideGroup.add(mesh);
      dots.push({ mesh, size: 2.7 });
    }
    const ring = new THREE.Mesh(ringGeometry, guideRingMaterial);
    ring.position.copy(from).addScaledVector(normal, 0.0015);
    ring.quaternion.setFromUnitVectors(new V3(0, 0, 1), normal);
    ring.renderOrder = 6;
    guideGroup.add(ring);
    dots.push({ mesh: ring, size: 2.6 });
    let label = null;
    if (text && labelLayer) {
      label = document.createElement("span");
      label.className = "gd-label";
      label.textContent = text;
      labelLayer.append(label);
    }
    guide = { dots, from, to, label, ticks };
  }

  // ---------- pointer: turn, zoom, pick ----------
  const pointers = new Map();
  let pinchStart = 0;
  let moved = 0;

  function nearestMarker(x, y) {
    let best = null;
    let bestScore = 30;
    const eye = camera.position;
    for (const marker of markers) {
      const projected = marker.place.p.clone().project(camera);
      if (projected.z > 1) continue;
      const px = (projected.x * 0.5 + 0.5) * width;
      const py = (0.5 - projected.y * 0.5) * height;
      const facing = marker.place.n.dot(eye.clone().sub(marker.place.p).normalize());
      const score = Math.hypot(px - x, py - y) + (facing < 0 ? 14 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = marker;
      }
    }
    return best;
  }

  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture?.(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    moved = 0;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchStart = Math.hypot(a.x - b.x, a.y - b.y) * goal.radius;
    }
  });
  canvas.addEventListener("pointermove", (event) => {
    const before = pointers.get(event.pointerId);
    if (!before) return;
    const dx = event.clientX - before.x;
    const dy = event.clientY - before.y;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    moved += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 1) {
      goal.theta -= dx * 0.008;
      goal.phi = Math.min(Math.PI - 0.12, Math.max(0.12, goal.phi - dy * 0.008));
      view.theta = goal.theta;
      view.phi = goal.phi;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const spread = Math.hypot(a.x - b.x, a.y - b.y);
      if (spread > 10) goal.radius = Math.min(7, Math.max(0.3, pinchStart / spread));
    }
  });
  const release = (event) => {
    const wasTap = pointers.size === 1 && moved < 7;
    pointers.delete(event.pointerId);
    if (wasTap && event.type === "pointerup") {
      const box = canvas.getBoundingClientRect();
      const marker = nearestMarker(event.clientX - box.left, event.clientY - box.top);
      if (marker) options.onPick?.(marker.id, marker.side);
    }
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      goal.radius = Math.min(7, Math.max(0.3, goal.radius * Math.exp(event.deltaY * 0.0012)));
    },
    { passive: false },
  );
  canvas.addEventListener("webglcontextlost", (event) => event.preventDefault());

  // ---------- frame ----------
  function resize() {
    const box = canvas.parentElement.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(box.width));
    const nextHeight = Math.max(1, Math.round(box.height));
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    lastAsked?.();
  }

  function project(position) {
    // Where a spot on the body is in the picture, in pixels; null when it is out of the picture.
    const projected = position.clone().project(camera);
    if (projected.z >= 1 || Math.abs(projected.x) > 1.05 || Math.abs(projected.y) > 1.05) return null;
    return { x: (projected.x * 0.5 + 0.5) * width, y: (0.5 - projected.y * 0.5) * height };
  }

  let clock = performance.now();
  let frames = 0;
  const eye = new V3();
  const toEye = new V3();
  const api = {};

  function step(now) {
    const delta = Math.min(0.1, (now - clock) / 1000);
    clock = now;
    resize();
    api.onFrame?.(delta, now / 1000);

    const ease = jumpNext ? 1 : 1 - Math.exp(-delta * 4.2);
    jumpNext = false;
    view.target.lerp(goal.target, ease);
    view.radius += (goal.radius - view.radius) * ease;
    view.phi += (goal.phi - view.phi) * ease;
    let turn = goal.theta - view.theta;
    turn = ((turn + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    view.theta += turn * ease;
    if (Math.abs(turn) < 1e-4) view.theta = goal.theta;
    cameraPosition(view, camera.position);
    camera.lookAt(view.target);
    camera.updateMatrixWorld();
    eye.copy(camera.position);

    const time = now / 1000;
    const pulse = reducedMotion ? 0.5 : (time * 0.7) % 1;
    // With every point on the figure at once (the home screen) the dots shrink and lose their rings,
    // so the body stays readable.
    const crowded = markers.length > 20;
    for (const marker of markers) {
      const distance = eye.distanceTo(marker.place.p);
      const unit = ((crowded ? 0.6 : 1) * MARKER_PIXELS * 2 * distance * HALF_TAN) / height;
      marker.ring.visible = !crowded;
      const isActive = active && active.id === marker.id && active.side === marker.side;
      const dimmed = active && !isActive;
      marker.core.scale.setScalar(unit * (isActive ? 1.25 : 1));
      marker.ghost.scale.setScalar(unit * (isActive ? 1.25 : 1));
      marker.core.material.opacity = dimmed ? 0.55 : 1;
      marker.ghost.material.opacity = dimmed ? 0.08 : 0.22;
      const beat = isActive ? pulse : reducedMotion ? 0 : ((time * 0.45 + marker.phase) % 1) * 0.6;
      marker.ring.scale.setScalar(unit * (1 + beat * (isActive ? 1.6 : 0.7)));
      marker.ring.material.opacity = (dimmed ? 0.3 : 0.9) * (1 - beat * (isActive ? 0.85 : 0.5));
      if (marker.label) {
        toEye.copy(eye).sub(marker.place.p).normalize();
        marker.spot = dimmed ? null : project(marker.place.p);
        marker.label.style.display = marker.spot ? "" : "none";
        marker.label.classList.toggle("behind", marker.place.n.dot(toEye) < 0);
        marker.label.classList.toggle("active", Boolean(isActive));
      }
    }
    // Labels that would sit on top of each other are moved down the page.
    const placed = [];
    for (const marker of markers.filter((item) => item.label && item.spot).sort((a, b) => a.spot.y - b.spot.y)) {
      const spot = marker.spot;
      for (const other of placed) {
        if (Math.abs(other.x - spot.x) < 78 && spot.y - other.y < 25) spot.y = other.y + 25;
      }
      placed.push(spot);
      marker.label.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
    }

    if (press) {
      applyDimple();
      const wave = reducedMotion ? 0.5 : (time * 0.55) % 1;
      const size = 0.012 + wave * 0.02;
      ripple.scale.setScalar(size);
      ripple.material.opacity = pressDepth * 0.7 * (1 - wave);
    }

    if (link) {
      const head = reducedMotion ? 0.5 : (time * 0.45) % 1.25;
      link.dots.forEach((dot, index) => {
        const along = index / (link.dots.length - 1);
        const unit = (2 * eye.distanceTo(link.points[index]) * HALF_TAN) / height;
        const glow = Math.exp(-(((along - head) / 0.09) ** 2));
        dot.scale.setScalar(unit * (2.1 + glow * 3));
      });
    }
    if (guide) {
      for (const dot of guide.dots) {
        dot.mesh.scale.setScalar(((2 * eye.distanceTo(dot.mesh.position) * HALF_TAN) / height) * dot.size);
      }
      if (guide.label) {
        const spot = project(guide.from);
        const end = project(guide.to);
        guide.label.style.display = spot ? "" : "none";
        if (spot) {
          // The words sit above or below the landmark, away from the point, and stay inside the picture.
          const box = guide.label.getBoundingClientRect();
          const below = !end || end.y <= spot.y;
          const left = Math.min(Math.max(6, spot.x - box.width / 2), Math.max(6, width - box.width - 6));
          const top = below ? spot.y + 14 : spot.y - box.height - 14;
          guide.label.style.transform = `translate(${left.toFixed(1)}px, ${Math.max(6, top).toFixed(1)}px)`;
        }
      }
    }
    if (regionGlow.visible) {
      const breath = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.1);
      regionGlow.scale.setScalar(regionSize * (0.92 + breath * 0.16));
      regionGlow.material.opacity = 0.5 + breath * 0.3;
      if (regionLabel && regionAt) {
        const spot = project(regionAt.p);
        regionLabel.style.display = spot ? "" : "none";
        if (spot) regionLabel.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
      }
    }

    renderer.render(scene, camera);
    frames += 1;
    if (frames === 2) options.onReady?.();
  }

  let running = true;
  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    try {
      step(now);
    } catch (error) {
      console.error(error);
    }
  }
  document.addEventListener("visibilitychange", () => {
    clock = performance.now();
  });

  function surfaceGap(id, side) {
    // How far the stored point is from the skin of the figure, in metres (for the checks).
    const spot = placeOf(id, side);
    raycaster.set(spot.p.clone().addScaledVector(spot.n, 0.02), spot.n.clone().negate());
    raycaster.far = 0.06;
    const hit = raycaster.intersectObject(outside, false)[0];
    return hit ? Math.abs(hit.distance - 0.02) : null;
  }

  Object.assign(api, {
    onFrame: null,
    overview,
    frame,
    focus,
    frameLink,
    setPoints,
    setActive,
    setThumb,
    pressAt,
    setRegion,
    setLink,
    setGuide,
    recentre: () => lastAsked?.(),
    turnAround: () => {
      goal.theta += Math.PI;
    },
    surfaceGap,
    normalZ: (id) => POINT_GEO[id].n[2],
    state: () => ({
      frames,
      width,
      height,
      camera: camera.position.toArray().map((value) => Number(value.toFixed(3))),
      target: view.target.toArray().map((value) => Number(value.toFixed(3))),
      radius: Number(view.radius.toFixed(3)),
      markers: markers.length,
      thumb: thumb.visible,
      thumbAt: thumb.position.toArray().map((value) => Number(value.toFixed(4))),
      pressDepth: Number(pressDepth.toFixed(3)),
      link: link ? link.dots.length : 0,
      guide: guide ? { ticks: guide.ticks, length: Number(guide.from.distanceTo(guide.to).toFixed(4)) } : null,
      region: regionGlow.visible,
    }),
    stop: () => {
      running = false;
    },
  });
  resize();
  overview({ instant: true });
  requestAnimationFrame(loop);
  return api;
}
