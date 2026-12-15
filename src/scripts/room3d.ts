// 3D counter room in plain three.js, built from code (no external models or textures).
// Units are metres. Seats run along +x on the guest side (z > 0); the chef works at z < 0.
// The scene renders on demand: frames are drawn only while the camera moves or the guest drags.
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  Fog,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Raycaster,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  SpotLight,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { SEAT_COUNT } from "../domain/restaurant";

export interface RoomState {
  focus: number;
  chosen: readonly number[];
  occupied: readonly number[];
}

export interface RoomHandle {
  update(state: RoomState): void;
  pause(): void;
  resume(): void;
}

interface Options {
  onPickSeat(seat: number): void;
  reducedMotion: boolean;
}

const COLORS = {
  ink: 0x0b0b0c,
  hinoki: 0xecbe8e,
  hinokiDeep: 0xc49a6c,
  stone: 0x9c8e82,
  washi: 0xe9dfd0,
  cinnabar: 0xbd382b,
};

const SEAT_SPACING = 0.7;
const seatX = (seat: number) => (seat - (SEAT_COUNT + 1) / 2) * SEAT_SPACING;
const curtain = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function woodTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#d8ae80";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Long, slightly wavy grain lines, like a single hinoki plank.
  for (let i = 0; i < 70; i++) {
    const y = Math.random() * canvas.height;
    ctx.strokeStyle = `rgba(${150 + Math.random() * 40}, ${100 + Math.random() * 30}, 60, ${0.08 + Math.random() * 0.14})`;
    ctx.lineWidth = 0.5 + Math.random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= canvas.width; x += 32) ctx.lineTo(x, y + Math.sin(x / 140 + i) * 2.5);
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

function labelSprite(text: string): { sprite: Sprite; draw(fg: string, bg: string): void } {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // Constant on-screen size, so the numbers of nearby seats never cover the view.
  const sprite = new Sprite(new SpriteMaterial({ map: texture, transparent: true, depthWrite: false, sizeAttenuation: false }));
  sprite.scale.set(0.05, 0.05, 1);
  const draw = (fg: string, bg: string) => {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = "600 52px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 67);
    texture.needsUpdate = true;
  };
  return { sprite, draw };
}

function buildRoom(scene: Scene) {
  const mat = (color: number, roughness = 0.8, extra: Partial<MeshStandardMaterial> = {}) =>
    Object.assign(new MeshStandardMaterial({ color, roughness, metalness: 0 }), extra);
  const add = <T extends Object3D>(object: T, x = 0, y = 0, z = 0): T => {
    object.position.set(x, y, z);
    scene.add(object);
    return object;
  };

  // Floor, back wall with washi panels, low ceiling.
  const floor = add(new Mesh(new PlaneGeometry(14, 10), mat(0x161515, 0.95)), 0, 0, 0.5);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  add(new Mesh(new BoxGeometry(12, 3.2, 0.1), mat(0x141312, 0.9)), 0, 1.6, -2.05);
  for (let i = -3; i <= 3; i++) {
    add(new Mesh(new PlaneGeometry(1.1, 1.5), mat(0xb9ab98, 1, { emissive: new Color(0xffc98f), emissiveIntensity: 0.07 })), i * 1.3, 1.75, -1.99);
  }
  for (let i = -3.5; i <= 3.5; i++) add(new Mesh(new BoxGeometry(0.06, 1.7, 0.04), mat(0x2a211a, 0.7)), i * 1.3, 1.75, -1.97);
  add(new Mesh(new BoxGeometry(12, 0.08, 6), mat(0x0f0f0f, 1)), 0, 3.1, -0.5);

  // The counter: one long hinoki plank on a dark base.
  const wood = woodTexture();
  wood.repeat.set(1, 1);
  const top = add(new Mesh(new BoxGeometry(SEAT_COUNT * SEAT_SPACING + 0.9, 0.07, 0.78), mat(0xffffff, 0.55, { map: wood })), 0, 1.0, 0.22);
  top.castShadow = top.receiveShadow = true;
  add(new Mesh(new BoxGeometry(SEAT_COUNT * SEAT_SPACING + 0.8, 0.96, 0.08), mat(0x1d1a17, 0.85)), 0, 0.48, 0.55);
  add(new Mesh(new BoxGeometry(SEAT_COUNT * SEAT_SPACING + 0.8, 0.05, 0.12), mat(0x2a211a, 0.6)), 0, 0.22, 0.66); // foot rest

  // Chef side: lower work counter.
  const work = add(new Mesh(new BoxGeometry(SEAT_COUNT * SEAT_SPACING + 0.6, 0.86, 0.6), mat(0x23201d, 0.7)), 0, 0.43, -0.75);
  work.receiveShadow = true;
  add(new Mesh(new BoxGeometry(SEAT_COUNT * SEAT_SPACING + 0.6, 0.04, 0.62), mat(0xb9b4ac, 0.35, { metalness: 0.4 })), 0, 0.88, -0.75);

  // Stations, matching the seat zones: fire, rice, chef, fish, tea.
  const grill = add(new Mesh(new BoxGeometry(0.7, 0.16, 0.36), mat(0x2b2b2b, 0.6)), seatX(1.5), 0.98, -0.72);
  grill.castShadow = true;
  add(new Mesh(new BoxGeometry(0.6, 0.02, 0.28), mat(0x330d06, 1, { emissive: new Color(0xff5a1a), emissiveIntensity: 1.6 })), seatX(1.5), 1.07, -0.72);
  add(new PointLight(0xff7a2e, 1.4, 2.4, 2), seatX(1.5), 1.25, -0.6);

  add(new Mesh(new CylinderGeometry(0.24, 0.22, 0.18, 32), mat(0x8a6440, 0.6)), seatX(3.5), 0.99, -0.7); // rice tub
  add(new Mesh(new CylinderGeometry(0.2, 0.2, 0.02, 32), mat(0xf1ede4, 0.9)), seatX(3.5), 1.08, -0.7);

  add(new Mesh(new BoxGeometry(0.9, 0.04, 0.4), mat(0xe6c79f, 0.5, { map: wood })), seatX(5.5), 0.92, -0.62); // cutting board
  const fish = add(new Mesh(new BoxGeometry(0.34, 0.05, 0.12), mat(0xc8504a, 0.4)), seatX(5.5) + 0.12, 0.965, -0.6);
  fish.rotation.y = 0.2;
  const knife = add(new Mesh(new BoxGeometry(0.36, 0.006, 0.035), mat(0xdfe3e6, 0.15, { metalness: 0.9 })), seatX(5.5) - 0.18, 0.95, -0.52);
  knife.rotation.y = -0.35;

  const fishCase = add(new Mesh(new BoxGeometry(1.1, 0.22, 0.28), mat(0xcfe3e6, 0.05, { transparent: true, opacity: 0.22, metalness: 0.1 })), seatX(7.5), 1.15, 0.03);
  fishCase.renderOrder = 2;
  for (let i = 0; i < 4; i++) add(new Mesh(new BoxGeometry(0.2, 0.05, 0.12), mat([0xd8735f, 0xe9d7c8, 0xb6483d, 0xf0a36b][i]!, 0.4)), seatX(7.5) - 0.38 + i * 0.25, 1.07, 0.03);

  add(new Mesh(new CylinderGeometry(0.11, 0.07, 0.08, 24), mat(0x3d4a33, 0.7)), seatX(9.5), 0.94, -0.65); // matcha bowl
  add(new Mesh(new CylinderGeometry(0.09, 0.09, 0.012, 24), mat(0x8fae4a, 0.6)), seatX(9.5), 0.98, -0.65);

  // The chef: an abstract figure in a white coat, facing the guests.
  const chef = new Group();
  const coat = new Mesh(new CapsuleGeometry(0.2, 0.62, 6, 16), mat(0xece8e0, 0.85));
  coat.position.y = 1.12;
  coat.castShadow = true;
  const apron = new Mesh(new BoxGeometry(0.34, 0.5, 0.05), mat(0x1c2a3a, 0.9));
  apron.position.set(0, 0.95, 0.18);
  const head = new Mesh(new SphereGeometry(0.115, 24, 16), mat(0xc79e7e, 0.7));
  head.position.y = 1.66;
  head.castShadow = true;
  const band = new Mesh(new CylinderGeometry(0.118, 0.118, 0.04, 24), mat(0x1c2a3a, 0.9));
  band.position.y = 1.71;
  for (const side of [-1, 1]) {
    const arm = new Mesh(new CapsuleGeometry(0.055, 0.34, 4, 8), mat(0xece8e0, 0.85));
    arm.position.set(side * 0.2, 1.22, 0.14);
    arm.rotation.x = -1.0;
    arm.rotation.z = side * 0.25;
    chef.add(arm);
  }
  chef.add(coat, apron, head, band);
  add(chef, seatX(5.5), 0, -1.12);

  // Lights: warm spots over the counter, the room left in shadow.
  scene.add(new HemisphereLight(0xffe2c0, 0x0b0b0c, 0.25));
  scene.add(new AmbientLight(0xffffff, 0.05));
  for (let i = 0; i < 5; i++) {
    const x = seatX(1.5 + i * 2);
    const spot = new SpotLight(0xffd6a6, i === 2 ? 26 : 16, 5, Math.PI / 6, 0.55, 1.6);
    spot.position.set(x, 2.9, -0.1);
    spot.target.position.set(x, 0.9, 0.0);
    if (i === 2) {
      spot.castShadow = true;
      spot.shadow.mapSize.set(1024, 1024);
      spot.shadow.bias = -0.0004;
      spot.shadow.radius = 4;
    }
    scene.add(spot, spot.target);
    add(new Mesh(new CylinderGeometry(0.07, 0.11, 0.12, 20), mat(0x15120f, 0.6, { emissive: new Color(0xffd6a6), emissiveIntensity: 0.4 })), x, 2.96, -0.1);
  }

  // Key light on the chef from the guests' side, so the figure is not a silhouette.
  const chefLight = new SpotLight(0xffe0bd, 9, 4.5, Math.PI / 9, 0.6, 1.4);
  chefLight.position.set(seatX(5.5), 2.7, 0.9);
  chefLight.target.position.set(seatX(5.5), 1.3, -1.12);
  scene.add(chefLight, chefLight.target);

  // Stools, place settings and seat numbers.
  const stools: Mesh[] = [];
  const stoolSeats = new Map<Object3D, number>();
  const settings: Group[] = [];
  const labels: ReturnType<typeof labelSprite>[] = [];
  for (let seat = 1; seat <= SEAT_COUNT; seat++) {
    const x = seatX(seat);
    const stool = add(new Mesh(new CylinderGeometry(0.2, 0.18, 0.07, 28), mat(0x3a3029, 0.6)), x, 0.74, 1.0);
    stool.castShadow = true;
    const leg = add(new Mesh(new CylinderGeometry(0.035, 0.05, 0.72, 12), mat(0x1d1a17, 0.6)), x, 0.36, 1.0);
    stools.push(stool);
    stoolSeats.set(stool, seat);
    stoolSeats.set(leg, seat);

    const setting = new Group();
    const plate = new Mesh(new CylinderGeometry(0.13, 0.11, 0.025, 28), mat(0x3b342f, 0.85));
    const cup = new Mesh(new CylinderGeometry(0.035, 0.03, 0.07, 16), mat(0xd8cfc2, 0.6));
    cup.position.set(0.18, 0.035, -0.06);
    const chopsticks = new Mesh(new BoxGeometry(0.22, 0.01, 0.012), mat(0x2a211a, 0.5));
    chopsticks.position.set(0, 0.01, 0.17);
    setting.add(plate, cup, chopsticks);
    setting.position.set(x, 1.05, 0.38);
    scene.add(setting);
    settings.push(setting);

    const label = labelSprite(String(seat).padStart(2, "0"));
    label.sprite.position.set(x, 0.98, 0.95);
    scene.add(label.sprite);
    labels.push(label);
  }

  return { stools, stoolSeats, settings, labels, chef };
}

export function mountRoom(canvas: HTMLCanvasElement, options: Options): RoomHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color(COLORS.ink);
  scene.fog = new Fog(COLORS.ink, 5, 12);
  const camera = new PerspectiveCamera(58, 4 / 3, 0.05, 30);
  const room = buildRoom(scene);

  // Camera rig: a base pose per seat plus the guest's look-around offset (yaw, pitch).
  const pose = { position: new Vector3(0, 3.0, 5.6), target: new Vector3(0, 1.0, -0.4) };
  const from = { position: new Vector3(), target: new Vector3() };
  const to = { position: new Vector3(), target: new Vector3() };
  let tweenStart = 0;
  let tweenDuration = 0;
  let yaw = 0;
  let pitch = 0;
  let running = true;
  let frame = 0;
  let state: RoomState | null = null;

  const seatPose = (seat: number) => {
    const x = seatX(seat);
    return {
      position: new Vector3(x, 1.26, 1.12),
      // Look at the station in front of the seat, turned a little towards the chef.
      target: new Vector3(x * 0.7 + seatX(5.5) * 0.3, 1.0, -0.9),
    };
  };

  const applyCamera = () => {
    camera.position.copy(pose.position);
    const dir = pose.target.clone().sub(pose.position);
    const base = Math.atan2(dir.x, -dir.z);
    const dist = dir.length();
    const elevation = Math.asin(MathUtils.clamp(dir.y / dist, -1, 1));
    const a = base + yaw;
    const e = elevation + pitch;
    camera.lookAt(
      pose.position.x + Math.sin(a) * Math.cos(e) * dist,
      pose.position.y + Math.sin(e) * dist,
      pose.position.z - Math.cos(a) * Math.cos(e) * dist,
    );
  };

  const render = (now: number) => {
    frame = 0;
    let animating = false;
    if (tweenDuration > 0) {
      const t = Math.min(1, (now - tweenStart) / tweenDuration);
      const k = curtain(t);
      pose.position.lerpVectors(from.position, to.position, k);
      pose.target.lerpVectors(from.target, to.target, k);
      animating = t < 1;
      if (!animating) tweenDuration = 0;
    }
    applyCamera();
    renderer.render(scene, camera);
    if (animating) requestRender();
  };

  function requestRender() {
    if (running && !frame) frame = requestAnimationFrame(render);
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1.5 ? 62 : 52;
    camera.updateProjectionMatrix();
    requestRender();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Drag to look around; click (no drag) on a stool to pick that seat.
  const raycaster = new Raycaster();
  let drag: { x: number; y: number; yaw: number; pitch: number; moved: boolean } | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, y: event.clientY, yaw, pitch, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    // "Grab the scene" like a 360° viewer: dragging right turns the view left.
    yaw = MathUtils.clamp(drag.yaw - (dx / canvas.clientWidth) * 2.2, -1.3, 1.3);
    pitch = MathUtils.clamp(drag.pitch + (dy / canvas.clientHeight) * 0.9, -0.35, 0.3);
    requestRender();
  });
  canvas.addEventListener("pointerup", (event) => {
    const wasDrag = drag?.moved;
    drag = null;
    if (wasDrag) return;
    const rect = canvas.getBoundingClientRect();
    const pointer = new Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects([...room.stoolSeats.keys()], false)[0];
    const seat = hit ? room.stoolSeats.get(hit.object) : undefined;
    if (seat) options.onPickSeat(seat);
  });
  canvas.addEventListener("pointercancel", () => (drag = null));
  canvas.addEventListener("dblclick", () => {
    yaw = 0;
    pitch = 0;
    requestRender();
  });

  const visibility = () => (document.hidden ? cancelAnimationFrame(frame) : requestRender());
  document.addEventListener("visibilitychange", visibility);

  let first = true;
  return {
    update(next) {
      const seatChanged = !state || state.focus !== next.focus;
      state = next;
      room.stools.forEach((stool, i) => {
        const seat = i + 1;
        const material = stool.material as MeshStandardMaterial;
        const chosen = next.chosen.includes(seat);
        const taken = next.occupied.includes(seat);
        material.color.set(chosen ? COLORS.hinoki : taken ? 0x1f1c1a : 0x4a3d33);
        material.emissive.set(chosen ? 0x6b4a22 : 0x000000);
        room.settings[i]!.visible = taken || chosen;
        (room.settings[i]!.children[0] as Mesh<CylinderGeometry, MeshStandardMaterial>).material.color.set(chosen ? COLORS.hinokiDeep : 0x3b342f);
        room.labels[i]!.sprite.visible = seat !== next.focus;
        room.labels[i]!.draw(chosen ? "#121314" : taken ? "#6f655d" : "#e3e2e3", chosen ? "#ecbe8e" : taken ? "rgba(30,28,26,0.9)" : "rgba(18,19,20,0.85)");
      });
      if (seatChanged) {
        const goal = seatPose(next.focus);
        from.position.copy(pose.position);
        from.target.copy(pose.target);
        to.position.copy(goal.position);
        to.target.copy(goal.target);
        yaw = 0;
        pitch = 0;
        if (options.reducedMotion) {
          pose.position.copy(goal.position);
          pose.target.copy(goal.target);
          tweenDuration = 0;
        } else {
          tweenStart = performance.now();
          tweenDuration = first ? 1600 : 900;
        }
        first = false;
      }
      requestRender();
    },
    pause() {
      running = false;
      cancelAnimationFrame(frame);
      frame = 0;
    },
    resume() {
      running = true;
      resize();
    },
  };
}
