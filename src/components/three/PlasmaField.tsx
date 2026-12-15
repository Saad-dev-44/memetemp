"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { PointerState } from "./pointer";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Full-screen quad pinned to the far plane — camera independent.
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uRes;
  uniform vec2 uFocus;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uBg;
  uniform float uEnergy;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = m * p;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = uMouse * 0.5 * vec2(aspect, 1.0);
    float t = uTime * 0.05;

    // --- Liquid obsidian: two-level domain warp, bent toward the cursor ---
    vec2 toMouse = p - mouse;
    float md = length(toMouse);
    float well = exp(-md * md * 5.0);
    vec2 wp = p + normalize(toMouse + 1e-4) * well * 0.08;

    vec2 q = vec2(fbm(wp * 1.5 + t), fbm(wp * 1.5 - t + 4.7));
    vec2 r = vec2(
      fbm(wp * 1.7 + 2.4 * q + vec2(1.7, 9.2) + t * 1.4),
      fbm(wp * 1.7 + 2.4 * q + vec2(8.3, 2.8) - t * 1.1)
    );
    float f = fbm(wp * 1.3 + 2.8 * r);

    vec3 col = uBg;

    // Glossy obsidian sheen (cool, desaturated highlights)
    float sheen = smoothstep(0.5, 1.0, f);
    col += vec3(0.055, 0.062, 0.080) * sheen;
    col += vec3(0.020, 0.022, 0.030) * smoothstep(0.6, 1.4, length(q));

    // Energy veins: thin iso-lines through the warped field
    float bands = abs(sin(f * 18.0 - uTime * 0.35));
    float vein = pow(1.0 - bands, 28.0) * smoothstep(0.55, 0.95, length(r));
    float redMask = smoothstep(0.78, 0.92, q.y) * smoothstep(0.2, 0.6, f);
    vec3 veinCol = mix(uColorA, uColorB, redMask);
    float pulse = 0.6 + 0.4 * sin(uTime * 0.9 + f * 6.0);
    col += veinCol * vein * (0.085 + well * 0.34) * pulse * uEnergy;

    // Cursor aura
    col += uColorA * well * 0.025 * uEnergy;

    // Halo behind the coin
    float fd = length(p - uFocus * vec2(aspect, 1.0) * 0.5);
    col += uColorA * exp(-fd * 3.0) * 0.06;
    col += uColorB * exp(-length(p - uFocus * vec2(aspect, 1.0) * 0.5 - vec2(0.3, -0.25)) * 4.5) * 0.03;

    // --- Perspective energy grid on the floor ---
    float horizon = 0.36;
    float d = horizon - vUv.y;
    if (d > 0.0) {
      vec2 g = vec2(p.x / (d + 0.02), 1.0 / (d + 0.02));
      g.y += uTime * 0.55;
      g *= 0.55;
      vec2 fw = fwidth(g);
      vec2 grid = abs(fract(g) - 0.5) / max(fw, vec2(1e-4));
      float line = 1.0 - min(min(grid.x, grid.y), 1.0);
      float fade = smoothstep(0.0, 0.12, d) * smoothstep(0.42, 0.08, d) ;
      float scan = exp(-pow(fract(g.y * 0.08 - uTime * 0.08) - 0.5, 2.0) * 90.0);
      col += uColorA * line * fade * (0.07 + scan * 0.26);
    }
    col += uColorA * exp(-abs(vUv.y - horizon) * 160.0) * 0.05;

    // Vignette + film dither (prevents banding in the deep blacks)
    float vig = smoothstep(1.25, 0.25, length(p * vec2(0.85, 1.1)));
    col *= mix(0.35, 1.0, vig);
    col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * (1.5 / 255.0);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function srgb(hex: string): THREE.Vector3 {
  const c = new THREE.Color();
  c.setStyle(hex, THREE.SRGBColorSpace);
  const out = { r: 0, g: 0, b: 0 };
  c.getRGB(out, THREE.SRGBColorSpace);
  return new THREE.Vector3(out.r, out.g, out.b);
}

interface PlasmaFieldProps {
  colorA: string;
  colorB: string;
  background: string;
  pointer: PointerState;
  /** Normalised (-1..1) screen position of the coin, for the backlight. */
  focus: [number, number];
}

/** Mouse-reactive liquid-obsidian plasma + perspective energy grid. */
export function PlasmaField({ colorA, colorB, background, pointer, focus }: PlasmaFieldProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const size = useThree((s) => s.size);
  const mouse = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRes: { value: new THREE.Vector2(1, 1) },
      uFocus: { value: new THREE.Vector2(0, 0) },
      // Colours are passed as raw sRGB triplets and the shader composes in
      // display space (no linear→sRGB lift), keeping the blacks truly deep.
      uColorA: { value: srgb(colorA) },
      uColorB: { value: srgb(colorB) },
      uBg: { value: srgb(background) },
      uEnergy: { value: 1 },
    }),
    [colorA, colorB, background],
  );

  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uRes.value.set(size.width, size.height);
  }, [size.width, size.height, uniforms]);

  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uFocus.value.set(focus[0], focus[1]);
  }, [focus, uniforms]);

  useFrame((state, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const k = 1 - Math.pow(0.002, delta);
    mouse.current.x += (pointer.x - mouse.current.x) * k;
    mouse.current.y += (pointer.y - mouse.current.y) * k;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uMouse.value.copy(mouse.current);
    const energyTarget = pointer.active ? 1.25 : 1;
    mat.uniforms.uEnergy.value += (energyTarget - mat.uniforms.uEnergy.value) * k * 0.5;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
