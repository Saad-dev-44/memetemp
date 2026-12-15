"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aRadius;
  attribute float aAngle;
  attribute float aSpeed;
  attribute float aHeight;
  attribute float aSeed;
  attribute float aSize;
  varying float vSeed;
  varying float vAlpha;

  void main() {
    float a = aAngle + uTime * aSpeed;
    float r = aRadius + sin(uTime * 0.6 + aSeed * 6.2831) * 0.12;
    vec3 pos;
    if (aSeed > 0.86) {
      // Data motes: rise vertically in a loose column, then respawn.
      float life = fract(uTime * 0.06 * (0.5 + aSpeed * 2.0) + aSeed * 7.0);
      pos = vec3(cos(a) * r * 0.9, mix(-2.2, 2.4, life), sin(a) * r * 0.4);
      vAlpha = smoothstep(0.0, 0.15, life) * (1.0 - smoothstep(0.7, 1.0, life));
    } else {
      // Embers: orbit in a tilted disc around the coin.
      pos = vec3(cos(a) * r, aHeight + sin(uTime * 0.8 + aSeed * 12.0) * 0.12, sin(a) * r);
      float tiltA = 0.42;
      pos.yz = mat2(cos(tiltA), -sin(tiltA), sin(tiltA), cos(tiltA)) * pos.yz;
      vAlpha = 0.35 + 0.65 * abs(sin(uTime * 1.4 + aSeed * 40.0));
    }
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (9.0 / -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vSeed;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float shape;
    if (vSeed > 0.86) {
      // square data mote
      vec2 q = abs(c);
      shape = step(max(q.x, q.y), 0.32);
    } else {
      float d = length(c);
      shape = smoothstep(0.5, 0.0, d);
      shape *= shape;
    }
    vec3 col = vSeed > 0.78 && vSeed <= 0.86 ? uColorB : uColorA;
    col = mix(col, vec3(1.0), smoothstep(0.35, 0.0, length(c)) * 0.5);
    gl_FragColor = vec4(col * 1.6, shape * vAlpha);
    #include <colorspace_fragment>
  }
`;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface EmberParticlesProps {
  count?: number;
  colorA: string;
  colorB: string;
}

/** GPU-animated orbiting embers + rising data motes (all motion in the vertex shader). */
export function EmberParticles({ count = 700, colorA, colorB }: EmberParticlesProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = mulberry32(1337);
    const g = new THREE.BufferGeometry();
    const position = new Float32Array(count * 3);
    const radius = new Float32Array(count);
    const angle = new Float32Array(count);
    const speed = new Float32Array(count);
    const height = new Float32Array(count);
    const seed = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      radius[i] = 1.6 + Math.pow(rand(), 1.6) * 2.2;
      angle[i] = rand() * Math.PI * 2;
      speed[i] = (0.08 + rand() * 0.3) * (rand() > 0.15 ? 1 : -1);
      height[i] = (rand() - 0.5) * 0.9;
      seed[i] = rand();
      size[i] = 1.5 + rand() * 4.5;
    }
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("aRadius", new THREE.BufferAttribute(radius, 1));
    g.setAttribute("aAngle", new THREE.BufferAttribute(angle, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
    g.setAttribute("aHeight", new THREE.BufferAttribute(height, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    return g;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
    }),
    [colorA, colorB],
  );

  useFrame((state) => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uPixelRatio.value = dpr;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
