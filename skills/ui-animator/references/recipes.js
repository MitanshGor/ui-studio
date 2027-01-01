// Tested three.js r188 recipes (WebGPU with automatic WebGL 2 fallback). Copy the scene you need plus base(), then swap in the project's own model, colours and copy.
import * as THREE from 'three/webgpu';
import { pass, mrt, output, velocity, uniform, color, float, int, vec3, vec4, Fn, instancedArray, instanceIndex, hash, positionLocal, positionWorld, normalView, positionViewDirection, time, sin, mix, step, smoothstep, shapeCircle, attribute, uv, vec2, screenUV, emissive, reflector, cdl, renderOutput, mx_noise_float } from 'three/tsl';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { motionBlur } from 'three/addons/tsl/display/MotionBlur.js';
import { godrays } from 'three/addons/tsl/display/GodraysNode.js';
import { bilateralBlur } from 'three/addons/tsl/display/BilateralBlurNode.js';
import { depthAwareBlend } from 'three/addons/tsl/display/depthAwareBlend.js';

export const pointer = new THREE.Vector2(0, 0);
const PAPER = 0xd8d5cc, INK = 0x1d2321, RUST = 0xc8492b, MOSS = 0x5d6b4e, BRASS = 0xb98a3e;
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

function base(ctx, { bg = PAPER, cam = [0, 1.6, 6], look = [0, .6, 0], fov = 35, env = .45, floor = true, sun = 2.6, fog = [10, 26] } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  scene.environment = ctx.env; scene.environmentIntensity = env;
  const camera = new THREE.PerspectiveCamera(fov, ctx.aspect, .1, 100);
  const home = new THREE.Vector3(...cam), target = new THREE.Vector3(...look);
  const key = new THREE.DirectionalLight(0xfff1dc, sun); key.position.set(4, 7, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = .015; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 24 }); scene.add(key);
  if (floor) { const f = mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), std(bg, { roughness: .95 })); f.castShadow = false; scene.add(f); scene.fog = new THREE.Fog(bg, ...fog); }
  const frame = (dt) => { // damped pointer parallax, frame-rate independent
    const k = Math.min(1, ctx.aspect / 1.35), d = 1 / Math.max(k, .45);
    const gx = target.x + (home.x - target.x) * d + pointer.x * .7, gy = target.y + (home.y - target.y) * d + pointer.y * .35, gz = target.z + (home.z - target.z) * d;
    const a = dt ? 1 - Math.exp(-4 * dt) : 1;
    camera.position.x += (gx - camera.position.x) * a; camera.position.y += (gy - camera.position.y) * a; camera.position.z += (gz - camera.position.z) * a; camera.lookAt(target);
  };
  return { scene, camera, key, frame };
}

function speaker() {
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(1.5, 2.3, 1.1, 6, .16), new THREE.MeshPhysicalMaterial({ color: RUST, roughness: .35, clearcoat: 1, clearcoatRoughness: .12 }), 0, 1.25, 0));
  const ring = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, metalness: 1, roughness: .28 }), cone = std(INK, { roughness: .8 });
  for (const [y, r] of [[.92, .5], [1.9, .25]]) {
    g.add(mesh(new THREE.TorusGeometry(r, .035, 20, 72), ring, 0, y, .56));
    g.add(mesh(new THREE.CylinderGeometry(r, r * .35, .1, 64, 1, true).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: INK, roughness: .8, side: THREE.DoubleSide }), 0, y, .55));
    g.add(mesh(new THREE.SphereGeometry(r * .34, 32, 16), cone, 0, y, .5));
  }
  for (const x of [-.5, .5]) for (const z of [-.35, .35]) g.add(mesh(new THREE.CylinderGeometry(.06, .05, .12, 20), ring, x, .05, z));
  return g;
}

const scenes = {
  async model(ctx) {
    const s = base(ctx, { cam: [2.6, 2.3, 6], look: [0, 1.15, 0] });
    const glb = await new GLTFExporter().parseAsync(speaker(), { binary: true });
    const { scene: root } = await new GLTFLoader().parseAsync(glb, '');
    root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    s.scene.add(root);
    return { ...s, update(dt, t) { root.rotation.y = Math.sin(t * .35) * .5; s.frame(dt); } };
  },
  async pbr(ctx) {
    const s = base(ctx, { cam: [0, 2.1, 8.4], look: [0, 1.5, 0], env: 1 });
    const geo = new THREE.SphereGeometry(.43, 64, 32);
    const rows = [
      r => new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: r }),
      r => new THREE.MeshPhysicalMaterial({ color: RUST, roughness: .75, clearcoat: 1 - r, clearcoatRoughness: r * .5 }),
      r => new THREE.MeshPhysicalMaterial({ color: MOSS, roughness: 1, sheen: 1, sheenColor: new THREE.Color(0xdfe8c8), sheenRoughness: .15 + r * .8 }),
    ];
    rows.forEach((mk, y) => { for (let i = 0; i < 6; i++) s.scene.add(mesh(geo, mk(.04 + i * .18), (i - 2.5) * 1, 2.5 - y, 0)); });
    return { ...s, update(dt, t) { s.key.position.x = Math.sin(t * .5) * 5; s.frame(dt); } };
  },
  async instancing(ctx) {
    const s = base(ctx, { cam: [7, 7.5, 9], look: [0, -.4, 0], floor: false, env: .5 });
    const n = 110, count = n * n, m = new THREE.MeshStandardNodeMaterial({ roughness: .5 });
    const im = new THREE.InstancedMesh(new RoundedBoxGeometry(.13, 1, .13, 2, .03), m, count), d = new THREE.Object3D();
    for (let i = 0; i < count; i++) { d.position.set((i % n - n / 2) * .155, -.5, (Math.floor(i / n) - n / 2) * .155); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    const hit = uniform(new THREE.Vector2()), ph = attribute('phase', 'vec2');
    const ph0 = new Float32Array(count * 2); for (let i = 0; i < count; i++) { ph0[i * 2] = (i % n - n / 2) * .155; ph0[i * 2 + 1] = (Math.floor(i / n) - n / 2) * .155; }
    im.geometry.setAttribute('phase', new THREE.InstancedBufferAttribute(ph0, 2));
    const near = ph.sub(hit).length().mul(-.9).exp();
    const lift = sin(ph.x.mul(.9).add(time)).mul(sin(ph.y.mul(.7).sub(time.mul(.8)))).mul(.35).add(near.mul(1.1));
    m.positionNode = positionLocal.add(vec3(0, lift, 0)); // positionLocal is already instance-transformed here
    m.colorNode = mix(color(0xcfcabd), color(RUST), near.mul(1.3).clamp());
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; s.scene.add(im);
    s.key.shadow.camera.left = s.key.shadow.camera.bottom = -10; s.key.shadow.camera.right = s.key.shadow.camera.top = 10;
    return { ...s, update(dt) { hit.value.lerp(new THREE.Vector2(pointer.x * 5, -pointer.y * 5), 1 - Math.exp(-5 * dt)); s.frame(dt); }, note: `${count.toLocaleString('en-US')} bars, one draw call per pass` };
  },
  async shadows(ctx) {
    const s = base(ctx, { cam: [3.5, 3.4, 8], look: [0, 1.1, 0], env: .16, sun: 4 });
    const m = std(0xe8e4da, { roughness: .9 });
    for (let i = 0; i < 7; i++) s.scene.add(mesh(new THREE.BoxGeometry(.22, 2.6, 1.1), m, (i - 3) * .62, 1.3, 0));
    s.scene.add(mesh(new THREE.BoxGeometry(4.6, .2, 1.4), m, 0, 2.7, 0), mesh(new THREE.SphereGeometry(.45, 48, 32), std(RUST), 1.5, .45, 1.9));
    return { ...s, update(dt, t) { const a = t * .22 + .7; s.key.position.set(Math.cos(a) * 6, 4.2, 3.5 + Math.sin(a) * 2); s.frame(dt); } };
  },
  async mocap(ctx) {
    const s = base(ctx, { cam: [1.9, 1.3, 3.9], look: [0, .85, 0] });
    const fig = landmarkFigure(std(INK, { roughness: .4 }), std(RUST, { roughness: .4 })); s.scene.add(fig.group);
    const smooth = oneEuro(33 * 3);
    return { ...s, update(dt, t) { fig.pose(smooth(walkLandmarks(t), Math.max(dt, 1 / 240))); s.frame(dt); }, note: 'A generated walk, fed through the same function a camera would feed' };
  },
  async motionblur(ctx) {
    const s = base(ctx, { cam: [0, 1.7, 6.5], look: [0, 1.5, 0] });
    const rotor = new THREE.Group(); rotor.position.y = 1.55;
    for (let i = 0; i < 5; i++) { const b = mesh(new RoundedBoxGeometry(.34, 1.15, .05, 4, .02), std(i ? INK : RUST, { roughness: .35 })); b.geometry.translate(0, .72, 0); b.rotation.z = i / 5 * Math.PI * 2; b.rotation.order = 'ZYX'; b.rotateY(.5); rotor.add(b); }
    rotor.add(mesh(new THREE.CylinderGeometry(.2, .2, .25, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: .25 })));
    s.scene.add(rotor, mesh(new THREE.CylinderGeometry(.05, .05, 1.5, 24), std(INK), 0, .75, -.2), mesh(new THREE.CylinderGeometry(.55, .6, .08, 64), std(INK), 0, .04, -.2));
    const scenePass = pass(s.scene, s.camera); scenePass.setMRT(mrt({ output, velocity }));
    const amount = uniform(1);
    const pipeline = new THREE.RenderPipeline(ctx.renderer);
    pipeline.outputNode = motionBlur(scenePass.getTextureNode(), scenePass.getTextureNode('velocity').mul(amount), int(16));
    return { ...s, pipeline, update(dt, t) { rotor.rotation.z -= dt * (7 + Math.sin(t * .8) * 6); s.frame(dt); } };
  },
  async particles(ctx) {
    const s = base(ctx, { bg: INK, cam: [0, 0, 7.5], look: [0, 0, 0], floor: false });
    const count = ctx.small ? 30000 : 80000, pos = instancedArray(count, 'vec3'), vel = instancedArray(count, 'vec3');
    const shape = uniform(0), hit = uniform(new THREE.Vector3(99, 99, 0));
    const h = k => hash(instanceIndex.add(k * 1000003)), TAU = Math.PI * 2;
    const target = Fn(() => {
      const u = h(1).mul(TAU), v = h(2).mul(2).sub(1), q = v.mul(v).oneMinus().sqrt();
      const ball = vec3(q.mul(u.cos()), v, q.mul(u.sin())).mul(1.75);
      const w = h(2).mul(TAU), r = w.cos().mul(.5).add(1.7);
      const torus = vec3(r.mul(u.cos()), r.mul(u.sin()), w.sin().mul(.5));
      return mix(ball, torus, shape);
    });
    ctx.renderer.compute(Fn(() => { pos.element(instanceIndex).assign(vec3(h(3), h(4), h(5)).sub(.5).mul(8)); vel.element(instanceIndex).assign(vec3(0)); })().compute(count));
    const step = Fn(() => {
      const p = pos.element(instanceIndex), v = vel.element(instanceIndex);
      const a = time.mul(.25), t = target().toVar(), c = a.cos(), n = a.sin();
      const tr = vec3(t.x.mul(c).add(t.z.mul(n)), t.y, t.z.mul(c).sub(t.x.mul(n)));
      const away = p.sub(hit), push = away.normalize().mul(away.length().mul(-2.2).exp()).mul(.05);
      v.assign(v.mul(.9).add(tr.sub(p).mul(h(6).mul(.008).add(.004))).add(push)); p.addAssign(v);
    })().compute(count);
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false });
    m.positionNode = pos.toAttribute(); m.scaleNode = h(7).mul(.016).add(.009); m.opacityNode = shapeCircle().mul(.85);
    m.colorNode = mix(mix(color(0x3f5a55), color(0xf1e6cd), pos.toAttribute().z.add(1.6).div(3.2).clamp()), color(0xff5a2e), vel.toAttribute().length().mul(7).clamp()); // near bright, far dim
    const pts = new THREE.Sprite(m); pts.count = count; pts.frustumCulled = false; s.scene.add(pts);
    return { ...s, warm: 160, update(dt, t) { shape.value += (((Math.floor(t / 6) % 2) ? 1 : 0) - shape.value) * (1 - Math.exp(-2 * dt)); hit.value.set(pointer.x * 3.6, pointer.y * 2.3, 0); if (!pointer.x && !pointer.y) hit.value.x = 99; ctx.renderer.compute(step); s.frame(dt); }, note: `${count.toLocaleString('en-US')} particles, moved on the graphics chip` };
  },
  async cloth(ctx) {
    const s = base(ctx, { cam: [1.6, 1.9, 6], look: [0, 1.5, 0] });
    const c = makeCloth({ w: 3.4, h: 2.1, nx: 46, ny: 28, top: 2.75, gather: .74 });
    const cm = mesh(c.geometry, new THREE.MeshPhysicalMaterial({ color: RUST, roughness: .8, sheen: 1, sheenColor: new THREE.Color(0xffc9a8), sheenRoughness: .4, side: THREE.DoubleSide })); cm.frustumCulled = false; s.scene.add(cm);
    const bar = mesh(new THREE.CylinderGeometry(.035, .035, 3, 20).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: .3 }), 0, 2.79, 0);
    const ball = mesh(new THREE.SphereGeometry(.42, 48, 32), std(0xe8e4da)); s.scene.add(bar, ball);
    return { ...s, warm: 90, update(dt, t) { ball.position.set(pointer.x * 1.2 + Math.sin(t * .6) * .5, 1.35 + pointer.y * .5, Math.sin(t * .9) * .8); c.step(dt, t, ball.position, .46); s.frame(dt); } };
  },
  async volumetric(ctx) {
    const s = base(ctx, { bg: 0x0a0e0e, cam: [0, 1.7, 9.5], look: [0, 2, 0], env: .03, floor: false, sun: 0 }); s.key.castShadow = false;
    const stone = std(0x6b716a, { roughness: .95 });
    s.scene.add(mesh(new THREE.BoxGeometry(30, .2, 30), stone, 0, -.1, 0), mesh(new THREE.BoxGeometry(30, 14, .3), stone, 0, 6, -7));
    for (let i = -6; i <= 6; i++) s.scene.add(mesh(new THREE.BoxGeometry(.62, .18, 7), stone, i * .95, 4.5, -.5)); // slats cut the light into shafts
    s.scene.add(mesh(new THREE.CylinderGeometry(.75, .8, .5, 64), stone, 0, .25, 0), mesh(new THREE.SphereGeometry(.62, 64, 40), std(RUST, { roughness: .35 }), 0, 1.12, 0));
    const lamp = new THREE.PointLight(0xffd2a0, 420); lamp.position.set(0, 9, -1); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.0005; s.scene.add(lamp);
    const sp = pass(s.scene, s.camera), col = sp.getTextureNode('output'), depth = sp.getTextureNode('depth');
    const rays = godrays(depth, s.camera, lamp); rays.raymarchSteps.value = ctx.small ? 32 : 60; rays.density.value = .7; rays.maxDensity.value = .5; rays.distanceAttenuation.value = 2;
    const soft = bilateralBlur(rays.getTextureNode());
    const pipeline = new THREE.RenderPipeline(ctx.renderer);
    pipeline.outputNode = depthAwareBlend(col, soft.getTextureNode(), depth, s.camera, { blendColor: uniform(color(0xffc893)), edgeRadius: uniform(int(2)), edgeStrength: uniform(float(2)) });
    return { ...s, pipeline, update(dt, t) { lamp.position.x = Math.sin(t * .3) * 2.2 + pointer.x * 1.5; s.frame(dt); } };
  },
  async procedural(ctx) { // one rule places everything: jittered grid + noise mask + clearing + slope
    const s = base(ctx, { bg: 0xcfd3c8, cam: [0, 6.2, 15], look: [0, .2, 0], floor: false, env: .4, fog: [14, 34], sun: 3.2 });
    const noise = valueNoise(7), ground = (x, z) => (noise(x * .13, z * .13) - .5) * 3.2 + (noise(x * .4, z * .4) - .5) * .5, path = (x, z) => Math.abs(x - Math.sin(z * .28) * 2.4);
    const g = new THREE.PlaneGeometry(44, 44, 140, 140).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, ground(x, z) - .25 * Math.exp(-((path(x, z) / .6) ** 2))); } g.computeVertexNormals();
    const land = new THREE.MeshStandardNodeMaterial({ roughness: 1 }), px = positionWorld.x.sub(positionWorld.z.mul(.28).sin().mul(2.4)).abs(); land.colorNode = mix(color(0xd9c8a0), color(0x9aa676), smoothstep(.35, .8, px)); s.scene.add(mesh(g, land));
    const rnd = mulberry(11), spots = [], cell = ctx.small ? .5 : .36;
    for (let gx = -19; gx < 19; gx += cell) for (let gz = -19; gz < 10; gz += cell) { const x = gx + rnd() * cell, z = gz + rnd() * cell, d = noise(x * .22 + 40, z * .22); if (d < .46 || path(x, z) < .95) continue; if (rnd() > (d - .4) * 3) continue; spots.push([x, ground(x, z), z, .45 + rnd() * .65 * d * 1.6, rnd()]); }
    const crown = new THREE.InstancedMesh(new THREE.ConeGeometry(.3, 1.1, 7).translate(0, .78, 0), std(0xffffff, { roughness: .9, flatShading: true }), spots.length), trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.04, .055, .3, 5).translate(0, .13, 0), std(0x5b4632), spots.length), d = new THREE.Object3D(), c = new THREE.Color();
    spots.forEach(([x, y, z, k, q], i) => { d.position.set(x, y - .03, z); d.rotation.set((q - .5) * .12, q * 6.28, 0); d.scale.set(k * (.8 + q * .4), k, k * (.8 + q * .4)); d.updateMatrix(); crown.setMatrixAt(i, d.matrix); trunk.setMatrixAt(i, d.matrix); crown.setColorAt(i, q > .965 ? c.set(RUST) : c.setHSL(.25 + q * .07, .24, .2 + q * .12)); });
    for (const m of [crown, trunk]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.scene.add(m); }
    const k = s.key.shadow.camera; k.left = k.bottom = -18; k.right = k.top = 18; k.far = 50; s.key.position.set(12, 13, 4);
    return { ...s, note: `${spots.length.toLocaleString('en-US')} trees from one rule and one seed` , update(dt) { s.frame(dt); } };
  },
  async textures(ctx) {
    const s = base(ctx, { cam: [0, 1.7, 7], look: [0, 1.05, 0], env: .55, sun: 3.4 });
    const wrap = v => v - Math.floor(v), W = valueNoise(3, 8), F = valueNoise(5, 64), pts = Array.from({ length: 70 }, (_, i) => [wrap(i * .7548777), wrap(i * .5698403)]);
    const brick = (u, v) => { const y = v * 8, x = u * 4 + (Math.floor(y) % 2) * .5, e = Math.min(wrap(x), 1 - wrap(x)) * 2, f = Math.min(wrap(y), 1 - wrap(y)); return Math.min(1, Math.min(e, f) * 9) * (.82 + .18 * F(u * 64, v * 64)); };
    const hammer = (u, v) => { let m = 1; for (const [a, b] of pts) { const x = Math.abs(u - a), y = Math.abs(v - b), q = Math.hypot(Math.min(x, 1 - x), Math.min(y, 1 - y)); if (q < m) m = q; } return Math.min(1, (m * 11) ** 2); };
    const weave = (u, v) => { const x = u * 24, y = v * 24, over = (Math.floor(x) + Math.floor(y)) % 2, a = Math.sin(wrap(x) * Math.PI), b = Math.sin(wrap(y) * Math.PI); return (over ? a * (.55 + .45 * b) : b * (.55 + .45 * a)) * (.9 + .1 * F(u * 64, v * 64)); };
    const A = c => new THREE.Color(c), n = ctx.small ? 256 : 512;
    const mats = [
      pbrMaps(brick, { size: n, strength: 5, tint: (h, u, v) => A(0xbfb6a6).lerp(A([0xa8492f, 0xb9583a, 0x94402b][Math.floor(W(Math.floor(u * 4 + (Math.floor(v * 8) % 2) * .5) + .5, Math.floor(v * 8) + .5) * 3)] || RUST), h > .35 ? 1 : 0), rough: h => .95 - h * .2 }),
      pbrMaps(hammer, { size: n, strength: 3.5, tint: h => A(0x8a6224).lerp(A(0xd6a552), h), rough: h => .42 - h * .2 }),
      pbrMaps(weave, { size: n, strength: 4, tint: h => A(0x39453a).lerp(A(0x8b9a7c), h), rough: () => .95 }),
    ].map((maps, i) => new THREE.MeshPhysicalMaterial({ ...maps, metalness: i === 1 ? 1 : 0, sheen: i === 2 ? .6 : 0, sheenColor: A(0xe4ecd4), sheenRoughness: .5 }));
    const balls = mats.map((m, i) => { const b = mesh(new THREE.SphereGeometry(.88, 96, 64), m, (i - 1) * 2.05, .9, 0); for (const k of ['map', 'normalMap', 'roughnessMap', 'aoMap']) m[k].repeat.set(2, 1); s.scene.add(b); return b; });
    return { ...s, note: 'Every texture here is generated in code. No image files', update(dt, t) { balls.forEach(b => { b.rotation.y = t * .18; }); s.key.position.set(Math.sin(t * .4) * 5, 5, 4); s.frame(dt); } };
  },
  async reflections(ctx) {
    const s = base(ctx, { bg: 0x141817, cam: [1.4, 1.25, 7.2], look: [0, 1, 0], floor: false, env: .35, sun: 2.4, fog: [8, 20] }), sp = speaker(); sp.scale.setScalar(.82); s.scene.add(sp);
    for (let i = 0; i < 5; i++) s.scene.add(mesh(new THREE.BoxGeometry(.32, 3.2 - i * .25, .32), std(0xb9b5aa, { roughness: .9 }), -5 + i * 2.5, 1.6 - i * .125, -3));
    const mirror = reflector({ resolutionScale: ctx.small ? .35 : .6, bounces: false }); mirror.target.rotateX(-Math.PI / 2); s.scene.add(mirror.target);
    const q = positionWorld.xz, puddle = smoothstep(-.12, .22, mx_noise_float(vec3(q.mul(.55), 1.7)));
    mirror.uvNode = mirror.uvNode.add(vec2(mx_noise_float(vec3(q.mul(5), time.mul(.12))), mx_noise_float(vec3(q.mul(5), time.mul(.12).add(9)))).mul(mix(float(.016), float(.0025), puddle)));
    const facing = positionViewDirection.dot(normalView).clamp().oneMinus().pow(3); // stronger at a glancing angle, like real wet ground
    const fm = new THREE.MeshStandardNodeMaterial({ metalness: 0 }); fm.colorNode = mix(color(0x3a3f3c), color(0x121514), puddle); fm.roughnessNode = mix(float(.9), float(.25), puddle); fm.emissiveNode = mirror.rgb.mul(facing.mul(.7).add(.12)).mul(mix(float(.18), float(1), puddle));
    const f = mesh(new THREE.PlaneGeometry(50, 50).rotateX(-Math.PI / 2), fm); f.castShadow = false; s.scene.add(f);
    return { ...s, update(dt, t) { sp.rotation.y = Math.sin(t * .4) * .5; s.frame(dt); } };
  },
  async bloom(ctx) {
    const s = base(ctx, { bg: 0x121615, cam: [0, 1.5, 7], look: [0, 1.35, 0], env: .12, sun: .5, fog: [9, 20] });
    const glow = (c, i) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i }), rings = [];
    [[1.15, 0xff7a3c, 2.2], [.82, 0xffd9a0, 1.5], [.5, 0xff5230, 2.6]].forEach(([r, c, i], k) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .026, 16, 128), glow(c, i)); o.position.y = 1.5; rings.push(o); s.scene.add(o); });
    s.scene.add(mesh(new THREE.SphereGeometry(.26, 48, 32), new THREE.MeshStandardMaterial({ color: 0xd9d2c2, metalness: 1, roughness: .2 }), 0, 1.5, 0), mesh(new THREE.CylinderGeometry(.5, .56, .2, 64), std(0xe8e4da), -1.9, .1, .3), mesh(new THREE.SphereGeometry(.38, 48, 32), std(0xf4f1ea), -1.9, .58, .3)); // white ball must NOT glow
    const lamp = new THREE.PointLight(0xff8a4c, 9); lamp.position.set(0, 1.5, .5); s.scene.add(lamp);
    const sp = pass(s.scene, s.camera), m = mrt({ output, emissive: vec4(emissive, output.a) }); m.setBlendMode('emissive', new THREE.BlendMode(THREE.NormalBlending)); sp.setMRT(m);
    const pipeline = new THREE.RenderPipeline(ctx.renderer); pipeline.outputNode = sp.getTextureNode().add(bloom(sp.getTextureNode('emissive'), .85, .55, 0));
    return { ...s, pipeline, note: 'Only the lamps glow. The white ball stays clean', update(dt, t) { rings.forEach((o, i) => { o.rotation.set(Math.sin(t * .5 + i * 1.3) * .9, t * (.35 + i * .12), 0); }); lamp.intensity = 9 + Math.sin(t * 1.3) * 1.5; s.frame(dt); } };
  },
  async beams(ctx) { // cheap volumetric lights: open cones that fade with height and viewing angle
    const s = base(ctx, { bg: 0x10151a, cam: [0, 1.7, 9], look: [0, 2, 0], env: .05, sun: 0, fog: [10, 24] }); s.key.castShadow = false;
    s.scene.add(mesh(new THREE.CylinderGeometry(2.6, 2.7, .25, 96), std(0x8d8f8a), 0, .125, 0), mesh(new THREE.SphereGeometry(.7, 64, 40), std(0xe8e4da, { roughness: .4 }), 0, .95, 0));
    const lights = [[-3.2, 0xffb27a], [0, 0xfff0d8], [3.2, 0x8fc0e0]].map(([x, c], i) => {
      const l = new THREE.SpotLight(c, 110, 14, .2, .55, 1.7); l.position.set(x, 6.4, 1.2); if (i === 1) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0005; } s.scene.add(l, l.target);
      const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }); m.colorNode = color(c);
      const edge = positionViewDirection.dot(normalView).abs().pow(2.2); m.opacityNode = edge.mul(uv().y.pow(1.8)).mul(mx_noise_float(vec3(positionWorld.xy.mul(1.1), time.mul(.15))).mul(.25).add(1)).mul(.26);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(1.34, 6.6, 64, 1, true).translate(0, -3.3, 0).rotateX(-Math.PI / 2), m); beam.position.copy(l.position); s.scene.add(beam); return { l, beam, x };
    });
    return { ...s, update(dt, t) { lights.forEach(({ l, beam, x }, i) => { l.target.position.set(Math.sin(t * .5 + i * 2.1) * 1.3 + pointer.x * .8, .2, Math.cos(t * .4 + i) * .6); beam.lookAt(l.target.position); }); s.frame(dt); } };
  },
  async grading(ctx) { // left: untouched. right: graded. The pointer moves the divider
    const s = base(ctx, { bg: 0xa9aaa4, cam: [1.9, 2, 6.6], look: [0, 1.1, 0], env: .4, sun: 3 }); const sp = speaker(); s.scene.add(sp, mesh(new THREE.SphereGeometry(.5, 48, 32), std(MOSS, { roughness: .5 }), -1.7, .5, .2), mesh(new THREE.SphereGeometry(.42, 48, 32), std(0xe3c3a4, { roughness: .6 }), 1.75, .42, .5));
    const looks = [{ slope: [1.1, 1, .88], offset: [.012, .002, .022], power: [1.16, 1.18, 1.1], sat: 1.06 }, { slope: [.9, 1.0, 1.1], offset: [-.01, .004, .03], power: [1.22, 1.14, 1.06], sat: .78 }];
    const u = { slope: uniform(new THREE.Vector3(...looks[0].slope)), offset: uniform(new THREE.Vector3(...looks[0].offset)), power: uniform(new THREE.Vector3(...looks[0].power)), sat: uniform(looks[0].sat), cut: uniform(.5) };
    const plain = renderOutput(pass(s.scene, s.camera)), graded = cdl(plain, u.slope, u.offset, u.power, u.sat).rgb.clamp(), line = step(screenUV.x.sub(u.cut).abs(), .0012);
    const pipeline = new THREE.RenderPipeline(ctx.renderer); pipeline.outputColorTransform = false; // grade after tone mapping, in display colour
    pipeline.outputNode = vec4(mix(mix(plain.rgb, graded, step(u.cut, screenUV.x)), vec3(1), line), 1); const v = new THREE.Vector3();
    return { ...s, pipeline, note: 'Left is untouched, right is graded. Move across to compare', update(dt, t) { const L = looks[Math.floor(t / 7) % 2], k = 1 - Math.exp(-2.5 * dt); for (const n of ['slope', 'offset', 'power']) u[n].value.lerp(v.set(...L[n]), k); u.sat.value += (L.sat - u.sat.value) * k; u.cut.value += ((pointer.x ? (pointer.x + 1) / 2 : .5) - u.cut.value) * (1 - Math.exp(-10 * dt)); sp.rotation.y = Math.sin(t * .4) * .4; s.frame(dt); } };
  },
  async exploded(ctx) { // parts slide along one axis; setAmount(0..1) from a slider or scroll
    const wide = ctx.aspect > 1, s = base(ctx, { bg: 0xd5d3cc, cam: wide ? [6.6, 3, 5.6] : [5.9, 2.7, 5.3], look: [0, 1.15, .15], env: .5, sun: 2.8, fog: [16, 36] }), root = new THREE.Group(); s.scene.add(root);
    const lacquer = new THREE.MeshPhysicalMaterial({ color: RUST, roughness: .35, clearcoat: 1, clearcoatRoughness: .12 }), metal = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, metalness: 1, roughness: .28 }), dark = std(INK, { roughness: .75, side: THREE.DoubleSide }), brass = new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: .35 });
    const part = (name, z0, z1, objs) => { const g = new THREE.Group(); g.add(...objs); g.userData = { name, z0, z1 }; root.add(g); return g; }, disc = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 64).rotateX(Math.PI / 2);
    const rim = [[.92, .5], [1.9, .25]], wall = (w, h, x, y) => mesh(new RoundedBoxGeometry(w, h, .98, 4, .03), lacquer, x, y, 0);
    const parts = [
      part('Back panel', -.5, -2.5, [mesh(new RoundedBoxGeometry(1.5, 2.3, .08, 4, .035), lacquer, 0, 1.25, 0), mesh(disc(.09, .09, .1), brass, -.18, .55, -.06), mesh(disc(.09, .09, .1), brass, .18, .55, -.06)]),
      part('Crossover board', -.38, -1.55, [mesh(new THREE.BoxGeometry(.95, .8, .04), std(MOSS, { roughness: .6 }), 0, 1.25, 0), mesh(disc(.13, .13, .16), brass, -.22, 1.38, .09), mesh(disc(.13, .13, .16), brass, .16, 1.38, .09), mesh(new THREE.BoxGeometry(.3, .14, .12), dark, 0, 1.03, .08)]),
      part('Cabinet', 0, -.35, [wall(.08, 2.3, -.71, 1.25), wall(.08, 2.3, .71, 1.25), wall(1.5, .08, 0, 2.36), wall(1.5, .08, 0, .14), ...[-.5, .5].flatMap(x => [-.35, .35].map(z => mesh(new THREE.CylinderGeometry(.06, .05, .12, 20), metal, x, .05, z)))]),
      part('Magnets', .12, .75, rim.flatMap(([y, r]) => [mesh(disc(r * .62, r * .62, r * .32), dark, 0, y, 0), mesh(disc(r * .3, r * .3, r * .5), metal, 0, y, 0)])),
      part('Front panel', .52, 1.3, [(() => { const sh = new THREE.Shape(); sh.moveTo(-.75, .1); sh.lineTo(.75, .1); sh.lineTo(.75, 2.4); sh.lineTo(-.75, 2.4); sh.closePath(); for (const [y, r] of rim) { const h = new THREE.Path(); h.absarc(0, y, r, 0, Math.PI * 2, true); sh.holes.push(h); } return mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelSize: .015, bevelThickness: .015, bevelSegments: 4, curveSegments: 64 }).translate(0, 0, -.03), lacquer); })()]),
      part('Cones', .53, 1.95, rim.flatMap(([y, r]) => [mesh(new THREE.CylinderGeometry(r, r * .35, .14, 64, 1, true).rotateX(Math.PI / 2), dark, 0, y, 0), mesh(new THREE.SphereGeometry(r * .34, 32, 16), std(RUST), 0, y, -.03)])),
      part('Trim rings', .59, 2.5, rim.map(([y, r]) => mesh(new THREE.TorusGeometry(r, .035, 20, 72), metal, 0, y, 0))),
    ];
    let goal = .85, now = 0; const v = new THREE.Vector3(), tops = [2.45, 1.75, 2.5, 1.35, 2.5, 2.72, 2.24];
    return { ...s, warm: 90, setAmount(a) { goal = a; }, labels: () => parts.map((p, i) => { v.set(0, tops[i], p.position.z).project(s.camera); return { name: p.userData.name, x: (v.x + 1) / 2, y: (1 - v.y) / 2, show: now > .45 }; }),
      update(dt) { now += (goal - now) * (1 - Math.exp(-5 * dt)); parts.forEach((p, i) => { const k = Math.min(1, Math.max(0, now * 1.25 - Math.abs(i - 2) * .05)); p.position.z = p.userData.z0 + (p.userData.z1 - p.userData.z0) * k * k * (3 - 2 * k); }); s.frame(dt); } };
  },
  async ambient(ctx) { // ambient lights: low fill, two big soft colour washes, one key. Used by hero.html
    const wide = ctx.aspect > 1, s = base(ctx, { bg: 0x1a1d1c, cam: wide ? [-1.3, 1.9, 7] : [.3, 1.7, 5.2], look: wide ? [-1.45, 1.25, 0] : [0, 1.05, 0], env: .16, sun: 1.5, fog: [16, 40] });
    const sp = speaker(); sp.rotation.y = -.35; s.scene.add(sp);
    const wall = mesh(new THREE.PlaneGeometry(40, 16), std(0x6d6a63, { roughness: 1 }), 0, 6, -2.6); wall.castShadow = false; s.scene.add(wall);
    const warm = new THREE.PointLight(0xff9a5c, 30, 0, 1.6), cool = new THREE.PointLight(0x7fb2c9, 14, 0, 1.6); warm.position.set(2.3, 1.1, -1.5); cool.position.set(-4.2, 3.2, -.6); s.scene.add(warm, cool);
    const rooms = { evening: [0xff9a5c, 30, 0x7fb2c9, 10, 1.3], daylight: [0xffe3bd, 20, 0xcfe4ee, 46, 3.4], night: [0xd9583a, 13, 0x4d6fa8, 9, .45] };
    let goal = rooms.evening; const c = new THREE.Color(), lacquer = sp.children[0].material, cones = [sp.children[2].material, sp.children[5].material], paint = new THREE.Color(RUST);
    return { ...s, rooms: Object.keys(rooms), setRoom(k) { goal = rooms[k]; }, setFinish(hex) { paint.set(hex); }, update(dt) {
      const k = 1 - Math.exp(-3.5 * dt); warm.color.lerp(c.set(goal[0]), k); warm.intensity += (goal[1] - warm.intensity) * k; cool.color.lerp(c.set(goal[2]), k); cool.intensity += (goal[3] - cool.intensity) * k; s.key.intensity += (goal[4] - s.key.intensity) * k;
      lacquer.color.lerp(paint, k); sp.rotation.y += (-.35 + pointer.x * .25 - sp.rotation.y) * k; s.frame(dt); } };
  },
  async crowd(ctx) {
    const s = base(ctx, { cam: [6, 9, 13], look: [0, 0, 0], env: .4, fog: [18, 40] });
    s.key.shadow.camera.left = s.key.shadow.camera.bottom = -11; s.key.shadow.camera.right = s.key.shadow.camera.top = 11;
    const n = ctx.small ? 600 : 1200, crowd = makeCrowd(n, 9);
    const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.1, .24, 4, 10).translate(0, .25, 0), std(0xffffff), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(.075, 14, 10).translate(0, .52, 0), std(0xe3c3a4), n);
    const pal = [INK, MOSS, 0xece7db, 0x8d9489, RUST], cc = new THREE.Color(); for (let i = 0; i < n; i++) body.setColorAt(i, cc.set(pal[i % 23 === 0 ? 4 : i % 4]));
    for (const m of [body, head]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.scene.add(m); }
    const post = mesh(new THREE.CylinderGeometry(.9, .9, 1.6, 64), std(0xe8e4da), 0, .8, 0); s.scene.add(post);
    const d = new THREE.Object3D();
    return { ...s, warm: 120, update(dt, t) { crowd.step(Math.min(dt, 1 / 30)); for (let i = 0; i < n; i++) { const v = Math.hypot(crowd.vx[i], crowd.vz[i]); d.position.set(crowd.x[i], Math.abs(Math.sin(t * 8 + i)) * .04 * Math.min(v, 1), crowd.z[i]); d.rotation.y = crowd.heading[i]; d.updateMatrix(); body.setMatrixAt(i, d.matrix); head.setMatrixAt(i, d.matrix); } body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; s.frame(dt); }, note: `${n.toLocaleString('en-US')} people, each avoiding its neighbours` };
  },
};

// ---- procedural helpers: seeded random, tileable value noise, PBR maps from one height function
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function valueNoise(seed, period = 256) { const r = mulberry(seed), T = Float32Array.from({ length: 65536 }, r), at = (x, y) => T[(((y % period) + period) % period) * 256 + (((x % period) + period) % period)], f = t => t * t * (3 - 2 * t); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = f(x - i), v = f(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }; }
export function pbrMaps(height, { size = 512, strength = 4, tint, rough }) {
  const H = new Float32Array(size * size), tex = (fill, srgb) => { const d = new Uint8Array(size * size * 4); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const c = fill(x, y), k = (y * size + x) * 4; d[k] = c[0] * 255; d[k + 1] = c[1] * 255; d[k + 2] = c[2] * 255; d[k + 3] = 255; } const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = height(x / size, y / size);
  const h = (x, y) => H[((y + size) % size) * size + (x + size) % size], clamp = v => Math.min(1, Math.max(0, v)), n = new THREE.Vector3();
  return {
    map: tex((x, y) => { const c = tint(h(x, y), x / size, y / size).clone().convertLinearToSRGB(); return [clamp(c.r), clamp(c.g), clamp(c.b)]; }, true), // colour maps are sRGB, every other map is raw data
    normalMap: tex((x, y) => { n.set((h(x - 1, y) - h(x + 1, y)) * strength, (h(x, y - 1) - h(x, y + 1)) * strength, 1).normalize(); return [n.x * .5 + .5, n.y * .5 + .5, n.z * .5 + .5]; }),
    roughnessMap: tex((x, y) => { const v = clamp(rough(h(x, y))); return [v, v, v]; }), aoMap: tex((x, y) => { const v = .45 + .55 * clamp(h(x, y)); return [v, v, v]; }), roughness: 1,
  };
}

// ---- cloth: verlet grid, fixed step
export function makeCloth({ w, h, nx, ny, top, gather = 1 }) {
  const geometry = new THREE.PlaneGeometry(w, h, nx, ny).translate(0, top - h / 2, 0), P = geometry.attributes.position.array, O = P.slice(), S = P.slice(), W = nx + 1, N = P.length / 3, links = [];
  const add = (a, b, k) => links.push([a, b, Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1]), k]);
  for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { const i = y * W + x; if (x < nx) add(i, i + 1, 1); if (y < ny) add(i, i + W, 1); if (x < nx && y < ny) { add(i, i + W + 1, .6); add(i + 1, i + W, .6); } if (x < nx - 1) add(i, i + 2, .15); if (y < ny - 1) add(i, i + 2 * W, .15); }
  for (let i = 0; i < W; i++) { P[i * 3] *= gather; P[i * 3 + 2] = Math.sin(i * 1.05) * .07; } O.set(P); // pin points closer than the fabric is wide, so it folds
  const pinned = i => i < W; let acc = 0; const H = 1 / 120;
  const tick = (t, c, r) => {
    for (let i = 0; i < N; i++) { if (pinned(i)) continue; const k = i * 3, wind = (Math.sin(t * 1.7 + P[k] * 2) + Math.sin(t * .9 + P[k + 1] * 3)) * .9, f = [0, -9.8, wind]; for (let j = 0; j < 3; j++) { const p = P[k + j]; P[k + j] += (p - O[k + j]) * .985 + f[j] * H * H; O[k + j] = p; } }
    for (let it = 0; it < 6; it++) {
      for (const [a, b, L, kf] of links) { const A = a * 3, B = b * 3, dx = P[B] - P[A], dy = P[B + 1] - P[A + 1], dz = P[B + 2] - P[A + 2], l = Math.hypot(dx, dy, dz) || 1e-6, wa = pinned(a) ? 0 : 1, wb = pinned(b) ? 0 : 1; if (!(wa + wb)) continue; const q = (l - L) / l * kf / (wa + wb); P[A] += dx * q * wa; P[A + 1] += dy * q * wa; P[A + 2] += dz * q * wa; P[B] -= dx * q * wb; P[B + 1] -= dy * q * wb; P[B + 2] -= dz * q * wb; }
      for (let i = 0; i < N; i++) { const k = i * 3, dx = P[k] - c.x, dy = P[k + 1] - c.y, dz = P[k + 2] - c.z, l = Math.hypot(dx, dy, dz); if (l < r && !pinned(i)) { const q = r / l; P[k] = c.x + dx * q; P[k + 1] = c.y + dy * q; P[k + 2] = c.z + dz * q; } }
    }
  };
  return { geometry, step(dt, t, c, r) { acc += Math.min(dt, .05); while (acc >= H) { tick(t, c, r); acc -= H; } geometry.attributes.position.needsUpdate = true; geometry.computeVertexNormals(); }, maxStretch() { let m = 0; for (const [a, b, L, k] of links) if (k === 1) m = Math.max(m, Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) / L); return m; } };
}

// ---- crowd: goal seeking + separation through a spatial hash
export function makeCrowd(n, R) {
  const x = new Float32Array(n), z = new Float32Array(n), vx = new Float32Array(n), vz = new Float32Array(n), gx = new Float32Array(n), gz = new Float32Array(n), heading = new Float32Array(n), sp = new Float32Array(n), C = .5, grid = new Map();
  const ring = () => { const a = Math.random() * 6.283; return [Math.cos(a) * R, Math.sin(a) * R]; };
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 1.4 + Math.sqrt(Math.random()) * (R - 1.4); x[i] = Math.cos(a) * r; z[i] = Math.sin(a) * r;[gx[i], gz[i]] = ring(); sp[i] = .6 + Math.random() * .6; }
  const key = (a, b) => (a + 512) * 1024 + b + 512;
  return { x, z, vx, vz, heading, step(dt) {
    grid.clear(); for (let i = 0; i < n; i++) { const k = key(Math.floor(x[i] / C), Math.floor(z[i] / C)); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(i); }
    for (let i = 0; i < n; i++) {
      let dx = gx[i] - x[i], dz = gz[i] - z[i], l = Math.hypot(dx, dz); if (l < .6) { [gx[i], gz[i]] = ring(); l = Math.max(l, .01); }
      let ax = dx / l * sp[i], az = dz / l * sp[i]; const cx = Math.floor(x[i] / C), cz = Math.floor(z[i] / C);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of grid.get(key(cx + a, cz + b)) || []) { if (j === i) continue; const ex = x[i] - x[j], ez = z[i] - z[j], e = Math.hypot(ex, ez) || .01; if (e < .42) { const f = (.42 - e) / .42 * 2.6; ax += ex / e * f - ez / e * f * .35; az += ez / e * f + ex / e * f * .35; } }
      const o = Math.hypot(x[i], z[i]); if (o < 1.7) { const f = (1.7 - o) * 5; ax += x[i] / o * f - z[i] / o * f * .8; az += z[i] / o * f + x[i] / o * f * .8; }
      const s = 1 - Math.exp(-6 * dt); vx[i] += (ax - vx[i]) * s; vz[i] += (az - vz[i]) * s; const v = Math.hypot(vx[i], vz[i]); if (v > 1.6) { vx[i] *= 1.6 / v; vz[i] *= 1.6 / v; }
      x[i] += vx[i] * dt; z[i] += vz[i] * dt; const h = Math.atan2(vx[i], vz[i]); heading[i] += Math.atan2(Math.sin(h - heading[i]), Math.cos(h - heading[i])) * s;
    } } };
}

// ---- motion capture: 33 MediaPipe world landmarks (metres, y down) -> limb meshes
const BONES = [[11, 13], [13, 15], [12, 14], [14, 16], [11, 12], [23, 24], [11, 23], [12, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]];
export function landmarkFigure(limb, joint) {
  const group = new THREE.Group(), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  const bones = BONES.map(() => { const m = mesh(new THREE.CapsuleGeometry(.045, 1, 6, 14), limb); group.add(m); return m; });
  const balls = [...new Set(BONES.flat())].map(i => { const m = mesh(new THREE.SphereGeometry(.062, 24, 16), joint); m.userData.i = i; group.add(m); return m; });
  const head = mesh(new THREE.SphereGeometry(.13, 32, 24), joint); group.add(head);
  const at = (L, i, v) => v.set(L[i * 3], -L[i * 3 + 1], -L[i * 3 + 2]);
  return { group, pose(L) {
    bones.forEach((m, k) => { at(L, BONES[k][0], a); at(L, BONES[k][1], b); m.position.copy(a).add(b).multiplyScalar(.5); b.sub(a); m.scale.y = Math.max(b.length(), .01) / 1.09; m.quaternion.setFromUnitVectors(up, b.normalize()); });
    balls.forEach(m => at(L, m.userData.i, m.position)); at(L, 0, head.position);
    group.position.y = Math.max(L[27 * 3 + 1], L[28 * 3 + 1], L[31 * 3 + 1], L[32 * 3 + 1]) + .06; // feet on the floor
  } };
}
export function oneEuro(n, minCut = 1.2, beta = .6) { // jitter filter for camera landmarks
  let p, d; const al = (c, dt) => { const r = 1 / (2 * Math.PI * c); return 1 / (1 + r / dt); };
  return (v, dt) => { if (!p) { p = Float32Array.from(v); d = new Float32Array(n); return p; } for (let i = 0; i < n; i++) { const dv = (v[i] - p[i]) / dt; d[i] += (dv - d[i]) * al(1, dt); p[i] += (v[i] - p[i]) * al(minCut + beta * Math.abs(d[i]), dt); } return p; };
}
export function walkLandmarks(t) {
  const L = new Float32Array(99), set = (i, x, y, z) => { L[i * 3] = x; L[i * 3 + 1] = -y; L[i * 3 + 2] = -z; }, w = t * 5;
  set(0, 0, .66, .05);
  for (const [s, off, sh, el, wr, hip, kn, an, toe] of [[1, 0, 11, 13, 15, 23, 25, 27, 31], [-1, Math.PI, 12, 14, 16, 24, 26, 28, 32]]) {
    const q = Math.sin(w + off), th = q * .5, bend = Math.max(0, Math.cos(w + off)) * .95 + .08, arm = -q * .55;
    set(hip, s * .1, 0, 0); const kx = s * .1, ky = -Math.cos(th) * .42, kz = Math.sin(th) * .42; set(kn, kx, ky, kz);
    const sa = th - bend, ay = ky - Math.cos(sa) * .42, az = kz + Math.sin(sa) * .42; set(an, kx, ay, az); set(toe, kx, ay - .03, az + .16);
    set(sh, s * .19, .46, 0); const ey = .46 - Math.cos(arm) * .28, ez = Math.sin(arm) * .28; set(el, s * .24, ey, ez); set(wr, s * .22, ey - Math.cos(arm + .6) * .25, ez + Math.sin(arm + .6) * .25);
  }
  return L;
}

export async function createLab(canvas, { forceWebGL = false, reduced = false } = {}) {
  const small = matchMedia('(max-width: 720px)').matches;
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: true, forceWebGL });
  await renderer.init();
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .92;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .04).texture;
  const ctx = { renderer, env, small, aspect: 1 }; let cur, t = 0, last, paused = reduced, token = 0;
  const size = () => { const r = canvas.parentElement.getBoundingClientRect(); ctx.aspect = r.width / r.height; renderer.setSize(r.width, r.height, false); if (cur) { cur.camera.aspect = ctx.aspect; cur.camera.updateProjectionMatrix(); cur.frame(0); if (paused) draw(); } };
  const draw = () => cur.pipeline ? cur.pipeline.render() : renderer.render(cur.scene, cur.camera);
  const loop = now => { const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60; last = now; if (!cur || paused) return; t += dt; cur.update(dt, t); draw(); };
  const ro = new ResizeObserver(size); ro.observe(canvas.parentElement); size();
  let vis = true, dead = false; const sync = () => { if (dead) return; last = 0; renderer.setAnimationLoop(vis && !document.hidden ? loop : null); };
  const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; sync(); }); io.observe(canvas); document.addEventListener('visibilitychange', sync); sync();
  return {
    backend: () => renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2', names: Object.keys(scenes), info: () => renderer.info.render,
    async show(name) { const my = ++token, next = await scenes[name](ctx); if (my !== token) return; const old = cur; cur = next; t = 1; cur.frame(0); for (let i = 0; i < (cur.warm || 1); i++) { t += 1 / 60; cur.update(1 / 60, t); } for (let i = 0; i < 2; i++) { draw(); t += 1 / 60; cur.update(1 / 60, t); } draw(); old?.scene.traverse(o => { o.geometry?.dispose(); if (o.material) { for (const v of Object.values(o.material)) if (v?.isTexture && v !== env) v.dispose(); o.material.dispose?.(); } o.shadow?.map?.dispose?.(); }); old?.pipeline?.dispose(); return cur.note || ''; },
    get scene() { return cur; }, destroy() { dead = true; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', sync); renderer.setAnimationLoop(null); cur = null; renderer.dispose(); }, pause(v) { paused = v; last = 0; }, get paused() { return paused; }, advance(s) { for (let i = 0; i < s * 60; i++) { t += 1 / 60; cur.update(1 / 60, t); } draw(); },
  };
}
