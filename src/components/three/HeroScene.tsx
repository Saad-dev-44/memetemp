"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { TOKEN_CONFIG } from "@/config/token.config";
import type { CoinPalette } from "./coinTextures";
import { EmberParticles } from "./EmberParticles";
import { KageCoin } from "./KageCoin";
import { PlasmaField } from "./PlasmaField";
import { createPointerState, trackPointer, type PointerState } from "./pointer";

interface HeroSceneProps {
  /** Pause the render loop while the hero is off-screen. */
  active: boolean;
  /** Called if the GPU drops the context so the page can show the fallback. */
  onContextLost?: () => void;
}

const { theme, brand } = TOKEN_CONFIG;

/** Positions the centerpiece: right column on desktop, upper-center on mobile. */
function useLayout() {
  const viewport = useThree((s) => s.viewport);
  const size = useThree((s) => s.size);
  return useMemo(() => {
    const wide = size.width > 960;
    const x = wide ? viewport.width * 0.2 : 0;
    const y = wide ? 0.05 : viewport.height * 0.235;
    const fit = wide ? Math.min(viewport.height / 5.4, viewport.width / 8.2) : Math.min(viewport.width / 6, viewport.height / 9.5);
    const scale = THREE.MathUtils.clamp(fit, 0.42, 1.15);
    const focus: [number, number] = [(x / viewport.width) * 2, (y / viewport.height) * 2];
    return { position: [x, y, 0] as [number, number, number], scale, focus };
  }, [viewport.width, viewport.height, size.width]);
}

function SceneContents({ pointer }: { pointer: PointerState }) {
  const layout = useLayout();
  const palette = useMemo<CoinPalette>(
    () => ({
      primary: theme.accentPrimary,
      secondary: theme.accentSecondary,
      ticker: brand.ticker,
      rimText: brand.rimText,
    }),
    [],
  );

  return (
    <>
      <PlasmaField
        colorA={theme.accentPrimary}
        colorB={theme.accentSecondary}
        background={theme.bgVoid}
        pointer={pointer}
        focus={layout.focus}
      />

      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[0, 0.5, 6]} intensity={0.9} color="#dfe6ff" />
      <pointLight position={[-3.2, 1.2, 2]} intensity={10} distance={10} color={theme.accentPrimary} />
      <pointLight position={[3.4, -1.6, 1.6]} intensity={2.5} distance={9} color={theme.accentSecondary} />

      {/* Procedural studio environment — no HDR download. */}
      <Environment resolution={256} frames={1} background={false}>
        <color attach="background" args={["#020203"]} />
        <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[10, 1.4, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.1} position={[0, 0.6, 7]} scale={[7, 5, 1]} color="#c9cfdb" />
        <Lightformer form="rect" intensity={2.2} position={[-5, 0.5, 1]} rotation-y={Math.PI / 2} scale={[6, 0.6, 1]} color={theme.accentPrimary} />
        <Lightformer form="rect" intensity={1.2} position={[5, -0.5, 1]} rotation-y={-Math.PI / 2} scale={[6, 0.4, 1]} color={theme.accentSecondary} />
        <Lightformer form="ring" intensity={2} position={[2.5, 2.5, 5]} scale={1.6} />
        <Lightformer form="rect" intensity={0.8} position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[10, 2, 1]} color="#8a8f98" />
      </Environment>

      <group position={layout.position} scale={layout.scale}>
        <KageCoin palette={palette} pointer={pointer} />
        <EmberParticles colorA={theme.accentPrimary} colorB={theme.accentSecondary} />
      </group>
    </>
  );
}

export default function HeroScene({ active, onContextLost }: HeroSceneProps) {
  const [dpr, setDpr] = useState(1.5);
  const [pointer] = useState(createPointerState);

  useEffect(() => trackPointer(pointer), [pointer]);

  return (
    <Canvas
      dpr={[1, dpr]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 8], fov: 32, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.NeutralToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(theme.bgVoid, 1);
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          { once: true },
        );
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} flipflops={3} />
      <SceneContents pointer={pointer} />
    </Canvas>
  );
}
