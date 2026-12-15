"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createCoinTextures, type CoinPalette } from "./coinTextures";
import type { PointerState } from "./pointer";

const RADIUS = 1.3;
const THICKNESS = 0.2;
const IDLE_SPIN = 0.42;

interface KageCoinProps {
  palette: CoinPalette;
  pointer: PointerState;
}

/**
 * The procedurally sculpted coin: open cylinder body with a reeded
 * edge, two textured faces, a torus bevel, raised neon rings and an
 * orbiting HUD segment ring. Mouse-parallax tilt + drag-to-spin inertia.
 */
export function KageCoin({ palette, pointer }: KageCoinProps) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Group>(null);
  const segments = useRef<THREE.InstancedMesh>(null);
  const gl = useThree((s) => s.gl);

  const drag = useRef({ active: false, lastX: 0, lastT: 0, velocity: IDLE_SPIN, angle: 0.6 });

  const textures = useMemo(
    () => createCoinTextures(palette, Math.min(8, gl.capabilities.getMaxAnisotropy())),
    [palette, gl],
  );

  // Repaint once web fonts are ready so rim lettering uses Syne.
  useEffect(() => {
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        if (!cancelled) textures.repaint();
      });
    }
    return () => {
      cancelled = true;
      textures.dispose();
    };
  }, [textures]);

  const faceMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: textures.faceMap,
        emissiveMap: textures.faceEmissive,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 1.5,
        roughnessMap: textures.faceRoughness,
        roughness: 1,
        metalness: 0.78,
        clearcoat: 0.35,
        clearcoatRoughness: 0.3,
        envMapIntensity: 1.25,
      }),
    [textures],
  );

  const edgeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.edgeMap,
        emissiveMap: textures.edgeEmissive,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 2,
        bumpMap: textures.edgeBump,
        bumpScale: 2.5,
        metalness: 0.95,
        roughness: 0.3,
        side: THREE.DoubleSide,
      }),
    [textures],
  );

  const bevelMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#8c919c", metalness: 1, roughness: 0.22 }),
    [],
  );

  const neonPrimary = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.primary).multiplyScalar(1.6), toneMapped: false }),
    [palette.primary],
  );
  const neonSecondary = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.secondary).multiplyScalar(1.6), toneMapped: false }),
    [palette.secondary],
  );
  const haloMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(palette.primary),
        transparent: true,
        opacity: 0.35,
        toneMapped: false,
        depthWrite: false,
      }),
    [palette.primary],
  );

  useEffect(
    () => () => {
      faceMaterial.dispose();
      edgeMaterial.dispose();
      bevelMaterial.dispose();
      neonPrimary.dispose();
      neonSecondary.dispose();
      haloMaterial.dispose();
    },
    [faceMaterial, edgeMaterial, bevelMaterial, neonPrimary, neonSecondary, haloMaterial],
  );

  // HUD segment ring layout (instanced)
  const SEGMENTS = 72;
  useEffect(() => {
    const mesh = segments.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const z = new THREE.Vector3(0, 0, 1);
    const primary = new THREE.Color(palette.primary);
    const secondary = new THREE.Color(palette.secondary);
    const dim = new THREE.Color("#2c2f36");
    for (let i = 0; i < SEGMENTS; i += 1) {
      const a = (i / SEGMENTS) * Math.PI * 2;
      const r = RADIUS * 1.55;
      p.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      q.setFromAxisAngle(z, a);
      const long = i % 6 === 0;
      s.set(long ? 0.16 : 0.07, 0.014, 0.014);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, i % 18 === 0 ? secondary : long ? primary : dim);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [palette.primary, palette.secondary]);

  // Drag-to-spin: grab the coin, fling it, inertia decays back to idle spin.
  useEffect(() => {
    const state = drag.current;
    const onMove = (e: PointerEvent) => {
      if (!state.active) return;
      const now = performance.now();
      const dx = e.clientX - state.lastX;
      const dt = Math.max(1, now - state.lastT);
      state.angle += dx * 0.012;
      state.velocity = THREE.MathUtils.clamp((dx / dt) * 12, -28, 28);
      state.lastX = e.clientX;
      state.lastT = now;
    };
    const onUp = () => {
      if (!state.active) return;
      state.active = false;
      document.body.style.cursor = "";
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.body.style.cursor = "";
    };
  }, []);

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const state = drag.current;
    state.active = true;
    state.lastX = e.nativeEvent.clientX;
    state.lastT = performance.now();
    document.body.style.cursor = "grabbing";
  };

  useFrame((frame, delta) => {
    const d = Math.min(delta, 0.05);
    const state = drag.current;
    if (!state.active) {
      // Exponential decay of fling velocity toward the idle spin.
      state.velocity += (IDLE_SPIN * Math.sign(state.velocity || 1) - state.velocity) * (1 - Math.exp(-d * 1.6));
      state.angle += state.velocity * d;
    }
    const t = frame.clock.elapsedTime;
    if (spin.current) {
      spin.current.rotation.y = state.angle;
    }
    if (tilt.current) {
      const k = 1 - Math.exp(-d * 4);
      tilt.current.rotation.x += (-pointer.y * 0.32 - tilt.current.rotation.x) * k;
      tilt.current.rotation.z += (-pointer.x * 0.12 - tilt.current.rotation.z) * k;
      tilt.current.position.x += (pointer.x * 0.12 - tilt.current.position.x) * k;
      tilt.current.position.y = Math.sin(t * 1.1) * 0.06;
    }
    if (halo.current) {
      halo.current.rotation.z = t * 0.12;
      halo.current.rotation.x = 1.2 + Math.sin(t * 0.4) * 0.06;
    }
    if (segments.current) {
      segments.current.rotation.z = -t * 0.18;
    }
  });

  return (
    <group ref={tilt}>
      <group ref={spin}>
        <group
          onPointerDown={onPointerDown}
          onPointerOver={() => {
            if (!drag.current.active) document.body.style.cursor = "grab";
          }}
          onPointerOut={() => {
            if (!drag.current.active) document.body.style.cursor = "";
          }}
        >
          {/* Reeded edge */}
          <mesh rotation={[Math.PI / 2, 0, 0]} material={edgeMaterial}>
            <cylinderGeometry args={[RADIUS, RADIUS, THICKNESS, 160, 1, true]} />
          </mesh>
          {/* Faces */}
          <mesh position={[0, 0, THICKNESS / 2]} material={faceMaterial}>
            <circleGeometry args={[RADIUS * 0.985, 128]} />
          </mesh>
          <mesh position={[0, 0, -THICKNESS / 2]} rotation={[0, Math.PI, 0]} material={faceMaterial}>
            <circleGeometry args={[RADIUS * 0.985, 128]} />
          </mesh>
          {/* Polished bevel lips framing the reeded edge */}
          <mesh position={[0, 0, THICKNESS / 2]} material={bevelMaterial}>
            <torusGeometry args={[RADIUS - 0.03, 0.042, 18, 160]} />
          </mesh>
          <mesh position={[0, 0, -THICKNESS / 2]} material={bevelMaterial}>
            <torusGeometry args={[RADIUS - 0.03, 0.042, 18, 160]} />
          </mesh>
          {/* Raised neon rings on both faces */}
          <mesh position={[0, 0, THICKNESS / 2 + 0.004]} material={neonPrimary}>
            <torusGeometry args={[RADIUS * 0.808, 0.009, 8, 160]} />
          </mesh>
          <mesh position={[0, 0, -THICKNESS / 2 - 0.004]} material={neonPrimary}>
            <torusGeometry args={[RADIUS * 0.808, 0.009, 8, 160]} />
          </mesh>
        </group>
      </group>

      {/* Orbiting halo rings */}
      <group ref={halo}>
        <mesh material={haloMaterial}>
          <torusGeometry args={[RADIUS * 1.85, 0.004, 6, 220]} />
        </mesh>
        <mesh rotation={[0.35, 0.2, 0]} material={neonSecondary}>
          <torusGeometry args={[RADIUS * 2.05, 0.003, 6, 220, Math.PI * 0.32]} />
        </mesh>
        <mesh rotation={[-0.2, -0.15, 2.2]} material={neonPrimary}>
          <torusGeometry args={[RADIUS * 1.95, 0.004, 6, 220, Math.PI * 0.5]} />
        </mesh>
      </group>

      <instancedMesh ref={segments} args={[undefined, undefined, SEGMENTS]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <mesh>
        <ringGeometry args={[RADIUS * 1.5, RADIUS * 1.505, 160]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.08} depthWrite={false} />
      </mesh>
    </group>
  );
}
