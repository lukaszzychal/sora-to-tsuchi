// 360° view from a seat: equirectangular renders from Blender (scene/build_scene.py) shown with plain WebGL.
// One full-screen triangle; the fragment shader turns each pixel into a view ray and samples the panorama.
// No three.js: the viewer is a few KB and loads only when the guest opens it.

export interface RoomState {
  focus: number;
}

export interface RoomHandle {
  update(state: RoomState): void;
  pause(): void;
  resume(): void;
}

interface Options {
  /** URL of the panorama for a seat. */
  srcFor(seat: number): string;
  reducedMotion: boolean;
}

const START_PITCH = 6; // positive pitch looks down
const MAX_PITCH = 75;
const FOV_MIN = 40;
const FOV_MAX = 90;
const FADE_MS = 450;

const VERTEX = `
attribute vec2 position;
varying vec2 ndc;
void main() {
  ndc = position;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

// The Blender panoramas put the guest's forward direction in the middle of the image and up at the top.
const FRAGMENT = `
precision highp float;
varying vec2 ndc;
uniform sampler2D current;
uniform sampler2D previous;
uniform float fade;
uniform float yaw;
uniform float pitch;
uniform vec2 halfExtent;
const float PI = 3.141592653589793;

vec2 equirect(vec3 d) {
  return vec2(0.5 + atan(d.x, -d.z) / (2.0 * PI), 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI);
}

void main() {
  vec3 d = normalize(vec3(ndc * halfExtent, -1.0));
  float cp = cos(pitch), sp = sin(pitch);
  d = vec3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
  float cy = cos(yaw), sy = sin(yaw);
  d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
  vec2 uv = equirect(d);
  gl_FragColor = mix(texture2D(previous, uv), texture2D(current, uv), fade);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
  return shader;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`panorama failed: ${src}`));
    image.src = src;
  });
}

export function mountRoom(canvas: HTMLCanvasElement, options: Options): RoomHandle {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) throw new Error("WebGL unavailable");

  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    fade: uniform("fade"),
    yaw: uniform("yaw"),
    pitch: uniform("pitch"),
    halfExtent: uniform("halfExtent"),
  };
  gl.uniform1i(uniform("current"), 0);
  gl.uniform1i(uniform("previous"), 1);

  // Two texture slots: the seat being shown and the one it fades from.
  const textures = [gl.createTexture()!, gl.createTexture()!];
  for (const texture of textures) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    // Clamp only vertically; horizontally the image wraps around, so REPEAT keeps the seam invisible.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([11, 11, 12]));
  }
  let currentSlot = 0;

  let yaw = 0;
  let pitch = START_PITCH;
  let fov = 72;
  let fade = 1;
  let fadeStart = 0;
  let running = true;
  let frame = 0;
  let shownSeat = 0;
  let wantedSeat = 0;

  const bindSlots = () => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[currentSlot]!);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textures[1 - currentSlot]!);
  };

  const draw = () => {
    frame = 0;
    if (!running) return;
    if (fade < 1) {
      fade = Math.min(1, (performance.now() - fadeStart) / FADE_MS);
      if (fade < 1) frame = requestAnimationFrame(draw);
    }
    const halfHeight = Math.tan(((fov / 2) * Math.PI) / 180);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u.fade, fade);
    gl.uniform1f(u.yaw, (yaw * Math.PI) / 180);
    gl.uniform1f(u.pitch, (pitch * Math.PI) / 180);
    gl.uniform2f(u.halfExtent, halfHeight * (canvas.width / canvas.height), halfHeight);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const requestDraw = () => {
    if (!frame && running) frame = requestAnimationFrame(draw);
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    requestDraw();
  };
  new ResizeObserver(resize).observe(canvas);

  const show = async (seat: number) => {
    wantedSeat = seat;
    const image = await loadImage(options.srcFor(seat));
    if (wantedSeat !== seat) return; // the guest has already moved on
    currentSlot = 1 - currentSlot;
    gl.bindTexture(gl.TEXTURE_2D, textures[currentSlot]!);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    bindSlots();
    const firstImage = shownSeat === 0;
    shownSeat = seat;
    yaw = 0;
    pitch = START_PITCH;
    fade = options.reducedMotion || firstImage ? 1 : 0;
    fadeStart = performance.now();
    requestDraw();
  };

  // Drag grabs the scene: moving the pointer right turns the view left, as with a photo sphere.
  let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, y: event.clientY, yaw, pitch };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const degreesPerPixel = fov / canvas.clientHeight;
    yaw = drag.yaw + (event.clientX - drag.x) * degreesPerPixel;
    pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, drag.pitch - (event.clientY - drag.y) * degreesPerPixel));
    requestDraw();
  });
  const endDrag = () => (drag = null);
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      fov = Math.max(FOV_MIN, Math.min(FOV_MAX, fov + event.deltaY * 0.03));
      requestDraw();
    },
    { passive: false },
  );
  // Keyboard: arrows look around, so the view works without a pointer.
  canvas.addEventListener("keydown", (event) => {
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [10, 0],
      ArrowRight: [-10, 0],
      ArrowUp: [0, -8],
      ArrowDown: [0, 8],
    };
    const turn = turns[event.key];
    if (!turn) return;
    event.preventDefault();
    yaw += turn[0];
    pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch + turn[1]));
    requestDraw();
  });

  resize();

  return {
    update(state) {
      if (state.focus !== wantedSeat) void show(state.focus).catch((error) => console.error(error));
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
