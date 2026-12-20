import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useInteractions';

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_scroll;
uniform float u_section;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5; mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = rot * p * 2.0 + vec2(3.1); a *= 0.5; }
  return v;
}

vec3 curtain(vec2 uv, float t, float seed, float weight, float intensity) {
  float flow = fbm(vec2(uv.x * 1.6 + seed * 7.0, t * 0.05 + seed));
  float fold = fbm(vec2(uv.x * 3.4 - t * 0.03, seed * 3.0));
  float bend = 0.05 * exp(-pow((uv.x - u_mouse.x) * 2.6, 2.0));
  float base = 0.16 + flow * 0.26 + seed * 0.04 - u_scroll * 0.04 - bend;
  float top = base + 0.30 + fold * 0.20;
  float band = smoothstep(base, base + 0.04, uv.y) * (1.0 - smoothstep(base + 0.06, top, uv.y));
  float ray = 0.78 + 0.22 * noise(vec2(uv.x * 22.0 + t * 0.2 + seed * 9.0, seed));
  float h = clamp((uv.y - base) / max(0.001, top - base), 0.0, 1.0);
  vec3 col = mix(vec3(0.18, 1.00, 0.58), vec3(0.22, 0.82, 0.92), smoothstep(0.0, 0.38, h));
  col = mix(col, vec3(0.52, 0.34, 1.00), smoothstep(0.34, 0.78, h));
  col = mix(col, vec3(0.86, 0.38, 0.94), smoothstep(0.72, 1.0, h));
  float flicker = 0.85 + 0.15 * sin(t * 0.6 + seed * 5.0 + flow * 4.0);
  return col * band * ray * weight * intensity * flicker;
}

float stars(vec2 uv, float t, float density) {
  vec2 grid = floor(uv * 150.0);
  float h = hash(grid);
  float mask = step(1.0 - density * 0.011, h);
  vec2 f = fract(uv * 150.0) - 0.5;
  float d = length(f);
  float tw = 0.35 + 0.65 * sin(t * 1.6 + h * 60.0);
  return smoothstep(0.13, 0.0, d) * tw * mask;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float t = u_time;

  float baseIntensity = mix(1.0, 0.4, u_section);
  float starDensity = mix(1.0, 0.6, u_section);
  vec3 skyTop = mix(vec3(0.010, 0.010, 0.028), vec3(0.006, 0.006, 0.018), u_section);
  vec3 skyBot = mix(vec3(0.020, 0.022, 0.052), vec3(0.010, 0.012, 0.030), u_section);
  vec3 col = mix(skyTop, skyBot, uv.y);

  vec3 aurora = vec3(0.0);
  aurora += curtain(uv, t, 0.0, 0.55, baseIntensity);
  aurora += curtain(uv, t * 0.9 + 11.0, 0.35, 0.40, baseIntensity);
  aurora += curtain(uv, t * 0.8 + 23.0, 0.70, 0.26, baseIntensity);
  col += aurora;
  col += aurora * aurora * 0.35 * baseIntensity;

  float haze = fbm(uv * 2.0 + vec2(t * 0.04, -t * 0.03));
  col += vec3(0.08, 0.14, 0.28) * pow(haze, 3.0) * 0.16 * baseIntensity;

  col += vec3(0.85, 0.90, 1.00) * stars(uv, t, starDensity) * 0.7;

  vec2 m = u_mouse;
  col += vec3(0.42, 0.30, 0.95) * exp(-4.2 * length((uv - m) * vec2(u_res.x / u_res.y, 1.0))) * 0.16 * baseIntensity;

  float vig = smoothstep(1.3, 0.3, length((uv - 0.5) * vec2(1.1, 1.0)));
  col *= vig;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
  return shader;
}

export type SectionId = 'hero' | 'mid' | 'footer';

interface AuroraBackgroundProps { className?: string; section?: SectionId; }

const SECTION_VALUE: Record<SectionId, number> = { hero: 0, mid: 0.5, footer: 1.0 };

export function AuroraBackground({ className, section = 'hero' }: AuroraBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const sectionRef = useRef(SECTION_VALUE[section]);

  useEffect(() => { sectionRef.current = SECTION_VALUE[section]; }, [section]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) { setFailed(true); return; }
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) { if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); if (program) gl.deleteProgram(program); setFailed(true); return; }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); setFailed(true); return; }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uScroll = gl.getUniformLocation(program, 'u_scroll');
    const uSection = gl.getUniformLocation(program, 'u_section');

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const startedAt = performance.now();
    let raf = 0;
    let running = false;
    let pageVisible = document.visibilityState === 'visible';
    let curSection = 0;

    const render = (time: number): void => {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      const scroll = Math.min(2, window.scrollY / Math.max(1, window.innerHeight));
      curSection += (sectionRef.current - curSection) * 0.03;
      gl.uniform1f(uTime, time);
      gl.uniform1f(uScroll, scroll);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uSection, curSection);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = (): void => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reduced) render(8);
    };

    const loop = (): void => { if (!running) return; render((performance.now() - startedAt) / 1000); raf = requestAnimationFrame(loop); };
    const updateRunning = (): void => {
      const should = pageVisible && !reduced;
      if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    const onPointerMove = (e: PointerEvent): void => { mouse.tx = e.clientX / Math.max(1, window.innerWidth); mouse.ty = 1 - e.clientY / Math.max(1, window.innerHeight); };
    const onVisibility = (): void => { pageVisible = document.visibilityState === 'visible'; updateRunning(); };

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    render(8);
    updateRunning();

    return () => {
      running = false; cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
    };
  }, [reduced]);

  if (failed) return <div className={className} aria-hidden="true" style={{ background: 'radial-gradient(60% 45% at 50% 0%, rgb(45 212 191 / 0.20), transparent 70%), #04030a' }} />;
  return <canvas key={String(reduced)} ref={canvasRef} className={className} aria-hidden="true" />;
}